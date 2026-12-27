import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getCategoryById, getThemeByRoute, getThemePreviewPath } from "@/themes";
import { ThemeCover } from "@/themes/ThemeCover";
import ThemeRenderer from "@/themes/ThemeRenderer";
import { getThemePrice } from "@/lib/themePrices";
import { incrementThemePreviewView } from "@/lib/featuredTheme";
import { getDefaultFeaturesForCategory } from "@/lib/orderPresets";
import { emitMusicHeadHints } from "@/themes/shared/musicHeadHints";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ kategori: string; tema: string }>;
}): Promise<Metadata> {
  const { kategori, tema } = await params;
  const theme = getThemeByRoute(kategori, tema);
  if (theme) {
    const category = getCategoryById(theme.category);
    const title = `Pratinjau ${theme.name} — ${category.label}`;
    const description =
      theme.summary ||
      `Pratinjau tema undangan digital ${theme.name} untuk kategori ${category.label} di InovaInvite.`;
    const canonicalPath = getThemePreviewPath(theme);
    return {
      title,
      description,
      alternates: {
        canonical: canonicalPath,
      },
      openGraph: {
        type: "website",
        locale: "id_ID",
        url: canonicalPath,
        siteName: "InovaInvite",
        title,
        description,
      },
      twitter: {
        card: "summary",
        title,
        description,
      },
    };
  }

  return {
    title: "Tema Tidak Ditemukan",
    robots: { index: false, follow: false },
  };
}

function NotFoundPreview() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
        background: "#f7f4ec",
        color: "#131b2e",
        fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
        textAlign: "center",
      }}
    >
      <div>
        <h1 style={{ margin: 0, fontFamily: '"Playfair Display", Georgia, serif', fontSize: 30 }}>
          Tema tidak ditemukan
        </h1>
        <p style={{ margin: "10px 0 20px", color: "#4e566a", fontSize: 14 }}>
          Tautan ini mungkin sudah tidak berlaku atau salah ketik.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            height: 44,
            padding: "0 22px",
            borderRadius: 999,
            background: "#131b2e",
            color: "#f7f4ec",
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            textDecoration: "none",
          }}
        >
          ← Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}

