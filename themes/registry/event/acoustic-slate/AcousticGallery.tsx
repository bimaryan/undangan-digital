"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type AcousticGalleryItem = {
  url?: string;
  caption?: string;
};

type AcousticGalleryProps = {
  spec: CategoryGridSpec;
  items: AcousticGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Main Stage · Intimate Acoustic Session",
  "Analog Vinyl Turntable & Tube Amp Lounge",
  "Featured Musicians & Keynote Showcase",
  "Backstage Soundcheck & Lighting Atmosphere",
  "Audience Experience & Networking Hall",
  "Closing Encore & Listening Notes",
];

/**
 * Event Showcase Gallery supporting all 3 Event layouts from lib/orderPresets.ts:
 * - "ringkas": 1 wide banner (16:10)
 * - "galeri": 4 landscape highlight cards (2x2)
 * - "editorial": 6 showcase frames (hero wide + 2-column gallery)
 */
export function AcousticGallery({ spec, items }: AcousticGalleryProps) {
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
    <section className="acs-section" aria-label={spec.galleryTitle || "Highlight & Dokumentasi Event"}>
      <div className="acs-sec-head">
        <span className="acs-sec-kicker">{spec.galleryKicker || "Event Showcase"}</span>
        <h3 className="acs-sec-title">{spec.galleryTitle || "Highlight & Dokumentasi"}</h3>
      </div>

      <div className={`acs-doc-grid${isSingle ? " is-single" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isSingle || (isEditorial && slot.idx === 0);
          return (
            <figure
              key={slot.idx}
              className={`acs-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`acs-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="acs-doc-img" />
                ) : (
                  <div className="acs-doc-placeholder">
                    <span className="acs-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Stage #${slot.idx + 1}`}
                    </span>
                    <span className="acs-doc-ph-hint">
                      {hasAnyPhoto ? "Slot highlight opsional" : "Siap diisi foto venue / pengisi acara"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="acs-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
