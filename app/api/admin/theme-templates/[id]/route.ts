import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import { deleteThemeTemplate } from "@/lib/customThemes";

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
    const templateId = Number(id);
    if (!Number.isSafeInteger(templateId) || templateId <= 0) {
      return NextResponse.json({ error: "ID template tidak valid." }, { status: 400 });
    }

    const result = await deleteThemeTemplate(templateId);
    if (result === "not_found") {
      return NextResponse.json({ error: "Template tidak ditemukan." }, { status: 404 });
    }
    if (result === "builtin") {
      return NextResponse.json(
        { error: "Template bawaan sistem tidak dapat dihapus." },
        { status: 400 }
      );
    }

    revalidatePath("/admin/tema");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/theme-templates/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus template." }, { status: 500 });
  }
}
