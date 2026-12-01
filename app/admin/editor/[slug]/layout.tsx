import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getAllUndangan, getUndanganBySlug } from "@/lib/undangan";
import { EditorProvider } from "../_components/EditorProvider";
import EditorShell from "../_components/EditorShell";
import { isValidEditorSection } from "../_sections";

export const metadata: Metadata = {
  title: "Editor Undangan",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function EditorSlugLayout({
  params,
  children,
}: {
  params: Promise<{ slug: string }>;
  children: ReactNode;
}) {
  await connection();
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);

  const session = await getAdminSession();
  if (!session) {
    redirect(
      `/admin/login?next=${encodeURIComponent(
        `/admin/editor/${encodeURIComponent(slug)}/identitas`
      )}`
    );
  }

  let resolvedSlug = slug;
  let redirectTarget: string | null = null;

  try {
    const existing = await getUndanganBySlug(slug);
    if (existing?.slug) {
      resolvedSlug = existing.slug;
    } else {
      const list = await getAllUndangan();
      if (list.length > 0) {
        const preferred =
          list.find((item) => (item.status || "active") !== "archived") || list[0];
        const targetSection = isValidEditorSection(slug) ? slug : "identitas";
        redirectTarget = `/admin/editor/${encodeURIComponent(preferred.slug)}/${targetSection}`;
      } else {
        redirectTarget = "/admin";
      }
    }
  } catch {
    // Jika database sedang tidak dapat dijangkau, biarkan EditorProvider
    // menampilkan pesan galat koneksi yang jelas di UI.
  }

  if (redirectTarget) {
    redirect(redirectTarget);
  }

  return (
    <EditorProvider key={resolvedSlug} slug={resolvedSlug} adminEmail={session.sub}>
      <EditorShell>{children}</EditorShell>
    </EditorProvider>
  );
}
