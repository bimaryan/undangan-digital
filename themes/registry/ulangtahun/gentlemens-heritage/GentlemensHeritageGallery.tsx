"use client";

import React, { useEffect, useState } from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type HeritageGalleryItem = {
  url?: string;
  caption?: string;
};

type GentlemensHeritageGalleryProps = {
  spec: CategoryGridSpec;
  items: HeritageGalleryItem[];
  previewMode?: boolean;
};

const POLAROID_TILTS = [-1.6, 1.4, 1.2, -1.5, -1.0, 1.5];

export function GentlemensHeritageGallery({
  spec,
  items,
  previewMode = false,
}: GentlemensHeritageGalleryProps) {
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
        `Heritage Moment #${idx + 1}`,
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
    <div className="gh-gallery-wrap">
      <div className="gh-section-head">
        <span className="gh-kicker">{spec.galleryKicker}</span>
        <h3 className="gh-section-title">{spec.galleryTitle}</h3>
        <div className="gh-copper-rule" aria-hidden="true">
          <span className="gh-copper-rule-line" />
          <span className="gh-copper-diamond" />
          <span className="gh-copper-rule-line" />
        </div>
      </div>

      {/* MODE 1: RINGKAS PARTY (1 Foto Sorotan) */}
      {spec.galleryVariant === "single" ? (
        <div className="gh-highlight-frame">
          <div
            className={`gh-highlight-photo${visibleItems[0].url && !previewMode ? " is-clickable" : ""}`}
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
              <div className="gh-photo-empty">
                <span className="gh-photo-empty-icon" aria-hidden="true">
                  ✦
                </span>
                <span>{visibleItems[0].caption}</span>
                <small>1 Foto Sorotan Milestone</small>
              </div>
            )}
          </div>
          <div className="gh-highlight-caption">{visibleItems[0].caption}</div>
        </div>
      ) : (
        /* MODE 2 & 3: KOLASE POLAROID (4 foto) & EDITORIAL PARTY (6 foto) */
        <div className={`gh-polaroid-grid${visibleItems.length >= 6 ? " is-editorial" : ""}`}>
          {visibleItems.map((item, idx) => {
            const tilt = POLAROID_TILTS[idx % POLAROID_TILTS.length];
            const isCopperTape = idx % 2 === 0;
            return (
              <figure
                key={idx}
                className={`gh-polaroid-card${item.url && !previewMode ? " is-clickable" : ""}`}
                style={{ transform: `rotate(${tilt}deg)` }}
                onClick={() => openLightboxForUrl(item.url)}
              >
                <span
                  aria-hidden="true"
                  className={`gh-polaroid-tape ${isCopperTape ? "is-copper" : "is-hunter"}`}
                />
                <div className="gh-polaroid-media">
                  {item.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={item.url} alt={item.caption} loading="lazy" />
                  ) : (
                    <div className="gh-photo-empty">
                      <span className="gh-photo-empty-icon" aria-hidden="true">
                        ✦
                      </span>
                      <span>{item.badge}</span>
                    </div>
                  )}
                </div>
                <figcaption className="gh-polaroid-caption">{item.caption}</figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxIdx !== null && clickableUrls[lightboxIdx] ? (
        <div
          className="gh-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            className="gh-lightbox-close"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup foto"
          >
            ✕
          </button>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="gh-lightbox-nav is-prev"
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
          <div className="gh-lightbox-content" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={clickableUrls[lightboxIdx].url}
              alt={clickableUrls[lightboxIdx].caption}
            />
            <p className="gh-lightbox-caption">{clickableUrls[lightboxIdx].caption}</p>
          </div>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="gh-lightbox-nav is-next"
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
