import Link from "next/link";
import type { CatalogItem } from "@/lib/db/catalog";
import { formatTL } from "@/lib/domain/money";
import { CategoryIcon } from "./CategoryIcon";

export function machineTitle(m: { title: string | null; brand: string | null; model: string | null; category_name: string }) {
  return m.title || [m.brand, m.model].filter(Boolean).join(" ") || m.category_name;
}

export function MachineCard({ m }: { m: CatalogItem }) {
  return (
    <li className="card flex min-w-0 flex-col gap-3 p-4 transition hover:border-ink">
      {m.photo && <img src={`/foto/${m.photo}`} alt="" loading="lazy" className="-mx-4 -mt-4 aspect-[4/3] w-[calc(100%+2rem)] max-w-none rounded-t-xl object-cover" />}
      <div className="flex items-start gap-3">
        {!m.photo && <CategoryIcon slug={m.category_slug} />}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-steel">{m.category_name}</p>
          <h3 className="line-clamp-2 font-semibold leading-snug"><Link href={`/makine/${m.id}`} className="after:absolute after:inset-0 hover:underline">{machineTitle(m)}</Link></h3>
          <p className="muted">{[m.year, m.capacity_value && `${Number(m.capacity_value).toLocaleString("tr-TR")} ${m.capacity_unit ?? ""}`].filter(Boolean).join(" · ") || "Teknik bilgi firma sayfasında"}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-full bg-paper px-2 py-1">{m.neighborhood ? `${m.neighborhood}, ` : ""}{m.district}</span>
        {m.with_operator && <span className="rounded-full bg-paper px-2 py-1">Operatörlü</span>}
        {m.company_verified && <span className="rounded-full bg-ok/10 px-2 py-1 text-ok">Doğrulanmış firma</span>}
      </div>
      <div className="mt-auto flex items-end justify-between gap-2 border-t border-line pt-3">
        <div>
          <p className="text-xs text-steel">Firmanın günlük liste fiyatı</p>
          <p className="font-bold">{m.daily_rate_kurus ? `${formatTL(BigInt(m.daily_rate_kurus))}` : "Teklif ile"}</p>
        </div>
        <p className="text-right text-xs text-steel">{m.company_name}<br />{m.review_count ? `★ ${m.review_avg} (${m.review_count})` : "Yeni firma"}</p>
      </div>
    </li>
  );
}
