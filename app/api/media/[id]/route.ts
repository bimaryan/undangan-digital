import { connection, NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteUploadedMedia, getUploadedMedia, type UploadedMedia } from "@/lib/media";
import { isSameOrigin } from "@/lib/session";
import { getUndanganBySlug } from "@/lib/undangan";

type CachedAudioEntry = {
  media: UploadedMedia;
  expiresAt: number;
};

const AUDIO_CACHE_TTL_MS = 10 * 60 * 1000; // 10 menit
const AUDIO_CACHE_MAX_ITEMS = 16;
const AUDIO_CACHE_MAX_BYTES = 64 * 1024 * 1024; // 64 MB batas RAM aman

const audioMediaCache = new Map<string, CachedAudioEntry>();
let audioCacheBytes = 0;

function getCachedAudioMedia(id: string): UploadedMedia | null {
  const entry = audioMediaCache.get(id);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    audioCacheBytes = Math.max(0, audioCacheBytes - entry.media.size);
    audioMediaCache.delete(id);
    return null;
  }
  // LRU bump: pindahkan ke akhir Map
  audioMediaCache.delete(id);
  audioMediaCache.set(id, entry);
  return entry.media;
}

function setCachedAudioMedia(id: string, media: UploadedMedia): void {
  if (!media.content_type.startsWith("audio/") || media.size > 15 * 1024 * 1024) {
    return;
  }
  const existing = audioMediaCache.get(id);
  if (existing) {
    audioCacheBytes = Math.max(0, audioCacheBytes - existing.media.size);
    audioMediaCache.delete(id);
  }
  while (
    audioMediaCache.size >= AUDIO_CACHE_MAX_ITEMS ||
    audioCacheBytes + media.size > AUDIO_CACHE_MAX_BYTES
  ) {
    const oldestKey = audioMediaCache.keys().next().value;
    if (!oldestKey) break;
    const oldest = audioMediaCache.get(oldestKey);
    if (oldest) {
      audioCacheBytes = Math.max(0, audioCacheBytes - oldest.media.size);
    }
    audioMediaCache.delete(oldestKey);
  }
  audioMediaCache.set(id, {
    media,
    expiresAt: Date.now() + AUDIO_CACHE_TTL_MS,
  });
  audioCacheBytes += media.size;
}

function evictCachedAudioMedia(id: string): void {
  const existing = audioMediaCache.get(id);
  if (!existing) return;
  audioCacheBytes = Math.max(0, audioCacheBytes - existing.media.size);
  audioMediaCache.delete(id);
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection();
  const { id } = await params;

  if (!/^[a-f0-9-]{36}$/i.test(id)) {
    return Response.json({ error: "Media tidak ditemukan" }, { status: 404 });
  }

  try {
    let media = getCachedAudioMedia(id);
    if (!media) {
      media = await getUploadedMedia(id);
      if (!media) return Response.json({ error: "Media tidak ditemukan" }, { status: 404 });
      setCachedAudioMedia(id, media);
    }

    const etag = `"${media.id}"`;
    const range = request.headers.get("range");
    const ifNoneMatch = request.headers.get("if-none-match");
    if (!range && ifNoneMatch && ifNoneMatch.replace(/^W\//, "") === etag) {
      return new Response(null, {
        status: 304,
        headers: {
          ETag: etag,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    const baseHeaders = {
      "Content-Type": media.content_type,
      "Content-Disposition": `inline; filename="${media.filename.replace(/["\\]/g, "_")}"`,
      "Accept-Ranges": "bytes",
      ETag: etag,
      "Cache-Control": "public, max-age=31536000, immutable",
    };

    // Audio controls use byte ranges to seek and some mobile browsers require
    // a 206 response before they will play an uploaded track.
    const match = range?.match(/^bytes=(\d+)-(\d*)$/);
    if (match) {
      const start = Number(match[1]);
      const end = match[2] ? Math.min(Number(match[2]), media.size - 1) : media.size - 1;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= media.size) {
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${media.size}` },
        });
      }

      const chunk = media.content.subarray(start, end + 1);
      return new Response(new Uint8Array(chunk), {
        status: 206,
        headers: {
          ...baseHeaders,
          "Content-Length": String(chunk.length),
          "Content-Range": `bytes ${start}-${end}/${media.size}`,
        },
      });
    }

    return new Response(new Uint8Array(media.content), {
      headers: {
        ...baseHeaders,
        "Content-Length": String(media.size),
      },
    });
  } catch (error) {
    console.error("Media GET error:", error);
    return Response.json({ error: "Gagal memuat media" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json(
        { error: "Sesi admin tidak valid. Silakan login ulang lalu coba lagi." },
        { status: 401 }
      );
    }

    const { id } = await params;
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      return NextResponse.json({ error: "Media tidak ditemukan." }, { status: 404 });
    }

    const slug = request.nextUrl.searchParams.get("slug")?.trim() || "";
    let expectedUndanganId: number | undefined;
    if (slug) {
      const invitation = await getUndanganBySlug(slug);
      if (!invitation) {
        return NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 });
      }
      expectedUndanganId = Number(invitation.id);
    }

    const result = await deleteUploadedMedia(id, expectedUndanganId);
    if (!result) {
      return NextResponse.json({ error: "Media tidak ditemukan." }, { status: 404 });
    }
    evictCachedAudioMedia(id);

    return NextResponse.json({
      ok: true,
      id: result.deleted.id,
      url: `/api/media/${result.deleted.id}`,
      filename: result.deleted.filename,
      uploadedImages: result.uploadedImages,
    });
  } catch (error) {
    console.error("Media DELETE error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus media dari database." },
      { status: 500 }
    );
  }
}
