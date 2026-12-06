import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import {
  deleteCustomTheme,
  duplicateCustomTheme,
  getCustomThemeById,
  resetBuiltinTheme,
  updateCustomTheme,
} from "@/lib/customThemes";
import { getCategoryUrlSlug } from "@/themes";
import type { CategoryId } from "@/themes/types";
import type { CustomThemeDesign } from "@/themes/customThemeTypes";

const VALID_CATEGORIES = new Set<CategoryId>([
  "pernikahan",
  "khitanan",
  "aqiqah",
  "ulangtahun",
  "syukuran",
  "reuni",
]);

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const { id } = await params;
    const themeId = Number(id);
    if (!Number.isSafeInteger(themeId) || themeId <= 0) {
      return NextResponse.json({ error: "ID tema tidak valid." }, { status: 400 });
    }

    const theme = await getCustomThemeById(themeId);
    if (!theme) {
      return NextResponse.json({ error: "Tema tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ theme });
  } catch (error) {
    console.error("GET /api/admin/themes/[id] error:", error);
    return NextResponse.json({ error: "Gagal memuat tema." }, { status: 500 });
  }
}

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
    const themeId = Number(id);
    if (!Number.isSafeInteger(themeId) || themeId <= 0) {
      return NextResponse.json({ error: "ID tema tidak valid." }, { status: 400 });
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const rawCat = typeof body.category === "string" ? (body.category as CategoryId) : undefined;
    const category = rawCat && VALID_CATEGORIES.has(rawCat) ? rawCat : undefined;
    const createRevision = body.createRevision === true;
    const revisionLabel =
      typeof body.revisionLabel === "string" ? body.revisionLabel : undefined;

    const updated = await updateCustomTheme(themeId, {
      name: typeof body.name === "string" ? body.name : undefined,
      slug: typeof body.slug === "string" ? body.slug : undefined,
      category,
      tags: typeof body.tags === "string" ? body.tags : undefined,
      price_label: typeof body.price_label === "string" ? body.price_label : undefined,
      summary: typeof body.summary === "string" ? body.summary : undefined,
      status: body.status === "draft" || body.status === "published" ? body.status : undefined,
      design_json:
        body.design_json && typeof body.design_json === "object"
          ? (body.design_json as CustomThemeDesign)
          : undefined,
      createRevision,
      revisionLabel,
    });

    if (!updated) {
      return NextResponse.json({ error: "Tema tidak ditemukan." }, { status: 404 });
    }

    revalidatePath("/admin/tema");
    revalidatePath(`/admin/tema/${themeId}`);
    revalidatePath(`/${getCategoryUrlSlug(updated.category)}/${updated.slug}`);
    revalidatePath("/");
    return NextResponse.json({ ok: true, theme: updated });
  } catch (error) {
    console.error("PATCH /api/admin/themes/[id] error:", error);
    return NextResponse.json({ error: "Gagal menyimpan tema." }, { status: 500 });
  }
}

export async function POST(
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
    const themeId = Number(id);
    if (!Number.isSafeInteger(themeId) || themeId <= 0) {
      return NextResponse.json({ error: "ID tema tidak valid." }, { status: 400 });
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    if (body.action === "reset") {
      const restored = await resetBuiltinTheme(themeId);
      if (!restored) {
        return NextResponse.json(
          { error: "Hanya tema bawaan yang dapat dikembalikan ke desain awal." },
          { status: 400 }
        );
      }
      revalidatePath("/admin/tema");
      revalidatePath(`/admin/tema/${themeId}`);
      revalidatePath(`/${getCategoryUrlSlug(restored.category)}/${restored.slug}`);
      revalidatePath("/");
      return NextResponse.json({ ok: true, theme: restored });
    }

    const copy = await duplicateCustomTheme(themeId);
    if (!copy) {
      return NextResponse.json({ error: "Tema asal tidak ditemukan." }, { status: 404 });
    }

    revalidatePath("/admin/tema");
    return NextResponse.json({ ok: true, theme: copy }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/themes/[id] duplicate error:", error);
    return NextResponse.json({ error: "Gagal menduplikat tema." }, { status: 500 });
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
    const themeId = Number(id);
    if (!Number.isSafeInteger(themeId) || themeId <= 0) {
      return NextResponse.json({ error: "ID tema tidak valid." }, { status: 400 });
    }

    const result = await deleteCustomTheme(themeId);
    if (result === "not_found") {
      return NextResponse.json({ error: "Tema tidak ditemukan." }, { status: 404 });
    }
    if (result === "builtin") {
      return NextResponse.json(
        {
          error:
            "Tema bawaan tidak dapat dihapus permanen. Ubah statusnya ke Draft di Studio jika ingin menyembunyikannya.",
        },
        { status: 400 }
      );
    }

    revalidatePath("/admin/tema");
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/themes/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus tema." }, { status: 500 });
  }
}
