import { connection, NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import {
  bulkDeleteFinanceTransactions,
  createFinanceTransaction,
  getFinanceSnapshot,
  normalizePaymentStatus,
  type FinanceEntryType,
} from "@/lib/finance";

function validateTransactionBody(body: Record<string, unknown>) {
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

  if (!tipe) return { error: "Tipe transaksi harus pemasukan atau pengeluaran." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
    return { error: "Format tanggal tidak valid (YYYY-MM-DD)." };
  }
  if (!kategori) return { error: "Kategori transaksi wajib diisi." };
  if (!deskripsi) return { error: "Deskripsi transaksi wajib diisi." };
  if (!Number.isFinite(nominal) || nominal <= 0 || nominal > 1_000_000_000) {
    return { error: "Nominal harus berupa angka lebih dari 0." };
  }

  return {
    data: {
      tipe,
      tanggal,
      kategori,
      deskripsi,
      nominal: Math.round(nominal),
      metode: metode || null,
      status_bayar,
      referensi: referensi || null,
      catatan: catatan || null,
    },
  };
}

export async function GET() {
  await connection();
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const snapshot = await getFinanceSnapshot();
    return NextResponse.json(snapshot);
  } catch (error) {
    console.error("GET /api/admin/finance error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data laporan keuangan." },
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

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const parsed = validateTransactionBody(body);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const entry = await createFinanceTransaction(parsed.data);
    revalidatePath("/admin/keuangan");
    return NextResponse.json({ ok: true, entry }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/finance error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan transaksi keuangan." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const rawIds = Array.isArray(body.ids) ? body.ids : [];
    const ids = rawIds.map((item) => Number(item)).filter((n) => Number.isSafeInteger(n) && n > 0);
    if (ids.length === 0) {
      return NextResponse.json({ error: "Pilih minimal satu transaksi manual." }, { status: 400 });
    }

    const deletedCount = await bulkDeleteFinanceTransactions(ids);
    revalidatePath("/admin/keuangan");
    return NextResponse.json({ ok: true, deletedCount });
  } catch (error) {
    console.error("DELETE /api/admin/finance error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus transaksi terpilih." },
      { status: 500 }
    );
  }
}
