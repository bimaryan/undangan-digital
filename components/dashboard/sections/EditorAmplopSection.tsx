"use client";

import UndanganEditor from "@/components/dashboard/sections/UndanganEditorCore";

export default function EditorAmplopSection({ slug }: { slug: string }) {
  return <UndanganEditor slug={slug} section="amplop" />;
}
