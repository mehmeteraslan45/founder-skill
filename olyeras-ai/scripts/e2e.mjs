// Tarayıcı uçtan uca testi (Playwright). BASE_URL çalışan uygulama, DATABASE_URL test DB'si olmalı.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // önceden kurulu Playwright
import { execFileSync } from "node:child_process";
import { createHmac } from "node:crypto";
import { writeFileSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import path from "node:path";
const b32d = (str) => { const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; let bits = 0, val = 0; const out = [];
  for (const ch of str.replace(/[^A-Z2-7]/g, "")) { val = (val << 5) | A.indexOf(ch); bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } } return Buffer.from(out); };
const totp = (secret, offset = 0) => { const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000) + offset));
  const h = createHmac("sha1", b32d(secret)).update(msg).digest(); const o = h[h.length - 1] & 15;
  return String((((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, "0"); };
const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3100";
const S = Date.now(); const pw = "e2e-sifre-123456";
const browser = await chromium.launch();
const fail = (m) => { console.error("E2E HATA:", m); process.exit(1); };
const SHOT_DIR = process.env.SHOT_DIR; // ayarlanırsa önizleme ekran görüntüleri alınır
let shotNo = 0;
const scrollAll = async (p) => { await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); }); await p.waitForTimeout(800); };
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
// 0) Kurumsal site: TR/EN, menü, sayfalar, dürüst durum etiketleri, iletişim
const v0 = await (await browser.newContext(ctxOpts)).newPage();
await v0.goto(BASE); await v0.waitForSelector("h1:has-text('Yapay zekâ ile')"); await v0.waitForSelector("text=Çözüm Üret. Kolaylaştır. Geliştir. Fark Yarat.");
if ((await v0.locator("html").getAttribute("lang")) !== "tr") fail("TR sayfa lang");
if (!(await v0.content()).includes("mailto:info@olyeras.com")) fail("iletişim e-postası yok");
await scrollAll(v0); await shot(v0, "kurumsal-ana-sayfa");
const menu = [["Teknolojilerimiz", "/teknolojiler", "Teknolojilerimiz"], ["Projelerimiz", "/projeler", "Projelerimiz"], ["Ar-Ge ve İnovasyon", "/ar-ge", "Ar-Ge ve İnovasyon"], ["Hakkımızda", "/hakkimizda", "Misyonumuz"], ["İletişim", "/iletisim", "info@olyeras.com"]];
for (const [label, path, expectText] of menu) {
  await v0.click(`header nav ul >> text=${label}`); await v0.waitForURL(`**${path}`); await v0.waitForSelector(`text=${expectText}`);
}
await v0.goto(`${BASE}/projeler`); await v0.click("a:has-text('OLYERAS AI İnşaat ve Satınalma Platformu')"); await v0.waitForURL("**/projeler/insaat-ve-satinalma");
if ((await v0.locator("text=Yol haritasında").count()) < 3) fail("proje modül durum etiketleri eksik");
await scrollAll(v0); await shot(v0, "proje-insaat");
await v0.click("a[aria-label='English']"); await v0.waitForURL("**/en/projects/construction-and-procurement");
if ((await v0.locator("html").getAttribute("lang")) !== "en") fail("EN sayfa lang");
await v0.goto(`${BASE}/en`); await v0.waitForSelector("text=Solve. Simplify. Develop. Make a Difference.");
await scrollAll(v0); await shot(v0, "kurumsal-en");
await v0.goto(`${BASE}/hakkimizda`); await scrollAll(v0); await shot(v0, "hakkimizda");
const csp = (await (await fetch(`${BASE}/`)).headers.get("content-security-policy")) ?? ""; if (!csp.includes("frame-ancestors 'none'")) fail("CSP başlığı yok");
const c = await register(cCtx, "musteri", "insaat");
await c.goto(`${BASE}/kiralama`);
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
await s.selectOption("#m-cat", { label: "Mini Ekskavatör" }); await s.fill("#m-title", "Operatörlü 3,5 ton mini ekskavatör, kırıcı ataşmanlı");
await s.fill("#m-brand", "TESTMARKA"); await s.fill("#m-model", "MX35"); await s.fill("#m-year", "2020"); await s.fill("#m-cap", "3,5".replace(",", ".")); await s.fill("#m-unit", "ton");
await s.fill("#m-rate", "9.000"); await s.fill("#m-nb", "Altınkum"); await s.fill("#m-desc", "Dar sokak ve villa temeli için uygun. Kırıcı ataşmanı mevcut.");
await s.click("button:has-text('Makine ekle')"); await s.waitForSelector("text=Makine eklendi.");
// Gerçek JPEG üret (bir sayfanın ekran görüntüsü) ve yükle
const imgDir = mkdtempSync(path.join(tmpdir(), "oai-img-")); const gen = await browser.newPage({ viewport: { width: 800, height: 600 } });
await gen.setContent(`<div style="width:800px;height:600px;background:linear-gradient(135deg,#f5a524,#0b1f33);display:grid;place-items:center;font:700 64px sans-serif;color:#fff">MX35</div>`);
const jpg = path.join(imgDir, "makine.jpg"); writeFileSync(jpg, await gen.screenshot({ type: "jpeg", quality: 80 })); await gen.close();
await s.click("a:has-text('Yönet')"); await s.waitForSelector("h2:has-text('Fotoğraflar')");
await s.setInputFiles("#photo", jpg); await s.click("button:has-text('Yükle')"); await s.waitForSelector("text=Fotoğraf eklendi");
const bad = path.join(imgDir, "sahte.jpg"); writeFileSync(bad, "<svg onload=alert(1)></svg>");
await s.setInputFiles("#photo", bad); await s.click("button:has-text('Yükle')"); await s.waitForSelector("text=Yalnız JPEG, PNG veya WEBP");
await s.fill("#b-f", new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10)); await s.fill("#b-t", new Date(Date.now() + 21 * 864e5).toISOString().slice(0, 10));
await s.click("button:has-text('Günleri kapat')"); await s.waitForSelector("text=Takvime eklendi.");
await shot(s, "panel-makine-yonet");
await s.goto(`${BASE}/panel`);
await s.goto(reqUrl);
if (!(await s.content()).includes("Gizli")) fail("müşteri adı tedarikçiye açık");
await s.selectOption("#o-m", { index: 1 }); await s.fill("#o-p", "45.000"); await s.check("input[name=includesFuel]");
await s.click("button:has-text('Teklif ver')"); await s.waitForSelector("text=Teklifiniz iletildi.");
await shot(s, "tedarikci-teklif-verdi");
// --- Katalog akışı (giriş yapmamış ziyaretçi + müşteri) ---
const v = await (await browser.newContext(ctxOpts)).newPage();
await v.goto(`${BASE}/makineler`); await v.waitForSelector("text=Operatörlü 3,5 ton mini ekskavatör");
if ((await v.content()).match(/05\d{2}[ ]?\d{3}/)) fail("katalogda telefon görünüyor");
await v.selectOption("#f-o", "0"); await v.click("button:has-text('Filtrele')"); await v.waitForSelector("text=Bu kriterlere uygun makine bulunamadı.");
await v.goto(`${BASE}/makineler/kategori/mini_ekskavator`); await v.waitForSelector("h1:has-text('Kiralık Mini Ekskavatör')");
await shot(v, "katalog-kategori");
await v.click("a:has-text('Operatörlü 3,5 ton mini ekskavatör')"); await v.waitForSelector("text=Müsaitlik (önümüzdeki 5 hafta)");
await shot(v, "makine-detay");
await v.click("a:has-text('TEST hafriyat Ltd')"); await v.waitForSelector("h2:has-text('Filo')"); await shot(v, "firma-profili");
// Müşteri: aramayı kaydet, favoriye ekle
await c.goto(`${BASE}/makineler/kategori/mini_ekskavator`); await c.click("button:has-text('Aramayı kaydet')"); await c.waitForSelector("text=Arama kaydedildi.");
await c.click("a:has-text('Operatörlü 3,5 ton mini ekskavatör')"); await c.click("button:has-text('Favorilere ekle')"); await c.waitForSelector("text=★ Favorilerde");
if (!(await c.locator("img[alt*='fotoğrafı']").count())) fail("makine fotoğrafı görünmüyor");
await shot(c, "makine-detay-fotograf-favori");
await c.goto(`${BASE}/favoriler`); await c.waitForSelector("text=Favorilerim (1)");
// Müşteri makine sayfasından yalnız bu firmaya özel talep açar
await c.goto(`${BASE}/makineler/kategori/mini_ekskavator`); await c.click("a:has-text('Operatörlü 3,5 ton mini ekskavatör')");
await c.fill("#r-d", "2"); await c.fill("#r-t", "Havuz kazısı"); await c.uncheck("input[name=broadcast]");
await c.click("button:has-text('Bu makine için teklif iste')"); await c.waitForURL(/\/talep\/\d+/);
const targetedUrl = c.url();
await s.goto(`${BASE}/panel`); await s.waitForSelector("text=size özel");
await s.goto(reqUrl); await s.click("button:has-text('Müşteriye soru sor')"); await s.fill("#msg", "Merhaba, zemin kayalık mı? Beni 0532 444 55 66 numaradan arayın."); await s.click("button:has-text('Gönder')");
await s.waitForSelector("text=İletişim bilgileri teklif kabulüne kadar gizlendi.");
if ((await s.content()).includes("0532 444 55 66")) fail("mesajda telefon maskelenmedi");

