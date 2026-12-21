import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import { listThemeMedia, saveThemeMedia } from "@/lib/customThemes";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

function isSafeSvg(buf: Buffer): boolean {
  const text = buf.toString("utf8").toLowerCase();
  if (!text.includes("<svg") || text.length > 1024 * 1024) return false;
  if (/<script|<\/?iframe|<\/?foreignobject|<\/?object|<\/?embed|<link|@import/.test(text)) {
    return false;
  }
  if (/\son[a-z]+\s*=/.test(text) || /javascript\s*:/.test(text)) return false;
  if (/(?:xlink:)?href\s*=\s*["'](?:https?:)?\/\//.test(text)) return false;
  return true;
}

function detectImageMime(buf: Buffer): string | null {
  const head = buf.subarray(0, 512).toString("utf8").trimStart().toLowerCase();
  if (head.startsWith("<svg") || head.startsWith("<?xml")) {
    return isSafeSvg(buf) ? "image/svg+xml" : null;
  }
  if (buf.length < 12) return null;
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  // PNG
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return "image/gif";
  }
  // WebP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return "image/webp";
  }
  // BMP
  if (buf[0] === 0x42 && buf[1] === 0x4d) return "image/bmp";
  // AVIF
  if (buf[4] === 0x66 && buf[5] === 0x74 && buf[6] === 0x79 && buf[7] === 0x70) {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis") return "image/avif";
  }
  return null;
}

export async function GET() {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }
    const media = await listThemeMedia(80);
    return NextResponse.json({ media });
  } catch (error) {
    console.error("GET /api/admin/themes/media error:", error);
    return NextResponse.json({ error: "Gagal memuat pustaka media studio." }, { status: 500 });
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

    const formData = await req.formData();
    const rawFile = formData.get("file");
    const rawTemaId = formData.get("temaId");
    const temaIdNum = rawTemaId ? Number(rawTemaId) : NaN;
    const temaId = Number.isSafeInteger(temaIdNum) && temaIdNum > 0 ? temaIdNum : null;

    if (!(rawFile instanceof File)) {
      return NextResponse.json({ error: "File gambar tidak ditemukan." }, { status: 400 });
    }
    if (rawFile.size <= 0) {
      return NextResponse.json({ error: "File gambar kosong." }, { status: 400 });
    }
    if (rawFile.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Ukuran gambar maksimal 10 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await rawFile.arrayBuffer());
    const mime = detectImageMime(buffer);
    if (!mime) {
      return NextResponse.json(
        { error: "Format gambar tidak didukung. Gunakan JPG, PNG, WebP, GIF, AVIF, BMP, atau SVG." },
        { status: 400 }
      );
    }

    const id = randomUUID();
    const saved = await saveThemeMedia({
      id,
      tema_id: temaId,
      filename: (rawFile.name || `studio-${id}`).slice(0, 255),
      content_type: mime,
      size: buffer.length,
      content: buffer,
    });

    return NextResponse.json({ ok: true, media: saved }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/themes/media error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan gambar ke database." },
      { status: 500 }
    );
  }
}
