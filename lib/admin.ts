import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// The admin pages someone may be sent to after signing in.
export const ADMIN_PAGES = ["/admin/moderation", "/admin/flywheel", "/admin/tests"];

// Middleware guards the admin pages. A server action is its own public
// endpoint, so each one also calls this before it does anything.
export async function requireAdmin() {
  const token = process.env.ADMIN_SESSION_TOKEN;
  const session = (await cookies()).get("admin_session")?.value;
  if (!token || session !== token) redirect("/admin/login");
}
