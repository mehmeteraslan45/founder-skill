"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as repo from "@/lib/db/repo";
import { SESSION_COOKIE, SESSION_DAYS } from "@/lib/auth";
import { requireUser, currentUser } from "@/lib/session";
import { parseTL } from "@/lib/domain/money";
import { parseRequest } from "@/lib/ai";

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
  const l = await repo.login(String(fd.get("email") ?? ""), String(fd.get("password") ?? ""));
  if (!l) return { error: "E-posta veya şifre hatalı." };
  await setSession(l.token);
  redirect(safeNext(String(fd.get("next") ?? "/panel")));
}

export async function logoutAction() {
  const c = await cookies(); const t = c.get(SESSION_COOKIE)?.value;
  if (t) await repo.logout(t);
  c.delete(SESSION_COOKIE);
  redirect("/");
}

export async function analyzeAction(text: string) {
  const u = await currentUser();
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
