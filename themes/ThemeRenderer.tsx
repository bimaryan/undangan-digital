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

const CelestialPrinceGoldTheme = dynamic(
  () => import("./registry/khitanan/celestial-prince-gold"),
  {
    loading: () => <ThemeFallback />,
  }
);

const NusantaraRoyalHeritageTheme = dynamic(
  () => import("./registry/khitanan/nusantara-royal-heritage"),
  {
    loading: () => <ThemeFallback />,
  }
);

const SkywardBrassTheme = dynamic(
  () => import("./registry/khitanan/skyward-brass"),
  {
    loading: () => <ThemeFallback />,
  }
);

const OliveGroveLanternTheme = dynamic(
  () => import("./registry/khitanan/olive-grove-lantern"),
  {
    loading: () => <ThemeFallback />,
  }
);

const OttomanCourtyardTheme = dynamic(
  () => import("./registry/khitanan/ottoman-courtyard"),
  {
    loading: () => <ThemeFallback />,
  }
);

const MarrakechMosaicTheme = dynamic(
  () => import("./registry/khitanan/marrakech-mosaic"),
  {
    loading: () => <ThemeFallback />,
  }
);

const SisingaanPayungMasTheme = dynamic(
  () => import("./registry/khitanan/sisingaan-payung-mas"),
  {
    loading: () => <ThemeFallback />,
  }
);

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

const CrimsonSpiderTheme = dynamic(() => import("./registry/ulangtahun/crimson-spider"), {
  loading: () => <ThemeFallback />,
});

const ManOfSteelJuniorTheme = dynamic(() => import("./registry/ulangtahun/man-of-steel-junior"), {
  loading: () => <ThemeFallback />,
});

const MauveCoutureTheme = dynamic(() => import("./registry/ulangtahun/mauve-couture"), {
  loading: () => <ThemeFallback />,
});

const TerracottaCoutureTheme = dynamic(() => import("./registry/ulangtahun/terracotta-couture"), {
  loading: () => <ThemeFallback />,
});

const GentlemensHeritageTheme = dynamic(() => import("./registry/ulangtahun/gentlemens-heritage"), {
  loading: () => <ThemeFallback />,
});

const CeriaUpinIpinTheme = dynamic(() => import("./registry/ulangtahun/ceria-upin-ipin"), {
  loading: () => <ThemeFallback />,
});

const PrincessElsaTheme = dynamic(() => import("./registry/ulangtahun/princess-elsa"), {
  loading: () => <ThemeFallback />,
});

const MashasForestGateTheme = dynamic(() => import("./registry/ulangtahun/mashas-forest-gate"), {
  loading: () => <ThemeFallback />,
});

const CoastalHorizonTheme = dynamic(() => import("./registry/reuni/coastal-horizon"), {
  loading: () => <ThemeFallback />,
});

const HighlandPineMistTheme = dynamic(() => import("./registry/reuni/highland-pine-mist"), {
  loading: () => <ThemeFallback />,
});

const NoirGalaSuiteTheme = dynamic(() => import("./registry/reuni/noir-gala-suite"), {
  loading: () => <ThemeFallback />,
});

const TwilightSkylineGoldTheme = dynamic(() => import("./registry/reuni/twilight-skyline-gold"), {
  loading: () => <ThemeFallback />,
});

const NocturneCafePatioTheme = dynamic(() => import("./registry/reuni/nocturne-cafe-patio"), {
  loading: () => <ThemeFallback />,
});

const AtriumSilverSlateTheme = dynamic(() => import("./registry/reuni/atrium-silver-slate"), {
  loading: () => <ThemeFallback />,
});

const ColonialGardenReunionTheme = dynamic(() => import("./registry/reuni/colonial-garden-reunion"), {
  loading: () => <ThemeFallback />,
});

const AlabasterCopperTheme = dynamic(() => import("./registry/reuni/alabaster-copper"), {
  loading: () => <ThemeFallback />,
});

const HarvestHearthTheme = dynamic(() => import("./registry/syukuran/harvest-hearth"), {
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
  "celestial-prince-gold": CelestialPrinceGoldTheme,
  "nusantara-royal-heritage": NusantaraRoyalHeritageTheme,
  "skyward-brass": SkywardBrassTheme,
  "olive-grove-lantern": OliveGroveLanternTheme,
  "ottoman-courtyard": OttomanCourtyardTheme,
  "marrakech-mosaic": MarrakechMosaicTheme,
  "sisingaan-payung-mas": SisingaanPayungMasTheme,
  "heirloom-romance": HeirloomRomanceTheme,
  "royal-amethyst": RoyalAmethystTheme,
  "verdant-minimalist": VerdantMinimalistTheme,
  "keraton-heritage": KeratonHeritageTheme,
  "velvet-tulip": VelvetTulipTheme,
  "versailles-gold": VersaillesGoldTheme,
  "buttercup-garden": ButtercupGardenTheme,
  "celestial-tide": CelestialTideTheme,
  "crimson-spider": CrimsonSpiderTheme,
  "man-of-steel-junior": ManOfSteelJuniorTheme,
  "mauve-couture": MauveCoutureTheme,
  "terracotta-couture": TerracottaCoutureTheme,
  "gentlemens-heritage": GentlemensHeritageTheme,
  "ceria-upin-ipin": CeriaUpinIpinTheme,
  "princess-elsa": PrincessElsaTheme,
  "mashas-forest-gate": MashasForestGateTheme,
  "coastal-horizon": CoastalHorizonTheme,
  "highland-pine-mist": HighlandPineMistTheme,
  "noir-gala-suite": NoirGalaSuiteTheme,
  "twilight-skyline-gold": TwilightSkylineGoldTheme,
  "nocturne-cafe-patio": NocturneCafePatioTheme,
  "atrium-silver-slate": AtriumSilverSlateTheme,
  "colonial-garden-reunion": ColonialGardenReunionTheme,
  "alabaster-copper": AlabasterCopperTheme,
  "harvest-hearth": HarvestHearthTheme,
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
