import type { CategoryId, CategoryMeta } from "../types";
import { pernikahanCategory } from "./pernikahan";
import { khitananCategory } from "./khitanan";
import { ulangtahunCategory } from "./ulangtahun";
import { syukuranCategory } from "./syukuran";
import { reuniCategory } from "./reuni";
import { eventCategory } from "./event";

export const CATEGORIES: CategoryMeta[] = [
  pernikahanCategory,
  khitananCategory,
  ulangtahunCategory,
  syukuranCategory,
  reuniCategory,
  eventCategory,
];

export function getCategoryById(id: CategoryId | string): CategoryMeta {
  const normalized = id === "aqiqah" ? "syukuran" : id;
  return CATEGORIES.find((c) => c.id === normalized) ?? CATEGORIES[0];
}
