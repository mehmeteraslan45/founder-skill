// Tarayıcı uçtan uca testi (Playwright). BASE_URL çalışan uygulama, DATABASE_URL test DB'si olmalı.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // önceden kurulu Playwright
import { execFileSync } from "node:child_process";
const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3100";
const S = Date.now(); const pw = "e2e-sifre-123456";
const browser = await chromium.launch();
const fail = (m) => { console.error("E2E HATA:", m); process.exit(1); };
const SHOT_DIR = process.env.SHOT_DIR; // ayarlanırsa önizleme ekran görüntüleri alınır
let shotNo = 0;
const shot = async (p, name) => { if (SHOT_DIR) await p.screenshot({ path: `${SHOT_DIR}/${String(++shotNo).padStart(2, "0")}-${name}.png`, fullPage: true }); };
const ctxOpts = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: SHOT_DIR ? 2 : 1, locale: "tr-TR" };
async function register(ctx, kind, name) {
  const p = await ctx.newPage();
  await p.goto(`${BASE}/kayit`);
  await p.fill("#legalName", `TEST ${name} Ltd`); await p.selectOption("#kind", kind);
  await p.fill("#fullName", name); await p.fill("#email", `${name}-${S}@test.local`); await p.fill("#password", pw);
  await p.check("input[name=kvkkAck]"); await p.click("button:has-text('Kaydı tamamla')");
  await p.waitForURL("**/panel"); return p;
}
const cCtx = await browser.newContext(ctxOpts); const sCtx = await browser.newContext(ctxOpts); const s2Ctx = await browser.newContext(ctxOpts);
// 1) Müşteri kaydı + YZ ile talep
const c = await register(cCtx, "musteri", "insaat");
await c.goto(BASE);
await c.fill("#raw", "Yarın Altınkum'da 3 gün operatörlü mini ekskavatör lazım, tel 0532 111 22 33");
await c.click("button:has-text('Formu otomatik doldur')");
await c.waitForSelector("text=Güven: %");
await c.fill("#description", "Villa temeli, dar sokak erişimi");
await shot(c, "ana-sayfa-yz-talep");
if ((await c.inputValue("#durationDays")) !== "3") fail("YZ süreyi doldurmadı");
if (!(await c.inputValue("#locationText")).includes("Altınkum")) fail("YZ konumu doldurmadı");
const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
if ((await c.inputValue("#startDate")) !== tomorrow) fail("YZ 'yarın' ipucunu tarihe çevirmedi");
await c.click("button:has-text('Teklif topla')"); await c.waitForURL(/\/talep\/\d+/);
const reqUrl = c.url(); console.log("talep oluştu:", reqUrl);
// 2) Tedarikçi kaydı, makine, teklif
const s = await register(sCtx, "tedarikci", "hafriyat");
await shot(s, "tedarikci-panel-bos");
await s.selectOption("#m-cat", { label: "Mini Ekskavatör" }); await s.fill("#m-brand", "TESTMARKA"); await s.fill("#m-year", "2020");
await s.click("button:has-text('Makine ekle')"); await s.waitForSelector("text=Makine eklendi.");
await s.goto(reqUrl);
if (!(await s.content()).includes("Gizli")) fail("müşteri adı tedarikçiye açık");
await s.selectOption("#o-m", { index: 1 }); await s.fill("#o-p", "45.000"); await s.check("input[name=includesFuel]");
await s.click("button:has-text('Teklif ver')"); await s.waitForSelector("text=Teklifiniz iletildi.");
await shot(s, "tedarikci-teklif-verdi");
// İkinci tedarikçi: yakıt hariç, daha pahalı teklif (karşılaştırma için)
const s2 = await register(s2Ctx, "tedarikci", "nakliye");
await s2.goto(reqUrl); await s2.fill("#o-p", "52.000"); await s2.fill("#o-l", "2"); await s2.fill("#o-t", "30");
await s2.click("button:has-text('Teklif ver')"); await s2.locator("p[role=alert]").or(s2.getByText("Teklifiniz iletildi.")).first().waitFor({ timeout: 15000 }).catch(async () => { await s2.screenshot({ path: "/tmp/s2.png", fullPage: true }); fail("2. teklif yanıtı yok"); }); const al = await s2.locator("p[role=alert]").allTextContents(); if (al.length) fail("2. teklif: " + al.join(" / "));
// 3) Müşteri karşılaştırır ve kabul eder
await c.reload(); await c.waitForSelector("text=45.000,00 TL"); await c.waitForSelector("text=52.000,00 TL");
await shot(c, "musteri-teklif-karsilastirma");
await c.locator("button:has-text('Bu teklifi kabul et')").first().click(); await c.waitForSelector("text=Teklif kabul edildi.");
await shot(c, "musteri-teklif-kabul");
if (!(await c.content()).includes("TEST hafriyat Ltd")) fail("kabul sonrası tedarikçi adı görünmüyor");
// 4) Yönetici paneli: yetkisiz erişim kapalı, yönetici görür
const r404 = await (await cCtx.newPage()).goto(`${BASE}/admin`); if (r404.status() !== 404) fail("admin yetkisiz açık");
execFileSync("node", ["scripts/create-admin.mjs", `insaat-${S}@test.local`], { stdio: "inherit" });
await c.goto(`${BASE}/admin`); await c.waitForSelector("text=Komisyon tahakkuku");
await shot(c, "yonetici-paneli");
if (!(await c.content()).includes("2.250,00 TL")) fail("komisyon %5 = 2.250 TL görünmüyor");
await c.setViewportSize({ width: 390, height: 844 }); await c.goto(BASE);
const overflow = await c.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
if (overflow) fail("mobilde yatay taşma var");
await shot(c, "mobil-ana-sayfa");
const h = await (await fetch(`${BASE}/api/health`)).json(); if (!h.db) fail("health db yok");
console.log("E2E TAMAM: kayıt → YZ talep → makine → teklif → karşılaştırma → kabul → komisyon → yönetici → mobil");
await browser.close();
