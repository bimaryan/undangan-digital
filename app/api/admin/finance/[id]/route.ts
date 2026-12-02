import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import {
  deleteFinanceTransaction,
  normalizePaymentStatus,
  updateFinanceTransaction,
  type FinanceEntryType,
} from "@/lib/finance";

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
    const txId = Number(id);
    if (!Number.isSafeInteger(txId) || txId <= 0) {
      return NextResponse.json({ error: "ID transaksi tidak valid." }, { status: 400 });
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const tipe =
      body.tipe === "income" || body.tipe === "expense" ? (body.tipe as FinanceEntryType) : null;
    const tanggal = typeof body.tanggal === "string" ? body.tanggal.trim() : "";
    const kategori = typeof body.kategori === "string" ? body.kategori.trim() : "";
    const deskripsi = typeof body.deskripsi === "string" ? body.deskripsi.trim() : "";
    const nominal = Number(body.nominal);
    const metode = typeof body.metode === "string" ? body.metode.trim() : null;
    const status_bayar = normalizePaymentStatus(body.status_bayar);
    const referensi = typeof body.referensi === "string" ? body.referensi.trim() : null;
    const catatan = typeof body.catatan === "string" ? body.catatan.trim() : null;

    if (!tipe) return NextResponse.json({ error: "Tipe transaksi tidak valid." }, { status: 400 });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
      return NextResponse.json({ error: "Format tanggal tidak valid." }, { status: 400 });
    }
    if (!kategori) return NextResponse.json({ error: "Kategori wajib diisi." }, { status: 400 });
    if (!deskripsi) return NextResponse.json({ error: "Deskripsi wajib diisi." }, { status: 400 });
    if (!Number.isFinite(nominal) || nominal <= 0 || nominal > 1_000_000_000) {
      return NextResponse.json({ error: "Nominal harus lebih dari 0." }, { status: 400 });
    }

    const updated = await updateFinanceTransaction(txId, {
      tipe,
      tanggal,
      kategori,
      deskripsi,
      nominal: Math.round(nominal),
      metode: metode || null,
      status_bayar,
      referensi: referensi || null,
      catatan: catatan || null,
    });

    if (!updated) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    }

    revalidatePath("/admin/keuangan");
    return NextResponse.json({ ok: true, entry: updated });
  } catch (error) {
    console.error("PATCH /api/admin/finance/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui transaksi." },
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
    const txId = Number(id);
    if (!Number.isSafeInteger(txId) || txId <= 0) {
      return NextResponse.json({ error: "ID transaksi tidak valid." }, { status: 400 });
    }

    const deleted = await deleteFinanceTransaction(txId);
    if (!deleted) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    }

    revalidatePath("/admin/keuangan");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/finance/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus transaksi." },
      { status: 500 }
    );
  }
}
