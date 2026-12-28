import { connection, NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isValidStaticQrisPayload } from "@/lib/qrisDynamic";
import {
  MAX_QRIS_STATIS_BYTES,
  deleteStaticQrisImage,
  detectStaticQrisImageType,
  extractStaticQrisPayloadFromImage,
  getStaticQrisImage,
  getStaticQrisMeta,
  saveStaticQrisImage,
  saveStaticQrisPayload,
} from "@/lib/qrisStatis";
import { isSameOrigin } from "@/lib/session";

/**
 * Gambar QRIS pembayaran PRIVATE — semua method wajib sesi admin (`admin_session`).
 *
 * - GET (tanpa ?file) → metadata JSON saja (nama file, tipe, ukuran).
 * - GET ?file=1 → biner gambar dengan `Cache-Control: private, no-store`.
 *   Tanpa cookie admin valid selalu 401, jadi gambar tidak bisa diakses,
 *   di-hotlink, atau diindeks publik seperti `/api/media/*`.
 * - POST (FormData `file`) → upload/ganti gambar (magic-bytes + maks 2 MB).
 * - DELETE → hapus gambar cadangan.
 */

const PRIVATE_IMAGE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
} as const;

export async function GET(req: NextRequest) {
  await connection();
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    if (req.nextUrl.searchParams.get("file") === "1") {
      const image = await getStaticQrisImage();
      if (!image) {
        return NextResponse.json({ error: "QRIS statis belum diatur." }, { status: 404 });
      }
      return new NextResponse(new Uint8Array(image.content), {
        headers: {
          "Content-Type": image.content_type,
          "Content-Disposition": `inline; filename="${image.filename.replace(/["\\]/g, "_")}"`,
          "Content-Length": String(image.size),
          ...PRIVATE_IMAGE_HEADERS,
        },
      });
    }

    const meta = await getStaticQrisMeta();
    return NextResponse.json(
      { ok: true, qris: meta },
      { headers: PRIVATE_IMAGE_HEADERS }
    );
  } catch (error) {
    console.error("GET /api/admin/qris-statis error:", error);
    return NextResponse.json(
      { error: "Gagal memuat QRIS statis dari database." },
      { status: 500 }
    );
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

    // Aksi JSON: ekstrak payload dari gambar / tempel payload manual.
    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const body = await req.json().catch(() => null);
      const action = typeof body?.action === "string" ? body.action : "";
      if (action === "extract") {
        const ok = await extractStaticQrisPayloadFromImage();
        if (!ok) {
          return NextResponse.json(
            {
              error:
                "Gambar QRIS tidak terbaca sebagai QR yang valid. Coba gambar lebih jelas, atau tempel payload secara manual.",
            },
            { status: 422 }
          );
        }
        return NextResponse.json({ ok: true, qris: await getStaticQrisMeta() });
      }
      if (action === "set-payload") {
        const payload = typeof body?.payload === "string" ? body.payload.trim() : "";
        const metaBefore = await getStaticQrisMeta();
        if (!metaBefore.exists) {
          return NextResponse.json(
            { error: "Unggah gambar QRIS terlebih dahulu sebelum menyimpan payload." },
            { status: 400 }
          );
        }
        if (payload && !isValidStaticQrisPayload(payload)) {
          return NextResponse.json(
            { error: "Payload QRIS tidak valid (format/CRC tidak cocok). Periksa kembali teks yang ditempel." },
            { status: 400 }
          );
        }
        const meta = await saveStaticQrisPayload(payload ? payload : null);
        return NextResponse.json({ ok: true, qris: meta });
      }
      return NextResponse.json({ error: "Aksi tidak dikenal." }, { status: 400 });
    }

    const formData = await req.formData().catch(() => null);
    const rawFile = formData?.get("file");
    if (!(rawFile instanceof File)) {
      return NextResponse.json({ error: "File gambar QRIS tidak ditemukan." }, { status: 400 });
    }
    if (rawFile.size === 0) {
      return NextResponse.json({ error: "File yang dipilih kosong." }, { status: 400 });
    }
    if (rawFile.size > MAX_QRIS_STATIS_BYTES) {
      return NextResponse.json(
        { error: `Ukuran gambar QRIS maksimal ${MAX_QRIS_STATIS_BYTES / (1024 * 1024)} MB.` },
        { status: 413 }
      );
    }

    const buffer = Buffer.from(await rawFile.arrayBuffer());
    const detectedType = detectStaticQrisImageType(buffer);
    if (!detectedType) {
      return NextResponse.json(
        {
          error:
            "Format file tidak dikenali sebagai gambar. Gunakan JPG, PNG, WebP, GIF, AVIF, atau BMP.",
        },
        { status: 400 }
      );
    }

    await saveStaticQrisImage({
      filename: rawFile.name || "qris-statis",
      content_type: detectedType,
      size: buffer.length,
      content: buffer,
    });
    // Coba ekstrak payload langsung dari gambar yang baru diunggah agar
    // checkout bisa langsung memakai QR dinamis. Gagal ekstrak bukan error
    // upload — admin bisa extract manual / tempel payload.
    await extractStaticQrisPayloadFromImage().catch(() => false);
    const meta = await getStaticQrisMeta();

    return NextResponse.json({ ok: true, qris: meta });
  } catch (error) {
    console.error("POST /api/admin/qris-statis error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan gambar QRIS statis ke database." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    await deleteStaticQrisImage();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/qris-statis error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus gambar QRIS statis dari database." },
      { status: 500 }
    );
  }
}
