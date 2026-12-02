import Link from "next/link";
import { requireUser } from "@/lib/session";
import { favoriteIds } from "@/lib/db/engagement";
import { searchMachines } from "@/lib/db/catalog";
import { MachineCard } from "@/components/MachineCard";
export const dynamic = "force-dynamic";
export const metadata = { title: "Favorilerim" };
export default async function Page() {
  const u = await requireUser();
  const ids = await favoriteIds(u);
  const all = ids.length ? (await searchMachines({ ids, pageSize: 200 })).items : [];
  const items = ids.map((id) => all.find((m) => m.id === id)).filter((m) => !!m);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Favorilerim ({items.length})</h1>
      {items.length ? <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 [&>li]:relative">{items.map((m) => <MachineCard key={m.id} m={m} />)}</ul>
        : <p className="muted">Henüz favori yok. <Link className="underline" href="/makineler">Makinelere göz atın</Link>.</p>}
    </div>
  );
}
