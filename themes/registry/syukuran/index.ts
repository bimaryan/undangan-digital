import type { ThemeManifest } from "@/themes/types";
import { harvestHearthManifest } from "./harvest-hearth/manifest";
import { pendopoSyukurManifest } from "./pendopo-syukur/manifest";
import { scholarsSanctuaryManifest } from "./scholars-sanctuary/manifest";
import { celadonPavilionManifest } from "./celadon-pavilion/manifest";
import { sovereignSlateManifest } from "./sovereign-slate/manifest";
import { burgundyVelvetManifest } from "./burgundy-velvet/manifest";
import { cobaltSaffronSuiteManifest } from "./cobalt-saffron-suite/manifest";
import { figHearthSuiteManifest } from "./fig-hearth-suite/manifest";

export const syukuranThemes: ThemeManifest[] = [
  harvestHearthManifest,
  pendopoSyukurManifest,
  scholarsSanctuaryManifest,
  celadonPavilionManifest,
  sovereignSlateManifest,
  burgundyVelvetManifest,
  cobaltSaffronSuiteManifest,
  figHearthSuiteManifest,
];
