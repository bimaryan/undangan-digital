"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type SunsetGalleryItem = {
  url?: string;
  caption?: string;
};

type SunsetGalleryProps = {
  spec: CategoryGridSpec;
  items: SunsetGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Golden Hour Stage · Amfiteater Terbuka Ubud",
  "Sesi Akustik Senja di Bawah Lampu Festoon",
  "Panorama Perbukitan Tropis Menjelang Malam",
  "Sunset Lounge, Artisan Coffee & Vinyl Corner",
  "Kebersamaan Penikmat Musik di Bangku Berundak",
  "Twilight Encore di Bawah Langit Indigo Bali",
];

/**
 * Event Showcase Gallery supporting all 3 Event layouts (1 / 4 / 6 slots).
 */
export function SunsetGallery({ spec, items }: SunsetGalleryProps) {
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
  const isSingle = slotCount === 1;
  const isEditorial = slotCount >= 6;

  return (
    <section className="sat-section" aria-label={spec.galleryTitle || "Highlight & Galeri Konser Senja"}>
      <div className="sat-sec-head">
        <span className="sat-sec-kicker">{spec.galleryKicker || "Golden Hour Moments"}</span>
        <h3 className="sat-sec-title">{spec.galleryTitle || "Galeri & Suasana Amfiteater"}</h3>
      </div>

      <div className={`sat-doc-grid${isSingle ? " is-single" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isSingle || (isEditorial && slot.idx === 0);
          return (
            <figure
              key={slot.idx}
              className={`sat-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`sat-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="sat-doc-img" />
                ) : (
                  <div className="sat-doc-placeholder">
                    <span className="sat-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Momen #${slot.idx + 1}`}
                    </span>
                    <span className="sat-doc-ph-hint">
                      {hasAnyPhoto ? "Slot dokumentasi opsional" : "Siap diisi foto panggung / suasana senja"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="sat-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
