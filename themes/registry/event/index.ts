import type { ThemeManifest } from "../../types";
import { acousticSlateManifest } from "./acoustic-slate/manifest";
import { alabasterRibbonManifest } from "./alabaster-ribbon/manifest";
import { modernAuditoriumManifest } from "./modern-auditorium/manifest";
import { industrialOpenAirManifest } from "./industrial-open-air/manifest";
import { sunsetAmphitheaterManifest } from "./sunset-amphitheater/manifest";
import { rooftopFireworksGalaManifest } from "./rooftop-fireworks-gala/manifest";
import { sunlitCourtyardVelvetRoseManifest } from "./sunlit-courtyard-velvet-rose/manifest";
import { morningWellnessManifest } from "./morning-wellness/manifest";

/**
 * Daftar tema kategori Event (musik, konser, charity, seminar, perlombaan, festival, meeting, & jamuan).
 */
export const eventThemes: ThemeManifest[] = [
  acousticSlateManifest,
  alabasterRibbonManifest,
  modernAuditoriumManifest,
  industrialOpenAirManifest,
  sunsetAmphitheaterManifest,
  rooftopFireworksGalaManifest,
  sunlitCourtyardVelvetRoseManifest,
  morningWellnessManifest,
];
