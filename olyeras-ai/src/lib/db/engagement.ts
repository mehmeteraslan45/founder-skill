// Fotoğraf, favori, kayıtlı arama, mesajlaşma. Tüm yazma işlemleri sahiplik kontrollüdür.
import { getPool, tx } from "./pool";
import { AuthzError, type SessionUser } from "./repo";
import { searchMachines } from "./catalog";
import { filtersFromPath } from "../catalogQuery";
import { redact } from "../ai/redact";
import { storeImage, removeImage, MAX_PHOTOS } from "../uploads";

async function ownsMachine(u: SessionUser, machineId: number) {
  const r = await getPool().query(`SELECT 1 FROM machines WHERE id=$1 AND company_id=$2`, [machineId, u.companyId]);
  if (!r.rowCount) throw new AuthzError("Makine firmanıza ait değil");
}

// ---- Fotoğraflar
export async function addPhoto(u: SessionUser, machineId: number, data: Buffer) {
  await ownsMachine(u, machineId);
  const n = Number((await getPool().query(`SELECT count(*) FROM machine_photos WHERE machine_id=$1`, [machineId])).rows[0].count);
  if (n >= MAX_PHOTOS) throw new Error(`Makine başına en fazla ${MAX_PHOTOS} fotoğraf`);
  const img = await storeImage(data);
  const key = `${machineId}-${img.key}`; // aynı görüntü farklı makinelerde ayrı kayıt
  await getPool().query(`INSERT INTO machine_photos(machine_id, storage_key, mime, bytes, sort) VALUES ($1,$2,$3,$4,$5)
                         ON CONFLICT (storage_key) DO NOTHING`, [machineId, key, img.mime, img.bytes, n]);
  return key;
}
export async function listPhotos(machineId: number) {
  return (await getPool().query(`SELECT id, storage_key FROM machine_photos WHERE machine_id=$1 ORDER BY sort, id`, [machineId])).rows as { id: number; storage_key: string }[];
}
export async function deletePhoto(u: SessionUser, photoId: number) {
  const r = await getPool().query(`DELETE FROM machine_photos p USING machines m WHERE p.id=$1 AND m.id=p.machine_id AND m.company_id=$2 RETURNING p.storage_key`, [photoId, u.companyId]);
  if (!r.rowCount) throw new AuthzError();
  const key: string = r.rows[0].storage_key; const fileKey = key.slice(key.indexOf("-") + 1);
  const still = await getPool().query(`SELECT 1 FROM machine_photos WHERE storage_key LIKE '%-' || $1`, [fileKey]);
  if (!still.rowCount) await removeImage(fileKey);
}
/** Yayındaki makineye ait fotoğraf dosya anahtarı (herkese açık sunum için). */
export async function publicPhotoFile(storageKey: string, viewerCompanyId?: number | null): Promise<{ file: string; mime: string } | null> {
  const r = await getPool().query(`SELECT p.storage_key, p.mime FROM machine_photos p JOIN machines m ON m.id=p.machine_id
                                   WHERE p.storage_key=$1 AND ((m.active AND m.public_listing) OR m.company_id = $2)`, [storageKey, viewerCompanyId ?? null]);
  if (!r.rowCount) return null;
  const k: string = r.rows[0].storage_key; return { file: k.slice(k.indexOf("-") + 1), mime: r.rows[0].mime };
}

// ---- Panelde makine yönetimi
export async function updateMachine(u: SessionUser, id: number, f: { title?: string | null; description?: string | null; dailyRateKurus?: bigint | null; publicListing?: boolean; active?: boolean }) {
  await ownsMachine(u, id);
  await getPool().query(`UPDATE machines SET title=coalesce($2,title), description=coalesce($3,description),
      daily_rate_kurus=CASE WHEN $4::text = 'keep' THEN daily_rate_kurus ELSE nullif($4,'')::bigint END,
      public_listing=coalesce($5,public_listing), active=coalesce($6,active), updated_at=now() WHERE id=$1`,
    [id, f.title ?? null, f.description ?? null, f.dailyRateKurus === undefined ? "keep" : (f.dailyRateKurus?.toString() ?? ""), f.publicListing ?? null, f.active ?? null]);
}
export async function getOwnMachine(u: SessionUser, id: number) {
  await ownsMachine(u, id);
  const m = (await getPool().query(`SELECT m.*, c.name AS category_name FROM machines m JOIN machine_categories c ON c.id=m.category_id WHERE m.id=$1`, [id])).rows[0];
  const blocks = (await getPool().query(`SELECT id, lower(period) AS start, upper(period) AS "end", reason FROM availability_blocks WHERE machine_id=$1 AND upper(period) > now() ORDER BY lower(period)`, [id])).rows;
  return { m, blocks, photos: await listPhotos(id) };
}
export async function deleteBlock(u: SessionUser, blockId: number) {
  const r = await getPool().query(`DELETE FROM availability_blocks b USING machines m WHERE b.id=$1 AND m.id=b.machine_id AND m.company_id=$2`, [blockId, u.companyId]);
  if (!r.rowCount) throw new AuthzError();
}

