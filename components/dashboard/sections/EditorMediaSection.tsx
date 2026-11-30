"use client";

import UndanganEditor from "@/components/dashboard/sections/UndanganEditorCore";

export default function EditorMediaSection({ slug }: { slug: string }) {
  return <UndanganEditor slug={slug} section="media" />;
}
