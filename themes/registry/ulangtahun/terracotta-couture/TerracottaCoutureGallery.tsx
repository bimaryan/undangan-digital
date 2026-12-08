"use client";

import React, { useEffect, useState } from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type TerracottaGalleryItem = {
  url?: string;
  caption?: string;
};

type TerracottaCoutureGalleryProps = {
  spec: CategoryGridSpec;
  items: TerracottaGalleryItem[];
  previewMode?: boolean;
};

const POLAROID_TILTS = [-1.8, 1.5, 1.4, -1.7, -1.1, 1.8];

export function TerracottaCoutureGallery({
  spec,
  items,
  previewMode = false,
}: TerracottaCoutureGalleryProps) {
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
        `Golden Moment #${idx + 1}`,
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
    <div className="tc-gallery-wrap">
      <div className="tc-section-head">
        <span className="tc-kicker">{spec.galleryKicker}</span>
        <h3 className="tc-section-title">{spec.galleryTitle}</h3>
        <div className="tc-gold-rule" aria-hidden="true">
          <span className="tc-gold-rule-line" />
          <span className="tc-gold-diamond" />
          <span className="tc-gold-rule-line" />
        </div>
      </div>

      {/* MODE 1: RINGKAS PARTY (1 Foto Sorotan) */}
      {spec.galleryVariant === "single" ? (
        <div className="tc-highlight-frame">
          <div
            className={`tc-highlight-photo${visibleItems[0].url && !previewMode ? " is-clickable" : ""}`}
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
              <div className="tc-photo-empty">
                <span className="tc-photo-empty-icon" aria-hidden="true">
                  ✿
                </span>
                <span>{visibleItems[0].caption}</span>
                <small>1 Foto Sorotan Party</small>
              </div>
            )}
          </div>
          <div className="tc-highlight-caption">{visibleItems[0].caption}</div>
        </div>
      ) : (
        /* MODE 2 & 3: KOLASE POLAROID (4 foto) & EDITORIAL PARTY (6 foto) */
        <div className={`tc-polaroid-grid${visibleItems.length >= 6 ? " is-editorial" : ""}`}>
          {visibleItems.map((item, idx) => {
            const tilt = POLAROID_TILTS[idx % POLAROID_TILTS.length];
            const isTerracottaTape = idx % 2 === 0;
            return (
              <figure
                key={idx}
                className={`tc-polaroid-card${item.url && !previewMode ? " is-clickable" : ""}`}
                style={{ transform: `rotate(${tilt}deg)` }}
                onClick={() => openLightboxForUrl(item.url)}
              >
                <span
                  aria-hidden="true"
                  className={`tc-polaroid-tape ${isTerracottaTape ? "is-terracotta" : "is-gold"}`}
                />
                <div className="tc-polaroid-media">
                  {item.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={item.url} alt={item.caption} loading="lazy" />
                  ) : (
                    <div className="tc-photo-empty">
                      <span className="tc-photo-empty-icon" aria-hidden="true">
                        ✿
                      </span>
                      <span>{item.badge}</span>
                    </div>
                  )}
                </div>
                <figcaption className="tc-polaroid-caption">{item.caption}</figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Lightbox Fullscreen */}
      {lightboxIdx !== null && clickableUrls[lightboxIdx] ? (
        <div
          className="tc-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            className="tc-lightbox-close"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup foto"
          >
            ✕
          </button>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="tc-lightbox-nav is-prev"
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
          <div className="tc-lightbox-content" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={clickableUrls[lightboxIdx].url}
              alt={clickableUrls[lightboxIdx].caption}
            />
            <p className="tc-lightbox-caption">{clickableUrls[lightboxIdx].caption}</p>
          </div>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="tc-lightbox-nav is-next"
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
