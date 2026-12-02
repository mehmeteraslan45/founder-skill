// Tarayıcı uçtan uca testi (Playwright). BASE_URL çalışan uygulama, DATABASE_URL test DB'si olmalı.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // önceden kurulu Playwright
import { execFileSync } from "node:child_process";
const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3100";
const S = Date.now(); const pw = "e2e-sifre-123456";
const browser = await chromium.launch();
const fail = (m) => { console.error("E2E HATA:", m); process.exit(1); };
async function register(ctx, kind, name) {
  const p = await ctx.newPage();
  await p.goto(`${BASE}/kayit`);
  await p.fill("#legalName", `TEST ${name} Ltd`); await p.selectOption("#kind", kind);
  await p.fill("#fullName", name); await p.fill("#email", `${name}-${S}@test.local`); await p.fill("#password", pw);
  await p.check("input[name=kvkkAck]"); await p.click("button:has-text('Kaydı tamamla')");
  await p.waitForURL("**/panel"); return p;
}
const cCtx = await browser.newContext(); const sCtx = await browser.newContext();
// 1) Müşteri kaydı + YZ ile talep
const c = await register(cCtx, "musteri", "insaat");
await c.goto(BASE);
await c.fill("#raw", "Yarın Altınkum'da 3 gün operatörlü mini ekskavatör lazım, tel 0532 111 22 33");
await c.click("button:has-text('Formu otomatik doldur')");
await c.waitForSelector("text=Güven: %");
if ((await c.inputValue("#durationDays")) !== "3") fail("YZ süreyi doldurmadı");
if (!(await c.inputValue("#locationText")).includes("Altınkum")) fail("YZ konumu doldurmadı");
await c.fill("#description", "Villa temeli, dar sokak erişimi");
await c.click("button:has-text('Teklif topla')"); await c.waitForURL(/\/talep\/\d+/);
const reqUrl = c.url(); console.log("talep oluştu:", reqUrl);
// 2) Tedarikçi kaydı, makine, teklif
const s = await register(sCtx, "tedarikci", "hafriyat");
await s.selectOption("#m-cat", { label: "Mini Ekskavatör" }); await s.fill("#m-brand", "TESTMARKA"); await s.fill("#m-year", "2020");
await s.click("button:has-text('Makine ekle')"); await s.waitForSelector("text=Makine eklendi.");
await s.goto(reqUrl);
if (!(await s.content()).includes("Gizli")) fail("müşteri adı tedarikçiye açık");
await s.selectOption("#o-m", { index: 1 }); await s.fill("#o-p", "45.000"); await s.check("input[name=includesFuel]");
await s.click("button:has-text('Teklif ver')"); await s.waitForSelector("text=Teklifiniz iletildi.");
// 3) Müşteri karşılaştırır ve kabul eder
await c.reload(); await c.waitForSelector("text=45.000,00 TL");
await c.click("button:has-text('Bu teklifi kabul et')"); await c.waitForSelector("text=Teklif kabul edildi.");
if (!(await c.content()).includes("TEST hafriyat Ltd")) fail("kabul sonrası tedarikçi adı görünmüyor");
// 4) Yönetici paneli: yetkisiz erişim kapalı, yönetici görür
const r404 = await (await cCtx.newPage()).goto(`${BASE}/admin`); if (r404.status() !== 404) fail("admin yetkisiz açık");
execFileSync("node", ["scripts/create-admin.mjs", `insaat-${S}@test.local`], { stdio: "inherit" });
await c.goto(`${BASE}/admin`); await c.waitForSelector("text=Komisyon tahakkuku");
if (!(await c.content()).includes("2.250,00 TL")) fail("komisyon %5 = 2.250 TL görünmüyor");
await c.setViewportSize({ width: 390, height: 844 }); await c.goto(BASE);
const overflow = await c.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
if (overflow) fail("mobilde yatay taşma var");
await c.screenshot({ path: process.env.SHOT ?? "/tmp/oai-home-mobile.png", fullPage: true });
const h = await (await fetch(`${BASE}/api/health`)).json(); if (!h.db) fail("health db yok");
console.log("E2E TAMAM: kayıt → YZ talep → makine → teklif → karşılaştırma → kabul → komisyon → yönetici → mobil");
await browser.close();
