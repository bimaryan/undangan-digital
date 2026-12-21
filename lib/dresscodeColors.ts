export const DEFAULT_DRESSCODE_COLORS = ["#dce5f4", "#93a8ba", "#2b2f5e", "#f7f4ec"];

const COLOR_DICTIONARY: Array<{ keywords: string[]; hex: string }> = [
  // Multi-word shades first (more specific)
  { keywords: ["biru muda", "baby blue", "sky blue", "biru langit"], hex: "#8ecae6" },
  { keywords: ["biru tua", "biru dongker", "navy", "midnight blue"], hex: "#2b2f5e" },
  { keywords: ["biru lavender", "periwinkle"], hex: "#b8c7e8" },
  { keywords: ["biru pastel", "pastel blue", "powder blue"], hex: "#c7daf2" },
  { keywords: ["hijau sage", "sage green", "sage"], hex: "#8fa893" },
  { keywords: ["hijau tua", "hijau botol", "emerald", "forest green"], hex: "#1f5e4b" },
  { keywords: ["hijau muda", "mint", "hijau mint", "pastel green"], hex: "#9fd8cb" },
  { keywords: ["hijau olive", "olive", "zaitun"], hex: "#6f7d46" },
  { keywords: ["merah maroon", "maroon", "marun", "burgundy"], hex: "#7c2335" },
  { keywords: ["merah muda", "dusty pink", "soft pink", "pink pastel"], hex: "#e5a3b0" },
  { keywords: ["rose gold", "dusty rose", "rose"], hex: "#c97b84" },
  { keywords: ["kuning emas", "emas", "gold", "golden"], hex: "#c9a45c" },
  { keywords: ["kuning muda", "kuning pastel", "butter"], hex: "#f5df8c" },
  { keywords: ["coklat tua", "cokelat tua", "dark brown", "espresso"], hex: "#4a3228" },
  { keywords: ["coklat muda", "cokelat muda", "mocca", "moka", "caramel"], hex: "#a98267" },
  { keywords: ["putih tulang", "broken white", "off white", "ivory", "gading"], hex: "#f5f1e6" },
  { keywords: ["abu abu", "abu-abu", "grey", "gray", "silver", "perak"], hex: "#9aa3b2" },
  { keywords: ["earth tone", "earthtone"], hex: "#a68568" },

  // Single-word colors
  { keywords: ["biru", "blue"], hex: "#3b82f6" },
  { keywords: ["tosca", "toska", "teal", "turquoise", "turqois"], hex: "#2bb3a3" },
  { keywords: ["orange", "oranye", "jingga", "tangerine"], hex: "#f28530" },
  { keywords: ["terracotta", "terakota", "bata"], hex: "#c46246" },
  { keywords: ["peach", "persik", "coral", "salem"], hex: "#f4a28c" },
  { keywords: ["pink", "magenta", "fuchsia"], hex: "#e87aa4" },
  { keywords: ["merah", "red", "crimson"], hex: "#c9384a" },
  { keywords: ["lavender", "lilac", "lila"], hex: "#b8a1d9" },
  { keywords: ["ungu", "purple", "violet", "plum"], hex: "#7c4fa3" },
  { keywords: ["hijau", "green"], hex: "#3d8c67" },
  { keywords: ["kuning", "yellow", "mustard"], hex: "#e6b83a" },
  { keywords: ["krem", "cream", "beige", "champagne", "khaki", "nude"], hex: "#e6d7be" },
  { keywords: ["coklat", "cokelat", "brown", "mahogany", "batik"], hex: "#7c5238" },
  { keywords: ["putih", "white"], hex: "#ffffff" },
  { keywords: ["hitam", "black", "charcoal"], hex: "#1f2430" },
  { keywords: ["abu"], hex: "#9aa3b2" },
];

export function isValidHexColor(val: unknown): val is string {
  return typeof val === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(val.trim());
}

export function sanitizeHexColors(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const clean: string[] = [];
  for (const item of input) {
    if (isValidHexColor(item)) {
      const hex = item.trim().toLowerCase();
      if (!clean.includes(hex)) clean.push(hex);
    }
    if (clean.length >= 6) break;
  }
  return clean;
}

/**
 * Mendeteksi warna otomatis dari teks dresscode (mis. "Biru, Tosca, Orange")
 * sesuai urutan penyebutan di teks.
 */
export function parseDresscodeColorsFromText(text?: string | null): string[] {
  if (!text || !text.trim()) return [];
  const lower = text.toLowerCase();

  type MatchPos = { index: number; end: number; hex: string };
  const matches: MatchPos[] = [];

  // 1. Deteksi kode hex langsung jika ditulis (mis. #2BB3A3)
  const hexRegex = /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi;
  let hexMatch: RegExpExecArray | null;
  while ((hexMatch = hexRegex.exec(lower)) !== null) {
    matches.push({
      index: hexMatch.index,
      end: hexMatch.index + hexMatch[0].length,
      hex: hexMatch[0].toLowerCase(),
    });
  }

  // 2. Deteksi nama warna (frasa panjang dulu agar "biru tua" tidak tertimpa "biru")
  for (const entry of COLOR_DICTIONARY) {
    for (const kw of entry.keywords) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "gi");
      let m: RegExpExecArray | null;
      while ((m = re.exec(lower)) !== null) {
        const start = m.index;
        const end = start + m[0].length;
        const overlaps = matches.some((prev) => start < prev.end && end > prev.index);
        if (!overlaps) {
          matches.push({ index: start, end, hex: entry.hex });
        }
      }
    }
  }

  matches.sort((a, b) => a.index - b.index);

  const unique: string[] = [];
  for (const item of matches) {
    if (!unique.includes(item.hex)) {
      unique.push(item.hex);
    }
    if (unique.length >= 6) break;
  }
  return unique;
}

export function resolveDresscodeColors(
  savedColors: unknown,
  noteText?: string | null,
  fallback: string[] = DEFAULT_DRESSCODE_COLORS
): string[] {
  const manual = sanitizeHexColors(savedColors);
  if (manual.length > 0) return manual;
  const parsed = parseDresscodeColorsFromText(noteText);
  if (parsed.length > 0) return parsed;
  return fallback;
}
