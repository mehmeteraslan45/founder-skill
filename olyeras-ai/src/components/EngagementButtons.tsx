import { saveSearchAction, toggleFavoriteAction } from "@/app/actions";

export function SaveSearchButton({ path, label }: { path: string; label: string }) {
  return (
    <form action={saveSearchAction}>
      <input type="hidden" name="path" value={path} /><input type="hidden" name="label" value={label} />
      <button className="btn-ghost px-3 py-1.5 text-sm">Aramayı kaydet</button>
    </form>
  );
}
export function FavoriteButton({ machineId, active, back }: { machineId: number; active: boolean; back: string }) {
  return (
    <form action={toggleFavoriteAction}>
      <input type="hidden" name="machineId" value={machineId} /><input type="hidden" name="back" value={back} />
      <button className="btn-ghost px-3 py-1.5 text-sm" aria-pressed={active}>{active ? "★ Favorilerde" : "☆ Favorilere ekle"}</button>
    </form>
  );
}
