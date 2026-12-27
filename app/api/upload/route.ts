import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { MediaQuotaError, saveUploadedMedia } from "@/lib/media";
import { attachUploadedMedia, getUndanganBySlug } from "@/lib/undangan";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";

type FileTypeSpec = {
  mime: string;
  category: "image" | "audio";
  maxMb: number;
};

const EXTENSION_TYPES: Record<string, FileTypeSpec> = {
  jpg: { mime: "image/jpeg", category: "image", maxMb: 12 },
  jpeg: { mime: "image/jpeg", category: "image", maxMb: 12 },
  jfif: { mime: "image/jpeg", category: "image", maxMb: 12 },
  png: { mime: "image/png", category: "image", maxMb: 12 },
  webp: { mime: "image/webp", category: "image", maxMb: 12 },
  gif: { mime: "image/gif", category: "image", maxMb: 12 },
  avif: { mime: "image/avif", category: "image", maxMb: 12 },
  bmp: { mime: "image/bmp", category: "image", maxMb: 12 },
  mp3: { mime: "audio/mpeg", category: "audio", maxMb: 20 },
  m4a: { mime: "audio/mp4", category: "audio", maxMb: 20 },
  ogg: { mime: "audio/ogg", category: "audio", maxMb: 20 },
  wav: { mime: "audio/wav", category: "audio", maxMb: 20 },
  aac: { mime: "audio/aac", category: "audio", maxMb: 20 },
  flac: { mime: "audio/flac", category: "audio", maxMb: 20 },
};

const MIME_TYPES: Record<string, FileTypeSpec> = {
  "image/jpeg": EXTENSION_TYPES.jpg,
  "image/pjpeg": EXTENSION_TYPES.jpg,
  "image/png": EXTENSION_TYPES.png,
  "image/webp": EXTENSION_TYPES.webp,
  "image/gif": EXTENSION_TYPES.gif,
  "image/avif": EXTENSION_TYPES.avif,
  "image/bmp": EXTENSION_TYPES.bmp,
  "audio/mpeg": EXTENSION_TYPES.mp3,
  "audio/mp3": EXTENSION_TYPES.mp3,
  "audio/mp4": EXTENSION_TYPES.m4a,
  "audio/x-m4a": EXTENSION_TYPES.m4a,
  "audio/ogg": EXTENSION_TYPES.ogg,
  "audio/wav": EXTENSION_TYPES.wav,
  "audio/x-wav": EXTENSION_TYPES.wav,
  "audio/aac": EXTENSION_TYPES.aac,
  "audio/flac": EXTENSION_TYPES.flac,
};

function getExtension(filename: string) {
  const parts = filename.split(".");
  return parts.length > 1 ? parts.pop()?.toLowerCase() ?? "" : "";
}

/**
 * Inspects actual binary file headers (magic bytes) so renamed files,
 * WhatsApp downloads, or clipboard images are read accurately.
 */
function detectImageFromBytes(buf: Buffer): FileTypeSpec | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return EXTENSION_TYPES.jpg;
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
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
    return EXTENSION_TYPES.png;
  }
  // GIF: GIF87a / GIF89a
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return EXTENSION_TYPES.gif;
  }
  // WebP: RIFF....WEBP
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
    return EXTENSION_TYPES.webp;
  }
  // BMP: BM
  if (buf[0] === 0x42 && buf[1] === 0x4d) {
    return EXTENSION_TYPES.bmp;
  }
  // AVIF / ISO BMFF: ....ftypavif or ....ftypavis
  if (
    buf[4] === 0x66 &&
    buf[5] === 0x74 &&
    buf[6] === 0x79 &&
    buf[7] === 0x70
  ) {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis") {
      return EXTENSION_TYPES.avif;
    }
  }

  return null;
}

function detectAudioFromBytes(buf: Buffer): FileTypeSpec | null {
  if (buf.length < 12) return null;

  if (buf.toString("ascii", 0, 3) === "ID3") {
    return EXTENSION_TYPES.mp3;
  }

  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) {
    const layer = (buf[1] >> 1) & 0x03;
    return layer === 0 ? EXTENSION_TYPES.aac : EXTENSION_TYPES.mp3;
  }

  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WAVE"
  ) {
    return EXTENSION_TYPES.wav;
  }

  if (buf.toString("ascii", 0, 4) === "OggS") {
    return EXTENSION_TYPES.ogg;
  }

  if (buf.toString("ascii", 4, 8) === "ftyp") {
    const brand = buf.toString("ascii", 8, 12);
    if (/^(M4A |M4B |isom|iso2|mp41|mp42)/.test(brand)) {
      return EXTENSION_TYPES.m4a;
    }
  }

  if (buf.toString("ascii", 0, 4) === "fLaC") {
    return EXTENSION_TYPES.flac;
  }

  return null;
}

