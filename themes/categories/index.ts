import type { CategoryId, CategoryMeta } from "../types";
import { pernikahanCategory } from "./pernikahan";
import { khitananCategory } from "./khitanan";
import { ulangtahunCategory } from "./ulangtahun";
import { syukuranCategory } from "./syukuran";
import { reuniCategory } from "./reuni";

export const CATEGORIES: CategoryMeta[] = [
  pernikahanCategory,
  khitananCategory,
  ulangtahunCategory,
  syukuranCategory,
  reuniCategory,
];

export function getCategoryById(id: CategoryId | string): CategoryMeta {
  const normalized = id === "aqiqah" ? "syukuran" : id;
  return CATEGORIES.find((c) => c.id === normalized) ?? CATEGORIES[0];
}
