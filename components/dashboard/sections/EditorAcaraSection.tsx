"use client";

import UndanganEditor from "@/components/dashboard/sections/UndanganEditorCore";

export default function EditorAcaraSection({ slug }: { slug: string }) {
  return <UndanganEditor slug={slug} section="acara" />;
}
