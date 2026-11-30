import { NextRequest, NextResponse } from "next/server";
import {
  buildHostSessionCookie,
  getClientIp,
  verifyHostTokenForSlug,
} from "@/lib/auth";
import { extractHostToken, isSameOrigin, rateLimit } from "@/lib/session";

/**
 * Magic link dari admin: tukar ?token= menjadi cookie httpOnly lalu redirect
 * ke URL bersih. Cookie ditempel langsung pada objek NextResponse agar pasti
 * ikut terkirim di Next.js 16.
 */
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug")?.trim() || "";
  const token = extractHostToken(req.nextUrl.searchParams.get("token") || "");

  if (!slug) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  if (!rateLimit(`host-link:${getClientIp(req)}`, 30, 60_000)) {
    return NextResponse.redirect(
      new URL(`/admin/u/${encodeURIComponent(slug)}/akses?error=limit`, req.url)
    );
  }

  const result = await verifyHostTokenForSlug(slug, token);
  if (!result.ok) {
    return NextResponse.redirect(
      new URL(`/admin/u/${encodeURIComponent(slug)}/akses?error=token`, req.url)
    );
  }

  const targetSlug = result.canonicalSlug || slug;
  const cookie = buildHostSessionCookie(targetSlug, result.tokenVersion);
  const response = NextResponse.redirect(
    new URL(`/admin/u/${encodeURIComponent(targetSlug)}`, req.url)
  );
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
  }

  const ip = getClientIp(req);
  if (!rateLimit(`host:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Coba lagi dalam 1 menit." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
  const token = extractHostToken(typeof body?.token === "string" ? body.token : "");

  if (!slug || !token) {
    return NextResponse.json({ error: "Slug dan token wajib diisi." }, { status: 400 });
  }

  const result = await verifyHostTokenForSlug(slug, token);
  if (!result.ok) {
    return NextResponse.json(
      { error: "Token akses tidak sesuai. Pastikan token sudah disimpan oleh admin." },
      { status: 401 }
    );
  }

  const targetSlug = result.canonicalSlug || slug;
  const cookie = buildHostSessionCookie(targetSlug, result.tokenVersion);
  const response = NextResponse.json({
    ok: true,
    redirect: `/admin/u/${encodeURIComponent(targetSlug)}`,
  });
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
