import { notFound, redirect } from "next/navigation";
import { getCategoryUrlSlug, getThemeById, getThemePreviewPath } from "@/themes";
import { getCustomThemeBySlug } from "@/lib/customThemes";

export const instant = false;

export default async function LegacyDemoRedirectPage({
  params,
}: {
  params: Promise<{ themeId: string }>;
}) {
  const { themeId } = await params;
  const custom = await getCustomThemeBySlug(themeId).catch(() => null);
  if (custom) {
    redirect(`/${getCategoryUrlSlug(custom.category)}/${custom.slug}`);
  }

  const theme = getThemeById(themeId);
  if (!theme) {
    notFound();
  }

  redirect(getThemePreviewPath(theme));
}
