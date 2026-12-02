import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import { deleteThemeMedia } from "@/lib/customThemes";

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
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      return NextResponse.json({ error: "ID media tidak valid." }, { status: 400 });
    }

    const deleted = await deleteThemeMedia(id);
    if (!deleted) {
      return NextResponse.json({ error: "Media tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/themes/media/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus media." }, { status: 500 });
  }
}
