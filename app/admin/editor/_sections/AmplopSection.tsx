"use client";

import { SectionAmplop } from "../../_components/SectionAmplop";
import { useEditor } from "../_components/EditorProvider";

export default function AmplopSection() {
  const { editing, updateEditing } = useEditor();

  if (!editing) return null;

  return <SectionAmplop editing={editing} onUpdate={updateEditing} />;
}
