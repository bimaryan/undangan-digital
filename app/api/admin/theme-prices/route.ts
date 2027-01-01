import { connection, NextRequest, NextResponse } from "next/server";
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
import { getFeaturedThemeBundle } from "@/lib/featuredTheme";

export async function GET() {
  await connection();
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
      const rawIsActive = (entry as Record<string, unknown>).is_active;
      const isActive = typeof rawIsActive === "boolean" ? rawIsActive : true;
      const rawReason = (entry as Record<string, unknown>).inactive_reason;
      const inactiveReason =
        typeof rawReason === "string" ? rawReason.trim().slice(0, 160) : "";
      const rawIsHidden = (entry as Record<string, unknown>).is_hidden;
      const isHidden = !isActive && rawIsHidden === true;
      const rawCustomName = (entry as Record<string, unknown>).custom_name;
      const customName =
        typeof rawCustomName === "string" ? rawCustomName.trim().slice(0, 120) : "";
      const rawCustomTags = (entry as Record<string, unknown>).custom_tags;
      const customTags =
        typeof rawCustomTags === "string" ? rawCustomTags.trim().slice(0, 160) : "";
      const rawPreviewMusikUrl = (entry as Record<string, unknown>).preview_musik_url;
      const previewMusikUrl =
        typeof rawPreviewMusikUrl === "string" ? rawPreviewMusikUrl.trim().slice(0, 500) : "";
      const rawPreviewMusikJudul = (entry as Record<string, unknown>).preview_musik_judul;
      const previewMusikJudul =
        typeof rawPreviewMusikJudul === "string" ? rawPreviewMusikJudul.trim().slice(0, 160) : "";
      const rawPreviewMusikStart = (entry as Record<string, unknown>).preview_musik_start;
      const previewMusikStart =
        typeof rawPreviewMusikStart === "string" ? rawPreviewMusikStart.trim().slice(0, 20) : "";
      const rawPreviewMusikEnd = (entry as Record<string, unknown>).preview_musik_end;
      const previewMusikEnd =
        typeof rawPreviewMusikEnd === "string" ? rawPreviewMusikEnd.trim().slice(0, 20) : "";
      const rawSortOrder = (entry as Record<string, unknown>).sort_order;
      const sortOrder =
        rawSortOrder !== undefined && rawSortOrder !== null && rawSortOrder !== ""
          ? Number(rawSortOrder)
          : undefined;
      const rawCatalogBadge = (entry as Record<string, unknown>).catalog_badge;
      const catalogBadge =
        typeof rawCatalogBadge === "string" ? rawCatalogBadge.trim().slice(0, 30) : undefined;
      const rawIsCustomRequest = (entry as Record<string, unknown>).is_custom_request;
      const isCustomRequest =
        typeof rawIsCustomRequest === "boolean" ? rawIsCustomRequest : undefined;
      const rawRequestClient = (entry as Record<string, unknown>).request_client;
      const requestClient =
        typeof rawRequestClient === "string" ? rawRequestClient.trim().slice(0, 120) : undefined;
      const rawRequestNotes = (entry as Record<string, unknown>).request_notes;
      const requestNotes =
        typeof rawRequestNotes === "string" ? rawRequestNotes.trim().slice(0, 255) : undefined;

      updates.push({
        tema_id: temaId,
        nominal: Math.round(nominal),
        label_prefix: labelPrefix,
        is_active: isActive,
        inactive_reason: inactiveReason,
        is_hidden: isHidden,
        custom_name: customName,
        custom_tags: customTags,
        preview_musik_url: previewMusikUrl,
        preview_musik_judul: previewMusikJudul,
        preview_musik_start: previewMusikStart,
        preview_musik_end: previewMusikEnd,
        ...(sortOrder !== undefined && Number.isFinite(sortOrder) ? { sort_order: sortOrder } : {}),
        ...(catalogBadge !== undefined ? { catalog_badge: catalogBadge } : {}),
        ...(isCustomRequest !== undefined ? { is_custom_request: isCustomRequest } : {}),
        ...(requestClient !== undefined ? { request_client: requestClient } : {}),
        ...(requestNotes !== undefined ? { request_notes: requestNotes } : {}),
      });
    }

    const items = await bulkUpdateThemePrices(updates);
    const featuredBundle = await getFeaturedThemeBundle().catch(() => null);

    revalidatePath("/");
    revalidatePath("/admin/harga");
    revalidatePath("/admin/keuangan");

    return NextResponse.json({
      ok: true,
      items,
      featured: featuredBundle?.featured ?? null,
      metrics: featuredBundle?.metrics ?? null,
    });
  } catch (error) {
    console.error("PUT /api/admin/theme-prices error:", error);
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Gagal menyimpan perubahan harga tema.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
