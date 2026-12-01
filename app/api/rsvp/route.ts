import { NextRequest, NextResponse } from "next/server";
import { getClientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/session";
import { getUndanganBySlug, simpanRsvp } from "@/lib/undangan";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const slug = typeof body.slug === "string" ? body.slug.trim() : "";
  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const ucapan = typeof body.ucapan === "string" ? body.ucapan.trim().slice(0, 2000) : "";
  const hadir = body.hadir === "Hadir" ? "Hadir" : "Berhalangan";
  const rawTamuId = body.tamuId ?? body.tamu_id ?? null;
  const tamuId = rawTamuId === null || rawTamuId === "" ? null : Number(rawTamuId);

  if (!slug || slug.length > 255 || !nama || nama.length > 255) {
    return NextResponse.json({ error: "Data tidak lengkap." }, { status: 400 });
  }
  if (tamuId !== null && (!Number.isSafeInteger(tamuId) || tamuId <= 0)) {
    return NextResponse.json({ error: "ID tamu tidak valid." }, { status: 400 });
  }

  const allowed = await rateLimit(
    `rsvp:${getClientIp(req)}:${slug.toLowerCase()}`,
    15,
    10 * 60 * 1000
  );
  if (!allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak pengiriman konfirmasi. Coba lagi beberapa menit kemudian." },
      { status: 429, headers: { "Retry-After": "600" } }
    );
  }

  const undangan = await getUndanganBySlug(slug);
  if (!undangan) {
    return NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 });
  }
  if (undangan.status === "archived") {
    return NextResponse.json(
      { error: "Acara telah berakhir dan undangan ini sudah diarsipkan." },
      { status: 403 }
    );
  }

  const rsvp = await simpanRsvp(undangan.id, nama, hadir, ucapan, tamuId);
  return NextResponse.json(rsvp);
}
