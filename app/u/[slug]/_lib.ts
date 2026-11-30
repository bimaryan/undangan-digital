import type { Metadata } from "next";
import { getUndanganBySlug } from "@/lib/undangan";
import type { InvitationData } from "@/themes/types";

export const DEFAULT_FALLBACK_SLUG = "khitanan-zayyan-arkana-alfarizqi";

export function formatGuestName(tamuSlug?: string, toParam?: string): string {
  if (toParam && toParam.trim()) return toParam.trim();
  if (!tamuSlug) return "[Nama Tamu]";
  return decodeURIComponent(tamuSlug)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function loadUndanganData(slug: string): Promise<InvitationData | null> {
  try {
    const data = await getUndanganBySlug(slug);
    return (data as InvitationData) ?? null;
  } catch (err) {
    console.error("Database query failed, using template data fallback:", err);
    return null;
  }
}

export async function buildUndanganMetadata({
  slug,
  tamuSlug,
  toParam,
}: {
  slug: string;
  tamuSlug?: string;
  toParam?: string;
}): Promise<Metadata> {
  const data = await loadUndanganData(slug);

  if (data?.status === "archived") {
    const namaAcara = data.nama_anak || "Acara";
    return {
      title: `Acara Telah Berlangsung — ${namaAcara}`,
      description: `Undangan ${namaAcara} telah diarsipkan karena acara telah selesai.`,
      robots: { index: false, follow: false },
    };
  }

  const namaAnak = data?.nama_anak || "Zayyan Arkana Alfarizqi";
  const label = (data?.data_json?.label_acara || "Khitanan :").replace(/:/g, "").trim();
  const namaTamu = tamuSlug || toParam ? formatGuestName(tamuSlug, toParam) : null;

  const title = namaTamu
    ? `Undangan ${label} ${namaAnak} - Kepada Yth. ${namaTamu}`
    : `Undangan ${label} ${namaAnak}`;

  const desc = namaTamu
    ? `Syukuran ${label} ${namaAnak}. Kami mengundang Bapak/Ibu/Saudara/i ${namaTamu} untuk hadir dan memberikan do'a restu.`
    : `Syukuran ${label} ${namaAnak}. Kami menantikan kehadiran dan do'a restu Bapak/Ibu/Saudara/i.`;

  const coverImg = data?.foto_cover || "/images/cover.jpg";
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://inovainvite.com";
  const fullImg = coverImg.startsWith("http") ? coverImg : `${baseUrl}${coverImg}`;
  const canonicalUrl = tamuSlug
    ? `${baseUrl}/u/${slug}/${tamuSlug}`
    : `${baseUrl}/u/${slug}${toParam ? `?to=${encodeURIComponent(toParam)}` : ""}`;

  return {
    title,
    description: desc,
    openGraph: {
      title,
      description: desc,
      url: canonicalUrl,
      siteName: "InovaInvite",
      images: [
        {
          url: fullImg,
          width: 800,
          height: 600,
          alt: namaTamu ? `Undangan ${namaAnak} untuk ${namaTamu}` : `Undangan ${namaAnak}`,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [fullImg],
    },
  };
}
