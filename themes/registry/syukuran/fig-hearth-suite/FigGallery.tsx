"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type FigGalleryItem = {
  url?: string;
  caption?: string;
};

type FigGalleryProps = {
  spec: CategoryGridSpec;
  items: FigGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Momen Pulang Kampung & Kumpul Keluarga",
  "Kehangatan Meja Jamuan Bersama",
  "Doa Syukur & Silaturahmi Lintas Generasi",
  "Kenangan Rumah Utama Keluarga Besar",
];

/**
 * Gallery supporting all 3 Syukuran layouts:
 * - "ringkas" (0 slots / typography-first)
 * - "galeri" (2 landscape slots)
 * - "editorial" (4 slots — Album Momen & Reuni Keluarga)
 */
export function FigGallery({ spec, items }: FigGalleryProps) {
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
    <section className="fhs-section" aria-label={spec.galleryTitle || "Dokumentasi Syukuran"}>
      <div className="fhs-sec-head">
        <span className="fhs-sec-kicker">{spec.galleryKicker || "Dokumentasi"}</span>
        <h3 className="fhs-sec-title">{spec.galleryTitle || "Dokumentasi Syukuran"}</h3>
      </div>

      <div className={`fhs-doc-grid${isAlbum ? " is-album" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isAlbum && slot.idx === 0;
          return (
            <figure
              key={slot.idx}
              className={`fhs-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`fhs-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="fhs-doc-img" />
                ) : (
                  <div className="fhs-doc-placeholder">
                    <span className="fhs-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Foto #${slot.idx + 1}`}
                    </span>
                    <span className="fhs-doc-ph-hint">
                      {hasAnyPhoto ? "Slot foto opsional" : "Siap diisi foto momen keluarga"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="fhs-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
