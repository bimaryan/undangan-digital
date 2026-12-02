import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import { createCustomTheme, listCustomThemes } from "@/lib/customThemes";
import type { CategoryId } from "@/themes/types";
import type { CustomThemeDesign, StarterTemplateKey } from "@/themes/customThemeTypes";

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
    const themes = await listCustomThemes(false);
    return NextResponse.json({ themes });
  } catch (error) {
    console.error("GET /api/admin/themes error:", error);
    return NextResponse.json({ error: "Gagal memuat daftar tema kustom." }, { status: 500 });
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
      return NextResponse.json({ error: "Nama tema wajib diisi." }, { status: 400 });
    }

    const rawCat = typeof body.category === "string" ? (body.category as CategoryId) : "pernikahan";
    const category: CategoryId = VALID_CATEGORIES.has(rawCat) ? rawCat : "pernikahan";
    const starterTemplate =
      typeof body.starterTemplate === "string"
        ? (body.starterTemplate as StarterTemplateKey)
        : "royal-ivory";
    const templateId =
      typeof body.templateId === "number" && Number.isSafeInteger(body.templateId) && body.templateId > 0
        ? body.templateId
        : undefined;
    const templateKey = typeof body.templateKey === "string" ? body.templateKey.trim() : undefined;

    const theme = await createCustomTheme({
      name,
      slug: typeof body.slug === "string" ? body.slug : undefined,
      category,
      tags: typeof body.tags === "string" ? body.tags : undefined,
      price_label: typeof body.price_label === "string" ? body.price_label : undefined,
      summary: typeof body.summary === "string" ? body.summary : undefined,
      status: body.status === "draft" ? "draft" : "published",
      starterTemplate,
      templateId,
      templateKey,
      design_json:
        body.design_json && typeof body.design_json === "object"
          ? (body.design_json as CustomThemeDesign)
          : undefined,
    });

    revalidatePath("/admin/tema");
    revalidatePath("/");
    return NextResponse.json({ ok: true, theme }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/themes error:", error);
    return NextResponse.json({ error: "Gagal membuat tema baru." }, { status: 500 });
  }
}
