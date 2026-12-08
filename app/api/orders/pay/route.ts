import { NextRequest, NextResponse } from "next/server";
import {
  createDokuCheckoutPayment,
  DOKU_PAYMENT_METHODS,
  getDokuConfig,
  type DokuPaymentMethod,
} from "@/lib/doku";
import { getThemeBasePrice } from "@/lib/finance";
import { getOrderByCode } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/session";
import { normalizeWaNumber } from "@/lib/waBot";

export async function POST(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    if (!getDokuConfig()) {
      return NextResponse.json(
        {
          error:
            "Pembayaran Doku belum dikonfigurasi. Isi DOKU_CLIENT_ID dan DOKU_SECRET_KEY di environment server.",
        },
        { status: 503 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`public-pay:${ip}`, 10, 10 * 60 * 1000))) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan pembayaran. Mohon tunggu beberapa menit." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const kode = String(body?.kode_pesanan ?? "").trim();
    if (!kode) {
      return NextResponse.json({ error: "Kode pesanan wajib diisi." }, { status: 400 });
    }

    const rawMethod = String(body?.method ?? "").trim();
    if (rawMethod && !DOKU_PAYMENT_METHODS.includes(rawMethod as DokuPaymentMethod)) {
      return NextResponse.json({ error: "Metode pembayaran tidak dikenal." }, { status: 400 });
    }
    const method = rawMethod ? [rawMethod] : undefined;

    const order = await getOrderByCode(kode);
    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    if (order.status === "cancelled") {
      return NextResponse.json({ error: "Pesanan ini sudah dibatalkan." }, { status: 400 });
    }
    if (order.status_bayar === "paid" && order.metode_bayar?.startsWith("Doku")) {
      return NextResponse.json(
        { error: "Pesanan ini sudah dibayar melalui Doku." },
        { status: 409 }
      );
    }

    const amount =
      order.nominal && Number(order.nominal) > 0
        ? Number(order.nominal)
        : getThemeBasePrice(order.tema_id);

    const origin = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/+$/, "");

    const result = await createDokuCheckoutPayment({
      invoiceNumber: order.kode_pesanan,
      amount,
      itemName: `${order.nama_tema} - Undangan Digital`,
      customerName: order.nama_pemesan,
      customerPhone: normalizeWaNumber(order.whatsapp),
      callbackUrl: `${origin}/pembayaran/selesai?kode=${encodeURIComponent(order.kode_pesanan)}`,
      notificationUrl: `${origin}/api/payments/doku/callback`,
      paymentMethodTypes: method,
    });

    return NextResponse.json({
      ok: true,
      paymentUrl: result.paymentUrl,
      amount,
      expiredDate: result.expiredDate ?? null,
    });
  } catch (error) {
    console.error("POST /api/orders/pay error:", error);
    const message =
      error instanceof Error && error.message !== "DOKU_NOT_CONFIGURED"
        ? error.message
        : "Gagal membuat sesi pembayaran Doku.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
