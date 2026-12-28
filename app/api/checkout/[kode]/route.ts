import { connection, NextRequest, NextResponse } from "next/server";
import { getOrderByCode, getOrderPaymentDeadline } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";

/**
 * Polling status checkout untuk update realtime di sisi pelanggan.
 * Hanya mengembalikan status kasar (lunas/kedaluwarsa) berdasarkan kode
 * pesanan — tanpa detail pembayaran. Pembayaran masih diverifikasi manual
 * admin, jadi endpoint ini mendeteksi perubahan status di sistem (mis.
 * admin menandai lunas di Laporan Keuangan), bukan mutasi bank.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ kode: string }> }
) {
  await connection();
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`checkout-status:${ip}`, 120, 60 * 1000))) {
      return NextResponse.json(
        { error: "Terlalu banyak pemeriksaan status. Coba lagi sebentar." },
        { status: 429, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const { kode } = await params;
    const order = await getOrderByCode(decodeURIComponent(kode).trim());
    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const paid = order.status_bayar === "paid" && Boolean(order.metode_bayar?.trim());
    const verified =
      (order.status_bayar === "paid" || order.status_bayar === "partial") &&
      Boolean(order.metode_bayar?.trim());
    const cancelled = order.status === "cancelled";
    const deadline = getOrderPaymentDeadline(order.created_at);
    const expired =
      !paid &&
      !cancelled &&
      deadline !== null &&
      deadline.getTime() < Date.now();

    return NextResponse.json(
      {
        kode_pesanan: order.kode_pesanan,
        paid,
        verified,
        cancelled,
        expired,
        paymentDeadlineMs: deadline ? deadline.getTime() : null,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("GET /api/checkout/[kode] error:", error);
    return NextResponse.json(
      { error: "Gagal memeriksa status pembayaran." },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
