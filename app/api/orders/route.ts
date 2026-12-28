import { NextRequest, NextResponse } from "next/server";
import { getThemePrice } from "@/lib/themePrices";
import {
  acquireWhatsappOrderLock,
  countUnpaidPendingOrdersByWhatsapp,
  createOrder,
  ThemeUnavailableError,
  VoucherError,
} from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/session";
import { normalizeWaNumber } from "@/lib/waBot";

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
    const voucherKode = typeof body.voucher_kode === "string" ? body.voucher_kode.trim() : undefined;

    if (!namaPemesan || namaPemesan.length < 2) {
      return NextResponse.json({ error: "Nama pemesan wajib diisi." }, { status: 400 });
    }

    const digits = whatsapp.replace(/[^0-9]/g, "");
    if (digits.length < 8) {
      return NextResponse.json({ error: "Nomor WhatsApp tidak valid." }, { status: 400 });
    }

    // Anti-spam transaksi per nomor WhatsApp (IP di atas mudah dirotasi).
    // Seluruh pemeriksaan + pembuatan dijalankan di bawah advisory lock per
    // nomor agar request paralel/klik ganda dari nomor yang sama terserialisasi
    // dan tidak bisa sama-sama lolos (race condition check-then-insert).
    const normalizedWa = normalizeWaNumber(whatsapp);
    const releaseWaLock = await acquireWhatsappOrderLock(normalizedWa);
    try {
      // Maks 5 pembuatan pesanan per jam per nomor ternormalisasi …
      if (!(await rateLimit(`public-order-wa:${normalizedWa}`, 5, 60 * 60 * 1000))) {
        return NextResponse.json(
          {
            error:
              "Terlalu banyak pesanan dari nomor WhatsApp ini. Mohon tunggu satu jam lalu coba lagi, atau hubungi admin.",
          },
          { status: 429 }
        );
      }

      // … dan maks 3 pesanan pending yang belum dibayar dalam 24 jam terakhir.
      const pendingUnpaid = await countUnpaidPendingOrdersByWhatsapp(whatsapp, 24).catch(() => 0);
      if (pendingUnpaid >= 3) {
        return NextResponse.json(
          {
            error:
              "Nomor WhatsApp ini masih memiliki pesanan yang belum dibayar. Selesaikan pembayaran sebelumnya atau hubungi admin untuk bantuan.",
          },
          { status: 429 }
        );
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
        voucher_kode: voucherKode || undefined,
      });

      const paymentAmount =
        typeof order.nominal === "number" && Number.isFinite(order.nominal) && order.nominal >= 0
          ? Number(order.nominal)
          : (await getThemePrice(order.tema_id)).nominal;

      return NextResponse.json({ ok: true, order, paymentAmount }, { status: 201 });
    } finally {
      await releaseWaLock();
    }
  } catch (error) {
    if (error instanceof ThemeUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof VoucherError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pesanan ke server. Pastikan database aktif dan coba lagi." },
      { status: 500 }
    );
  }
}
