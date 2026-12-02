// Veri erişimi. Firma izolasyonu burada uygulanır: her sorgu oturumdaki firmaya göre kapsamlanır.
import type { PoolClient } from "pg";
import { getPool, tx } from "./pool";
import { hashPassword, verifyPassword, newSessionToken, sha256, SESSION_DAYS } from "../auth";
import { newTotpSecret, verifyTotp, encryptSecret, decryptSecret, otpauthUri } from "../security/totp";
import { calcCommission } from "../domain/money";
import { assertTransition, type RequestStatus } from "../domain/status";

export class AuthzError extends Error { constructor(m = "Bu kayda erişim yetkiniz yok") { super(m); } }

export interface SessionUser { id: number; fullName: string; email: string; isAdmin: boolean; companyId: number | null; companyKind: string | null; companyName: string | null }

export async function registerCompany(input: {
  legalName: string; taxNo?: string; kind: "musteri" | "tedarikci" | "her_ikisi"; sector?: string;
  district?: string; fullName: string; email: string; phone?: string; password: string; kvkkAck: boolean; marketingOptIn?: boolean;
}): Promise<{ userId: number; companyId: number }> {
  if (!input.kvkkAck) throw new Error("KVKK aydınlatma metni onaylanmalı");
  return tx(null, async (c) => {
    const u = await c.query(
      `INSERT INTO users(email, phone, full_name, password_hash, kvkk_ack_at, marketing_opt_in)
       VALUES (lower($1), $2, $3, $4, now(), $5) RETURNING id`,
      [input.email, input.phone ?? null, input.fullName, hashPassword(input.password), !!input.marketingOptIn]);
    const co = await c.query(
      `INSERT INTO companies(legal_name, tax_no, kind, sector, district) VALUES ($1,$2,$3,$4,coalesce($5,'Didim')) RETURNING id`,
      [input.legalName, input.taxNo || null, input.kind, input.sector ?? null, input.district || null]);
    await c.query(`INSERT INTO company_members(company_id,user_id,role) VALUES ($1,$2,'sahip')`, [co.rows[0].id, u.rows[0].id]);
    return { userId: Number(u.rows[0].id), companyId: Number(co.rows[0].id) };
  });
}

// Kullanıcı yoksa da aynı maliyette doğrulama yap (zamanlama ile e-posta keşfini zorlaştırır)
const DUMMY_HASH = hashPassword("zamanlama-dengeleme-sifresi");

/** 2FA açıksa oturum "mfa_pending" açılır; kod doğrulanana kadar kullanıcı oturumu sayılmaz. */
export async function login(email: string, password: string): Promise<{ token: string; userId: number; mfa: boolean } | null> {
  const r = await getPool().query(`SELECT id, password_hash, totp_enabled_at FROM users WHERE email = lower($1)`, [email]);
  if (!r.rowCount) { verifyPassword(password, DUMMY_HASH); return null; }
  if (!verifyPassword(password, r.rows[0].password_hash)) return null;
  const mfa = !!r.rows[0].totp_enabled_at;
  const { token, hash } = newSessionToken();
  await getPool().query(`INSERT INTO sessions(token_hash,user_id,expires_at,mfa_pending) VALUES ($1,$2, now() + ($3 || ' days')::interval, $4)`,
    [hash, r.rows[0].id, mfa ? "0.0035" : String(SESSION_DAYS), mfa]); // bekleyen oturum ≈5 dk
  return { token, userId: Number(r.rows[0].id), mfa };
}

