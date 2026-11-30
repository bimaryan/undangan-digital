"use client";

import UndanganEditor from "@/components/dashboard/sections/UndanganEditorCore";

export default function EditorMusikSection({ slug }: { slug: string }) {
  return <UndanganEditor slug={slug} section="musik" />;
}
