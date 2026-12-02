import { publicPhotoFile } from "@/lib/db/engagement";
import { readImage } from "@/lib/uploads";
import { currentUser } from "@/lib/session";
export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!/^\d+-[a-f0-9]{64}\.(jpg|png|webp)$/.test(key)) return new Response("Bulunamadı", { status: 404 });
  const u = await currentUser().catch(() => null);
  const meta = await publicPhotoFile(key, u?.companyId); if (!meta) return new Response("Bulunamadı", { status: 404 });
  const buf = await readImage(meta.file); if (!buf) return new Response("Bulunamadı", { status: 404 });
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": meta.mime, "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; img-src 'self'" } });
}