async function ThemePreviewLoader({
  params,
  searchParams,
}: {
  params: Promise<{ kategori: string; tema: string }>;
  searchParams: Promise<{ to?: string }>;
}) {
  const { kategori, tema } = await params;
  const { to } = await searchParams;
  const rawTheme = getThemeByRoute(kategori, tema);

  if (!rawTheme) {
    return <NotFoundPreview />;
  }

  // Catat kunjungan pratinjau secara ringan untuk mode Tema Unggulan otomatis
  void incrementThemePreviewView(rawTheme.id);

  const priceEntry = await getThemePrice(rawTheme.id).catch(() => null);
  const theme = priceEntry
    ? {
        ...rawTheme,
        name: priceEntry.custom_name || rawTheme.name,
        tags: priceEntry.custom_tags || rawTheme.tags,
        priceLabel: priceEntry.price_label,
      }
    : rawTheme;

  const category = getCategoryById(theme.category);

  // Jika komponen interaktif tema sudah tersedia (mis. /khitanan/biru-lavender),
  // tampilkan undangan lengkap interaktif secara langsung.
  if (theme.hasLiveDemo) {
    const previewMusikUrl = priceEntry?.preview_musik_url?.trim() || "";
    if (previewMusikUrl) {
      emitMusicHeadHints(previewMusikUrl);
    }
    const baseDataJson = category.sampleData.data_json || {};
    const existingFitur = Array.isArray(baseDataJson.fitur) ? baseDataJson.fitur : [];
    const demoFitur = previewMusikUrl
      ? Array.from(
          new Set([
            ...existingFitur,
            ...getDefaultFeaturesForCategory(theme.category),
            ...(theme.category === "event" ? ["turut_mengundang"] : []),
            "musik",
          ])
        )
      : existingFitur;

    const demoData = {
      ...category.sampleData,
      kategori: theme.category,
      tema_id: theme.id,
      data_json: {
        ...baseDataJson,
        ...(previewMusikUrl
          ? {
              fitur: demoFitur,
              musik_url: previewMusikUrl,
              musik_judul: priceEntry?.preview_musik_judul?.trim() || `Musik Pratinjau · ${theme.name}`,
              musik_start: priceEntry?.preview_musik_start?.trim() || "",
              musik_end: priceEntry?.preview_musik_end?.trim() || "",
              musik_disabled: false,
            }
          : {}),
      },
    };

    return (
      <ThemeRenderer
        themeId={theme.id}
        data={demoData}
        guest={to || "Bpk. & Ibu Tamu Undangan"}
      />
    );
  }

  // Untuk tema katalog yang desain interaktifnya sedang disiapkan, tampilkan
  // halaman pratinjau konsep tema yang selaras dengan palet warna tema tersebut.
  const adminWa = (process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || "6287892603030").replace(/[^0-9]/g, "");
  const orderMsg = `Halo Admin InovaInvite, saya ingin memesan tema *${theme.name}* (${category.label}).`;
  const waHref = `https://api.whatsapp.com/send?phone=${adminWa}&text=${encodeURIComponent(orderMsg)}`;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: theme.bg,
        color: theme.ink,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
        fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 520,
          borderRadius: 24,
          padding: "44px 32px",
          textAlign: "center",
          border: `1px solid ${theme.ink}22`,
          background: `${theme.bg}`,
          boxShadow: "0 20px 50px rgba(19, 27, 46, 0.14)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: theme.accent,
          }}
        >
          Pratinjau Tema · {category.label}
        </p>

        <h1
          style={{
            margin: "12px 0 0",
            fontFamily: '"Playfair Display", "Cormorant Garamond", Georgia, serif',
            fontSize: "clamp(32px, 5vw, 44px)",
            fontWeight: 500,
            lineHeight: 1.12,
            color: theme.ink,
          }}
        >
          {theme.name}
        </h1>

        <div
          style={{
            width: 224,
            height: 280,
            margin: "26px auto",
            borderRadius: 16,
            overflow: "hidden",
            border: `1px solid ${theme.ink}25`,
            boxShadow: "0 16px 36px rgba(19, 27, 46, 0.18)",
          }}
        >
          <ThemeCover theme={theme} />
        </div>

        <p
          style={{
            margin: "0 auto",
            maxWidth: 380,
            fontSize: 14,
            lineHeight: 1.65,
            color: theme.ink,
            opacity: 0.85,
          }}
        >
          {theme.summary}
        </p>

        <p
          style={{
            margin: "14px 0 0",
            fontSize: 12,
            color: theme.ink,
            opacity: 0.7,
          }}
        >
          {theme.tags} · <strong>{theme.priceLabel}</strong>
        </p>

        <div
          style={{
            marginTop: 28,
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            justifyContent: "center",
          }}
        >
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              height: 44,
              padding: "0 24px",
              borderRadius: 999,
              background: theme.ink,
              color: theme.bg,
              textDecoration: "none",
              fontSize: 11.5,
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span>Pesan Tema Ini</span>
            <span aria-hidden="true">→</span>
          </a>

          <Link
            href="/#katalog"
            style={{
              height: 44,
              padding: "0 20px",
              borderRadius: 999,
              border: `1px solid ${theme.ink}44`,
              color: theme.ink,
              textDecoration: "none",
              fontSize: 11.5,
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            ← Kembali ke Katalog
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function ThemeCategoryPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ kategori: string; tema: string }>;
  searchParams: Promise<{ to?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f7f4ec",
            color: "#131b2e",
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 18,
          }}
        >
          Memuat pratinjau tema...
        </div>
      }
    >
      <ThemePreviewLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
