import type { CategoryId, CategoryMeta } from "../types";
import { pernikahanCategory } from "./pernikahan";
import { khitananCategory } from "./khitanan";
import { aqiqahCategory } from "./aqiqah";
import { ulangtahunCategory } from "./ulangtahun";
import { syukuranCategory } from "./syukuran";
import { reuniCategory } from "./reuni";

export const CATEGORIES: CategoryMeta[] = [
  pernikahanCategory,
  khitananCategory,
  aqiqahCategory,
  ulangtahunCategory,
  syukuranCategory,
  reuniCategory,
];

export function getCategoryById(id: CategoryId): CategoryMeta {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}
