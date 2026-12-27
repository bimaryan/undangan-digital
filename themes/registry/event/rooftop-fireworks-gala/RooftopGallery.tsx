"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type RooftopGalleryItem = {
  url?: string;
  caption?: string;
};

type RooftopGalleryProps = {
  spec: CategoryGridSpec;
  items: RooftopGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Sky Lounge Rooftop Terrace · The Grand Horizon Hotel",
  "Gala Dinner Candlelight & Champagne Toast",
  "Panorama Metropolitan Skyline Menjelang Tengah Malam",
  "Midnight Champagne Bar & Artisan Mixology",
  "Pertunjukan Kembang Api Tahun Baru 2027",
  "Momen Perayaan & Countdown Bersama di Rooftop",
];

/**
 * Event Showcase Gallery supporting all 3 Event layouts (1 / 4 / 6 slots).
 */
export function RooftopGallery({ spec, items }: RooftopGalleryProps) {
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
    <section className="rfg-section" aria-label={spec.galleryTitle || "Highlight & Galeri Rooftop Gala"}>
      <div className="rfg-sec-head">
        <span className="rfg-sec-kicker">{spec.galleryKicker || "Midnight Gala Moments"}</span>
        <h3 className="rfg-sec-title">{spec.galleryTitle || "Galeri & Suasana Sky Lounge"}</h3>
      </div>

      <div className={`rfg-doc-grid${isSingle ? " is-single" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isSingle || (isEditorial && slot.idx === 0);
          return (
            <figure
              key={slot.idx}
              className={`rfg-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`rfg-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="rfg-doc-img" />
                ) : (
                  <div className="rfg-doc-placeholder">
                    <span className="rfg-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Momen #${slot.idx + 1}`}
                    </span>
                    <span className="rfg-doc-ph-hint">
                      {hasAnyPhoto ? "Slot dokumentasi opsional" : "Siap diisi foto gala dinner / kembang api"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="rfg-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
