// Yerel/test yönetici hesabı: node scripts/create-admin.mjs <eposta>  (kullanıcı önce /kayit ile kaydolmalı)
import pg from "pg";
const email = process.argv[2];
if (!email || !process.env.DATABASE_URL) { console.error("Kullanım: DATABASE_URL=... node scripts/create-admin.mjs eposta"); process.exit(1); }
const c = new pg.Client({ connectionString: process.env.DATABASE_URL }); await c.connect();
const r = await c.query("UPDATE users SET is_admin=true WHERE email=lower($1) RETURNING id", [email]);
console.log(r.rowCount ? `yönetici yapıldı: ${email}` : "kullanıcı bulunamadı"); await c.end();
