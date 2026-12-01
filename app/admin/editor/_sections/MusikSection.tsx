"use client";

import { SectionMusik } from "../../_components/SectionMusik";
import { useEditor } from "../_components/EditorProvider";

export default function MusikSection() {
  const { editing, uploading, updateEditing, uploadMusik } = useEditor();

  if (!editing) return null;

  return (
    <SectionMusik
      editing={editing}
      uploading={uploading === "musik"}
      disabled={uploading !== null}
      onUpdate={updateEditing}
      onUploadMusik={uploadMusik}
    />
  );
}
