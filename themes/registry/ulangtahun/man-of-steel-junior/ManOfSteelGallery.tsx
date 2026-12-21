"use client";

import React, { useEffect, useState } from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type ManOfSteelGalleryItem = {
  url?: string;
  caption?: string;
};

type ManOfSteelGalleryProps = {
  spec: CategoryGridSpec;
  items: ManOfSteelGalleryItem[];
  previewMode?: boolean;
};

const POLAROID_TILTS = [-2.2, 2.0, 1.6, -1.9, -1.5, 2.1];

export function ManOfSteelGallery({
  spec,
  items,
  previewMode = false,
}: ManOfSteelGalleryProps) {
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
        `Momen #${idx + 1}`,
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
    <div className="mos-gallery-wrap">
      <div className="mos-section-head">
        <span className="mos-kicker">{spec.galleryKicker}</span>
        <h3 className="mos-section-title">{spec.galleryTitle}</h3>
        <div className="mos-star-rule" aria-hidden="true">
          <span className="mos-star-rule-line" />
          <span className="mos-star-rule-icon">★</span>
          <span className="mos-star-rule-line" />
        </div>
      </div>

      {/* MODE 1: RINGKAS PARTY (1 Foto Sorotan) */}
      {spec.galleryVariant === "single" ? (
        <div className="mos-highlight-frame">
          <div
            className={`mos-highlight-photo${visibleItems[0].url && !previewMode ? " is-clickable" : ""}`}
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
              <div className="mos-photo-empty">
                <span className="mos-photo-empty-icon" aria-hidden="true">
                  ★
                </span>
                <span>{visibleItems[0].caption}</span>
                <small>1 Foto Sorotan Party</small>
              </div>
            )}
          </div>
          <div className="mos-highlight-caption">{visibleItems[0].caption}</div>
        </div>
      ) : (
        /* MODE 2 & 3: KOLASE POLAROID (4 foto) & EDITORIAL PARTY (6 foto) */
        <div className="mos-polaroid-grid">
          {visibleItems.map((item, idx) => {
            const tilt = POLAROID_TILTS[idx % POLAROID_TILTS.length];
            const tapeStyle = idx % 3 === 0 ? "is-red" : idx % 3 === 1 ? "is-gold" : "is-sky";
            return (
              <figure
                key={idx}
                className={`mos-polaroid-card${item.url && !previewMode ? " is-clickable" : ""}`}
                style={{ transform: `rotate(${tilt}deg)` }}
                onClick={() => openLightboxForUrl(item.url)}
              >
                <span aria-hidden="true" className={`mos-polaroid-tape ${tapeStyle}`} />
                <div className="mos-polaroid-media">
                  {item.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={item.url} alt={item.caption} loading="lazy" />
                  ) : (
                    <div className="mos-photo-empty">
                      <span className="mos-photo-empty-icon" aria-hidden="true">
                        ★
                      </span>
                      <span>{item.badge}</span>
                    </div>
                  )}
                </div>
                <figcaption className="mos-polaroid-caption">{item.caption}</figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* LIGHTBOX */}
      {lightboxIdx !== null && clickableUrls[lightboxIdx] ? (
        <div
          className="mos-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Foto"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="mos-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="mos-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Tutup foto"
            >
              ×
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={clickableUrls[lightboxIdx].url}
              alt={clickableUrls[lightboxIdx].caption}
              className="mos-lightbox-img"
            />
            <div className="mos-lightbox-bar">
              <span>{clickableUrls[lightboxIdx].caption}</span>
              {clickableUrls.length > 1 ? (
                <div className="mos-lightbox-nav">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx(
                        (lightboxIdx - 1 + clickableUrls.length) % clickableUrls.length
                      )
                    }
                    aria-label="Foto sebelumnya"
                  >
                    ‹
                  </button>
                  <small>
                    {lightboxIdx + 1} / {clickableUrls.length}
                  </small>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % clickableUrls.length)}
                    aria-label="Foto berikutnya"
                  >
                    ›
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
