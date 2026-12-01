import { notFound, redirect } from "next/navigation";
import { getThemeById, getThemePreviewPath } from "@/themes";

export const instant = false;

export default async function LegacyDemoRedirectPage({
  params,
}: {
  params: Promise<{ themeId: string }>;
}) {
  const { themeId } = await params;
  const theme = getThemeById(themeId);
  if (!theme) {
    notFound();
  }

  redirect(getThemePreviewPath(theme));
}
