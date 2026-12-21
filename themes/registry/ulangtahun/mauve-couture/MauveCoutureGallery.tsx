"use client";

import React, { useEffect, useState } from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type MauveGalleryItem = {
  url?: string;
  caption?: string;
};

type MauveCoutureGalleryProps = {
  spec: CategoryGridSpec;
  items: MauveGalleryItem[];
  previewMode?: boolean;
};

const POLAROID_TILTS = [-1.8, 1.6, 1.3, -1.7, -1.2, 1.9];

export function MauveCoutureGallery({
  spec,
  items,
  previewMode = false,
}: MauveCoutureGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const slotCount = Math.max(0, spec.gallerySlotCount || 4);
  const normalized = Array.from({ length: slotCount }, (_, idx) => {
    const raw = items[idx];
    const slotMeta = spec.slotSpecs[idx];
    return {
      url: raw?.url?.trim() || "",
      caption:
        raw?.caption?.trim() ||
        slotMeta?.captionPlaceholder?.replace(/^Contoh:\s*/i, "") ||
        `Sweet Moment #${idx + 1}`,
      badge: slotMeta?.badge || `Momen ${idx + 1}`,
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
            : (prev - 1 + Math.max(1, clickableUrls.length)) % Math.max(1, clickableUrls.length)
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
    <div className="mc-gallery-wrap">
      <div className="mc-section-head">
        <span className="mc-kicker">{spec.galleryKicker}</span>
        <h3 className="mc-section-title">{spec.galleryTitle}</h3>
        <div className="mc-pearl-rule" aria-hidden="true">
          <span className="mc-pearl-rule-line" />
          <span className="mc-pearl-dot" />
          <span className="mc-pearl-rule-line" />
        </div>
      </div>

      {/* MODE 1: RINGKAS PARTY (1 Foto Sorotan) */}
      {spec.galleryVariant === "single" ? (
        <div className="mc-highlight-frame">
          <div
            className={`mc-highlight-photo${visibleItems[0].url && !previewMode ? " is-clickable" : ""}`}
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
              <div className="mc-photo-empty">
                <span className="mc-photo-empty-icon" aria-hidden="true">
                  ❀
                </span>
                <span>{visibleItems[0].caption}</span>
                <small>1 Foto Sorotan Party</small>
              </div>
            )}
          </div>
          <div className="mc-highlight-caption">{visibleItems[0].caption}</div>
        </div>
      ) : (
        /* MODE 2 & 3: KOLASE POLAROID (4 foto) & EDITORIAL PARTY (6 foto) */
        <div className={`mc-polaroid-grid${visibleItems.length >= 6 ? " is-editorial" : ""}`}>
          {visibleItems.map((item, idx) => {
            const tilt = POLAROID_TILTS[idx % POLAROID_TILTS.length];
            const isBlushRibbon = idx % 2 === 0;
            return (
              <figure
                key={idx}
                className={`mc-polaroid-card${item.url && !previewMode ? " is-clickable" : ""}`}
                style={{ transform: `rotate(${tilt}deg)` }}
                onClick={() => openLightboxForUrl(item.url)}
              >
                <span
                  aria-hidden="true"
                  className={`mc-polaroid-tape ${isBlushRibbon ? "is-blush" : "is-gold"}`}
                />
                <div className="mc-polaroid-media">
                  {item.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={item.url} alt={item.caption} loading="lazy" />
                  ) : (
                    <div className="mc-photo-empty">
                      <span className="mc-photo-empty-icon" aria-hidden="true">
                        ❀
                      </span>
                      <span>{item.badge}</span>
                    </div>
                  )}
                </div>
                <figcaption className="mc-polaroid-caption">{item.caption}</figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Lightbox Fullscreen */}
      {lightboxIdx !== null && clickableUrls[lightboxIdx] ? (
        <div
          className="mc-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            className="mc-lightbox-close"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup foto"
          >
            ✕
          </button>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="mc-lightbox-nav is-prev"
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
          <div className="mc-lightbox-content" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={clickableUrls[lightboxIdx].url}
              alt={clickableUrls[lightboxIdx].caption}
            />
            <p className="mc-lightbox-caption">{clickableUrls[lightboxIdx].caption}</p>
          </div>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="mc-lightbox-nav is-next"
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
    </div>
  );
}
