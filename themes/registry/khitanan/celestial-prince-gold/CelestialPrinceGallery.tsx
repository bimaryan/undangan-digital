"use client";

import React, { useEffect, useState } from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";
import { CelestialCrownDividerSvg } from "./CelestialOrnamentsSvg";

export type CelestialGalleryItem = {
  url?: string;
  caption?: string;
};

type CelestialPrinceGalleryProps = {
  spec: CategoryGridSpec;
  items: CelestialGalleryItem[];
  previewMode?: boolean;
};

export function CelestialPrinceGallery({
  spec,
  items,
  previewMode = false,
}: CelestialPrinceGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const slotCount = Math.max(0, spec.gallerySlotCount || 1);
  const normalized = Array.from({ length: slotCount }, (_, idx) => {
    const raw = items[idx];
    const slotMeta = spec.slotSpecs[idx];
    return {
      url: raw?.url?.trim() || "",
      caption:
        raw?.caption?.trim() ||
        slotMeta?.captionPlaceholder?.replace(/^Contoh:\s*/i, "") ||
        `Momen Ananda #${idx + 1}`,
      badge: slotMeta?.badge || "Potret Keluarga",
      shape: slotMeta?.shape || "rect",
    };
  });

  const hasUploaded = normalized.some((item) => Boolean(item.url));
  const visibleItems =
    !previewMode && hasUploaded ? normalized.filter((item) => Boolean(item.url)) : normalized;

  const clickableUrls = visibleItems.filter((it) => Boolean(it.url));

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % Math.max(1, clickableUrls.length)
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + Math.max(1, clickableUrls.length)) % clickableUrls.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, clickableUrls.length]);

  if (slotCount === 0 || visibleItems.length === 0) return null;

  const openLightboxForUrl = (url: string) => {
    if (!url || previewMode) return;
    const idx = clickableUrls.findIndex((c) => c.url === url);
    if (idx >= 0) setLightboxIdx(idx);
  };

  return (
    <section className="cpg-block">
      <div className="cpg-section-head">
        <span className="cpg-kicker">{spec.galleryKicker}</span>
        <h2 className="cpg-section-title">{spec.galleryTitle}</h2>
        <CelestialCrownDividerSvg className="cpg-deco-divider" />
      </div>

      {/* MODE 1: RINGKAS (1 Foto Sorotan Ananda Berbingkai Lengkung) */}
      {spec.galleryVariant === "single" ? (
        <figure className="cpg-single-card">
          <div
            className={`cpg-single-media${visibleItems[0].url && !previewMode ? " is-clickable" : ""}`}
            onClick={() => openLightboxForUrl(visibleItems[0].url)}
            role={visibleItems[0].url && !previewMode ? "button" : undefined}
            tabIndex={visibleItems[0].url && !previewMode ? 0 : undefined}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") openLightboxForUrl(visibleItems[0].url);
            }}
          >
            {visibleItems[0].url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={visibleItems[0].url} alt={visibleItems[0].caption} />
            ) : (
              <div className="cpg-photo-empty">
                <span className="cpg-photo-empty-badge">{visibleItems[0].badge}</span>
                <span>{visibleItems[0].caption}</span>
                <small>Foto Sorotan Ananda &amp; Keluarga</small>
              </div>
            )}
          </div>
          <figcaption className="cpg-single-caption">{visibleItems[0].caption}</figcaption>
        </figure>
      ) : (
        /* MODE 2 & 3: GALERI KELUARGA (Grid 2x2 · 4 Foto) & EDITORIAL (Bento 4 Foto) */
        <div className={`cpg-family-grid${spec.layoutId === "editorial" ? " is-editorial" : ""}`}>
          {visibleItems.map((item, idx) => {
            const isEditorialWide =
              spec.layoutId === "editorial" &&
              (item.shape === "wide" || (idx === visibleItems.length - 1 && visibleItems.length % 2 === 1));
            return (
              <figure
                key={idx}
                className={`cpg-family-card${isEditorialWide ? " is-span2" : ""}${
                  item.url && !previewMode ? " is-clickable" : ""
                }`}
                onClick={() => openLightboxForUrl(item.url)}
              >
                <div className="cpg-family-media">
                  {item.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={item.url} alt={item.caption} loading="lazy" />
                  ) : (
                    <div className="cpg-photo-empty">
                      <span className="cpg-photo-empty-badge">{item.badge}</span>
                      <span>{item.caption}</span>
                    </div>
                  )}
                </div>
                <figcaption className="cpg-family-caption">
                  <span className="cpg-family-num">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="cpg-family-text">{item.caption}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxIdx !== null && clickableUrls[lightboxIdx] ? (
        <div
          className="cpg-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto keluarga"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            className="cpg-lightbox-close"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup foto"
          >
            ✕
          </button>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="cpg-lightbox-nav is-prev"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((prev) =>
                  prev === null
                    ? 0
                    : (prev - 1 + clickableUrls.length) % clickableUrls.length
                );
              }}
              aria-label="Foto sebelumnya"
            >
              ‹
            </button>
          ) : null}
          <div className="cpg-lightbox-content" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={clickableUrls[lightboxIdx].url}
              alt={clickableUrls[lightboxIdx].caption}
            />
            <p className="cpg-lightbox-caption">{clickableUrls[lightboxIdx].caption}</p>
          </div>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="cpg-lightbox-nav is-next"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((prev) =>
                  prev === null ? 0 : (prev + 1) % clickableUrls.length
                );
              }}
              aria-label="Foto berikutnya"
            >
              ›
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