// ---- Favoriler
export async function toggleFavorite(u: SessionUser, machineId: number): Promise<boolean> {
  const del = await getPool().query(`DELETE FROM favorites WHERE user_id=$1 AND machine_id=$2`, [u.id, machineId]);
  if (del.rowCount) return false;
  await getPool().query(`INSERT INTO favorites(user_id, machine_id) SELECT $1, id FROM machines WHERE id=$2 AND active AND public_listing ON CONFLICT DO NOTHING`, [u.id, machineId]);
  return true;
}
export async function isFavorite(u: SessionUser | null, machineId: number) {
  if (!u) return false;
  return !!(await getPool().query(`SELECT 1 FROM favorites WHERE user_id=$1 AND machine_id=$2`, [u.id, machineId])).rowCount;
}
export async function favoriteIds(u: SessionUser) {
  return (await getPool().query(`SELECT machine_id FROM favorites WHERE user_id=$1 ORDER BY created_at DESC`, [u.id])).rows.map((r) => Number(r.machine_id));
}

// ---- Kayıtlı aramalar (yeni ilan sayısı: son görülmeden sonra eklenenler)
export async function saveSearch(u: SessionUser, path: string, label: string) {
  if (!filtersFromPath(path)) throw new Error("Geçersiz arama");
  await getPool().query(`INSERT INTO saved_searches(user_id, path, label) VALUES ($1,$2,$3) ON CONFLICT (user_id, path) DO UPDATE SET label=EXCLUDED.label`, [u.id, path, label.slice(0, 120)]);
}
export async function listSavedSearches(u: SessionUser) {
  const rows = (await getPool().query(`SELECT id, label, path, last_seen_at FROM saved_searches WHERE user_id=$1 ORDER BY created_at DESC LIMIT 20`, [u.id])).rows;
  return Promise.all(rows.map(async (s) => {
    const f = filtersFromPath(s.path)!;
    const all = await searchMachines({ ...f, pageSize: 200 });
    const fresh = all.items.length ? Number((await getPool().query(`SELECT count(*) FROM machines WHERE id = ANY($1) AND created_at > $2`, [all.items.map((i) => i.id), s.last_seen_at])).rows[0].count) : 0;
    return { id: Number(s.id), label: s.label as string, path: s.path as string, total: all.total, fresh };
  }));
}
export async function markSearchSeen(u: SessionUser, id: number) { await getPool().query(`UPDATE saved_searches SET last_seen_at=now() WHERE id=$1 AND user_id=$2`, [id, u.id]); }
export async function deleteSearch(u: SessionUser, id: number) { await getPool().query(`DELETE FROM saved_searches WHERE id=$1 AND user_id=$2`, [id, u.id]); }