async function consumeTotp(userId: number, encSecret: string, code: string): Promise<boolean> {
  const step = verifyTotp(decryptSecret(encSecret), code.replace(/\s/g, ""));
  if (step === null) return false;
  const ins = await getPool().query(`INSERT INTO totp_used(user_id, step) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [userId, step]);
  await getPool().query(`DELETE FROM totp_used WHERE user_id=$1 AND step < $2`, [userId, step - 10]);
  return !!ins.rowCount; // aynı kod ikinci kez kullanılamaz
}

/** Bekleyen oturumu kodla tamamlar: eski token silinir, yeni tam oturum verilir (oturum sabitleme önlemi). */
export async function completeMfa(pendingToken: string, code: string): Promise<{ token: string } | null> {
  const r = await getPool().query(`SELECT s.user_id, u.totp_secret FROM sessions s JOIN users u ON u.id=s.user_id
                                   WHERE s.token_hash=$1 AND s.mfa_pending AND s.expires_at > now()`, [sha256(pendingToken)]);
  if (!r.rowCount || !r.rows[0].totp_secret) return null;
  if (!(await consumeTotp(Number(r.rows[0].user_id), r.rows[0].totp_secret, code))) return null;
  await getPool().query(`DELETE FROM sessions WHERE token_hash=$1`, [sha256(pendingToken)]);
  const { token, hash } = newSessionToken();
  await getPool().query(`INSERT INTO sessions(token_hash,user_id,expires_at) VALUES ($1,$2, now() + ($3 || ' days')::interval)`, [hash, r.rows[0].user_id, String(SESSION_DAYS)]);
  return { token };
}
export async function hasPendingMfa(token: string | undefined) {
  if (!token) return false;
  return !!(await getPool().query(`SELECT 1 FROM sessions WHERE token_hash=$1 AND mfa_pending AND expires_at > now()`, [sha256(token)])).rowCount;
}
/** Kurulum: yeni secret üretir (henüz etkin değil). */
export async function beginTotpSetup(u: SessionUser) {
  const secret = newTotpSecret();
  await getPool().query(`UPDATE users SET totp_secret=$2, totp_enabled_at=NULL WHERE id=$1 AND totp_enabled_at IS NULL`, [u.id, encryptSecret(secret)]);
  return { secret, uri: otpauthUri(secret, u.email) };
}
export async function confirmTotpSetup(u: SessionUser, code: string) {
  const r = await getPool().query(`SELECT totp_secret, totp_enabled_at FROM users WHERE id=$1`, [u.id]);
  if (!r.rows[0]?.totp_secret || r.rows[0].totp_enabled_at) return false;
  if (!(await consumeTotp(u.id, r.rows[0].totp_secret, code))) return false;
  await getPool().query(`UPDATE users SET totp_enabled_at=now() WHERE id=$1`, [u.id]);
  await getPool().query(`DELETE FROM sessions WHERE user_id=$1 AND mfa_pending`, [u.id]);
  return true;
}
export async function disableTotp(u: SessionUser, code: string) {
  const r = await getPool().query(`SELECT totp_secret, totp_enabled_at FROM users WHERE id=$1`, [u.id]);
  if (!r.rows[0]?.totp_enabled_at || !(await consumeTotp(u.id, r.rows[0].totp_secret, code))) return false;
  await getPool().query(`UPDATE users SET totp_secret=NULL, totp_enabled_at=NULL WHERE id=$1`, [u.id]);
  return true;
}
export async function totpEnabled(u: SessionUser) {
  return !!(await getPool().query(`SELECT 1 FROM users WHERE id=$1 AND totp_enabled_at IS NOT NULL`, [u.id])).rowCount;
}
export async function logout(token: string) { await getPool().query(`DELETE FROM sessions WHERE token_hash=$1`, [sha256(token)]); }

export async function userFromToken(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  const r = await getPool().query(
    `SELECT u.id, u.full_name, u.email, u.is_admin, c.id AS company_id, c.kind, c.legal_name
       FROM sessions s JOIN users u ON u.id = s.user_id
       LEFT JOIN company_members m ON m.user_id = u.id
       LEFT JOIN companies c ON c.id = m.company_id
      WHERE s.token_hash = $1 AND s.expires_at > now() AND NOT s.mfa_pending LIMIT 1`, [sha256(token)]);
  if (!r.rowCount) return null;
  const x = r.rows[0];
  return { id: Number(x.id), fullName: x.full_name, email: x.email, isAdmin: x.is_admin,
    companyId: x.company_id ? Number(x.company_id) : null, companyKind: x.kind, companyName: x.legal_name };
}

export async function listCategories() {
  return (await getPool().query(`SELECT id, slug, name FROM machine_categories ORDER BY name`)).rows as { id: number; slug: string; name: string }[];
}

export async function addMachine(u: SessionUser, m: { categoryId: number; brand?: string; model?: string; year?: number;
  capacityValue?: number; capacityUnit?: string; withOperator: boolean; dailyRateKurus?: bigint | null;
  title?: string; description?: string; district?: string; neighborhood?: string; publicListing?: boolean }) {
  if (!u.companyId || u.companyKind === "musteri") throw new AuthzError("Makine yalnız tedarikçi firmalarca eklenebilir");
  const r = await getPool().query(
    `INSERT INTO machines(company_id, category_id, brand, model, year, capacity_value, capacity_unit, with_operator, daily_rate_kurus,
       title, description, district, neighborhood, public_listing)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,coalesce(nullif($12,''),'Didim'),$13,$14) RETURNING id`,
    [u.companyId, m.categoryId, m.brand ?? null, m.model ?? null, m.year ?? null, m.capacityValue ?? null, m.capacityUnit ?? null,
     m.withOperator, m.dailyRateKurus?.toString() ?? null, m.title || null, m.description || null, m.district ?? "", m.neighborhood || null,
     m.publicListing ?? true]);
  return Number(r.rows[0].id);
}

export async function myMachines(u: SessionUser) {
  if (!u.companyId) return [];
  return (await getPool().query(
    `SELECT m.id, c.name AS category, m.brand, m.model, m.year, m.with_operator, m.daily_rate_kurus, m.active
       FROM machines m JOIN machine_categories c ON c.id=m.category_id WHERE m.company_id=$1 ORDER BY m.id DESC`, [u.companyId])).rows;
}

export async function blockAvailability(u: SessionUser, machineId: number, from: Date, to: Date, reason: "bakim" | "dis_is" | "diger") {
  await assertOwnsMachine(u, machineId);
  await getPool().query(`INSERT INTO availability_blocks(machine_id, period, reason) VALUES ($1, tstzrange($2,$3,'[)'), $4)`, [machineId, from, to, reason]);
}

/** Bir makine verilen aralıkta müsait mi? (bloklar + aktif rezervasyonlar) */
export async function isMachineAvailable(machineId: number, from: Date, to: Date, c?: PoolClient): Promise<boolean> {
  const q = c ?? getPool();
  const r = await q.query(
    `SELECT NOT EXISTS (SELECT 1 FROM availability_blocks WHERE machine_id=$1 AND period && tstzrange($2,$3,'[)'))
        AND NOT EXISTS (SELECT 1 FROM reservations WHERE machine_id=$1 AND status IN ('onayli','aktif') AND period && tstzrange($2,$3,'[)')) AS ok`,
    [machineId, from, to]);
  return r.rows[0].ok;
}

async function assertOwnsMachine(u: SessionUser, machineId: number, c?: PoolClient) {
  const r = await (c ?? getPool()).query(`SELECT 1 FROM machines WHERE id=$1 AND company_id=$2`, [machineId, u.companyId]);
  if (!r.rowCount) throw new AuthzError("Makine firmanıza ait değil");
}

export async function createRequest(u: SessionUser, r: { type: "kiralama" | "hafriyat" | "nakliye"; categoryId?: number | null;
  locationText: string; startDate: string; durationDays?: number | null; volumeM3?: number | null; dumpSite?: string | null;
  withOperator: boolean; description: string; rawText?: string | null; aiParsed?: boolean;
  targetMachineId?: number | null; broadcast?: boolean }) {
  if (!u.companyId) throw new AuthzError("Talep için firma hesabı gerekli");
  return tx(u.id, async (c) => {
    let categoryId = r.categoryId ?? null, targetCompanyId: number | null = null;
    if (r.targetMachineId) {
      const m = await c.query(`SELECT company_id, category_id FROM machines WHERE id=$1 AND active AND public_listing`, [r.targetMachineId]);
      if (!m.rowCount) throw new Error("Makine bulunamadı veya yayında değil");
      targetCompanyId = Number(m.rows[0].company_id);
      if (targetCompanyId === u.companyId) throw new AuthzError("Kendi makinenize talep açamazsınız");
      categoryId = m.rows[0].category_id;
    }
    const res = await c.query(
      `INSERT INTO requests(customer_company_id, created_by, type, category_id, location_text, start_date, duration_days, volume_m3,
         dump_site_text, with_operator, description, raw_text, ai_parsed, offer_deadline, target_machine_id, target_company_id, broadcast)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, now() + interval '48 hours', $14, $15, $16) RETURNING id`,
      [u.companyId, u.id, r.type, categoryId, r.locationText, r.startDate, r.durationDays ?? null, r.volumeM3 ?? null,
       r.dumpSite ?? null, r.withOperator, r.description, r.rawText ?? null, !!r.aiParsed,
       r.targetMachineId ?? null, targetCompanyId, targetCompanyId ? (r.broadcast ?? true) : true]);
    return Number(res.rows[0].id);
  });
}

/** Talep görünürlüğü: sahibi, admin veya (açık talepler için) tedarikçiler. */
export async function getRequest(u: SessionUser, id: number) {
  const r = await getPool().query(
    `SELECT r.*, c.name AS category_name, co.legal_name AS customer_name
       FROM requests r LEFT JOIN machine_categories c ON c.id=r.category_id JOIN companies co ON co.id=r.customer_company_id
      WHERE r.id=$1`, [id]);
  if (!r.rowCount) return null;
  const row = r.rows[0];
  const isOwner = Number(row.customer_company_id) === u.companyId;
  const isSupplier = u.companyKind === "tedarikci" || u.companyKind === "her_ikisi";
  const targetedAway = !row.broadcast && Number(row.target_company_id) !== u.companyId;
  if (!(isOwner || u.isAdmin || (isSupplier && !targetedAway && ["acik", "teklif_toplaniyor"].includes(row.status)))) throw new AuthzError();
  // Tedarikçi, müşterinin firma adını teklif kabul edilene kadar görmez (platform dışı anlaşmayı azaltır)
  if (!isOwner && !u.isAdmin) row.customer_name = "Gizli (teklif kabulünde paylaşılır)";
  return { ...row, isOwner };
}

export async function listMyRequests(u: SessionUser) {
  if (!u.companyId) return [];
  return (await getPool().query(
    `SELECT r.id, r.type, r.status, r.location_text, r.start_date, r.created_at,
            (SELECT count(*) FROM offers o WHERE o.request_id=r.id AND o.status<>'geri_cekildi')::int AS offer_count
       FROM requests r WHERE r.customer_company_id=$1 ORDER BY r.id DESC`, [u.companyId])).rows;
}

export async function listOpenRequestsForSupplier(u: SessionUser) {
  if (!u.companyId || u.companyKind === "musteri") return [];
  return (await getPool().query(
    `SELECT r.id, r.type, r.status, r.location_text, r.start_date, r.duration_days, r.volume_m3, c.name AS category_name,
            (r.target_company_id = $1) AS targeted_to_me,
            EXISTS (SELECT 1 FROM offers o WHERE o.request_id=r.id AND o.supplier_company_id=$1) AS already_offered
       FROM requests r LEFT JOIN machine_categories c ON c.id=r.category_id
      WHERE r.status IN ('acik','teklif_toplaniyor') AND r.customer_company_id <> $1
        AND (r.broadcast OR r.target_company_id = $1)
      ORDER BY (r.target_company_id = $1) DESC NULLS LAST, r.created_at DESC LIMIT 100`, [u.companyId])).rows;
}

export async function submitOffer(u: SessionUser, o: { requestId: number; machineId?: number | null; priceKurus: bigint;
  includesFuel: boolean; includesTransport: boolean; availableFrom: string; leadTimeDays: number; paymentTermDays: number; note?: string }) {
  if (!u.companyId || u.companyKind === "musteri") throw new AuthzError("Teklif yalnız tedarikçilerce verilebilir");
  return tx(u.id, async (c) => {
    const r = await c.query(`SELECT status, customer_company_id, broadcast, target_company_id FROM requests WHERE id=$1 FOR UPDATE`, [o.requestId]);
    if (!r.rowCount) throw new Error("Talep bulunamadı");
    if (!r.rows[0].broadcast && Number(r.rows[0].target_company_id) !== u.companyId) throw new AuthzError("Bu talep başka bir firmaya özel");
    if (Number(r.rows[0].customer_company_id) === u.companyId) throw new AuthzError("Kendi talebinize teklif veremezsiniz");
    if (!["acik", "teklif_toplaniyor"].includes(r.rows[0].status)) throw new Error("Talep teklife kapalı");
    if (o.machineId) await assertOwnsMachine(u, o.machineId, c);
    const ins = await c.query(
      `INSERT INTO offers(request_id, supplier_company_id, machine_id, price_kurus, includes_fuel, includes_transport,
         available_from, lead_time_days, payment_term_days, note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
      [o.requestId, u.companyId, o.machineId ?? null, o.priceKurus.toString(), o.includesFuel, o.includesTransport,
       o.availableFrom, o.leadTimeDays, o.paymentTermDays, o.note ?? null]);
    if (r.rows[0].status === "acik") await c.query(`UPDATE requests SET status='teklif_toplaniyor' WHERE id=$1`, [o.requestId]);
    return Number(ins.rows[0].id);
  });
}

