import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import {
  createThemeRevision,
  getCustomThemeById,
  listThemeRevisions,
  restoreThemeRevision,
} from "@/lib/customThemes";
import { getCategoryUrlSlug } from "@/themes";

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

    const revisions = await listThemeRevisions(themeId);
    return NextResponse.json({ revisions });
  } catch (error) {
    console.error("GET /api/admin/themes/[id]/revisions error:", error);
    return NextResponse.json({ error: "Gagal memuat riwayat versi tema." }, { status: 500 });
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
    const action = typeof body.action === "string" ? body.action : "snapshot";

    if (action === "restore") {
      const revisionId = Number(body.revisionId);
      if (!Number.isSafeInteger(revisionId) || revisionId <= 0) {
        return NextResponse.json({ error: "ID revisi tidak valid." }, { status: 400 });
      }
      const restored = await restoreThemeRevision(themeId, revisionId);
      if (!restored) {
        return NextResponse.json({ error: "Revisi tidak ditemukan." }, { status: 404 });
      }
      const revisions = await listThemeRevisions(themeId);
      revalidatePath("/admin/tema");
      revalidatePath(`/admin/tema/${themeId}`);
      revalidatePath(`/${getCategoryUrlSlug(restored.category)}/${restored.slug}`);
      revalidatePath("/");
      return NextResponse.json({ ok: true, theme: restored, revisions });
    }

    const theme = await getCustomThemeById(themeId);
    if (!theme) {
      return NextResponse.json({ error: "Tema tidak ditemukan." }, { status: 404 });
    }

    const label =
      typeof body.label === "string" && body.label.trim()
        ? body.label.trim()
        : "Snapshot Manual";
    const revision = await createThemeRevision(themeId, theme.design_json, label);
    const revisions = await listThemeRevisions(themeId);
    return NextResponse.json({ ok: true, revision, revisions }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/themes/[id]/revisions error:", error);
    return NextResponse.json({ error: "Gagal memproses riwayat versi." }, { status: 500 });
  }
}
