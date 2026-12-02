import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getOwnMachine } from "@/lib/db/engagement";
import { AuthzError } from "@/lib/db/repo";
import { deleteBlockAction, deletePhotoAction } from "@/app/actions";
import { MachineEditForm, BlockForm } from "@/components/MachineManage";
import { MAX_PHOTOS } from "@/lib/uploads";

export const dynamic = "force-dynamic";
export const metadata = { title: "Makineyi yönet" };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const u = await requireUser(); const id = Number((await params).id); const sp = await searchParams;
  let d; try { d = await getOwnMachine(u, id); } catch (e) { if (e instanceof AuthzError) notFound(); throw e; }
  const { m, blocks, photos } = d;
  return (
    <div className="space-y-6">
      <nav className="muted"><Link className="underline" href="/panel">Panel</Link> / {m.title || m.category_name}</nav>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{m.title || m.category_name}</h1>
        {m.public_listing && m.active && <Link className="btn-ghost" href={`/makine/${id}`}>İlanı görüntüle</Link>}
      </div>
      {sp.ok && <p role="status" className="card border-ok text-ok">{sp.ok}</p>}
      {sp.hata && <p role="alert" className="card border-bad text-bad">{sp.hata}</p>}

      <section className="card space-y-3" aria-labelledby="foto">
        <h2 id="foto" className="font-semibold">Fotoğraflar ({photos.length}/{MAX_PHOTOS})</h2>
        {photos.length > 0 && <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">{photos.map((p) => (
          <li key={p.id} className="relative"><img src={`/foto/${p.storage_key}`} alt="Makine fotoğrafı" className="aspect-[4/3] w-full rounded-lg object-cover" />
            <form action={deletePhotoAction} className="absolute right-1 top-1"><input type="hidden" name="photoId" value={p.id} /><input type="hidden" name="machineId" value={id} />
              <button className="rounded bg-white/90 px-2 py-1 text-xs font-medium text-bad">Sil</button></form></li>))}</ul>}
        {photos.length < MAX_PHOTOS && (
          <form action={`/api/makine/${id}/foto`} method="post" encType="multipart/form-data" className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="photo">Fotoğraf seç</label>
            <input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" multiple required className="text-sm" />
            <button className="btn">Yükle</button>
            <span className="muted">JPEG, PNG veya WEBP; en fazla 5 MB. Plaka ve kişi yüzü görünmesin.</span>
          </form>)}
      </section>

      <section className="card" aria-labelledby="ilan"><h2 id="ilan" className="mb-3 font-semibold">İlan bilgileri</h2>
        <MachineEditForm id={id} title={m.title ?? ""} description={m.description ?? ""} dailyRate={m.daily_rate_kurus ? (Number(m.daily_rate_kurus) / 100).toFixed(2).replace(".", ",") : ""} publicListing={m.public_listing} active={m.active} /></section>

      <section className="card space-y-3" aria-labelledby="takvim"><h2 id="takvim" className="font-semibold">Müsaitlik: kapalı günler</h2>
        <p className="muted">Bakım veya platform dışı işler için tarihleri kapatın; bu günlerde katalogda "dolu" görünür ve rezervasyon alınmaz.</p>
        {blocks.length > 0 && <ul className="divide-y divide-line">{blocks.map((b) => (
          <li key={b.id} className="flex items-center justify-between py-2 text-sm">
            <span>{new Date(b.start).toLocaleDateString("tr-TR")} – {new Date(new Date(b.end).getTime() - 1).toLocaleDateString("tr-TR")} · {({ bakim: "Bakım", dis_is: "Dış iş", diger: "Diğer" } as Record<string, string>)[b.reason]}</span>
            <form action={deleteBlockAction}><input type="hidden" name="blockId" value={b.id} /><input type="hidden" name="machineId" value={id} /><button className="text-bad underline">Kaldır</button></form></li>))}</ul>}
        <BlockForm id={id} />
      </section>
    </div>
  );
}
