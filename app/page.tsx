import { connection } from "next/server";
import { getHeaderSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/siteSettings";
import { getSerializedThemePriceMap } from "@/lib/themePrices";
import HomeClient from "./HomeClient";

export const instant = false;

export default async function Home() {
  await connection();

  const defaultDemoSlug =
    process.env.NEXT_PUBLIC_FIXED_SLUG || "khitanan-zayyan-arkana-alfarizqi";

  const [{ isAdmin, hostSlug }, siteSettings, themePrices] = await Promise.all([
    getHeaderSession(),
    getSiteSettings(),
    getSerializedThemePriceMap().catch(() => ({})),
  ]);

  return (
    <HomeClient
      defaultDemoSlug={defaultDemoSlug}
      siteSettings={siteSettings}
      themePrices={themePrices}
      isAdmin={isAdmin}
      hostSlug={hostSlug}
    />
  );
}
