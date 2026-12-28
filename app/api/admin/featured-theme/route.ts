import { connection, NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import { getThemeById } from "@/themes";
import {
  getFeaturedThemeBundle,
  normalizeFeaturedMode,
  updateFeaturedThemeConfig,
} from "@/lib/featuredTheme";

export async function GET() {
  await connection();
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }
    const bundle = await getFeaturedThemeBundle();
    return NextResponse.json(bundle);
  } catch (error) {
    console.error("GET /api/admin/featured-theme error:", error);
    return NextResponse.json(
      { error: "Gagal memuat pengaturan tema unggulan." },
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
      return NextResponse.json(
        { error: "Format pengaturan tema unggulan tidak valid." },
        { status: 400 }
      );
    }

    const rawMode = typeof body.mode === "string" ? body.mode.trim() : "";
    if (rawMode !== "manual" && rawMode !== "auto_orders" && rawMode !== "auto_popular") {
      return NextResponse.json(
        { error: "Mode tema unggulan tidak dikenali." },
        { status: 400 }
      );
    }

    const rawThemeId =
      typeof body.manual_theme_id === "string" ? body.manual_theme_id.trim() : "";
    const resolvedTheme = getThemeById(rawThemeId);
    if (!resolvedTheme) {
      return NextResponse.json(
        { error: "Tema pilihan admin tidak ditemukan di katalog." },
        { status: 400 }
      );
    }

    const bundle = await updateFeaturedThemeConfig({
      mode: normalizeFeaturedMode(rawMode),
      manualThemeId: resolvedTheme.id,
    });

    revalidatePath("/");
    revalidatePath("/admin/harga");

    return NextResponse.json({ ok: true, ...bundle });
  } catch (error) {
    console.error("PUT /api/admin/featured-theme error:", error);
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Gagal menyimpan pengaturan tema unggulan.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
