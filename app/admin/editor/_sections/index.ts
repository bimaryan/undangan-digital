import type { ComponentType } from "react";
import { NAV_SECTIONS } from "../../_components/types";
import AcaraSection from "./AcaraSection";
import AmplopSection from "./AmplopSection";
import IdentitasSection from "./IdentitasSection";
import KeluargaSection from "./KeluargaSection";
import MediaSection from "./MediaSection";
import MusikSection from "./MusikSection";
import StatusSection from "./StatusSection";

export type EditorSectionId = (typeof NAV_SECTIONS)[number]["id"];

export const EDITOR_SECTION_COMPONENTS: Record<EditorSectionId, ComponentType> = {
  identitas: IdentitasSection,
  media: MediaSection,
  acara: AcaraSection,
  keluarga: KeluargaSection,
  amplop: AmplopSection,
  musik: MusikSection,
  status: StatusSection,
};

export function isValidEditorSection(section: string): section is EditorSectionId {
  return section in EDITOR_SECTION_COMPONENTS;
}

export function getEditorSectionMeta(section: EditorSectionId) {
  return NAV_SECTIONS.find((item) => item.id === section);
}
