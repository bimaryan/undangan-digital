import type { MetadataRoute } from "next";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://inovainvite.com"
).replace(/\/+$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/api/",
          "/checkout/",
          "/kelola/",
          "/lengkapi/",
          "/login",
          "/cek-pembayaran",
          "/pembayaran/",
          "/demo/",
          "/i/",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
