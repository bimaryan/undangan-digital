import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import { createThemeTemplate, listThemeTemplates } from "@/lib/customThemes";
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

export async function GET() {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }
    const templates = await listThemeTemplates();
    return NextResponse.json({ templates });
  } catch (error) {
    console.error("GET /api/admin/theme-templates error:", error);
    return NextResponse.json({ error: "Gagal memuat daftar template studio." }, { status: 500 });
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
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return NextResponse.json({ error: "Nama template wajib diisi." }, { status: 400 });
    }

    const design = body.design_json as CustomThemeDesign | undefined;
    if (!design || !Array.isArray(design.pages) || design.pages.length === 0) {
      return NextResponse.json({ error: "Desain template tidak valid." }, { status: 400 });
    }

    const rawCat = typeof body.category === "string" ? (body.category as CategoryId) : "pernikahan";
    const category: CategoryId = VALID_CATEGORIES.has(rawCat) ? rawCat : "pernikahan";

    const template = await createThemeTemplate({
      name,
      category,
      description: typeof body.description === "string" ? body.description : undefined,
      design_json: design,
    });

    revalidatePath("/admin/tema");
    return NextResponse.json({ ok: true, template }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/theme-templates error:", error);
    return NextResponse.json({ error: "Gagal menyimpan template ke database." }, { status: 500 });
  }
}
