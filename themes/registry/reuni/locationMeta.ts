/**
 * Shared location & coordinate helpers for Reuni & Kantor themes.
 * Ensures cover badges, mastheads, and postmarks dynamically reflect
 * whatever venue, city, or Google Maps URL the admin actually enters —
 * never displaying wrong hardcoded cities or coordinates.
 */

function toDegMin(val: number, posHemisphere: string, negHemisphere: string): string {
  const hemi = val >= 0 ? posHemisphere : negHemisphere;
  const abs = Math.abs(val);
  let deg = Math.floor(abs);
  let min = Math.round((abs - deg) * 60);
  if (min === 60) {
    deg += 1;
    min = 0;
  }
  return `${deg}°${String(min).padStart(2, "0")}'${hemi}`;
}

/**
 * Extracts real latitude & longitude from a Google Maps URL when present
 * (e.g. `/@-6.8112,107.6175`, `?q=-6.8112,107.6175`, or `!3d-6.8112!4d107.6175`).
 * Returns `null` if the URL has no embedded coordinates.
 */
export function extractCoordsFromMapsUrl(mapsUrl?: string | null): string | null {
  if (!mapsUrl || typeof mapsUrl !== "string") return null;
  const patterns = [
    /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/,
    /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/,
    /[?&](?:q|query|ll)=(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/,
  ];
  for (const re of patterns) {
    const match = mapsUrl.match(re);
    if (match) {
      const lat = Number.parseFloat(match[1]);
      const lng = Number.parseFloat(match[2]);
      if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        return `${toDegMin(lat, "N", "S")} · ${toDegMin(lng, "E", "W")}`;
      }
    }
  }
  return null;
}

/**
 * Extracts a concise uppercase region/city label from the admin's `tempat_singkat`
 * or `lokasi` input (e.g. "Highland Pine Lodge, Bandung" -> "BANDUNG").
 */
export function extractLocationRegion(
  venueShort?: string | null,
  addressText?: string | null,
  fallback = "INDONESIA"
): string {
  const candidates = [venueShort, addressText]
    .map((s) => (typeof s === "string" ? s.trim() : ""))
    .filter(Boolean);

  const monthPattern =
    /\b(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|january|february|march|may|june|july|august|october|december)\b/i;

  for (const raw of candidates) {
    const parts = raw
      .split(/[,•|–-]+/)
      .map((p) => p.trim())
      .filter((p) => p.length >= 2 && !/^\d{4,5}$/.test(p) && !monthPattern.test(p));
    if (parts.length >= 1) {
      const picked = parts[parts.length - 1];
      if (picked.length <= 24) return picked.toUpperCase();
    }
  }

  const first = candidates[0] || fallback;
  const clean = first.replace(/\s+/g, " ").trim();
  return (clean.length > 22 ? `${clean.slice(0, 21).trim()}…` : clean).toUpperCase();
}
