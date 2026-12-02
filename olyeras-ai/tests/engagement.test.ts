// Gerçek PG: 2FA giriş akışı, deneme sınırı, favori, kayıtlı arama, mesajlaşma maskeleme/erişim, fotoğraf, makine yönetimi.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import path from "node:path";
import * as repo from "@/lib/db/repo";
import * as eng from "@/lib/db/engagement";
import { getPool, closePool } from "@/lib/db/pool";
import { hit } from "@/lib/security/rateLimit";
import { hotp, totpStep, decryptSecret } from "@/lib/security/totp";
import { parseTL } from "@/lib/domain/money";

const run = process.env.DATABASE_URL ? describe : describe.skip;
const S = Date.now(); const pw = "etkilesim-sifre-123";
process.env.UPLOAD_DIR = mkdtempSync(path.join(tmpdir(), "oai-up-"));
// Geçerli en küçük JPEG yapısı: SOI + APP0 + SOS(+veri) ; benzersizlik için APP0 içinde zaman damgası
const app0 = (t: string) => { const p = Buffer.from(t); const h = Buffer.from([0xff, 0xe0, 0, 0]); h.writeUInt16BE(p.length + 2, 2); return Buffer.concat([h, p]); };
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8]), app0(`JFIF${S}`), Buffer.from([0xff, 0xda, 0x00, 0x02, 0x11, 0xff, 0xd9])]);

