import { connection } from "next/server";
import { getAdminSession, getHostAccess, getHostSession } from "@/lib/auth";
import { listCustomThemes } from "@/lib/customThemes";
import { getSiteSettings } from "@/lib/siteSettings";
import HomeClient from "./HomeClient";

export const instant = false;

export default async function Home() {
  await connection();

  const defaultDemoSlug =
    process.env.NEXT_PUBLIC_FIXED_SLUG || "khitanan-zayyan-arkana-alfarizqi";

  const [admin, customThemes, siteSettings] = await Promise.all([
    getAdminSession(),
    listCustomThemes(false).catch(() => []),
    getSiteSettings(),
  ]);
  const isAdmin = !!admin;

  let hostSlug: string | null = null;
  if (!isAdmin) {
    const host = await getHostSession();
    if (host?.slug) {
      const access = await getHostAccess(host.slug);
      if (access === "host" || access === "admin") hostSlug = host.slug;
    }
  }

  return (
    <HomeClient
      defaultDemoSlug={defaultDemoSlug}
      siteSettings={siteSettings}
      isAdmin={isAdmin}
      hostSlug={hostSlug}
      customThemes={customThemes}
    />
  );
}
