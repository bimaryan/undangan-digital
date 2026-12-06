import React, { type ComponentType } from "react";
import type { ThemeManifest } from "./types";
import BiruLavenderCover from "./registry/khitanan/biru-lavender/cover";
import CelestialTideCover from "./registry/pernikahan/celestial-tide/cover";
import ButtercupGardenCover from "./registry/pernikahan/buttercup-garden/cover";
import VersaillesGoldCover from "./registry/pernikahan/versailles-gold/cover";
import VelvetTulipCover from "./registry/pernikahan/velvet-tulip/cover";
import KeratonHeritageCover from "./registry/pernikahan/keraton-heritage/cover";
import VerdantMinimalistCover from "./registry/pernikahan/verdant-minimalist/cover";
import RoyalAmethystCover from "./registry/pernikahan/royal-amethyst/cover";
import HeirloomRomanceCover from "./registry/pernikahan/heirloom-romance/cover";
import BiruTeduhCover from "./registry/aqiqah/biru-teduh/cover";
import SenjaEmasCover from "./registry/ulangtahun/senja-emas/cover";
import KremBotaniCover from "./registry/ulangtahun/krem-botani/cover";
import EmasMalamCover from "./registry/syukuran/emas-malam/cover";
import EditorialKlasikCover from "./registry/reuni/editorial-klasik/cover";

/**
 * Pemetaan cover mini untuk kartu katalog Home Page dan pratinjau konsep tema.
 * Setiap tema menyimpan file `cover.tsx` di dalam foldernya sendiri di
 * `themes/registry/<kategori>/<tema-id>/cover.tsx`.
 */
const THEME_COVERS: Record<string, ComponentType> = {
  "biru-lavender": BiruLavenderCover,
  "celestial-tide": CelestialTideCover,
  "buttercup-garden": ButtercupGardenCover,
  "versailles-gold": VersaillesGoldCover,
  "velvet-tulip": VelvetTulipCover,
  "keraton-heritage": KeratonHeritageCover,
  "verdant-minimalist": VerdantMinimalistCover,
  "royal-amethyst": RoyalAmethystCover,
  "heirloom-romance": HeirloomRomanceCover,
  "biru-teduh": BiruTeduhCover,
  "senja-emas": SenjaEmasCover,
  "krem-botani": KremBotaniCover,
  "emas-malam": EmasMalamCover,
  "editorial-klasik": EditorialKlasikCover,
};

export function ThemeCover({ theme }: { theme: ThemeManifest }) {
  // 1. Jika tema menyediakan gambar cover statis khusus
  if (theme.coverImage) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={theme.coverImage}
        alt={`Cover tema ${theme.name}`}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    );
  }

  // 2. Render komponen cover.tsx milik folder tema
  const CoverComponent = THEME_COVERS[theme.id];
  if (CoverComponent) {
    return <CoverComponent />;
  }

  // 3. Fallback rapi jika tema baru belum membuat cover.tsx
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: theme.bg,
        color: theme.ink,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        padding: 18,
        textAlign: "center",
      }}
    >
      <span style={{ fontSize: 9, letterSpacing: "0.24em", textTransform: "uppercase", opacity: 0.75 }}>
        UNDANGAN
      </span>
      <div
        style={{
          width: 78,
          height: 100,
          background: theme.shape,
          borderRadius: theme.radius,
        }}
        aria-hidden="true"
      />
      <span
        style={{
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontStyle: "italic",
          fontSize: 20,
          color: theme.accent,
        }}
      >
        {theme.name}
      </span>
    </div>
  );
}
