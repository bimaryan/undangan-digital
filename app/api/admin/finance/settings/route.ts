import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import {
  deleteFinanceBudget,
  updateMonthlyTarget,
  upsertFinanceBudget,
} from "@/lib/finance";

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
    const target = Number(body.monthlyTarget);
    if (!Number.isFinite(target) || target < 100_000 || target > 10_000_000_000) {
      return NextResponse.json(
        { error: "Target bulanan minimal Rp 100.000." },
        { status: 400 }
      );
    }

    const saved = await updateMonthlyTarget(target);
    revalidatePath("/admin/keuangan");
    return NextResponse.json({ ok: true, monthlyTarget: saved });
  } catch (error) {
    console.error("PATCH /api/admin/finance/settings error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan target bulanan." },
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
    const kategori = typeof body.kategori === "string" ? body.kategori.trim() : "";
    const batas = Number(body.batas_bulanan);
    if (!kategori) {
      return NextResponse.json({ error: "Nama kategori anggaran wajib diisi." }, { status: 400 });
    }
    if (!Number.isFinite(batas) || batas < 1000 || batas > 1_000_000_000) {
      return NextResponse.json(
        { error: "Batas anggaran bulanan minimal Rp 1.000." },
        { status: 400 }
      );
    }

    const budget = await upsertFinanceBudget(kategori, batas);
    revalidatePath("/admin/keuangan");
    return NextResponse.json({ ok: true, budget }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/finance/settings error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan anggaran kategori." },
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
    const id = Number(body.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return NextResponse.json({ error: "ID anggaran tidak valid." }, { status: 400 });
    }

    const deleted = await deleteFinanceBudget(id);
    if (!deleted) {
      return NextResponse.json({ error: "Anggaran tidak ditemukan." }, { status: 404 });
    }

    revalidatePath("/admin/keuangan");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/finance/settings error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus anggaran." },
      { status: 500 }
    );
  }
}