// ---- Mesajlaşma
/** Konu erişimi: talep sahibi firma veya konunun tedarikçisi. Kabul edilmiş teklif varsa iletişim bilgisi serbest. */
async function threadAccess(u: SessionUser, threadId: number) {
  const r = await getPool().query(
    `SELECT t.*, r.customer_company_id,
            EXISTS (SELECT 1 FROM offers o WHERE o.request_id=t.request_id AND o.supplier_company_id=t.supplier_company_id AND o.status='kabul') AS accepted
       FROM message_threads t JOIN requests r ON r.id=t.request_id WHERE t.id=$1`, [threadId]);
  if (!r.rowCount) throw new AuthzError();
  const t = r.rows[0];
  const side = Number(t.customer_company_id) === u.companyId ? "musteri" : Number(t.supplier_company_id) === u.companyId ? "tedarikci" : null;
  if (!side && !u.isAdmin) throw new AuthzError();
  return { t, side, accepted: t.accepted as boolean };
}
/** Tedarikçi, görebildiği bir talep için konu açar; müşteri, teklif vermiş bir tedarikçiyle konu açar. */
export async function openThread(u: SessionUser, requestId: number, supplierCompanyId?: number) {
  if (!u.companyId) throw new AuthzError();
  const req = await getPool().query(`SELECT customer_company_id, status, broadcast, target_company_id FROM requests WHERE id=$1`, [requestId]);
  if (!req.rowCount) throw new Error("Talep yok");
  const r = req.rows[0]; let supplier: number;
  if (Number(r.customer_company_id) === u.companyId) {
    if (!supplierCompanyId) throw new Error("Tedarikçi seçilmeli");
    const off = await getPool().query(`SELECT 1 FROM offers WHERE request_id=$1 AND supplier_company_id=$2`, [requestId, supplierCompanyId]);
    if (!off.rowCount) throw new AuthzError("Yalnız teklif veren firmayla yazışılabilir");
    supplier = supplierCompanyId;
  } else {
    if (u.companyKind === "musteri") throw new AuthzError();
    if (!r.broadcast && Number(r.target_company_id) !== u.companyId) throw new AuthzError();
    const hasOffer = await getPool().query(`SELECT 1 FROM offers WHERE request_id=$1 AND supplier_company_id=$2`, [requestId, u.companyId]);
    if (!hasOffer.rowCount && !["acik", "teklif_toplaniyor"].includes(r.status)) throw new AuthzError("Talep kapalı");
    supplier = u.companyId;
  }
  const t = await getPool().query(`INSERT INTO message_threads(request_id, supplier_company_id) VALUES ($1,$2)
     ON CONFLICT (request_id, supplier_company_id) DO UPDATE SET request_id=EXCLUDED.request_id RETURNING id`, [requestId, supplier]);
  return Number(t.rows[0].id);
}
export async function postMessage(u: SessionUser, threadId: number, body: string) {
  const { side, accepted } = await threadAccess(u, threadId);
  if (!side) throw new AuthzError("Yönetici mesaj gönderemez");
  const text = body.trim().slice(0, 2000); if (!text) throw new Error("Mesaj boş");
  const clean = accepted ? text : redact(text);
  return tx(u.id, async (c) => {
    const r = await c.query(`INSERT INTO messages(thread_id, sender_user_id, sender_company_id, body, masked) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      [threadId, u.id, u.companyId, clean, clean !== text]);
    return { id: Number(r.rows[0].id), masked: clean !== text };
  });
}
export async function listThreadsForRequest(u: SessionUser, requestId: number) {
  return (await getPool().query(
    `SELECT t.id, t.supplier_company_id, co.legal_name AS supplier_name, r.customer_company_id,
            (SELECT count(*)::int FROM messages m WHERE m.thread_id=t.id) AS n,
            (SELECT count(*)::int FROM messages m WHERE m.thread_id=t.id AND m.read_at IS NULL AND m.sender_company_id <> $2) AS unread
       FROM message_threads t JOIN requests r ON r.id=t.request_id JOIN companies co ON co.id=t.supplier_company_id
      WHERE t.request_id=$1 AND (r.customer_company_id=$2 OR t.supplier_company_id=$2 OR $3) ORDER BY t.id`,
    [requestId, u.companyId, u.isAdmin])).rows;
}
export async function readThread(u: SessionUser, threadId: number) {
  const { side, accepted } = await threadAccess(u, threadId);
  if (side) await getPool().query(`UPDATE messages SET read_at=now() WHERE thread_id=$1 AND read_at IS NULL AND sender_company_id <> $2`, [threadId, u.companyId]);
  const msgs = (await getPool().query(`SELECT id, body, masked, created_at, sender_company_id FROM messages WHERE thread_id=$1 ORDER BY id`, [threadId])).rows;
  return { side, accepted, msgs: msgs.map((m) => ({ ...m, mine: Number(m.sender_company_id) === u.companyId })) };
}
export async function unreadCount(u: SessionUser) {
  if (!u.companyId) return 0;
  return Number((await getPool().query(
    `SELECT count(*) FROM messages m JOIN message_threads t ON t.id=m.thread_id JOIN requests r ON r.id=t.request_id
      WHERE m.read_at IS NULL AND m.sender_company_id <> $1 AND (r.customer_company_id=$1 OR t.supplier_company_id=$1)`, [u.companyId])).rows[0].count);
}
