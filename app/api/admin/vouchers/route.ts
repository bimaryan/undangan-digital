import { connection, NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import { createVoucher, listVouchers, VoucherError } from "@/lib/vouchers";

export async function GET() {
  await connection();
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const vouchers = await listVouchers();
    return NextResponse.json({ vouchers });
  } catch (error) {
    console.error("GET /api/admin/vouchers error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar voucher." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Format data voucher tidak valid." }, { status: 400 });
    }

    const voucher = await createVoucher({
      kode: String(body.kode ?? ""),
      nama: typeof body.nama === "string" ? body.nama : "",
      diskon_persen: Number(body.diskon_persen),
      kuota: Number(body.kuota),
      is_active: body.is_active !== false,
      berlaku_hingga:
        typeof body.berlaku_hingga === "string" ? body.berlaku_hingga : null,
    });

    return NextResponse.json({ ok: true, voucher }, { status: 201 });
  } catch (error) {
    if (error instanceof VoucherError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("POST /api/admin/vouchers error:", error);
    return NextResponse.json(
      { error: "Gagal membuat voucher promo." },
      { status: 500 }
    );
  }
}
