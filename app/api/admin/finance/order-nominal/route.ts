import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import { normalizePaymentStatus, updateOrderPayment } from "@/lib/finance";

export async function PATCH(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const orderId = Number(body.orderId);
    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
      return NextResponse.json({ error: "ID pesanan tidak valid." }, { status: 400 });
    }

    let nominal: number | null = null;
    if (body.nominal !== null && body.nominal !== "" && body.nominal !== undefined) {
      const parsed = Number(body.nominal);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1_000_000_000) {
        return NextResponse.json({ error: "Nominal pesanan tidak valid." }, { status: 400 });
      }
      nominal = Math.round(parsed);
    }

    const metode_bayar = typeof body.metode_bayar === "string" ? body.metode_bayar.trim() : null;
    const status_bayar = normalizePaymentStatus(body.status_bayar);

    const updated = await updateOrderPayment(orderId, {
      nominal,
      metode_bayar,
      status_bayar,
    });
    if (!updated) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    revalidatePath("/admin/keuangan");
    return NextResponse.json({ ok: true, orderId, nominal, metode_bayar, status_bayar });
  } catch (error) {
    console.error("PATCH /api/admin/finance/order-nominal error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui pembayaran pesanan." },
      { status: 500 }
    );
  }
}
