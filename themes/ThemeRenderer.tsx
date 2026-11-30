"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ThemeProps } from "./types";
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

/**
 * Pemetaan lazy loader untuk setiap tema yang sudah memiliki komponen halaman.
 * Saat tema baru dibuat, cukup daftarkan 1 baris dynamic import di sini.
 */
const THEME_COMPONENTS: Record<string, ComponentType<ThemeProps>> = {
  "biru-lavender": BiruLavenderTheme,
};

export default function ThemeRenderer({
  themeId,
  data,
  guest,
}: ThemeProps & { themeId?: string | null }) {
  const resolvedId =
    themeId ||
    data?.tema_id ||
    (typeof data?.data_json?.tema_id === "string" ? data.data_json.tema_id : null) ||
    DEFAULT_THEME_ID;

  const SelectedTheme = THEME_COMPONENTS[resolvedId] ?? THEME_COMPONENTS[DEFAULT_THEME_ID];
  return <SelectedTheme data={data} guest={guest} />;
}
