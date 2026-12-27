"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type SovereignGalleryItem = {
  url?: string;
  caption?: string;
};

type SovereignGalleryProps = {
  spec: CategoryGridSpec;
  items: SovereignGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Momen Peresmian & Syukuran Ruang Baru",
  "Kebersamaan Tim, Keluarga & Kerabat",
  "Doa Keberkahan & Langkah Baru",
  "Dokumentasi Atelier & Silaturahmi",
];

/**
 * Gallery supporting all 3 Syukuran layouts:
 * - "ringkas" (0 slots / typography-first)
 * - "galeri" (2 landscape slots)
 * - "editorial" (4 slots — Album Momen & Peresmian)
 */
export function SovereignGallery({ spec, items }: SovereignGalleryProps) {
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
    <section className="svs-section" aria-label={spec.galleryTitle || "Dokumentasi Syukuran"}>
      <div className="svs-sec-head">
        <span className="svs-sec-kicker">{spec.galleryKicker || "Dokumentasi"}</span>
        <h3 className="svs-sec-title">{spec.galleryTitle || "Dokumentasi Syukuran"}</h3>
      </div>

      <div className={`svs-doc-grid${isAlbum ? " is-album" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isAlbum && slot.idx === 0;
          return (
            <figure
              key={slot.idx}
              className={`svs-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`svs-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="svs-doc-img" />
                ) : (
                  <div className="svs-doc-placeholder">
                    <span className="svs-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Foto #${slot.idx + 1}`}
                    </span>
                    <span className="svs-doc-ph-hint">
                      {hasAnyPhoto ? "Slot foto opsional" : "Siap diisi foto momen syukuran"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="svs-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
