"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type PendopoGalleryItem = {
  url?: string;
  caption?: string;
};

type PendopoSyukurGalleryProps = {
  spec: CategoryGridSpec;
  items: PendopoGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Pendopo & Suasana Syukur",
  "Kebersamaan Keluarga Besar",
  "Momen Doa & Tasyakuran",
  "Kenangan Penuh Berkah",
];

/**
 * Gallery component supporting all 3 Syukuran layouts:
 * - "ringkas" (0 slots / typography-first)
 * - "galeri" (2 landscape slots)
 * - "editorial" (4 slots — Album Momen & Aqiqah, first wide hero + 3 grid frames)
 */
export function PendopoSyukurGallery({ spec, items }: PendopoSyukurGalleryProps) {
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
    <section className="pds-section" aria-label={spec.galleryTitle || "Dokumentasi Syukuran"}>
      <div className="pds-sec-head">
        <span className="pds-sec-kicker">{spec.galleryKicker || "Dokumentasi"}</span>
        <h3 className="pds-sec-title">{spec.galleryTitle || "Dokumentasi Syukuran"}</h3>
      </div>

      <div className={`pds-doc-grid${isAlbum ? " is-album" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isAlbum && slot.idx === 0;
          return (
            <figure
              key={slot.idx}
              className={`pds-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`pds-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="pds-doc-img" />
                ) : (
                  <div className="pds-doc-placeholder">
                    <span className="pds-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Foto #${slot.idx + 1}`}
                    </span>
                    <span className="pds-doc-ph-hint">
                      {hasAnyPhoto ? "Slot foto opsional" : "Siap diisi foto momen keluarga"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="pds-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
