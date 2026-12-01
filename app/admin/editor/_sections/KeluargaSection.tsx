"use client";

import { SectionKeluarga } from "../../_components/SectionKeluarga";
import { useEditor } from "../_components/EditorProvider";

export default function KeluargaSection() {
  const { editing, updateEditing } = useEditor();

  if (!editing) return null;

  return <SectionKeluarga editing={editing} onUpdate={updateEditing} />;
}
