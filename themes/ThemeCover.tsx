import React, { type ComponentType } from "react";
import type { ThemeManifest } from "./types";
import BiruLavenderCover from "./registry/khitanan/biru-lavender/cover";
import CelestialPrinceGoldCover from "./registry/khitanan/celestial-prince-gold/cover";
import NusantaraRoyalHeritageCover from "./registry/khitanan/nusantara-royal-heritage/cover";
import SkywardBrassCover from "./registry/khitanan/skyward-brass/cover";
import OliveGroveLanternCover from "./registry/khitanan/olive-grove-lantern/cover";
import OttomanCourtyardCover from "./registry/khitanan/ottoman-courtyard/cover";
import MarrakechMosaicCover from "./registry/khitanan/marrakech-mosaic/cover";
import SisingaanPayungMasCover from "./registry/khitanan/sisingaan-payung-mas/cover";
import CelestialTideCover from "./registry/pernikahan/celestial-tide/cover";
import WayangKulitHeritageCover from "./registry/pernikahan/wayang-kulit-heritage/cover";
import ButtercupGardenCover from "./registry/pernikahan/buttercup-garden/cover";
import VersaillesGoldCover from "./registry/pernikahan/versailles-gold/cover";
import VelvetTulipCover from "./registry/pernikahan/velvet-tulip/cover";
import KeratonHeritageCover from "./registry/pernikahan/keraton-heritage/cover";
import VerdantMinimalistCover from "./registry/pernikahan/verdant-minimalist/cover";
import RoyalAmethystCover from "./registry/pernikahan/royal-amethyst/cover";
import HeirloomRomanceCover from "./registry/pernikahan/heirloom-romance/cover";
import CornflowerChildhoodCover from "./registry/pernikahan/cornflower-childhood/cover";
import CrimsonSpiderCover from "./registry/ulangtahun/crimson-spider/cover";
import ManOfSteelJuniorCover from "./registry/ulangtahun/man-of-steel-junior/cover";
import MauveCoutureCover from "./registry/ulangtahun/mauve-couture/cover";
import TerracottaCoutureCover from "./registry/ulangtahun/terracotta-couture/cover";
import GentlemensHeritageCover from "./registry/ulangtahun/gentlemens-heritage/cover";
import CeriaUpinIpinCover from "./registry/ulangtahun/ceria-upin-ipin/cover";
import PrincessElsaCover from "./registry/ulangtahun/princess-elsa/cover";
import MashasForestGateCover from "./registry/ulangtahun/mashas-forest-gate/cover";
import HarvestHearthCover from "./registry/syukuran/harvest-hearth/cover";
import PendopoSyukurCover from "./registry/syukuran/pendopo-syukur/cover";
import ScholarsSanctuaryCover from "./registry/syukuran/scholars-sanctuary/cover";
import CeladonPavilionCover from "./registry/syukuran/celadon-pavilion/cover";
import SovereignSlateCover from "./registry/syukuran/sovereign-slate/cover";
import BurgundyVelvetCover from "./registry/syukuran/burgundy-velvet/cover";
import CobaltSaffronSuiteCover from "./registry/syukuran/cobalt-saffron-suite/cover";
import FigHearthSuiteCover from "./registry/syukuran/fig-hearth-suite/cover";
import CoastalHorizonCover from "./registry/reuni/coastal-horizon/cover";
import HighlandPineMistCover from "./registry/reuni/highland-pine-mist/cover";
import NoirGalaSuiteCover from "./registry/reuni/noir-gala-suite/cover";
import TwilightSkylineGoldCover from "./registry/reuni/twilight-skyline-gold/cover";
import NocturneCafePatioCover from "./registry/reuni/nocturne-cafe-patio/cover";
import AtriumSilverSlateCover from "./registry/reuni/atrium-silver-slate/cover";
import ColonialGardenReunionCover from "./registry/reuni/colonial-garden-reunion/cover";
import AlabasterCopperCover from "./registry/reuni/alabaster-copper/cover";
import AcousticSlateCover from "./registry/event/acoustic-slate/cover";
import AlabasterRibbonCover from "./registry/event/alabaster-ribbon/cover";
import ModernAuditoriumCover from "./registry/event/modern-auditorium/cover";
import IndustrialOpenAirCover from "./registry/event/industrial-open-air/cover";
import SunsetAmphitheaterCover from "./registry/event/sunset-amphitheater/cover";
import RooftopFireworksGalaCover from "./registry/event/rooftop-fireworks-gala/cover";
import SunlitCourtyardVelvetRoseCover from "./registry/event/sunlit-courtyard-velvet-rose/cover";
import MorningWellnessCover from "./registry/event/morning-wellness/cover";