/** Teklif görünürlüğü: talep sahibi tümünü, tedarikçi YALNIZ kendi teklifini görür (rakip fiyatları gizli). */
export async function listOffers(u: SessionUser, requestId: number) {
  const req = await getPool().query(`SELECT customer_company_id FROM requests WHERE id=$1`, [requestId]);
  if (!req.rowCount) return [];
  const isOwner = Number(req.rows[0].customer_company_id) === u.companyId;
  const rows = (await getPool().query(
    `SELECT o.*, co.legal_name AS supplier_name,
            (SELECT round(avg(score),1) FROM reviews rv WHERE rv.to_company_id=o.supplier_company_id) AS supplier_score
       FROM offers o JOIN companies co ON co.id=o.supplier_company_id
      WHERE o.request_id=$1 AND ($2 OR o.supplier_company_id=$3) AND o.status<>'geri_cekildi' ORDER BY o.price_kurus`,
    [requestId, isOwner || u.isAdmin, u.companyId])).rows;
  return rows;
}

/** Teklif kabulü: tek işlemde teklif kabul, diğerleri red, talep durumu, rezervasyon (çift rezervasyon DB'de engellenir), komisyon tahakkuku. */
export async function acceptOffer(u: SessionUser, offerId: number) {
  return tx(u.id, async (c) => {
    const o = await c.query(
      `SELECT o.*, r.customer_company_id, r.status AS req_status, r.start_date, r.duration_days, co.commission_bps
         FROM offers o JOIN requests r ON r.id=o.request_id JOIN companies co ON co.id=o.supplier_company_id
        WHERE o.id=$1 FOR UPDATE OF o, r`, [offerId]);
    if (!o.rowCount) throw new Error("Teklif bulunamadı");
    const x = o.rows[0];
    if (Number(x.customer_company_id) !== u.companyId) throw new AuthzError("Yalnız talep sahibi teklif kabul edebilir");
    if (x.status !== "verildi") throw new Error("Teklif kabul edilebilir durumda değil");
    assertTransition(x.req_status as RequestStatus, "teklif_kabul");
    await c.query(`UPDATE offers SET status='kabul' WHERE id=$1`, [offerId]);
    await c.query(`UPDATE offers SET status='red' WHERE request_id=$1 AND id<>$2 AND status='verildi'`, [x.request_id, offerId]);
    await c.query(`UPDATE requests SET status='teklif_kabul' WHERE id=$1`, [x.request_id]);
    let reservationId: number | null = null;
    if (x.machine_id) {
      const start = new Date(x.available_from > x.start_date ? x.available_from : x.start_date);
      const end = new Date(start.getTime() + (x.duration_days ?? 1) * 86400000);
      const blocked = await c.query(`SELECT 1 FROM availability_blocks WHERE machine_id=$1 AND period && tstzrange($2,$3,'[)')`, [x.machine_id, start, end]);
      if (blocked.rowCount) throw new Error("Makine bu tarihlerde müsait değil (bakım/dış iş)");
      const res = await c.query(`INSERT INTO reservations(offer_id, machine_id, period) VALUES ($1,$2,tstzrange($3,$4,'[)')) RETURNING id`,
        [offerId, x.machine_id, start, end]);
      reservationId = Number(res.rows[0].id);
    }
    const cm = calcCommission(BigInt(x.price_kurus), x.commission_bps);
    await c.query(`INSERT INTO commissions(offer_id, base_kurus, rate_bps, amount_kurus, vat_kurus, due_on)
                   VALUES ($1,$2,$3,$4,$5, current_date + 30)`,
      [offerId, cm.base.toString(), cm.rateBps, cm.commission.toString(), cm.vat.toString()]);
    await c.query(`INSERT INTO work_orders(reservation_id, request_id) VALUES ($1,$2)`, [reservationId, x.request_id]);
    return { reservationId, commission: cm };
  });
}

