"use client";

import { SectionAcara } from "../../_components/SectionAcara";
import { useEditor } from "../_components/EditorProvider";

export default function AcaraSection() {
  const { editing, updateEditing } = useEditor();

  if (!editing) return null;

  return <SectionAcara editing={editing} onUpdate={updateEditing} />;
}
