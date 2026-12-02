import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "./auth";
import { userFromToken, type SessionUser } from "./db/repo";

export async function currentUser(): Promise<SessionUser | null> {
  const c = await cookies();
  return userFromToken(c.get(SESSION_COOKIE)?.value);
}
export async function requireUser(): Promise<SessionUser> {
  const u = await currentUser();
  if (!u) redirect("/giris");
  return u;
}