run("etkileşim + güvenlik", () => {
  let cust: repo.SessionUser, supA: repo.SessionUser, supB: repo.SessionUser, mA: number, rid: number;
  const email = (n: string) => `${n}-${S}@test.local`;
  async function mk(kind: "musteri" | "tedarikci", n: string) {
    await repo.registerCompany({ legalName: `ET ${n}`, kind, fullName: n, email: email(n), password: pw, kvkkAck: true });
    return (await repo.userFromToken((await repo.login(email(n), pw))!.token))!;
  }
  beforeAll(async () => {
    cust = await mk("musteri", "ecust"); supA = await mk("tedarikci", "esupA"); supB = await mk("tedarikci", "esupB");
    const cat = (await repo.listCategories()).find((c) => c.slug === "beko_loder")!.id;
    mA = await repo.addMachine(supA, { categoryId: cat, title: `Etkileşim ${S}`, withOperator: true, dailyRateKurus: parseTL("8.000") });
    rid = await repo.createRequest(cust, { type: "kiralama", categoryId: cat, locationText: "Didim", startDate: "2027-09-01", durationDays: 1, withOperator: true, description: "msg" });
  });
  afterAll(closePool);

  it("2FA: bekleyen oturum kullanıcı sayılmaz; doğru kodla tamamlanır; aynı kod tekrar kullanılamaz", async () => {
    const { secret } = await repo.beginTotpSetup(supA);
    expect(await repo.confirmTotpSetup(supA, "000000")).toBe(false);
    expect(await repo.confirmTotpSetup(supA, hotp(secret, totpStep()))).toBe(true);
    const stored = (await getPool().query(`SELECT totp_secret FROM users WHERE id=$1`, [supA.id])).rows[0].totp_secret;
    expect(stored).not.toContain(secret); expect(decryptSecret(stored)).toBe(secret);   // DB'de şifreli

    const l = (await repo.login(email("esupA"), pw))!;
    expect(l.mfa).toBe(true);
    expect(await repo.userFromToken(l.token)).toBeNull();                               // şifre tek başına yetmez
    expect(await repo.completeMfa(l.token, "123456")).toBeNull();
    const code = hotp(secret, totpStep() + 1);                                          // kurulumda kullanılan adımdan farklı
    const done = (await repo.completeMfa(l.token, code))!;
    expect(done.token).not.toBe(l.token);                                               // yeni oturum (sabitleme önlemi)
    expect((await repo.userFromToken(done.token))!.id).toBe(supA.id);
    const l2 = (await repo.login(email("esupA"), pw))!;
    expect(await repo.completeMfa(l2.token, code)).toBeNull();                          // tekrar oynatma engeli
    expect(await repo.disableTotp(supA, hotp(secret, totpStep() - 1))).toBe(true);
    expect((await repo.login(email("esupA"), pw))!.mfa).toBe(false);
  });

  it("deneme sınırı: 10'dan sonra reddeder", async () => {
    const key = `test-${S}`; const results: boolean[] = [];
    for (let i = 0; i < 12; i++) results.push(await hit("login", key));
    expect(results.filter(Boolean).length).toBe(10); expect(results[10]).toBe(false);
  });

  it("favori ekle/kaldır; yayında olmayan makine favorilenemez", async () => {
    expect(await eng.toggleFavorite(cust, mA)).toBe(true);
    expect(await eng.favoriteIds(cust)).toContain(mA);
    expect(await eng.toggleFavorite(cust, mA)).toBe(false);
    await eng.updateMachine(supA, mA, { publicListing: false });
    await eng.toggleFavorite(cust, mA); expect(await eng.favoriteIds(cust)).not.toContain(mA);
    await eng.updateMachine(supA, mA, { publicListing: true });
  });

  it("kayıtlı arama: yeni ilan sayısı, görüldü işareti, geçersiz yol reddi", async () => {
    await eng.saveSearch(cust, "/makineler/kategori/beko_loder", "Beko");
    await expect(eng.saveSearch(cust, "/admin", "x")).rejects.toThrow();
    let s = (await eng.listSavedSearches(cust)).find((x) => x.label === "Beko")!;
    await eng.markSearchSeen(cust, s.id);
    await new Promise((r) => setTimeout(r, 20));
    const cat = (await repo.listCategories()).find((c) => c.slug === "beko_loder")!.id;
    await repo.addMachine(supB, { categoryId: cat, withOperator: true });
    s = (await eng.listSavedSearches(cust)).find((x) => x.label === "Beko")!;
    expect(s.fresh).toBe(1);
    await eng.deleteSearch(supB, s.id);                                                 // başkasının araması silinmez
    expect((await eng.listSavedSearches(cust)).some((x) => x.id === s.id)).toBe(true);
  });

  it("mesajlaşma: kabulden önce iletişim maskelenir; üçüncü firma okuyamaz/yazamaz", async () => {
    const tid = await eng.openThread(supA, rid);
    const r1 = await eng.postMessage(supA, tid, "Merhaba, beni 0532 123 45 67 veya a@b.com ile arayın");
    expect(r1.masked).toBe(true);
    const t = await eng.readThread(cust, tid);
    expect(t.msgs[0].body).not.toMatch(/0532|a@b\.com/);
    await expect(eng.readThread(supB, tid)).rejects.toThrow(repo.AuthzError);
    await expect(eng.postMessage(supB, tid, "sızma")).rejects.toThrow(repo.AuthzError);
    await expect(eng.openThread(cust, rid, supB.companyId!)).rejects.toThrow(repo.AuthzError); // teklif vermeyenle konu yok
    expect(await eng.unreadCount(supA)).toBe(0);
    await eng.postMessage(cust, tid, "Zemin kayalık mı?");
    expect(await eng.unreadCount(supA)).toBe(1);
    // teklif kabulünden sonra iletişim serbest
    const oid = await repo.submitOffer(supA, { requestId: rid, machineId: mA, priceKurus: parseTL("8.000"), includesFuel: true, includesTransport: true, availableFrom: "2027-09-01", leadTimeDays: 0, paymentTermDays: 0 });
    await repo.acceptOffer(cust, oid);
    expect((await eng.postMessage(supA, tid, "Numaram 0532 123 45 67")).masked).toBe(false);
  });

  it("fotoğraf: yalnız sahibi yükler, tür ve adet sınırı, silme yetkisi", async () => {
    const key = await eng.addPhoto(supA, mA, JPEG);
    expect((await eng.listPhotos(mA)).map((p) => p.storage_key)).toContain(key);
    await expect(eng.addPhoto(supB, mA, JPEG)).rejects.toThrow(repo.AuthzError);
    await expect(eng.addPhoto(supA, mA, Buffer.from("<svg/>"))).rejects.toThrow(/JPEG/);
    expect(await eng.publicPhotoFile(key)).not.toBeNull();
    await eng.updateMachine(supA, mA, { publicListing: false });
    expect(await eng.publicPhotoFile(key)).toBeNull();                                  // yayından kalkınca herkese kapalı
    expect(await eng.publicPhotoFile(key, supA.companyId)).not.toBeNull();             // sahibi görür
    await eng.updateMachine(supA, mA, { publicListing: true });
    for (let i = 1; i < 8; i++) await eng.addPhoto(supA, mA, Buffer.concat([Buffer.from([0xff, 0xd8]), app0(`JFIF${S}-${i}`), Buffer.from([0xff, 0xda, 0x00, 0x02, 0x11, 0xff, 0xd9])]));
    await expect(eng.addPhoto(supA, mA, Buffer.concat([Buffer.from([0xff, 0xd8]), app0(`JFIF${S}-99`), Buffer.from([0xff, 0xda, 0x00, 0x02, 0x11, 0xff, 0xd9])]))).rejects.toThrow(/en fazla 8/);
    const pid = (await eng.listPhotos(mA))[0].id;
    await expect(eng.deletePhoto(supB, pid)).rejects.toThrow(repo.AuthzError);
    await eng.deletePhoto(supA, pid);
  });

  it("makine yönetimi ve takvim bloğu yetkisi", async () => {
    await expect(eng.updateMachine(supB, mA, { title: "ele geçir" })).rejects.toThrow(repo.AuthzError);
    await eng.updateMachine(supA, mA, { title: "Yeni başlık", dailyRateKurus: null });
    const own = await eng.getOwnMachine(supA, mA);
    expect(own.m.title).toBe("Yeni başlık"); expect(own.m.daily_rate_kurus).toBeNull();
    await repo.blockAvailability(supA, mA, new Date("2027-10-01"), new Date("2027-10-03"), "bakim");
    const b = (await eng.getOwnMachine(supA, mA)).blocks[0];
    await expect(eng.deleteBlock(supB, b.id)).rejects.toThrow(repo.AuthzError);
    await eng.deleteBlock(supA, b.id);
    await expect(eng.getOwnMachine(supB, mA)).rejects.toThrow(repo.AuthzError);
  });
});
