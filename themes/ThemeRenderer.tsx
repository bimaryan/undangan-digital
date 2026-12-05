"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ThemeProps } from "./types";
import type { CustomThemeDesign } from "./customThemeTypes";
import { DEFAULT_THEME_ID } from "./index";

function ThemeFallback() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f7f4ec",
        color: "#131b2e",
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: 18,
      }}
    >
      Memuat undangan...
    </div>
  );
}

const BiruLavenderTheme = dynamic(() => import("./registry/khitanan/biru-lavender"), {
  loading: () => <ThemeFallback />,
});

const HeirloomRomanceTheme = dynamic(() => import("./registry/pernikahan/heirloom-romance"), {
  loading: () => <ThemeFallback />,
});

const RoyalAmethystTheme = dynamic(() => import("./registry/pernikahan/royal-amethyst"), {
  loading: () => <ThemeFallback />,
});

const VerdantMinimalistTheme = dynamic(() => import("./registry/pernikahan/verdant-minimalist"), {
  loading: () => <ThemeFallback />,
});

const KeratonHeritageTheme = dynamic(() => import("./registry/pernikahan/keraton-heritage"), {
  loading: () => <ThemeFallback />,
});

const VelvetTulipTheme = dynamic(() => import("./registry/pernikahan/velvet-tulip"), {
  loading: () => <ThemeFallback />,
});

const VersaillesGoldTheme = dynamic(() => import("./registry/pernikahan/versailles-gold"), {
  loading: () => <ThemeFallback />,
});

const ButtercupGardenTheme = dynamic(() => import("./registry/pernikahan/buttercup-garden"), {
  loading: () => <ThemeFallback />,
});

const CelestialTideTheme = dynamic(() => import("./registry/pernikahan/celestial-tide"), {
  loading: () => <ThemeFallback />,
});

const CustomThemeRenderer = dynamic(() => import("./CustomThemeRenderer"), {
  loading: () => <ThemeFallback />,
});

/**
 * Pemetaan lazy loader untuk setiap tema yang sudah memiliki komponen halaman.
 * Saat tema baru dibuat, cukup daftarkan 1 baris dynamic import di sini.
 */
const THEME_COMPONENTS: Record<string, ComponentType<ThemeProps>> = {
  "biru-lavender": BiruLavenderTheme,
  "heirloom-romance": HeirloomRomanceTheme,
  "royal-amethyst": RoyalAmethystTheme,
  "verdant-minimalist": VerdantMinimalistTheme,
  "keraton-heritage": KeratonHeritageTheme,
  "velvet-tulip": VelvetTulipTheme,
  "versailles-gold": VersaillesGoldTheme,
  "buttercup-garden": ButtercupGardenTheme,
  "celestial-tide": CelestialTideTheme,
};

export default function ThemeRenderer({
  themeId,
  customDesign,
  data,
  guest,
  previewMode,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps & {
  themeId?: string | null;
  customDesign?: CustomThemeDesign | null;
}) {
  if (customDesign && Array.isArray(customDesign.pages) && customDesign.pages.length > 0) {
    return (
      <CustomThemeRenderer
        design={customDesign}
        data={data}
        guest={guest}
        previewMode={previewMode}
      />
    );
  }

  const resolvedId =
    themeId ||
    data?.tema_id ||
    (typeof data?.data_json?.tema_id === "string" ? data.data_json.tema_id : null) ||
    DEFAULT_THEME_ID;

  const SelectedTheme = THEME_COMPONENTS[resolvedId] ?? THEME_COMPONENTS[DEFAULT_THEME_ID];
  return (
    <SelectedTheme
      data={data}
      guest={guest}
      previewMode={previewMode}
      previewSection={previewSection}
      onPreviewSectionChange={onPreviewSectionChange}
    />
  );
}
