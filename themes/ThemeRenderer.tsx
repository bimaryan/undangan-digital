"use client";

import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useRef,
  type ComponentType,
  type MouseEvent,
  type PointerEvent,
} from "react";
import type { ThemeProps } from "./types";
import { DEFAULT_THEME_ID } from "./index";
import { activateMusicSession, prepareMusicSession } from "./shared/musicPreload";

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

const CornflowerChildhoodTheme = dynamic(
  () => import("./registry/pernikahan/cornflower-childhood"),
  {
    loading: () => <ThemeFallback />,
  }
);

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

const WayangKulitHeritageTheme = dynamic(
  () => import("./registry/pernikahan/wayang-kulit-heritage"),
  {
    loading: () => <ThemeFallback />,
  }
);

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

const PendopoSyukurTheme = dynamic(() => import("./registry/syukuran/pendopo-syukur"), {
  loading: () => <ThemeFallback />,
});

const ScholarsSanctuaryTheme = dynamic(() => import("./registry/syukuran/scholars-sanctuary"), {
  loading: () => <ThemeFallback />,
});

const CeladonPavilionTheme = dynamic(() => import("./registry/syukuran/celadon-pavilion"), {
  loading: () => <ThemeFallback />,
});

const SovereignSlateTheme = dynamic(() => import("./registry/syukuran/sovereign-slate"), {
  loading: () => <ThemeFallback />,
});

const BurgundyVelvetTheme = dynamic(() => import("./registry/syukuran/burgundy-velvet"), {
  loading: () => <ThemeFallback />,
});

const CobaltSaffronSuiteTheme = dynamic(() => import("./registry/syukuran/cobalt-saffron-suite"), {
  loading: () => <ThemeFallback />,
});

const FigHearthSuiteTheme = dynamic(() => import("./registry/syukuran/fig-hearth-suite"), {
  loading: () => <ThemeFallback />,
});

const AcousticSlateTheme = dynamic(() => import("./registry/event/acoustic-slate"), {
  loading: () => <ThemeFallback />,
});

const AlabasterRibbonTheme = dynamic(() => import("./registry/event/alabaster-ribbon"), {
  loading: () => <ThemeFallback />,
});

const ModernAuditoriumTheme = dynamic(() => import("./registry/event/modern-auditorium"), {
  loading: () => <ThemeFallback />,
});

const IndustrialOpenAirTheme = dynamic(() => import("./registry/event/industrial-open-air"), {
  loading: () => <ThemeFallback />,
});

const SunsetAmphitheaterTheme = dynamic(() => import("./registry/event/sunset-amphitheater"), {
  loading: () => <ThemeFallback />,
});

const RooftopFireworksGalaTheme = dynamic(
  () => import("./registry/event/rooftop-fireworks-gala"),
  {
    loading: () => <ThemeFallback />,
  }
);

const SunlitCourtyardVelvetRoseTheme = dynamic(
  () => import("./registry/event/sunlit-courtyard-velvet-rose"),
  {
    loading: () => <ThemeFallback />,
  }
);

const MorningWellnessTheme = dynamic(
  () => import("./registry/event/morning-wellness"),
  {
    loading: () => <ThemeFallback />,
  }
);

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
  "cornflower-childhood": CornflowerChildhoodTheme,
  "royal-amethyst": RoyalAmethystTheme,
  "verdant-minimalist": VerdantMinimalistTheme,
  "keraton-heritage": KeratonHeritageTheme,
  "velvet-tulip": VelvetTulipTheme,
  "versailles-gold": VersaillesGoldTheme,
  "buttercup-garden": ButtercupGardenTheme,
  "celestial-tide": CelestialTideTheme,
  "wayang-kulit-heritage": WayangKulitHeritageTheme,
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
  "pendopo-syukur": PendopoSyukurTheme,
  "scholars-sanctuary": ScholarsSanctuaryTheme,
  "celadon-pavilion": CeladonPavilionTheme,
  "sovereign-slate": SovereignSlateTheme,
  "burgundy-velvet": BurgundyVelvetTheme,
  "cobalt-saffron-suite": CobaltSaffronSuiteTheme,
  "fig-hearth-suite": FigHearthSuiteTheme,
  "acoustic-slate": AcousticSlateTheme,
  "alabaster-ribbon": AlabasterRibbonTheme,
  "modern-auditorium": ModernAuditoriumTheme,
  "industrial-open-air": IndustrialOpenAirTheme,
  "sunset-amphitheater": SunsetAmphitheaterTheme,
  "rooftop-fireworks-gala": RooftopFireworksGalaTheme,
  "sunlit-courtyard-velvet-rose": SunlitCourtyardVelvetRoseTheme,
  "morning-wellness": MorningWellnessTheme,
};

export default function ThemeRenderer({
  themeId,
  data,
  guest,
  previewMode,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps & {
  themeId?: string | null;
}) {
  const resolvedId =
    themeId ||
    data?.tema_id ||
    (typeof data?.data_json?.tema_id === "string" ? data.data_json.tema_id : null) ||
    DEFAULT_THEME_ID;

  const musicScopeKey = `${resolvedId}:${data?.slug || "preview"}`;

  const dj = data?.data_json;
  const rawFitur = Array.isArray(dj?.fitur) ? dj.fitur : [];
  const musikAllowed =
    !previewMode &&
    dj?.musik_disabled !== true &&
    (rawFitur.length === 0 || rawFitur.includes("musik"));
  const musikUrl = musikAllowed ? (dj?.musik_url || "").trim() : "";
  const musikStart = !previewMode ? dj?.musik_start : undefined;
  const musikEnd = !previewMode ? dj?.musik_end : undefined;
  const coverTriggeredRef = useRef(false);

  useEffect(() => {
    coverTriggeredRef.current = false;
    if (!musikUrl) return;
    return prepareMusicSession(musikUrl, musikStart, musikEnd, musicScopeKey);
  }, [musikUrl, musikStart, musikEnd, musicScopeKey]);

  // Saat tamu menekan/mengklik tombol atau segel "Buka Undangan" pada sampul, nyalakan audio
  // SEGERA saat pointerdown (80–160ms lebih awal dari click) agar musik benar-benar on point.
  const triggerCoverMusic = useCallback(
    (target: HTMLElement | null) => {
      if (!musikUrl || coverTriggeredRef.current || !target) return;
      const isInteractive =
        Boolean(target.closest('button, [role="button"]')) ||
        window.getComputedStyle(target).cursor === "pointer";
      if (!isInteractive) return;
      coverTriggeredRef.current = true;
      activateMusicSession(musikUrl, musikStart, musikEnd, false, musicScopeKey);
    },
    [musikUrl, musikStart, musikEnd, musicScopeKey]
  );

  const handleCoverPointerDownCapture = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      triggerCoverMusic(event.target as HTMLElement | null);
    },
    [triggerCoverMusic]
  );

  const handleCoverClickCapture = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      triggerCoverMusic(event.target as HTMLElement | null);
    },
    [triggerCoverMusic]
  );

  const SelectedTheme = THEME_COMPONENTS[resolvedId] ?? THEME_COMPONENTS[DEFAULT_THEME_ID];
  return (
    <div
      style={{ display: "contents" }}
      onPointerDownCapture={musikUrl ? handleCoverPointerDownCapture : undefined}
      onClickCapture={musikUrl ? handleCoverClickCapture : undefined}
    >
      <SelectedTheme
        data={data}
        guest={guest}
        previewMode={previewMode}
        previewSection={previewSection}
        onPreviewSectionChange={onPreviewSectionChange}
      />
    </div>
  );
}
