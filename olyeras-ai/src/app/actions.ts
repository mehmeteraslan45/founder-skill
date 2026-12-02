"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as repo from "@/lib/db/repo";
import { SESSION_COOKIE, SESSION_DAYS } from "@/lib/auth";
import { requireUser, currentUser } from "@/lib/session";
import { parseTL } from "@/lib/domain/money";
import { parseRequest } from "@/lib/ai";
import { enforce, hit, RateLimitError } from "@/lib/security/rateLimit";
import * as eng from "@/lib/db/engagement";

/** İstemci IP'si: yalnız güvenilen ters vekil arkasında anlamlıdır (canlıda vekil X-Forwarded-For'u ezmeli). */
async function clientIp() { const h = await headers(); return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "yerel").trim().slice(0, 64); }

// Boş form alanı -> undefined (z.coerce "" değerini 0 yapar; yabancı anahtar hatasına yol açıyordu)
const optNum = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === "" || v === null || v === undefined ? undefined : v), schema.optional());

export type FormState = { error?: string; ok?: string } | undefined;
const secure = process.env.APP_ENV === "production";

async function setSession(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: SESSION_DAYS * 86400 });
}

const RegisterSchema = z.object({
  legalName: z.string().trim().min(2).max(200), taxNo: z.string().trim().max(11).optional(),
  kind: z.enum(["musteri", "tedarikci", "her_ikisi"]), sector: z.string().optional(), district: z.string().trim().max(60).optional(),
  fullName: z.string().trim().min(2).max(120), email: z.email(), phone: z.string().trim().max(20).optional(),
  password: z.string().min(10).max(200), kvkkAck: z.literal("on"), marketingOptIn: z.string().optional(),
});

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  const p = RegisterSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Lütfen alanları kontrol edin (şifre en az 10 karakter, KVKK onayı zorunlu)." };
  if (!(await hit("register", await clientIp()))) return { error: new RateLimitError().message };
  try {
    await repo.registerCompany({ ...p.data, kvkkAck: true, marketingOptIn: p.data.marketingOptIn === "on" });
    const l = await repo.login(p.data.email, p.data.password);
    if (l) await setSession(l.token);
  } catch (e) {
    return { error: String(e).includes("duplicate") ? "Bu e-posta veya vergi no zaten kayıtlı." : "Kayıt başarısız." };
  }
  redirect("/panel");
}

/** Açık yönlendirme açığını önler: yalnız site içi göreli yol. */
function safeNext(n: string): string { return n.startsWith("/") && !n.startsWith("//") && !n.includes("\\") ? n : "/panel"; }

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").toLowerCase().slice(0, 200);
  if (!(await hit("login", `${await clientIp()}|${email}`))) return { error: new RateLimitError().message };
  const l = await repo.login(email, String(fd.get("password") ?? ""));
  if (!l) return { error: "E-posta veya şifre hatalı." };
  await setSession(l.token);
  const next = safeNext(String(fd.get("next") ?? "/panel"));
  if (l.mfa) redirect(`/giris/dogrulama?next=${encodeURIComponent(next)}`);
  redirect(next);
}

export async function mfaVerifyAction(_: FormState, fd: FormData): Promise<FormState> {
  const c = await cookies(); const t = c.get(SESSION_COOKIE)?.value;
  if (!t || !(await repo.hasPendingMfa(t))) return { error: "Oturum süresi doldu, yeniden giriş yapın." };
  if (!(await hit("mfa", t.slice(0, 16)))) return { error: new RateLimitError().message };
  const r = await repo.completeMfa(t, String(fd.get("code") ?? ""));
  if (!r) return { error: "Kod hatalı veya kullanılmış." };
  await setSession(r.token);
  redirect(safeNext(String(fd.get("next") ?? "/panel")));
}

export async function beginTotpAction(): Promise<{ secret: string; uri: string }> {
  const u = await requireUser(); return repo.beginTotpSetup(u);
}
export async function confirmTotpAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  if (!(await hit("mfa", `u${u.id}`))) return { error: new RateLimitError().message };
  if (!(await repo.confirmTotpSetup(u, String(fd.get("code") ?? "")))) return { error: "Kod doğrulanamadı. Uygulamadaki güncel kodu girin." };
  revalidatePath("/hesap"); return { ok: "İki aşamalı doğrulama açıldı." };
}
export async function disableTotpAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  if (!(await hit("mfa", `u${u.id}`))) return { error: new RateLimitError().message };
  if (!(await repo.disableTotp(u, String(fd.get("code") ?? "")))) return { error: "Kod hatalı." };
  revalidatePath("/hesap"); return { ok: "İki aşamalı doğrulama kapatıldı." };
}

