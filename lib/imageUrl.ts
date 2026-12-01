export type NormalizedImageResult = {
  src: string;
  sourceLabel: string | null;
  isLegacyUpload: boolean;
  wasConverted: boolean;
};

/**
 * Normalizes user-entered image URLs (local paths, /api/media/*, Google Drive,
 * Dropbox, protocol-relative URLs, data/blob URIs) into a browser-renderable
 * image `src`.
 */
export function normalizeImageUrl(raw?: string | null): NormalizedImageResult {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) {
    return { src: "", sourceLabel: null, isLegacyUpload: false, wasConverted: false };
  }

  // Local previews and inline data URIs
  if (trimmed.startsWith("blob:") || trimmed.startsWith("data:image/")) {
    return {
      src: trimmed,
      sourceLabel: trimmed.startsWith("blob:") ? "Pratinjau lokal" : "Gambar inline",
      isLegacyUpload: false,
      wasConverted: false,
    };
  }

  // Relative local paths without leading slash (e.g. "images/cover.jpg" or "uploads/foo.jpg")
  if (/^(uploads|images|api\/media|api\/theme-media)\//i.test(trimmed)) {
    const withSlash = `/${trimmed}`;
    return {
      src: withSlash,
      sourceLabel: withSlash.startsWith("/api/theme-media/")
        ? "Database media studio"
        : withSlash.startsWith("/api/media/")
          ? "Database media"
          : "File lokal",
      isLegacyUpload: withSlash.startsWith("/uploads/"),
      wasConverted: true,
    };
  }

  if (trimmed.startsWith("/")) {
    return {
      src: trimmed,
      sourceLabel: trimmed.startsWith("/api/theme-media/")
        ? "Database media studio"
        : trimmed.startsWith("/api/media/")
          ? "Database media"
          : trimmed.startsWith("/uploads/")
            ? "Path lokal lama (/uploads)"
            : "Aset situs",
      isLegacyUpload: trimmed.startsWith("/uploads/"),
      wasConverted: false,
    };
  }

  // Protocol-relative URLs
  const candidate = trimmed.startsWith("//") ? `https:${trimmed}` : trimmed;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return { src: "", sourceLabel: null, isLegacyUpload: false, wasConverted: false };
    }

    const host = url.hostname.toLowerCase();

    // Google Drive links -> reliable thumbnail endpoint (w1600)
    if (host === "drive.google.com" || host === "docs.google.com") {
      let fileId = url.searchParams.get("id");
      if (!fileId) {
        const match = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (match) fileId = match[1];
      }
      if (fileId) {
        return {
          src: `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1600`,
          sourceLabel: "Google Drive",
          isLegacyUpload: false,
          wasConverted: !url.pathname.startsWith("/thumbnail"),
        };
      }
    }

    // Dropbox links -> raw direct stream
    if (host === "www.dropbox.com" || host === "dropbox.com") {
      url.searchParams.delete("dl");
      url.searchParams.set("raw", "1");
      return {
        src: url.toString(),
        sourceLabel: "Dropbox",
        isLegacyUpload: false,
        wasConverted: true,
      };
    }

    return {
      src: candidate,
      sourceLabel: "Tautan eksternal",
      isLegacyUpload: false,
      wasConverted: trimmed.startsWith("//"),
    };
  } catch {
    return {
      src: trimmed,
      sourceLabel: null,
      isLegacyUpload: trimmed.startsWith("/uploads/"),
      wasConverted: false,
    };
  }
}

/**
 * Client-side image reader & optimizer before uploading:
 * - Preserves animated GIFs untouched.
 * - Normalizes EXIF rotation and converts oversized/unusual formats (e.g. BMP,
 *   huge phone JPEGs, PNG camera dumps) into crisp WebP/JPEG <= 1800px so
 *   uploads stay fast, under 10 MB, and render reliably in all browsers.
 */
export async function prepareImageForUpload(file: File): Promise<{
  file: File;
  optimized: boolean;
}> {
  const lowerName = file.name.toLowerCase();
  const isGif = file.type === "image/gif" || lowerName.endsWith(".gif");

  // Keep GIF animation intact and skip tiny already-standard images
  if (isGif) {
    return { file, optimized: false };
  }

  const MAX_DIMENSION = 1800;
  const ALREADY_COMPACT_BYTES = 900 * 1024;
  const isStandardWebFormat =
    file.type === "image/jpeg" || file.type === "image/png" || file.type === "image/webp";

  if (typeof window === "undefined") {
    return { file, optimized: false };
  }

  let objectUrl: string | null = null;

  try {
    let source: ImageBitmap | HTMLImageElement;
    let width = 0;
    let height = 0;

    if (typeof createImageBitmap === "function") {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      source = bitmap;
      width = bitmap.width;
      height = bitmap.height;
    } else {
      objectUrl = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Gambar tidak dapat dibaca oleh browser."));
        el.src = objectUrl!;
      });
      source = img;
      width = img.naturalWidth;
      height = img.naturalHeight;
    }

    if (!width || !height) {
      if ("close" in source && typeof source.close === "function") source.close();
      return { file, optimized: false };
    }

    const needsResize = width > MAX_DIMENSION || height > MAX_DIMENSION;
    const needsConvert = !isStandardWebFormat || file.size > ALREADY_COMPACT_BYTES;

    if (!needsResize && !needsConvert) {
      if ("close" in source && typeof source.close === "function") source.close();
      return { file, optimized: false };
    }

    const scale = needsResize ? Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height) : 1;
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      if ("close" in source && typeof source.close === "function") source.close();
      return { file, optimized: false };
    }

    ctx.drawImage(source, 0, 0, targetW, targetH);
    if ("close" in source && typeof source.close === "function") source.close();

    // Preserve alpha for PNG/WebP, otherwise JPEG for compact photos
    const keepTransparency = file.type === "image/png" || file.type === "image/webp";
    const outputMime = keepTransparency ? "image/webp" : "image/jpeg";
    const outputExt = keepTransparency ? "webp" : "jpg";

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, outputMime, 0.88);
    });

    if (!blob || (blob.size >= file.size && isStandardWebFormat && !needsResize)) {
      return { file, optimized: false };
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "foto-undangan";
    const optimizedFile = new File([blob], `${baseName}.${outputExt}`, {
      type: outputMime,
      lastModified: Date.now(),
    });

    return { file: optimizedFile, optimized: true };
  } catch {
    // Fallback to raw file if browser cannot decode (server will validate magic bytes)
    return { file, optimized: false };
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}
