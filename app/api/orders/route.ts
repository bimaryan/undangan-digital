import { NextRequest, NextResponse } from "next/server";
import { getThemeBasePrice } from "@/lib/finance";
import { createOrder } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`public-order:${ip}`, 12, 15 * 60 * 1000))) {
      return NextResponse.json(
        { error: "Terlalu banyak pengiriman pesanan. Mohon tunggu beberapa menit lalu coba lagi." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Format data pesanan tidak valid." }, { status: 400 });
    }

    const namaPemesan = String(body.nama_pemesan ?? "").trim();
    const whatsapp = String(body.whatsapp ?? "").trim();
    const temaId = String(body.tema_id ?? "").trim();
    const namaTema = String(body.nama_tema ?? "").trim();
    const kategori = String(body.kategori ?? "").trim();
    const judulAcara = String(body.judul_acara ?? "").trim();
    const tanggalAcara = String(body.tanggal_acara ?? "").trim();
    const catatan = String(body.catatan ?? "").trim();
    const fitur = Array.isArray(body.fitur) ? body.fitur : undefined;
    const layoutId = typeof body.layout_id === "string" ? body.layout_id.trim() : undefined;

    if (!namaPemesan || namaPemesan.length < 2) {
      return NextResponse.json({ error: "Nama pemesan wajib diisi." }, { status: 400 });
    }

    const digits = whatsapp.replace(/[^0-9]/g, "");
    if (digits.length < 8) {
      return NextResponse.json({ error: "Nomor WhatsApp tidak valid." }, { status: 400 });
    }

    const order = await createOrder({
      tema_id: temaId || undefined,
      nama_tema: namaTema || undefined,
      kategori: kategori || undefined,
      nama_pemesan: namaPemesan,
      whatsapp,
      judul_acara: judulAcara || undefined,
      tanggal_acara: tanggalAcara || undefined,
      catatan: catatan || undefined,
      fitur,
      layout_id: layoutId,
    });

    return NextResponse.json(
      { ok: true, order, paymentAmount: getThemeBasePrice(order.tema_id) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pesanan ke server. Pastikan database aktif dan coba lagi." },
      { status: 500 }
    );
  }
}
