import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// The admin pages someone may be sent to after signing in.
export const ADMIN_PAGES = ["/admin/moderation", "/admin/flywheel", "/admin/tests"];

/** Compares secrets in the same time whatever they hold. A missing one never matches. */
export function sameSecret(given: string | null | undefined, expected: string | undefined): boolean {
  if (!given || !expected) return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(given), digest(expected));
}

// Middleware turns signed-out visitors away from the admin pages, but it can be
// got around. So every admin page, route and server action also calls this
// before it reads or does anything.
export async function requireAdmin() {
  const session = (await cookies()).get("admin_session")?.value;
  if (!sameSecret(session, process.env.ADMIN_SESSION_TOKEN)) redirect("/admin/login");
}
