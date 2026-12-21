import pool from "./db";

export type SiteSettings = {
  whatsapp: string;
  email: string;
  jam_layanan: string;
  lokasi: string;
  instagram_url: string;
  tiktok_url: string;
  facebook_url: string;
  youtube_url: string;
  updated_at?: string | null;
};

export type SocialPlatform = "instagram" | "tiktok" | "facebook" | "youtube";

export function getDefaultSiteSettings(): SiteSettings {
  return {
    whatsapp: process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || "6287892603030",
    email: process.env.NEXT_PUBLIC_ADMIN_EMAIL || "admin@inovainvite.com",
    jam_layanan: "Setiap hari · 08.00 – 21.00 WIB",
    lokasi: "Indramayu — Indonesia",
    instagram_url: "",
    tiktok_url: "",
    facebook_url: "",
    youtube_url: "",
    updated_at: null,
  };
}

/**
 * Menerima URL penuh (`https://instagram.com/inovainvite`) maupun username
 * singkat (`@inovainvite` / `inovainvite`) lalu menormalkannya ke URL aman.
 */
export function normalizeSocialUrl(raw: unknown, platform: SocialPlatform): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.toString();
      }
      return "";
    } catch {
      return "";
    }
  }

  if (
    /^(www\.)?(instagram\.com|tiktok\.com|facebook\.com|fb\.com|youtube\.com|youtu\.be)\//i.test(
      trimmed
    )
  ) {
    return `https://${trimmed}`;
  }

  const cleanHandle = trimmed.replace(/^@+/, "").replace(/\s+/g, "");
  if (!cleanHandle) return "";

  switch (platform) {
    case "instagram":
      return `https://instagram.com/${cleanHandle}`;
    case "tiktok":
      return `https://www.tiktok.com/@${cleanHandle}`;
    case "facebook":
      return `https://facebook.com/${cleanHandle}`;
    case "youtube":
      return `https://youtube.com/@${cleanHandle}`;
  }
}

export function normalizeWhatsappNumber(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits.slice(0, 20);
}

let settingsSchemaReady: Promise<void> | undefined;

export function ensureSiteSettingsSchema(): Promise<void> {
  if (!settingsSchemaReady) {
    const defaults = getDefaultSiteSettings();
    settingsSchemaReady = pool
      .query(`
        CREATE TABLE IF NOT EXISTS site_settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          whatsapp VARCHAR(40) NOT NULL DEFAULT '',
          email VARCHAR(255) NOT NULL DEFAULT '',
          jam_layanan VARCHAR(120) NOT NULL DEFAULT 'Setiap hari · 08.00 – 21.00 WIB',
          lokasi VARCHAR(180) NOT NULL DEFAULT 'Indramayu — Indonesia',
          instagram_url TEXT NOT NULL DEFAULT '',
          tiktok_url TEXT NOT NULL DEFAULT '',
          facebook_url TEXT NOT NULL DEFAULT '',
          youtube_url TEXT NOT NULL DEFAULT '',
          updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
        );
      `)
      .then(() =>
        pool.query(
          `INSERT INTO site_settings (id, whatsapp, email, jam_layanan, lokasi)
           VALUES (1, $1, $2, $3, $4)
           ON CONFLICT (id) DO NOTHING`,
          [defaults.whatsapp, defaults.email, defaults.jam_layanan, defaults.lokasi]
        )
      )
      .then(() => undefined)
      .catch((err) => {
        settingsSchemaReady = undefined;
        throw err;
      });
  }
  return settingsSchemaReady;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const defaults = getDefaultSiteSettings();
  try {
    await ensureSiteSettingsSchema();
    const res = await pool.query<SiteSettings>(
      `SELECT
         whatsapp, email, jam_layanan, lokasi,
         instagram_url, tiktok_url, facebook_url, youtube_url,
         updated_at::text AS updated_at
       FROM site_settings
       WHERE id = 1
       LIMIT 1`
    );
    const row = res.rows[0];
    if (!row) return defaults;

    return {
      whatsapp: row.whatsapp || defaults.whatsapp,
      email: row.email ?? defaults.email,
      jam_layanan: row.jam_layanan ?? defaults.jam_layanan,
      lokasi: row.lokasi || defaults.lokasi,
      instagram_url: row.instagram_url || "",
      tiktok_url: row.tiktok_url || "",
      facebook_url: row.facebook_url || "",
      youtube_url: row.youtube_url || "",
      updated_at: row.updated_at || null,
    };
  } catch (err) {
    console.error("Failed to load site_settings, using env defaults:", err);
    return defaults;
  }
}

export async function updateSiteSettings(input: Partial<SiteSettings>): Promise<SiteSettings> {
  await ensureSiteSettingsSchema();
  const current = await getSiteSettings();

  const nextWhatsapp =
    input.whatsapp !== undefined
      ? normalizeWhatsappNumber(input.whatsapp) || current.whatsapp
      : current.whatsapp;
  const nextEmail =
    typeof input.email === "string" ? input.email.trim().slice(0, 255) : current.email;
  const nextJamLayanan =
    typeof input.jam_layanan === "string"
      ? input.jam_layanan.trim().slice(0, 120)
      : current.jam_layanan;
  const nextLokasi =
    typeof input.lokasi === "string"
      ? input.lokasi.trim().slice(0, 180) || "Indramayu — Indonesia"
      : current.lokasi;

  const nextInstagram =
    input.instagram_url !== undefined
      ? normalizeSocialUrl(input.instagram_url, "instagram")
      : current.instagram_url;
  const nextTiktok =
    input.tiktok_url !== undefined
      ? normalizeSocialUrl(input.tiktok_url, "tiktok")
      : current.tiktok_url;
  const nextFacebook =
    input.facebook_url !== undefined
      ? normalizeSocialUrl(input.facebook_url, "facebook")
      : current.facebook_url;
  const nextYoutube =
    input.youtube_url !== undefined
      ? normalizeSocialUrl(input.youtube_url, "youtube")
      : current.youtube_url;

  const res = await pool.query<SiteSettings>(
    `INSERT INTO site_settings (
       id, whatsapp, email, jam_layanan, lokasi,
       instagram_url, tiktok_url, facebook_url, youtube_url, updated_at
     )
     VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, NOW())
     ON CONFLICT (id) DO UPDATE SET
       whatsapp = EXCLUDED.whatsapp,
       email = EXCLUDED.email,
       jam_layanan = EXCLUDED.jam_layanan,
       lokasi = EXCLUDED.lokasi,
       instagram_url = EXCLUDED.instagram_url,
       tiktok_url = EXCLUDED.tiktok_url,
       facebook_url = EXCLUDED.facebook_url,
       youtube_url = EXCLUDED.youtube_url,
       updated_at = NOW()
     RETURNING
       whatsapp, email, jam_layanan, lokasi,
       instagram_url, tiktok_url, facebook_url, youtube_url,
       updated_at::text AS updated_at`,
    [
      nextWhatsapp,
      nextEmail,
      nextJamLayanan,
      nextLokasi,
      nextInstagram,
      nextTiktok,
      nextFacebook,
      nextYoutube,
    ]
  );

  return res.rows[0];
}
