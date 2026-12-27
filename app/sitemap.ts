import type { MetadataRoute } from "next";
import { THEME_LIST, getThemePreviewPath } from "@/themes";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://inovainvite.com"
).replace(/\/+$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const themeEntries: MetadataRoute.Sitemap = THEME_LIST.map((theme) => ({
    url: `${siteUrl}${getThemePreviewPath(theme)}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...themeEntries,
  ];
}
