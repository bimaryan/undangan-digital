export type InvitationTheme = {
  id: string;
  name: string;
  description: string;
  colors: {
    navy: string;
    ink: string;
    muted: string;
    bg: string;
    bg2: string;
    line: string;
    panel: string;
    rose: string;
    royal: string;
  };
};

export const INVITATION_THEMES: InvitationTheme[] = [
  {
    id: "midnight-gold",
    name: "Midnight Gold",
    description: "Hitam pekat dengan dedaunan emas dan script mewah.",
    colors: {
      navy: "#e8d7a8",
      ink: "#f6eedd",
      muted: "#c4b58f",
      bg: "#0c0c0b",
      bg2: "#151411",
      line: "#3a3426",
      panel: "#6d5a35",
      rose: "#d4af37",
      royal: "#b9975b",
    },
  },
  {
    id: "ivory-floral",
    name: "Ivory Floral",
    description: "Ivory hangat dengan sketsa bunga tinta.",
    colors: {
      navy: "#6b5a49",
      ink: "#443a30",
      muted: "#8d7d6c",
      bg: "#f3eee6",
      bg2: "#e9e0d3",
      line: "#cfc2b0",
      panel: "#b7a992",
      rose: "#9b7b5b",
      royal: "#7d664f",
    },
  },
  {
    id: "garden-arch",
    name: "Garden Arch",
    description: "Hijau taman dengan bingkai arch botanical.",
    colors: {
      navy: "#2f5138",
      ink: "#233b2b",
      muted: "#6b856f",
      bg: "#f0f4ee",
      bg2: "#dfe9dd",
      line: "#bcd0bd",
      panel: "#9cb79f",
      rose: "#6f946f",
      royal: "#3f6b4a",
    },
  },
  {
    id: "blue-rose",
    name: "Blue Rose Cream",
    description: "Cream klasik dengan mawar biru dan cincin emas.",
    colors: {
      navy: "#4a5f7a",
      ink: "#2f3d4f",
      muted: "#78899d",
      bg: "#f6f2e9",
      bg2: "#ece5d7",
      line: "#c9bda6",
      panel: "#9fb0c2",
      rose: "#b08d57",
      royal: "#6f86a3",
    },
  },
  {
    id: "classic",
    name: "Klasik Navy",
    description: "Navy elegan dengan aksen merah muda classical.",
    colors: {
      navy: "#2b2f5e",
      ink: "#1b1f4a",
      muted: "#4a5078",
      bg: "#e8eef8",
      bg2: "#dce5f4",
      line: "#bfcbe2",
      panel: "#93a8ba",
      rose: "#cf3f5d",
      royal: "#2d32a0",
    },
  },
  {
    id: "floral-blue",
    name: "Floral Blue",
    description: "Bunga biru watercolor dengan tipografi klasik.",
    colors: {
      navy: "#23406b",
      ink: "#16304f",
      muted: "#5b7290",
      bg: "#f2f6fb",
      bg2: "#dbe8f5",
      line: "#b9cee2",
      panel: "#9db9d4",
      rose: "#6b8fc4",
      royal: "#254a7a",
    },
  },
  {
    id: "blush-romance",
    name: "Blush Romance",
    description: "Pink lembut, dusty rose, dan script romantis.",
    colors: {
      navy: "#6b3a52",
      ink: "#4a2638",
      muted: "#8a6376",
      bg: "#fdf2f5",
      bg2: "#f7dde6",
      line: "#ecc4d0",
      panel: "#dda8ba",
      rose: "#b95b7c",
      royal: "#8f4664",
    },
  },
  {
    id: "champagne-gold",
    name: "Champagne Gold",
    description: "Cream hangat dengan aksen emas mewah.",
    colors: {
      navy: "#4a3b1f",
      ink: "#332a17",
      muted: "#6f5f3f",
      bg: "#fbf6e9",
      bg2: "#f3e7c8",
      line: "#dcc697",
      panel: "#c9a961",
      rose: "#a67c22",
      royal: "#8a6a1f",
    },
  },
  {
    id: "botanical-sage",
    name: "Botanical Sage",
    description: "Hijau sage natural dengan sentuhan botanical.",
    colors: {
      navy: "#2c4a3b",
      ink: "#1f362a",
      muted: "#5d7768",
      bg: "#f1f7f2",
      bg2: "#dfeee2",
      line: "#b9d4c1",
      panel: "#96bda4",
      rose: "#4f8a68",
      royal: "#3a6c50",
    },
  },
  {
    id: "vellum-minimal",
    name: "Vellum Minimal",
    description: "Clean, cream, dan tipografi sebagai fokus utama.",
    colors: {
      navy: "#343a40",
      ink: "#23272b",
      muted: "#626a72",
      bg: "#f9fafb",
      bg2: "#eef1f4",
      line: "#cdd4db",
      panel: "#b3bcc6",
      rose: "#6c7a86",
      royal: "#4d5b66",
    },
  },
  {
    id: "burgundy-gold",
    name: "Burgundy Gold",
    description: "Merah anggur pekat dipadu emas elegan.",
    colors: {
      navy: "#4a1f2b",
      ink: "#33151d",
      muted: "#7a4b59",
      bg: "#f9f0f1",
      bg2: "#ecd6da",
      line: "#d2aeb6",
      panel: "#b97887",
      rose: "#8f2d43",
      royal: "#6e2133",
    },
  },
  {
    id: "terracotta",
    name: "Terracotta",
    description: "Warm clay dan terracotta yang berani.",
    colors: {
      navy: "#5b3a2e",
      ink: "#3f281f",
      muted: "#8a6a5a",
      bg: "#fbf3ee",
      bg2: "#f0ddd0",
      line: "#ddbcaa",
      panel: "#cf9e85",
      rose: "#b5654a",
      royal: "#8c4a34",
    },
  },
];

export function getInvitationTheme(id: unknown): InvitationTheme {
  if (typeof id === "string") {
    const found = INVITATION_THEMES.find((theme) => theme.id === id);
    if (found) return found;
  }
  return INVITATION_THEMES[0];
}

export function isInvitationThemeId(id: unknown): id is string {
  return typeof id === "string" && INVITATION_THEMES.some((theme) => theme.id === id);
}
