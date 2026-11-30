"use client";

import UndanganEditor from "@/components/dashboard/sections/UndanganEditorCore";

export default function EditorKeluargaSection({ slug }: { slug: string }) {
  return <UndanganEditor slug={slug} section="keluarga" />;
}
