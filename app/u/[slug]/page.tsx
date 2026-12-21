import { Suspense } from "react";
import type { Metadata } from "next";
import ThemeRenderer from "@/themes/ThemeRenderer";
import { getCustomThemeBySlug } from "@/lib/customThemes";
import { ArchivedNotice } from "./ArchivedNotice";
import {
  buildUndanganMetadata,
  DEFAULT_FALLBACK_SLUG,
  loadUndanganData,
} from "./_lib";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { to } = await searchParams;
  return buildUndanganMetadata({ slug, toParam: to });
}

async function Loader({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string }>;
}) {
  const { slug } = await params;
  const { to } = await searchParams;
  const data = await loadUndanganData(slug);

  if (!data && slug !== DEFAULT_FALLBACK_SLUG) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#f7f4ec] text-[#131b2e]">
        <p className="text-lg">Undangan tidak ditemukan.</p>
      </main>
    );
  }

  if (data?.status === "archived") {
    return <ArchivedNotice data={data} />;
  }

  const themeSlug =
    data?.tema_id || (typeof data?.data_json?.tema_id === "string" ? data.data_json.tema_id : null);
  const customTheme = themeSlug
    ? await getCustomThemeBySlug(themeSlug).catch(() => null)
    : null;
  const shouldUseCustomDesign = Boolean(
    customTheme &&
      (customTheme.source === "custom" || customTheme.customized || !customTheme.has_live_demo)
  );

  return (
    <ThemeRenderer
      data={data}
      customDesign={shouldUseCustomDesign ? customTheme?.design_json ?? null : null}
      guest={to || "[Nama Tamu]"}
    />
  );
}

export default function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center font-serif text-lg text-[#2b2f5e]">
          Memuat undangan...
        </div>
      }
    >
      <Loader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
