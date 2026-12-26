import { NextRequest, NextResponse } from "next/server";

// Cookie-session gate for the admin pages and the zip-download route.
// Unauthenticated requests go to the login page. The two notify routes are
// intentionally NOT matched, since the database calls them: /api/flywheel/notify
// checks a shared secret, /api/reports/notify takes no input and tells nothing.
export function middleware(req: NextRequest) {
  const token = process.env.ADMIN_SESSION_TOKEN;
  const session = req.cookies.get("admin_session")?.value;

  if (!token || session !== token) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = `?next=${encodeURIComponent(req.nextUrl.pathname)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/moderation", "/admin/moderation/:path*", "/admin/flywheel", "/admin/flywheel/:path*", "/admin/tests", "/admin/tests/:path*", "/api/flywheel/download/:path*"],
};
