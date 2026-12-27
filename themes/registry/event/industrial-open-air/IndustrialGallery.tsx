"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type IndustrialGalleryItem = {
  url?: string;
  caption?: string;
};

type IndustrialGalleryProps = {
  spec: CategoryGridSpec;
  items: IndustrialGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Main Stage · Industrial Open-Air Arena",
  "Headline Rock & Electronic Live Performance",
  "Dual-Neon Laser Light Show & Truss Rigging",
  "Festival Crowd Energy Under the Night Sky",
  "Backstage Soundcheck & DJ Console Deck",
  "After-Hours Encore & Festival Experience",
];

/**
 * Event Showcase Gallery supporting all 3 Event layouts (1 / 4 / 6 slots).
 */
export function IndustrialGallery({ spec, items }: IndustrialGalleryProps) {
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
    <section className="ioa-section" aria-label={spec.galleryTitle || "Highlight & Galeri Festival"}>
      <div className="ioa-sec-head">
        <span className="ioa-sec-kicker">{spec.galleryKicker || "Festival Highlights"}</span>
        <h3 className="ioa-sec-title">{spec.galleryTitle || "Galeri & Momen Panggung"}</h3>
      </div>

      <div className={`ioa-doc-grid${isSingle ? " is-single" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isSingle || (isEditorial && slot.idx === 0);
          return (
            <figure
              key={slot.idx}
              className={`ioa-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`ioa-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="ioa-doc-img" />
                ) : (
                  <div className="ioa-doc-placeholder">
                    <span className="ioa-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Stage #${slot.idx + 1}`}
                    </span>
                    <span className="ioa-doc-ph-hint">
                      {hasAnyPhoto ? "Slot dokumentasi opsional" : "Siap diisi foto panggung / headline acts"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="ioa-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
