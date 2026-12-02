import { connection } from "next/server";
import { getAdminSession, getHostAccess, getHostSession } from "@/lib/auth";
import { listCustomThemes } from "@/lib/customThemes";
import HomeClient from "./HomeClient";

export const instant = false;

export default async function Home() {
  await connection();

  const defaultDemoSlug =
    process.env.NEXT_PUBLIC_FIXED_SLUG || "khitanan-zayyan-arkana-alfarizqi";
  const adminWhatsapp = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || "628976632321";
  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "admin@inovainvite.com";

  const [admin, customThemes] = await Promise.all([
    getAdminSession(),
    listCustomThemes(true).catch(() => []),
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
      adminWhatsapp={adminWhatsapp}
      adminEmail={adminEmail}
      isAdmin={isAdmin}
      hostSlug={hostSlug}
      customThemes={customThemes}
    />
  );
}
