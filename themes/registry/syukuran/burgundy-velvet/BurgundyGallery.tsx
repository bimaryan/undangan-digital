"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type BurgundyGalleryItem = {
  url?: string;
  caption?: string;
};

type BurgundyGalleryProps = {
  spec: CategoryGridSpec;
  items: BurgundyGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Momen Purna Tugas & Pengabdian",
  "Kebersamaan Keluarga Tercinta",
  "Silaturahmi & Doa Syukur",
  "Kenangan Perjalanan Penuh Makna",
];

/**
 * Gallery supporting all 3 Syukuran layouts:
 * - "ringkas" (0 slots / typography-first)
 * - "galeri" (2 landscape slots)
 * - "editorial" (4 slots — Album Momen & Keluarga)
 */
export function BurgundyGallery({ spec, items }: BurgundyGalleryProps) {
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
    <section className="bgv-section" aria-label={spec.galleryTitle || "Dokumentasi Syukuran"}>
      <div className="bgv-sec-head">
        <span className="bgv-sec-kicker">{spec.galleryKicker || "Dokumentasi"}</span>
        <h3 className="bgv-sec-title">{spec.galleryTitle || "Dokumentasi Syukuran"}</h3>
      </div>

      <div className={`bgv-doc-grid${isAlbum ? " is-album" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isAlbum && slot.idx === 0;
          return (
            <figure
              key={slot.idx}
              className={`bgv-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`bgv-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="bgv-doc-img" />
                ) : (
                  <div className="bgv-doc-placeholder">
                    <span className="bgv-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Foto #${slot.idx + 1}`}
                    </span>
                    <span className="bgv-doc-ph-hint">
                      {hasAnyPhoto ? "Slot foto opsional" : "Siap diisi foto momen keluarga"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="bgv-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
