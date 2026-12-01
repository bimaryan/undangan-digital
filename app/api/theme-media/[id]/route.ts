import { getThemeMediaContent } from "@/lib/customThemes";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!/^[a-f0-9-]{36}$/i.test(id)) {
    return Response.json({ error: "Media tema tidak ditemukan" }, { status: 404 });
  }

  try {
    const media = await getThemeMediaContent(id);
    if (!media) {
      return Response.json({ error: "Media tema tidak ditemukan" }, { status: 404 });
    }

    return new Response(new Uint8Array(media.content), {
      headers: {
        "Content-Type": media.content_type,
        "Content-Disposition": `inline; filename="${media.filename.replace(/["\\]/g, "_")}"`,
        "Content-Length": String(media.size),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("GET /api/theme-media/[id] error:", error);
    return Response.json({ error: "Gagal memuat media tema" }, { status: 500 });
  }
}
