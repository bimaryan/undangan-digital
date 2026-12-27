import type { Metadata } from "next";
import { connection } from "next/server";
import { getHeaderSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/siteSettings";
import { getSerializedThemePriceMap } from "@/lib/themePrices";
import { resolveFeaturedTheme } from "@/lib/featuredTheme";
import HomeClient from "./HomeClient";

export const instant = false;

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://inovainvite.com"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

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

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "InovaInvite",
        description:
          "Platform undangan digital modern, elegan, responsif, dan interaktif untuk pernikahan, khitanan, ulang tahun, syukuran, reuni, dan event.",
        inLanguage: "id-ID",
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "InovaInvite",
        url: siteUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient
        defaultDemoSlug={defaultDemoSlug}
        siteSettings={siteSettings}
        themePrices={themePrices}
        featuredTheme={featuredTheme}
        isAdmin={isAdmin}
        hostSlug={hostSlug}
      />
    </>
  );
}