export async function logoutAction() {
  const c = await cookies(); const t = c.get(SESSION_COOKIE)?.value;
  if (t) await repo.logout(t);
  c.delete(SESSION_COOKIE);
  redirect("/");
}

export async function analyzeAction(text: string) {
  const u = await currentUser();
  await enforce("analyze", u ? `u${u.id}` : await clientIp());
  const r = await parseRequest(text.slice(0, 2000));
  try {
    await repo.logAiEvent({ userId: u?.id ?? null, task: "parse_request", provider: r.result.provider,
      inputRedacted: r.redactedInput, output: r.result, latencyMs: r.latencyMs, ok: !r.error, error: r.error });
  } catch { /* log hatası akışı durdurmaz */ }
  return r.result;
}

const RequestSchema = z.object({
  type: z.enum(["kiralama", "hafriyat", "nakliye"]), categoryId: optNum(z.coerce.number().int()),
  locationText: z.string().trim().min(2).max(200), startDate: z.iso.date(),
  durationDays: optNum(z.coerce.number().int().positive().max(365)),
  volumeM3: optNum(z.coerce.number().positive().max(1e6)),
  dumpSite: z.string().max(200).optional(), withOperator: z.string().optional(),
  description: z.string().trim().min(3).max(4000), rawText: z.string().max(2000).optional(), aiParsed: z.string().optional(),
  targetMachineId: optNum(z.coerce.number().int().positive()), broadcast: z.string().optional(),
});

export async function createRequestAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await currentUser();
  if (!u) redirect(`/giris?next=${encodeURIComponent(safeNext(String(fd.get("returnTo") ?? "/")))}`);
  const p = RequestSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Talep eksik: tür, konum, başlangıç tarihi ve açıklama zorunlu." };
  if (!(await hit("request", `u${u.id}`))) return { error: new RateLimitError().message };
  let id: number;
  try {
    id = await repo.createRequest(u, { ...p.data, withOperator: p.data.withOperator === "on", aiParsed: p.data.aiParsed === "1",
      broadcast: p.data.broadcast === "on" });
  } catch (e) { return { error: e instanceof repo.AuthzError ? e.message : "Talep oluşturulamadı." }; }
  redirect(`/talep/${id}`);
}

const MachineSchema = z.object({
  categoryId: z.coerce.number().int(), brand: z.string().max(60).optional(), model: z.string().max(60).optional(),
  year: optNum(z.coerce.number().int().min(1970).max(2100)),
  capacityValue: optNum(z.coerce.number().positive()),
  capacityUnit: z.string().max(20).optional(), withOperator: z.string().optional(), dailyRate: z.string().optional(),
  title: z.string().trim().max(120).optional(), description: z.string().trim().max(4000).optional(),
  district: z.string().trim().max(60).optional(), neighborhood: z.string().trim().max(80).optional(), publicListing: z.string().optional(),
});
export async function addMachineAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const p = MachineSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Makine bilgileri hatalı." };
  try {
    await repo.addMachine(u, { ...p.data, withOperator: p.data.withOperator === "on", publicListing: p.data.publicListing === "on",
      dailyRateKurus: p.data.dailyRate ? parseTL(p.data.dailyRate) : null });
  } catch (e) { return { error: e instanceof Error ? e.message : "Hata" }; }
  revalidatePath("/panel");
  return { ok: "Makine eklendi." };
}

const OfferSchema = z.object({
  requestId: z.coerce.number().int(), machineId: optNum(z.coerce.number().int()),
  price: z.string().min(1), includesFuel: z.string().optional(), includesTransport: z.string().optional(),
  availableFrom: z.iso.date(), leadTimeDays: z.coerce.number().int().min(0).max(365), paymentTermDays: z.coerce.number().int().min(0).max(365),
  note: z.string().max(1000).optional(),
});
export async function submitOfferAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const p = OfferSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Teklif bilgileri hatalı." };
  try {
    await repo.submitOffer(u, { ...p.data, priceKurus: parseTL(p.data.price), includesFuel: p.data.includesFuel === "on",
      includesTransport: p.data.includesTransport === "on" });
  } catch (e) { return { error: e instanceof Error ? (String(e).includes("duplicate") ? "Bu talebe bu makineyle zaten teklif verdiniz." : e.message) : "Hata" }; }
  revalidatePath(`/talep/${p.data.requestId}`);
  return { ok: "Teklifiniz iletildi." };
}

export async function acceptOfferAction(fd: FormData) {
  const u = await requireUser();
  const offerId = Number(fd.get("offerId")); const requestId = Number(fd.get("requestId"));
  try { await repo.acceptOffer(u, offerId); }
  catch (e) {
    const msg = /reservations|exclu/i.test(String(e)) ? "Makine bu tarihlerde başka bir işe ayrılmış." : e instanceof Error ? e.message : "Hata";
    redirect(`/talep/${requestId}?hata=${encodeURIComponent(msg)}`);
  }
  revalidatePath(`/talep/${requestId}`);
  redirect(`/talep/${requestId}?ok=1`);
}

