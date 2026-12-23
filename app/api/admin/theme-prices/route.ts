import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import {
  bulkUpdateThemePrices,
  listThemePrices,
  MAX_THEME_PRICE,
  MIN_THEME_PRICE,
  type ThemePriceUpdateInput,
} from "@/lib/themePrices";

export async function GET() {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }
    const items = await listThemePrices();
    return NextResponse.json({ items });
  } catch (error) {
    console.error("GET /api/admin/theme-prices error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar harga tema dari database." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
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
      return NextResponse.json({ error: "Format data harga tidak valid." }, { status: 400 });
    }

    const rawList = Array.isArray(body.updates)
      ? body.updates
      : body.tema_id
        ? [body]
        : null;

    if (!rawList || rawList.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada perubahan harga tema yang dikirim." },
        { status: 400 }
      );
    }

    const updates: ThemePriceUpdateInput[] = [];
    for (const entry of rawList) {
      if (!entry || typeof entry !== "object") {
        return NextResponse.json({ error: "Item harga tidak valid." }, { status: 400 });
      }
      const temaId = String((entry as Record<string, unknown>).tema_id ?? "").trim();
      const rawNominal = (entry as Record<string, unknown>).nominal;
      const nominal =
        typeof rawNominal === "string"
          ? Number(rawNominal.replace(/[^0-9]/g, ""))
          : Number(rawNominal);

      if (!temaId) {
        return NextResponse.json({ error: "ID tema wajib diisi." }, { status: 400 });
      }
      if (!Number.isFinite(nominal) || nominal < MIN_THEME_PRICE || nominal > MAX_THEME_PRICE) {
        return NextResponse.json(
          {
            error: `Nominal harga untuk tema "${temaId}" harus antara Rp 1.000 hingga Rp 100.000.000.`,
          },
          { status: 400 }
        );
      }

      const rawPrefix = (entry as Record<string, unknown>).label_prefix;
      const labelPrefix = typeof rawPrefix === "string" ? rawPrefix.trim().slice(0, 40) : "Mulai";

      updates.push({
        tema_id: temaId,
        nominal: Math.round(nominal),
        label_prefix: labelPrefix,
      });
    }

    const items = await bulkUpdateThemePrices(updates);

    revalidatePath("/");
    revalidatePath("/admin/harga");
    revalidatePath("/admin/keuangan");

    return NextResponse.json({ ok: true, items });
  } catch (error) {
    console.error("PUT /api/admin/theme-prices error:", error);
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Gagal menyimpan perubahan harga tema.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
