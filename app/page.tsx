import { connection } from "next/server";
import { getHeaderSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/siteSettings";
import { getSerializedThemePriceMap } from "@/lib/themePrices";
import { resolveFeaturedTheme } from "@/lib/featuredTheme";
import HomeClient from "./HomeClient";

export const instant = false;

export default async function Home() {
  await connection();

  const defaultDemoSlug =
    process.env.NEXT_PUBLIC_FIXED_SLUG || "khitanan-zayyan-arkana-alfarizqi";

  const [{ isAdmin, hostSlug }, siteSettings, themePrices, featuredTheme] = await Promise.all([
    getHeaderSession(),
    getSiteSettings(),
    getSerializedThemePriceMap().catch(() => ({})),
    resolveFeaturedTheme().catch(() => null),
  ]);

  return (
    <HomeClient
      defaultDemoSlug={defaultDemoSlug}
      siteSettings={siteSettings}
      themePrices={themePrices}
      featuredTheme={featuredTheme}
      isAdmin={isAdmin}
      hostSlug={hostSlug}
    />
  );
}
