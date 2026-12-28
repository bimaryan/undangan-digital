import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import { deleteVoucher, updateVoucher, VoucherError } from "@/lib/vouchers";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "ID voucher tidak valid." }, { status: 400 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Format pembaruan voucher tidak valid." }, { status: 400 });
    }

    const updated = await updateVoucher(numericId, {
      nama: typeof body.nama === "string" ? body.nama : undefined,
      diskon_persen:
        body.diskon_persen !== undefined ? Number(body.diskon_persen) : undefined,
      kuota: body.kuota !== undefined ? Number(body.kuota) : undefined,
      is_active:
        body.is_active !== undefined ? Boolean(body.is_active) : undefined,
      berlaku_hingga:
        body.berlaku_hingga !== undefined
          ? typeof body.berlaku_hingga === "string"
            ? body.berlaku_hingga
            : null
          : undefined,
    });

    if (!updated) {
      return NextResponse.json({ error: "Voucher tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, voucher: updated });
  } catch (error) {
    if (error instanceof VoucherError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("PATCH /api/admin/vouchers/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui voucher." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "ID voucher tidak valid." }, { status: 400 });
    }

    const deleted = await deleteVoucher(numericId);
    if (!deleted) {
      return NextResponse.json({ error: "Voucher tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/vouchers/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus voucher." },
      { status: 500 }
    );
  }
}
