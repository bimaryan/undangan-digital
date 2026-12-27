/* eslint-disable @next/next/no-page-custom-font */
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import "./styles/tokens.css";

config.autoAddCss = false;

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://inovainvite.com"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "InovaInvite",
  title: {
    default: "InovaInvite - Undangan Digital Modern & Elegan",
    template: "%s | InovaInvite",
  },
  description:
    "Platform undangan digital modern, elegan, responsif, dan interaktif untuk pernikahan, khitanan, ulang tahun, syukuran, reuni, hingga event dengan integrasi WhatsApp, RSVP, dan pengingat kalender.",
  keywords: [
    "undangan digital",
    "undangan online",
    "undangan pernikahan",
    "undangan khitanan",
    "undangan ulang tahun",
    "undangan syukuran",
    "undangan aqiqah",
    "undangan reuni",
    "undangan event",
    "invitation website",
    "inovainvite",
  ],
  authors: [{ name: "InovaInvite" }],
  creator: "InovaInvite",
  publisher: "InovaInvite",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "InovaInvite",
    title: "InovaInvite - Platform Undangan Digital Modern & Elegan",
    description:
      "Undangan digital interaktif untuk pernikahan, khitanan, ulang tahun, syukuran, reuni, dan event dengan integrasi WhatsApp, konfirmasi kehadiran (RSVP), serta pengelolaan tamu.",
  },
  twitter: {
    card: "summary",
    title: "InovaInvite - Platform Undangan Digital Modern & Elegan",
    description:
      "Undangan digital interaktif dengan konfirmasi kehadiran (RSVP), integrasi WhatsApp, dan pengelolaan tamu.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Inter:wght@400;500;600;700&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              padding: "8px 12px",
              fontSize: "12.5px",
              maxWidth: "320px",
              borderRadius: "12px",
            },
          }}
        />
      </body>
    </html>
  );
}
