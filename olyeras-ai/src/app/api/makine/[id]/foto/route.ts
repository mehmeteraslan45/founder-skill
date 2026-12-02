// Fotoğraf yükleme (multipart). Sunucu eylemi 1 MB gövde sınırına takılmasın diye ayrı uç nokta.
import { cookies, headers } from "next/headers";
import { SESSION_COOKIE } from "@/lib/auth";
import { userFromToken } from "@/lib/db/repo";
import { addPhoto } from "@/lib/db/engagement";
import { hit } from "@/lib/security/rateLimit";
import { MAX_BYTES } from "@/lib/uploads";

// Göreli Location: vekil/iç adres (localhost) yerine tarayıcının kullandığı alan adında kalır
const back = (id: number, k: "ok" | "hata", msg: string) => new Response(null, { status: 303, headers: { Location: `/panel/makine/${id}?${k}=${encodeURIComponent(msg)}` } });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const h = await headers();
  // CSRF: Origin, isteğin geldiği host ile aynı olmalı
  const origin = h.get("origin"); const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!origin || !host || new URL(origin).host !== host) return new Response("Geçersiz kaynak", { status: 403 });
  const u = await userFromToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!u) return new Response("Giriş gerekli", { status: 401 });
  if (!(await hit("upload", `u${u.id}`))) return back(id, "hata", "Çok fazla yükleme");
  if (Number(h.get("content-length") ?? 0) > MAX_BYTES * 4 + 100_000) return new Response("Dosya çok büyük", { status: 413 });
  let msg = "Fotoğraf eklendi";
  try {
    const files = (await req.formData()).getAll("photo").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 4);
    if (!files.length) throw new Error("Dosya seçilmedi");
    for (const f of files) await addPhoto(u, id, Buffer.from(await f.arrayBuffer()));
  } catch (e) { msg = e instanceof Error ? e.message : "Yükleme başarısız"; return back(id, "hata", msg); }
  return back(id, "ok", msg);
}
