export type InvitationDesign = {
  layout: "classic" | "modern" | "photo" | "split" | "arch" | "vellum";
  font: "serif" | "script" | "sans" | "duo";
  align: "center" | "left";
  petals: boolean;
};

export const DEFAULT_DESIGN: InvitationDesign = {
  layout: "classic",
  font: "serif",
  align: "center",
  petals: true,
};

export const INVITATION_LAYOUTS: Array<{
  id: InvitationDesign["layout"];
  name: string;
  description: string;
}> = [
  { id: "classic", name: "Klasik", description: "Sampul tengah dengan bingkai foto." },
  { id: "modern", name: "Modern", description: "Tipografi besar dan rapi." },
  { id: "photo", name: "Foto Penuh", description: "Foto cover jadi latar sampul." },
  { id: "split", name: "Split", description: "Teks kiri, foto kanan." },
  { id: "arch", name: "Arch", description: "Bingkai lengkung ala kartu arched." },
  { id: "vellum", name: "Vellum", description: "Overlay transparan bertema premium." },
];

export const INVITATION_FONTS: Array<{
  id: InvitationDesign["font"];
  name: string;
}> = [
  { id: "serif", name: "Cormorant" },
  { id: "script", name: "Pinyon Script" },
  { id: "sans", name: "Modern Sans" },
  { id: "duo", name: "Serif + Script" },
];

export function normalizeDesign(value: unknown): InvitationDesign {
  if (!value || typeof value !== "object") return DEFAULT_DESIGN;
  const raw = value as Record<string, unknown>;
  const layout = INVITATION_LAYOUTS.some((item) => item.id === raw.layout)
    ? (raw.layout as InvitationDesign["layout"])
    : DEFAULT_DESIGN.layout;
  const font = INVITATION_FONTS.some((item) => item.id === raw.font)
    ? (raw.font as InvitationDesign["font"])
    : DEFAULT_DESIGN.font;
  const align = raw.align === "left" || raw.align === "center" ? raw.align : DEFAULT_DESIGN.align;
  const petals = typeof raw.petals === "boolean" ? raw.petals : DEFAULT_DESIGN.petals;
  return { layout, font, align, petals };
}
