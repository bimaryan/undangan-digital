import QRCode from "qrcode";
import { decode as decodeJpeg } from "jpeg-js";
import { PNG } from "pngjs";
import jsQR from "jsqr";

/**
 * QRIS dinamis dari payload merchant (EMVCo), tanpa payment gateway.
 *
 * Payload QRIS statis merchant (tag 01 = "11", tanpa nominal) diubah per
 * pesanan menjadi dinamis (tag 01 = "12") dengan menyisipkan tag 54
 * (Transaction Amount = nominal pesanan) lalu menghitung ulang CRC16-CCITT
 * (tag 63). QR hasil generate kemudian dirender sebagai gambar PNG data URI
 * untuk ditampilkan di halaman checkout pesanan terkait.
 *
 * File ini server-only: payload merchant tidak pernah dikirim ke client;
 * yang tampil ke pelanggan hanya gambar QR hasil generate per pesanan.
 */

export type EmvTag = { tag: string; value: string };

function crc16Ccitt(str: string): string {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function parseEmvTlv(payload: string): EmvTag[] | null {
  const tags: EmvTag[] = [];
  let i = 0;
  while (i + 4 <= payload.length) {
    const tag = payload.slice(i, i + 2);
    const len = Number.parseInt(payload.slice(i + 2, i + 4), 10);
    if (!/^\d{2}$/.test(tag) || Number.isNaN(len) || i + 4 + len > payload.length) {
      return null;
    }
    tags.push({ tag, value: payload.slice(i + 4, i + 4 + len) });
    i += 4 + len;
  }
  return i === payload.length ? tags : null;
}

export function getEmvTag(payload: string, tagId: string): string | null {
  const tags = parseEmvTlv(payload);
  if (!tags) return null;
  return tags.find((t) => t.tag === tagId)?.value ?? null;
}

/** Validasi payload QRIS statis merchant: format TLV utuh + CRC cocok. */
export function isValidStaticQrisPayload(payload: string): boolean {
  const clean = payload.trim();
  if (!clean.startsWith("000201")) return false;
  const tags = parseEmvTlv(clean);
  if (!tags) return false;
  const crcTag = tags.find((t) => t.tag === "63");
  if (!crcTag || crcTag.value.length !== 4) return false;
  if (crc16Ccitt(clean.slice(0, -4)) !== crcTag.value.toUpperCase()) return false;
  // Merchant Account Information (tag 26) wajib ada pada QRIS.
  return tags.some((t) => t.tag === "26");
}

/**
 * Ubah payload statis menjadi dinamis untuk satu nominal.
 * - Tag 01 di-set "12" (dynamic), tag 54 lama dibuang lalu disisipkan ulang.
 * - Tag 53 (mata uang) dipastikan "360" (IDR).
 * - CRC16 dihitung ulang atas seluruh payload termasuk penutup "6304".
 */
export function toDynamicQrisPayload(staticPayload: string, amount: number): string {
  const clean = staticPayload.trim();
  if (!isValidStaticQrisPayload(clean)) {
    throw new Error("Payload QRIS merchant tidak valid.");
  }
  const safeAmount = Math.max(1, Math.round(amount));
  const amountStr = String(safeAmount);
  if (amountStr.length > 13) {
    throw new Error("Nominal melebihi batas QRIS dinamis.");
  }

  const tags = parseEmvTlv(clean) as EmvTag[];
  const seen = new Set<string>();
  const parts: string[] = [];
  let hasPim = false;
  let hasCurrency = false;

  for (const { tag, value } of tags) {
    if (tag === "63" || tag === "54" || seen.has(tag)) continue;
    seen.add(tag);
    if (tag === "01") {
      parts.push("010212");
      hasPim = true;
    } else {
      if (tag === "53") hasCurrency = true;
      parts.push(`${tag}${String(value.length).padStart(2, "0")}${value}`);
    }
  }
  if (!hasPim) parts.push("010212");
  if (!hasCurrency) parts.push("5303360");
  parts.push(`54${String(amountStr.length).padStart(2, "0")}${amountStr}`);

  const body = `${parts.join("")}6304`;
  return `${body}${crc16Ccitt(body)}`;
}

function tryDecodeQr(pixels: Uint8ClampedArray, width: number, height: number): string | null {
  const direct = jsQR(pixels, width, height);
  if (direct?.data) return direct.data;
  // Fallback: QR dengan kontras terbalik (mis. foto layar miring/gelap).
  const inverted = new Uint8ClampedArray(pixels.length);
  for (let i = 0; i < pixels.length; i += 4) {
    inverted[i] = 255 - pixels[i];
    inverted[i + 1] = 255 - pixels[i + 1];
    inverted[i + 2] = 255 - pixels[i + 2];
    inverted[i + 3] = pixels[i + 3];
  }
  return jsQR(inverted, width, height)?.data ?? null;
}

/**
 * Decode gambar QR (JPEG/PNG/WebP hasil foto/screenshot) menjadi teks payload.
 * Mengembalikan null bila gambar tidak terbaca sebagai QR.
 */
export function decodeQrisImageToPayload(buffer: Buffer, contentType: string): string | null {
  try {
    if (contentType === "image/png") {
      const png = PNG.sync.read(buffer);
      return tryDecodeQr(
        new Uint8ClampedArray(png.data),
        png.width,
        png.height
      );
    }
    // JPEG (dan format lain hasil upload umum QRIS) lewat jpeg-js.
    const img = decodeJpeg(buffer, { useTArray: true });
    return tryDecodeQr(new Uint8ClampedArray(img.data), img.width, img.height);
  } catch {
    return null;
  }
}

/** Render QR dinamis untuk satu pesanan sebagai data URI PNG (server-side). */
export async function renderDynamicQrisDataUri(
  staticPayload: string,
  amount: number
): Promise<string> {
  const dynamicPayload = toDynamicQrisPayload(staticPayload, amount);
  return QRCode.toDataURL(dynamicPayload, {
    width: 720,
    margin: 2,
    errorCorrectionLevel: "M",
  });
}
