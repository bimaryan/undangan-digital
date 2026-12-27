import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/session";
import { getThemePrice } from "@/lib/themePrices";
import {
  calculateVoucherPricing,
  validateVoucherForCheckout,
  VoucherError,
} from "@/lib/vouchers";

export async function POST(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`voucher-check:${ip}`, 30, 15 * 60 * 1000))) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan kode voucher. Coba lagi beberapa menit lagi." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
    }

    const kode = String(body.kode ?? "").trim();
    const temaId = typeof body.tema_id === "string" ? body.tema_id.trim() : "";

    const { voucher, sisaKuota } = await validateVoucherForCheckout(kode);
    const themePrice = await getThemePrice(temaId || undefined);
    const pricing = calculateVoucherPricing(themePrice.nominal, voucher.diskon_persen);

    return NextResponse.json({
      ok: true,
      voucher: {
        kode: voucher.kode,
        nama: voucher.nama,
        diskon_persen: voucher.diskon_persen,
        sisa_kuota: sisaKuota,
      },
      pricing,
    });
  } catch (error) {
    if (error instanceof VoucherError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("POST /api/vouchers/validate error:", error);
    return NextResponse.json(
      { error: "Gagal memvalidasi kode voucher. Coba lagi." },
      { status: 500 }
    );
  }
}
