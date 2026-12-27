"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type ScholarGalleryItem = {
  url?: string;
  caption?: string;
};

type ScholarGalleryProps = {
  spec: CategoryGridSpec;
  items: ScholarGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Momen Pencapaian & Kelulusan",
  "Kebersamaan Keluarga Tercinta",
  "Doa Syukur & Silaturahmi",
  "Kenangan Perjalanan Ilmu",
];

/**
 * Gallery supporting all 3 Syukuran layouts:
 * - "ringkas" (0 slots / typography-first)
 * - "galeri" (2 landscape slots)
 * - "editorial" (4 slots — Album Momen & Wisuda/Aqiqah)
 */
export function ScholarGallery({ spec, items }: ScholarGalleryProps) {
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
    <section className="sch-section" aria-label={spec.galleryTitle || "Dokumentasi Syukuran"}>
      <div className="sch-sec-head">
        <span className="sch-sec-kicker">{spec.galleryKicker || "Dokumentasi"}</span>
        <h3 className="sch-sec-title">{spec.galleryTitle || "Dokumentasi Syukuran"}</h3>
      </div>

      <div className={`sch-doc-grid${isAlbum ? " is-album" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isAlbum && slot.idx === 0;
          return (
            <figure
              key={slot.idx}
              className={`sch-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`sch-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="sch-doc-img" />
                ) : (
                  <div className="sch-doc-placeholder">
                    <span className="sch-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Foto #${slot.idx + 1}`}
                    </span>
                    <span className="sch-doc-ph-hint">
                      {hasAnyPhoto ? "Slot foto opsional" : "Siap diisi foto momen keluarga"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="sch-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