async function canUpload(slug: string) {
  if (!slug) return null;

  // Upload hanya untuk admin yang sudah login. Tuan rumah tidak boleh
  // mengubah foto/musik undangan.
  const admin = await getAdminSession();
  if (!admin) return null;

  return (await getUndanganBySlug(slug)) ?? null;
}

export async function POST(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const formData = await req.formData();
    const rawFile = formData.get("file");
    const slug = String(formData.get("slug") ?? "").trim();
    const field = String(formData.get("field") ?? "").trim();

    if (!(rawFile instanceof File)) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
    }

    const isGlobalPreviewAudio = field === "preview_musik";
    let invitationId: number | null = null;

    if (isGlobalPreviewAudio) {
      const admin = await getAdminSession();
      if (!admin) {
        return NextResponse.json(
          { error: "Sesi admin tidak valid. Silakan login ulang lalu coba lagi." },
          { status: 401 }
        );
      }
    } else {
      const invitation = await canUpload(slug);
      if (!invitation) {
        return NextResponse.json(
          { error: "Sesi admin tidak valid. Silakan login ulang lalu coba lagi." },
          { status: 401 }
        );
      }
      invitationId = invitation.id;
    }

    if (rawFile.size === 0) {
      return NextResponse.json({ error: "File yang dipilih kosong." }, { status: 400 });
    }

    const buffer = Buffer.from(await rawFile.arrayBuffer());
    const extension = getExtension(rawFile.name);
    const fileType = detectImageFromBytes(buffer) ?? detectAudioFromBytes(buffer);
    const declaredType =
      MIME_TYPES[rawFile.type.toLowerCase()] ?? EXTENSION_TYPES[extension] ?? null;

    if (!fileType) {
      return NextResponse.json(
        {
          error:
            "Format file tidak dikenali atau tidak didukung. Gunakan foto JPG, PNG, WebP, GIF, AVIF, BMP atau audio MP3, M4A, OGG, WAV, AAC, FLAC.",
        },
        { status: 400 }
      );
    }

    if (declaredType && declaredType.category !== fileType.category) {
      return NextResponse.json(
        { error: "Jenis file tidak sesuai dengan isi file. Periksa kembali berkas Anda." },
        { status: 400 }
      );
    }

    const validField =
      (fileType.category === "image" &&
        (field === "foto_cover" || field === "foto_acara" || field === "gallery")) ||
      (fileType.category === "audio" && (field === "musik" || field === "preview_musik"));
    if (!validField) {
      return NextResponse.json({ error: "Tujuan file upload tidak valid." }, { status: 400 });
    }

    const maxBytes = fileType.maxMb * 1024 * 1024;
    if (rawFile.size > maxBytes) {
      return NextResponse.json(
        {
          error: `Ukuran ${fileType.category === "audio" ? "audio" : "gambar"} maksimal ${fileType.maxMb} MB.`,
        },
        { status: 400 }
      );
    }

    const id = randomUUID();
    await saveUploadedMedia({
      id,
      undangan_id: invitationId,
      filename: (rawFile.name || `media-${id}`).slice(0, 255),
      content_type: fileType.mime,
      size: buffer.length,
      content: buffer,
    });

    const url = `/api/media/${id}`;
    if (invitationId !== null && (field === "foto_cover" || field === "foto_acara" || field === "musik")) {
      await attachUploadedMedia(invitationId, field, url);
    }

    return NextResponse.json({
      id,
      url,
      type: fileType.category,
      mime: fileType.mime,
      size: buffer.length,
      filename: rawFile.name,
    });
  } catch (error) {
    if (error instanceof MediaQuotaError) {
      return NextResponse.json({ error: error.message }, { status: 413 });
    }
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah file. Pastikan database aktif dan coba lagi." },
      { status: 500 }
    );
  }
}
