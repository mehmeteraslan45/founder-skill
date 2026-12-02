import { getPool } from "@/lib/db/pool";
export const dynamic = "force-dynamic";
export async function GET() {
  try { await getPool().query("SELECT 1"); return Response.json({ ok: true, db: true }); }
  catch { return Response.json({ ok: false, db: false }, { status: 503 }); }
}
