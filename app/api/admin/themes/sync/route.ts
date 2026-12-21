import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import { listCustomThemes, listThemeTemplates, syncBuiltinThemes } from "@/lib/customThemes";

export async function POST(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const result = await syncBuiltinThemes();
    const [themes, templates] = await Promise.all([
      listCustomThemes(false),
      listThemeTemplates(),
    ]);

    revalidatePath("/admin/tema");
    revalidatePath("/");
    return NextResponse.json({
      ok: true,
      ...result,
      themes,
      templates,
    });
  } catch (error) {
    console.error("POST /api/admin/themes/sync error:", error);
    return NextResponse.json(
      { error: "Gagal menyinkronkan tema bawaan ke database." },
      { status: 500 }
    );
  }
}
