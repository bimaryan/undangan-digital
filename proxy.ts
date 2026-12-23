import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  HOST_COOKIE,
  type AdminSession,
  type HostSession,
  verifySession,
} from "@/lib/session";

/**
 * Optimistic guard for admin pages. Authorization decisions that touch data
 * are still enforced in the route handlers (`lib/auth.ts` + API routes).
 *
 * Next.js 16 renamed `middleware` to `proxy`.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Halaman login admin harus tetap dapat diakses tanpa sesi.
  if (pathname === "/login") {
    return NextResponse.next();
  }

  // URL login lama: arahkan ke halaman login baru tanpa prefix admin.
  if (pathname === "/admin/login") {
    const target = new URL("/login", request.url);
    const next = request.nextUrl.searchParams.get("next");
    if (next) target.searchParams.set("next", next);
    return NextResponse.redirect(target);
  }

  const admin = verifySession<AdminSession>(
    request.cookies.get(ADMIN_COOKIE)?.value
  );

  if (admin?.role === "admin") {
    return NextResponse.next();
  }

  // URL lama panel tuan rumah: /admin/u/<slug> -> /kelola/<slug>
  if (pathname === "/admin/u" || pathname.startsWith("/admin/u/")) {
    const rest = pathname.slice("/admin/u".length);
    return NextResponse.redirect(
      new URL(`/kelola${rest}${request.nextUrl.search}`, request.url)
    );
  }

  // Panel tuan rumah: /kelola/<slug>
  if (pathname === "/kelola" || pathname.startsWith("/kelola/")) {
    const rest = pathname.slice("/kelola/".length);
    const rawSlug = rest.split("/")[0] || "";
    const slug = decodeURIComponent(rawSlug);
    const isAccessPage =
      rest === `${rawSlug}/akses` ||
      rest.endsWith("/akses") ||
      rest === `${rawSlug}/masuk` ||
      rest.endsWith("/masuk");

    if (isAccessPage) {
      return NextResponse.next();
    }

    if (request.nextUrl.searchParams.has("token")) {
      return NextResponse.next();
    }

    const host = verifySession<HostSession>(
      request.cookies.get(HOST_COOKIE)?.value
    );

    if (host?.role === "host" && host.slug.toLowerCase() === slug.toLowerCase()) {
      return NextResponse.next();
    }

    if (!slug) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.redirect(
      new URL(`/kelola/${encodeURIComponent(slug)}/akses`, request.url)
    );
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", pathname === "/admin" ? "/admin/dashboard" : pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/kelola", "/kelola/:path*"],
};