// İkinci tedarikçi: yakıt hariç, daha pahalı teklif (karşılaştırma için)
const s2 = await register(s2Ctx, "tedarikci", "nakliye");
const r404t = await s2.goto(targetedUrl); if (r404t.status() !== 404) fail("hedefli talep başka firmaya açık");
await s2.goto(reqUrl); await s2.fill("#o-p", "52.000"); await s2.fill("#o-l", "2"); await s2.fill("#o-t", "30");
await s2.click("button:has-text('Teklif ver')"); await s2.locator("p[role=alert]").or(s2.getByText("Teklifiniz iletildi.")).first().waitFor({ timeout: 15000 }).catch(async () => { await s2.screenshot({ path: "/tmp/s2.png", fullPage: true }); fail("2. teklif yanıtı yok"); }); const al = await s2.locator("p[role=alert]").allTextContents(); if (al.length) fail("2. teklif: " + al.join(" / "));
// 3) Müşteri karşılaştırır ve kabul eder
await c.goto(`${BASE}/panel`); await c.waitForSelector("text=okunmamış mesajınız var");
await c.goto(reqUrl); await c.waitForSelector("text=45.000,00 TL"); await c.waitForSelector("text=52.000,00 TL");
await c.click("a:has-text('Tedarikçi')"); await c.waitForSelector("text=zemin kayalık mı?");
await c.fill("#msg", "Hayır, kumlu zemin. Sabah 8'de başlanabilir."); await c.click("button:has-text('Gönder')"); await c.waitForSelector("text=Sabah 8'de");
await shot(c, "talep-mesajlasma");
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
await c.goto(`${BASE}/hesap`); await c.click("button:has-text('Kurulumu başlat')");
const secret = (await c.locator("[aria-label='Gizli anahtar']").innerText()).replace(/\s/g, "");
await c.fill("#ccode", totp(secret)); await c.click("button:has-text('Etkinleştir')"); await c.waitForSelector("text=İki aşamalı doğrulama açıldı.");
await shot(c, "hesap-2fa");
await c.click("button:has-text('Çıkış')"); await c.goto(`${BASE}/giris`);
await c.fill("#email", `insaat-${S}@test.local`); await c.fill("#password", pw); await c.click("button:has-text('Giriş yap')");
await c.waitForURL("**/giris/dogrulama**");
const blocked = await (await cCtx.newPage()).goto(`${BASE}/admin`); if (!blocked.url().includes("/giris")) fail("kodsuz oturum yönetici paneline girdi");
await c.fill("#code", "000000"); await c.click("button:has-text('Doğrula')"); await c.waitForSelector("text=Kod hatalı");
await c.fill("#code", totp(secret, 1)); await c.click("button:has-text('Doğrula')"); await c.waitForURL("**/panel");
await c.setViewportSize({ width: 390, height: 844 });
for (const path of ["/en", "/kiralama", "/teknolojiler", "/projeler/insaat-ve-satinalma", "/hakkimizda", "/iletisim"]) { await c.goto(BASE + path); if (await c.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) fail(`mobilde yatay taşma: ${path}`); }
await c.goto(BASE); await c.click("summary[aria-label='Menü']"); await c.click("details >> text=Hakkımızda"); await c.waitForURL("**/hakkimizda");
await c.goto(BASE); await scrollAll(c);
const overflow = await c.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
if (overflow) {
  const off = await c.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1)
    .slice(0, 5).map((e) => `${e.tagName}.${String(e.className).slice(0, 60)} r=${Math.round(e.getBoundingClientRect().right)}`));
  fail("mobilde yatay taşma var: " + off.join(" | "));
}
await shot(c, "mobil-ana-sayfa");
for (const path of ["/makineler", "/makineler/kategori/mini_ekskavator"]) {
  await c.goto(BASE + path);
  if (await c.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) fail(`mobilde yatay taşma: ${path}`);
}
await c.click("a:has-text('Operatörlü 3,5 ton mini ekskavatör')"); await c.waitForSelector("text=Müsaitlik");
if (await c.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) fail("mobilde yatay taşma: makine detay");
await shot(c, "mobil-makine-detay");
const h = await (await fetch(`${BASE}/api/health`)).json(); if (!h.db) fail("health db yok");
console.log("E2E TAMAM: kayıt → YZ talep → makine → teklif → karşılaştırma → kabul → komisyon → yönetici → mobil");
await browser.close();
