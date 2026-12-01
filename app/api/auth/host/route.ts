import { NextRequest, NextResponse } from "next/server";
import {
  buildHostSessionCookie,
  getClientIp,
  verifyHostTokenForSlug,
} from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { extractHostToken, isSameOrigin } from "@/lib/session";

function jsonResponse(body: unknown, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return jsonResponse({ error: "Permintaan ditolak." }, 403);
  }

  const ip = getClientIp(req);
  if (!(await rateLimit(`host:${ip}`, 20, 60_000))) {
    return jsonResponse(
      { error: "Terlalu banyak percobaan. Coba lagi dalam 1 menit." },
      429
    );
  }

  const body = await req.json().catch(() => null);
  const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
  const token = extractHostToken(typeof body?.token === "string" ? body.token : "");

  if (!slug || !token) {
    return jsonResponse({ error: "Slug dan token wajib diisi." }, 400);
  }

  const result = await verifyHostTokenForSlug(slug, token);
  if (!result.ok) {
    return jsonResponse(
      { error: "Token akses tidak sesuai. Pastikan token sudah disimpan oleh admin." },
      401
    );
  }

  const targetSlug = result.canonicalSlug || slug;
  const cookie = buildHostSessionCookie(targetSlug, result.tokenVersion);
  const response = jsonResponse(
    { ok: true, redirect: `/admin/u/${encodeURIComponent(targetSlug)}` },
    200
  );
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
