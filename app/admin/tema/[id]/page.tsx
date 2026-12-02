import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import {
  getCustomThemeById,
  listThemeMedia,
  listThemeRevisions,
  listThemeTemplates,
} from "@/lib/customThemes";
import ThemeStudioClient from "./ThemeStudioClient";

export const metadata: Metadata = {
  title: "Studio Desain Tema",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminThemeStudioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const session = await getAdminSession();
  const { id } = await params;

  if (!session) {
    redirect(`/admin/login?next=/admin/tema/${encodeURIComponent(id)}`);
  }

  const themeId = Number(id);
  if (!Number.isSafeInteger(themeId) || themeId <= 0) {
    redirect("/admin/tema");
  }

  const [theme, templates, mediaList, revisions] = await Promise.all([
    getCustomThemeById(themeId).catch(() => null),
    listThemeTemplates().catch(() => []),
    listThemeMedia(80).catch(() => []),
    listThemeRevisions(themeId).catch(() => []),
  ]);

  if (!theme) {
    redirect("/admin/tema");
  }

  return (
    <ThemeStudioClient
      initialTheme={theme}
      initialTemplates={templates}
      initialMedia={mediaList}
      initialRevisions={revisions}
    />
  );
}
