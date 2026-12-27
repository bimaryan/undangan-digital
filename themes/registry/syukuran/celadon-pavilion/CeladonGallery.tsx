"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type CeladonGalleryItem = {
  url?: string;
  caption?: string;
};

type CeladonGalleryProps = {
  spec: CategoryGridSpec;
  items: CeladonGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Ketenangan & Silaturahmi Keluarga",
  "Momen Syukur Bersama Kerabat",
  "Doa & Kehangatan Kebersamaan",
  "Kenangan Indah di Hari Bahagia",
];

/**
 * Gallery supporting all 3 Syukuran layouts:
 * - "ringkas" (0 slots / typography-first)
 * - "galeri" (2 landscape slots)
 * - "editorial" (4 slots — Album Momen & Keluarga)
 */
export function CeladonGallery({ spec, items }: CeladonGalleryProps) {
  const slotCount = spec.gallerySlotCount || 0;
  if (slotCount <= 0) return null;

  const normalized = Array.from({ length: slotCount }, (_, idx) => {
    const raw = items[idx];
    const url = typeof raw?.url === "string" ? raw.url.trim() : "";
    const caption =
      typeof raw?.caption === "string" && raw.caption.trim()
        ? raw.caption.trim()
        : spec.slotSpecs[idx]?.title || FALLBACK_CAPTIONS[idx % FALLBACK_CAPTIONS.length];
    return { url, caption, idx };
  });

  const hasAnyPhoto = normalized.some((item) => Boolean(item.url));
  const isAlbum = slotCount >= 4;

  return (
    <section className="cdp-section" aria-label={spec.galleryTitle || "Dokumentasi Syukuran"}>
      <div className="cdp-sec-head">
        <span className="cdp-sec-kicker">{spec.galleryKicker || "Dokumentasi"}</span>
        <h3 className="cdp-sec-title">{spec.galleryTitle || "Dokumentasi Syukuran"}</h3>
      </div>

      <div className={`cdp-doc-grid${isAlbum ? " is-album" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isAlbum && slot.idx === 0;
          return (
            <figure
              key={slot.idx}
              className={`cdp-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`cdp-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="cdp-doc-img" />
                ) : (
                  <div className="cdp-doc-placeholder">
                    <span className="cdp-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Foto #${slot.idx + 1}`}
                    </span>
                    <span className="cdp-doc-ph-hint">
                      {hasAnyPhoto ? "Slot foto opsional" : "Siap diisi foto momen keluarga"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="cdp-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
