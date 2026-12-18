import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/admin-auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect all /admin pages except the owner unlock screen itself
  if (pathname.startsWith("/admin") && pathname !== "/admin/unlock") {
    const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const { valid } = await verifyAdminSessionToken(token);

    if (!valid) {
      const unlockUrl = new URL("/admin/unlock", req.url);
      return NextResponse.redirect(unlockUrl);
    }

    // Prevent browsers or CDNs from caching the private admin panel
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  if (pathname === "/admin/unlock") {
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "no-store, private");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
