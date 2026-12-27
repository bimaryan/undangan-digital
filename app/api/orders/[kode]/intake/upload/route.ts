import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { MediaQuotaError, saveUploadedMedia } from "@/lib/media";
import { findOrderByCodeAndIntakeToken } from "@/lib/orderIntakeServer";
import { rateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/session";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB per foto

function detectImageMime(buf: Buffer): { mime: string; ext: string } | null {
  if (buf.length < 12) return null;
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  // PNG
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return { mime: "image/png", ext: "png" };
  }
  // WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  // GIF
  if (buf.subarray(0, 3).toString("ascii") === "GIF") {
    return { mime: "image/gif", ext: "gif" };
  }
  // AVIF / HEIF ftyp box
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis") {
      return { mime: "image/avif", ext: "avif" };
    }
  }
  return null;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ kode: string }> }
) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`intake-upload:${ip}`, 24, 15 * 60 * 1000))) {
      return NextResponse.json(
        { error: "Terlalu banyak unggahan foto. Tunggu beberapa menit lalu coba lagi." },
        { status: 429 }
      );
    }

    const { kode } = await params;
    const formData = await req.formData();
    const token = String(formData.get("token") || "").trim();
    const file = formData.get("file");

    if (!token) {
      return NextResponse.json({ error: "Token formulir tidak valid." }, { status: 401 });
    }

    const order = await findOrderByCodeAndIntakeToken(decodeURIComponent(kode), token);
    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan atau tautan tidak valid." },
        { status: 404 }
      );
    }
    if (order.status === "cancelled") {
      return NextResponse.json(
        { error: "Pesanan sudah dibatalkan sehingga tidak dapat mengunggah foto." },
        { status: 409 }
      );
    }

    const existingPhotos = Array.isArray(order.intake_data?.galeri_foto)
      ? order.intake_data.galeri_foto.length
      : 0;
    if (existingPhotos >= 12) {
      return NextResponse.json(
        { error: "Maksimal 12 foto per pesanan. Hapus foto lama atau gunakan tautan Google Drive." },
        { status: 400 }
      );
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "File foto tidak ditemukan." }, { status: 400 });
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Ukuran foto maksimal 5 MB per file." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detected = detectImageMime(buffer);
    if (!detected) {
      return NextResponse.json(
        { error: "Format foto harus JPG, PNG, WebP, GIF, atau AVIF." },
        { status: 400 }
      );
    }

    const id = randomUUID();
    const safeOrig = (file.name || `foto.${detected.ext}`)
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 80);
    const filename = `intake-${order.kode_pesanan}-${safeOrig}`;

    await saveUploadedMedia({
      id,
      undangan_id: null,
      filename,
      content_type: detected.mime,
      size: buffer.length,
      content: buffer,
    });

    return NextResponse.json({
      ok: true,
      id,
      url: `/api/media/${id}`,
      filename: safeOrig,
    });
  } catch (error) {
    if (error instanceof MediaQuotaError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("POST /api/orders/[kode]/intake/upload error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah foto. Coba lagi atau cantumkan link Google Drive." },
      { status: 500 }
    );
  }
}
