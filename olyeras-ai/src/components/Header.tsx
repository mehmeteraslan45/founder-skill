import Link from "next/link";
import { Logo } from "./Logo";
import { currentUser } from "@/lib/session";
import { logoutAction } from "@/app/actions";

export async function Header() {
  const u = await currentUser().catch(() => null);
  return (
    <header className="border-b border-line bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3" aria-label="Ana menü">
        <Link href="/" aria-label="OLYERAS AI ana sayfa"><Logo /></Link>
        <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
          <Link className="btn-ghost" href="/kiralama">Talep</Link>
          <Link className="btn-ghost" href="/makineler">Makineler</Link>
          {u ? (<>
            <Link className="btn-ghost" href="/panel">Panel</Link>
            {u.isAdmin && <Link className="btn-ghost" href="/admin">Yönetim</Link>}
            <form action={logoutAction}><button className="btn-ghost" type="submit">Çıkış</button></form>
          </>) : (<>
            <Link className="btn-ghost" href="/giris">Giriş</Link>
            <Link className="btn" href="/kayit">Firma kaydı</Link>
          </>)}
        </div>
      </nav>
    </header>
  );
}
