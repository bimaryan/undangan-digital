import HomeClient from "./HomeClient";

export default function Home() {
  const defaultDemoSlug =
    process.env.NEXT_PUBLIC_FIXED_SLUG || "khitanan-zayyan-arkana-alfarizqi";
  const adminWhatsapp = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || "628976632321";
  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "admin@inovainvite.com";

  return (
    <HomeClient
      defaultDemoSlug={defaultDemoSlug}
      adminWhatsapp={adminWhatsapp}
      adminEmail={adminEmail}
    />
  );
}
