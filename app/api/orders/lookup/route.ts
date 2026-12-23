import { NextRequest, NextResponse } from "next/server";
import { getThemePrice } from "@/lib/themePrices";
import {
  findOrderByCodeAndWhatsapp,
  getOrderPaymentDeadline,
} from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/session";

/**
 * Lookup "riwayat/status pembayaran" publik: wajib kode pesanan + nomor
 * WhatsApp yang sama persis dengan data pesanan. Balasan hanya DTO minim
 * (tema, pemesan, nominal, status, tanggal, batas bayar) — tidak ada nomor
 * WA, catatan, slug, atau token yang ikut keluar. Dibatasi per IP agar
 * pasangan kode+WA tidak bisa di-brute-force massal.
 */
export async function POST(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`public-lookup:${ip}`, 10, 15 * 60 * 1000))) {
      return NextResponse.json(
        { error: "Terlalu banyak pemeriksaan. Mohon tunggu beberapa menit lalu coba lagi." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
    }

    const kode = String(body.kode_pesanan ?? body.kode ?? "").trim();
    const whatsapp = String(body.whatsapp ?? "").trim();
    if (!kode || whatsapp.replace(/[^0-9]/g, "").length < 8) {
      return NextResponse.json(
        { error: "Kode pesanan dan nomor WhatsApp wajib diisi dengan benar." },
        { status: 400 }
      );
    }

    const order = await findOrderByCodeAndWhatsapp(kode, whatsapp);
    if (!order) {
      return NextResponse.json(
        { error: "Kode pesanan atau nomor WhatsApp tidak cocok. Periksa kembali data Anda." },
        { status: 404 }
      );
    }

    const amount =
      order.nominal && Number(order.nominal) > 0
        ? Number(order.nominal)
        : (await getThemePrice(order.tema_id)).nominal;
    const paid = order.status_bayar === "paid" && Boolean(order.metode_bayar?.trim());
    const cancelled = order.status === "cancelled";
    const deadline = getOrderPaymentDeadline(order.created_at);
    const expired = !paid && !cancelled && deadline !== null && deadline.getTime() < Date.now();

    const formatLabel = (value: string | Date) =>
      new Date(value).toLocaleString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

    return NextResponse.json({
      ok: true,
      order: {
        kode_pesanan: order.kode_pesanan,
        nama_pemesan: order.nama_pemesan,
        nama_tema: order.nama_tema,
        nominal: amount,
        statusLabel: cancelled
          ? "Dibatalkan"
          : paid
            ? "Lunas"
            : expired
              ? "Kedaluwarsa"
              : "Menunggu Pembayaran",
        paid,
        cancelled,
        expired,
        createdLabel: formatLabel(order.created_at),
        deadlineLabel: deadline ? formatLabel(deadline) : null,
        checkoutUrl:
          !paid && !cancelled && !expired
            ? `/checkout/${encodeURIComponent(order.kode_pesanan)}`
            : null,
      },
    });
  } catch (error) {
    console.error("POST /api/orders/lookup error:", error);
    return NextResponse.json(
      { error: "Gagal memeriksa pembayaran. Coba lagi sebentar." },
      { status: 500 }
    );
  }
}
