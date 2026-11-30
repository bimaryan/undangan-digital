"use client";

import UndanganEditor from "@/components/dashboard/sections/UndanganEditorCore";

export default function EditorIdentitasSection({ slug }: { slug: string }) {
  return <UndanganEditor slug={slug} section="identitas" />;
}
