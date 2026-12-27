"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type CobaltGalleryItem = {
  url?: string;
  caption?: string;
};

type CobaltGalleryProps = {
  spec: CategoryGridSpec;
  items: CobaltGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Momen Syukuran Wakaf & Komunitas",
  "Kebersamaan Jamaah & Keluarga Besar",
  "Doa Syukur & Penyerahan Amanah",
  "Dokumentasi Pelataran & Silaturahmi",
];

/**
 * Gallery supporting all 3 Syukuran layouts:
 * - "ringkas" (0 slots / typography-first)
 * - "galeri" (2 landscape slots)
 * - "editorial" (4 slots — Album Momen & Wakaf)
 */
export function CobaltGallery({ spec, items }: CobaltGalleryProps) {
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
    <section className="css-section" aria-label={spec.galleryTitle || "Dokumentasi Syukuran"}>
      <div className="css-sec-head">
        <span className="css-sec-kicker">{spec.galleryKicker || "Dokumentasi"}</span>
        <h3 className="css-sec-title">{spec.galleryTitle || "Dokumentasi Syukuran"}</h3>
      </div>

      <div className={`css-doc-grid${isAlbum ? " is-album" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isAlbum && slot.idx === 0;
          return (
            <figure
              key={slot.idx}
              className={`css-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`css-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="css-doc-img" />
                ) : (
                  <div className="css-doc-placeholder">
                    <span className="css-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Foto #${slot.idx + 1}`}
                    </span>
                    <span className="css-doc-ph-hint">
                      {hasAnyPhoto ? "Slot foto opsional" : "Siap diisi foto momen kegiatan"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="css-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
