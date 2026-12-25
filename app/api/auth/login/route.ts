import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin, getClientIp, setAdminSessionCookie } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/session";

function safeNextPath(value: unknown): string {
  const next = typeof value === "string" ? value : "";
  if (next.startsWith("/") && !next.startsWith("//")) {
    return next === "/admin" ? "/admin/dashboard" : next;
  }
  return "/admin/dashboard";
}

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
  }

  const ip = getClientIp(req);
  if (!(await rateLimit(`login:${ip}`, 8, 60_000))) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login. Coba lagi dalam 1 menit." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const next = safeNextPath(body?.next);

  if (!email || !password) {
    return NextResponse.json({ error: "Email dan password wajib diisi." }, { status: 400 });
  }

  // Batas tambahan per akun: brute-force dari banyak IP terhadap satu email
  // tetap mentok di sini walau limit per-IP di atas sudah lewat bergiliran.
  if (!(await rateLimit(`login-email:${email.toLowerCase()}`, 10, 15 * 60_000))) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login untuk akun ini. Coba lagi dalam 15 menit." },
      { status: 429 }
    );
  }

  const result = await authenticateAdmin(email, password);

  if (!result.ok) {
    if (result.reason === "not_ready") {
      return NextResponse.json(
        {
          error: "Belum ada akun admin di database.",
          detail: "Jalankan `npm run create-admin` terlebih dahulu untuk membuat akun admin.",
        },
        { status: 503 }
      );
    }
    if (result.reason === "db_error") {
      return NextResponse.json(
        { error: "Database tidak dapat diakses. Coba lagi nanti." },
        { status: 500 }
      );
    }
    return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
  }

  await setAdminSessionCookie(result.email, result.sessionVersion);
  return NextResponse.json({ ok: true, redirect: next });
}