/**
 * Pemetaan cover mini untuk kartu katalog Home Page dan pratinjau konsep tema.
 * Setiap tema menyimpan file `cover.tsx` di dalam foldernya sendiri di
 * `themes/registry/<kategori>/<tema-id>/cover.tsx`.
 */
const THEME_COVERS: Record<string, ComponentType> = {
  "biru-lavender": BiruLavenderCover,
  "celestial-prince-gold": CelestialPrinceGoldCover,
  "nusantara-royal-heritage": NusantaraRoyalHeritageCover,
  "skyward-brass": SkywardBrassCover,
  "olive-grove-lantern": OliveGroveLanternCover,
  "ottoman-courtyard": OttomanCourtyardCover,
  "marrakech-mosaic": MarrakechMosaicCover,
  "sisingaan-payung-mas": SisingaanPayungMasCover,
  "celestial-tide": CelestialTideCover,
  "wayang-kulit-heritage": WayangKulitHeritageCover,
  "buttercup-garden": ButtercupGardenCover,
  "versailles-gold": VersaillesGoldCover,
  "velvet-tulip": VelvetTulipCover,
  "keraton-heritage": KeratonHeritageCover,
  "verdant-minimalist": VerdantMinimalistCover,
  "royal-amethyst": RoyalAmethystCover,
  "heirloom-romance": HeirloomRomanceCover,
  "cornflower-childhood": CornflowerChildhoodCover,
  "crimson-spider": CrimsonSpiderCover,
  "man-of-steel-junior": ManOfSteelJuniorCover,
  "mauve-couture": MauveCoutureCover,
  "terracotta-couture": TerracottaCoutureCover,
  "gentlemens-heritage": GentlemensHeritageCover,
  "ceria-upin-ipin": CeriaUpinIpinCover,
  "princess-elsa": PrincessElsaCover,
  "mashas-forest-gate": MashasForestGateCover,
  "harvest-hearth": HarvestHearthCover,
  "pendopo-syukur": PendopoSyukurCover,
  "scholars-sanctuary": ScholarsSanctuaryCover,
  "celadon-pavilion": CeladonPavilionCover,
  "sovereign-slate": SovereignSlateCover,
  "burgundy-velvet": BurgundyVelvetCover,
  "cobalt-saffron-suite": CobaltSaffronSuiteCover,
  "fig-hearth-suite": FigHearthSuiteCover,
  "coastal-horizon": CoastalHorizonCover,
  "highland-pine-mist": HighlandPineMistCover,
  "noir-gala-suite": NoirGalaSuiteCover,
  "twilight-skyline-gold": TwilightSkylineGoldCover,
  "nocturne-cafe-patio": NocturneCafePatioCover,
  "atrium-silver-slate": AtriumSilverSlateCover,
  "colonial-garden-reunion": ColonialGardenReunionCover,
  "alabaster-copper": AlabasterCopperCover,
  "acoustic-slate": AcousticSlateCover,
  "alabaster-ribbon": AlabasterRibbonCover,
  "modern-auditorium": ModernAuditoriumCover,
  "industrial-open-air": IndustrialOpenAirCover,
  "sunset-amphitheater": SunsetAmphitheaterCover,
  "rooftop-fireworks-gala": RooftopFireworksGalaCover,
  "sunlit-courtyard-velvet-rose": SunlitCourtyardVelvetRoseCover,
  "morning-wellness": MorningWellnessCover,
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