// ---- Aşama B: favori, kayıtlı arama, mesaj, makine yönetimi
export async function toggleFavoriteAction(fd: FormData) {
  const id = Number(fd.get("machineId")); const back = safeNext(String(fd.get("back") ?? `/makine/${id}`));
  const u = await currentUser(); if (!u) redirect(`/giris?next=${encodeURIComponent(back)}`);
  await eng.toggleFavorite(u, id); revalidatePath(back); redirect(back);
}
export async function saveSearchAction(fd: FormData) {
  const path = String(fd.get("path") ?? ""); const u = await currentUser();
  if (!u) redirect(`/giris?next=${encodeURIComponent(safeNext(path))}`);
  await eng.saveSearch(u, path, String(fd.get("label") ?? "Arama"));
  redirect(`${safeNext(path)}${path.includes("?") ? "&" : "?"}kaydedildi=1`);
}
export async function openSavedSearchAction(fd: FormData) {
  const u = await requireUser(); const id = Number(fd.get("id"));
  const s = (await eng.listSavedSearches(u)).find((x) => x.id === id); if (!s) redirect("/panel");
  await eng.markSearchSeen(u, id); redirect(s.path);
}
export async function deleteSearchAction(fd: FormData) {
  const u = await requireUser(); await eng.deleteSearch(u, Number(fd.get("id"))); revalidatePath("/panel");
}
export async function openThreadAction(fd: FormData) {
  const u = await requireUser(); const rid = Number(fd.get("requestId"));
  const sup = fd.get("supplierCompanyId") ? Number(fd.get("supplierCompanyId")) : undefined;
  let tid: number;
  try { tid = await eng.openThread(u, rid, sup); } catch (e) { redirect(`/talep/${rid}?hata=${encodeURIComponent(e instanceof Error ? e.message : "Hata")}`); }
  redirect(`/talep/${rid}?konu=${tid}#mesajlar`);
}
export async function postMessageAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser(); const tid = Number(fd.get("threadId")); const rid = Number(fd.get("requestId"));
  if (!(await hit("message", `u${u.id}`))) return { error: new RateLimitError().message };
  try {
    const r = await eng.postMessage(u, tid, String(fd.get("body") ?? ""));
    revalidatePath(`/talep/${rid}`);
    return { ok: r.masked ? "Gönderildi. İletişim bilgileri teklif kabulüne kadar gizlendi." : "Gönderildi." };
  } catch (e) { return { error: e instanceof Error ? e.message : "Hata" }; }
}
export async function updateMachineAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser(); const id = Number(fd.get("machineId"));
  try {
    const rate = String(fd.get("dailyRate") ?? "").trim();
    await eng.updateMachine(u, id, { title: String(fd.get("title") ?? "").slice(0, 120), description: String(fd.get("description") ?? "").slice(0, 4000),
      dailyRateKurus: rate ? parseTL(rate) : null, publicListing: fd.get("publicListing") === "on", active: fd.get("active") === "on" });
  } catch (e) { return { error: e instanceof Error ? e.message : "Hata" }; }
  revalidatePath(`/panel/makine/${id}`); return { ok: "Kaydedildi." };
}
export async function addBlockAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser(); const id = Number(fd.get("machineId"));
  const from = String(fd.get("from") ?? ""), to = String(fd.get("to") ?? ""); const reason = String(fd.get("reason") ?? "bakim");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < from) return { error: "Tarihleri kontrol edin." };
  if (!["bakim", "dis_is", "diger"].includes(reason)) return { error: "Geçersiz neden." };
  try { await repo.blockAvailability(u, id, new Date(from), new Date(new Date(to).getTime() + 86400000), reason as "bakim"); }
  catch (e) { return { error: /exclu|availability_blocks/i.test(String(e)) ? "Bu tarihlerle çakışan bir blok var." : e instanceof Error ? e.message : "Hata" }; }
  revalidatePath(`/panel/makine/${id}`); return { ok: "Takvime eklendi." };
}
export async function deleteBlockAction(fd: FormData) {
  const u = await requireUser(); await eng.deleteBlock(u, Number(fd.get("blockId"))); revalidatePath(`/panel/makine/${Number(fd.get("machineId"))}`);
}
export async function deletePhotoAction(fd: FormData) {
  const u = await requireUser(); await eng.deletePhoto(u, Number(fd.get("photoId"))); revalidatePath(`/panel/makine/${Number(fd.get("machineId"))}`);
}