export async function updateRequestStatus(u: SessionUser, requestId: number, to: RequestStatus) {
  return tx(u.id, async (c) => {
    const r = await c.query(`SELECT status, customer_company_id FROM requests WHERE id=$1 FOR UPDATE`, [requestId]);
    if (!r.rowCount) throw new Error("Talep yok");
    if (Number(r.rows[0].customer_company_id) !== u.companyId && !u.isAdmin) throw new AuthzError();
    assertTransition(r.rows[0].status, to);
    await c.query(`UPDATE requests SET status=$2 WHERE id=$1`, [requestId, to]);
  });
}

export async function logAiEvent(e: { userId: number | null; task: string; provider: string; model?: string | null;
  inputRedacted: string; output: unknown; latencyMs: number; ok: boolean; error?: string }) {
  await getPool().query(
    `INSERT INTO ai_events(user_id, task, provider, model, input_redacted, output, latency_ms, ok, error) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [e.userId, e.task, e.provider, e.model ?? null, e.inputRedacted, JSON.stringify(e.output), e.latencyMs, e.ok, e.error ?? null]);
}

export async function adminOverview(u: SessionUser) {
  if (!u.isAdmin) throw new AuthzError("Yalnız yönetici");
  if (process.env.APP_ENV === "production" && !(await totpEnabled(u))) throw new AuthzError("Yönetici paneli için iki aşamalı doğrulama zorunlu");
  const p = getPool();
  const [k, reqs, comms] = await Promise.all([
    p.query(`SELECT (SELECT count(*) FROM companies)::int AS companies,
                    (SELECT count(*) FROM companies WHERE kind<>'musteri')::int AS suppliers,
                    (SELECT count(*) FROM machines WHERE active)::int AS machines,
                    (SELECT count(*) FROM requests)::int AS requests,
                    (SELECT count(*) FROM offers)::int AS offers,
                    (SELECT count(*) FROM offers WHERE status='kabul')::int AS deals,
                    (SELECT coalesce(sum(base_kurus),0) FROM commissions WHERE status<>'iptal')::text AS gmv_kurus,
                    (SELECT coalesce(sum(amount_kurus),0) FROM commissions WHERE status<>'iptal')::text AS commission_kurus`),
    p.query(`SELECT r.id, r.type, r.status, r.location_text, co.legal_name AS customer, r.created_at FROM requests r
               JOIN companies co ON co.id=r.customer_company_id ORDER BY r.id DESC LIMIT 50`),
    p.query(`SELECT cm.id, cm.amount_kurus, cm.vat_kurus, cm.status, cm.due_on, co.legal_name AS supplier FROM commissions cm
               JOIN offers o ON o.id=cm.offer_id JOIN companies co ON co.id=o.supplier_company_id ORDER BY cm.id DESC LIMIT 50`),
  ]);
  return { kpi: k.rows[0], requests: reqs.rows, commissions: comms.rows };
}
