import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import {
  EDITOR_SECTION_COMPONENTS,
  getEditorSectionMeta,
  isValidEditorSection,
} from "../../_sections";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const meta = isValidEditorSection(section) ? getEditorSectionMeta(section) : undefined;
  return {
    title: meta ? `${meta.label} · Editor Undangan` : "Editor Undangan",
    robots: { index: false, follow: false },
  };
}

export default async function EditorSectionPage({
  params,
}: {
  params: Promise<{ slug: string; section: string }>;
}) {
  await connection();
  const { slug: rawSlug, section } = await params;
  const slug = decodeURIComponent(rawSlug);

  if (!isValidEditorSection(section)) {
    redirect(`/admin/editor/${encodeURIComponent(slug)}/identitas`);
  }

  const SectionComponent = EDITOR_SECTION_COMPONENTS[section];
  return <SectionComponent />;
}
