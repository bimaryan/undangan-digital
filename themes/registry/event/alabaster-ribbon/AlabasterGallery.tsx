"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type AlabasterGalleryItem = {
  url?: string;
  caption?: string;
};

type AlabasterGalleryProps = {
  spec: CategoryGridSpec;
  items: AlabasterGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Malam Amal & Gala Penggalangan Dana",
  "Program Beasiswa & Dampak Sosial Yayasan",
  "Sesi Lelang Karya & Apresiasi Donatur",
  "Harmoni Musik Klasik & Jamuan Hangat",
  "Dokumentasi Penyaluran Harapan Bersama",
  "Kebersamaan Para Mitra & Filantropis",
];

/**
 * Event Showcase Gallery supporting all 3 Event layouts (1 / 4 / 6 slots).
 */
export function AlabasterGallery({ spec, items }: AlabasterGalleryProps) {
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
    <section className="alr-section" aria-label={spec.galleryTitle || "Highlight & Dampak Program"}>
      <div className="alr-sec-head">
        <span className="alr-sec-kicker">{spec.galleryKicker || "Event Showcase"}</span>
        <h3 className="alr-sec-title">{spec.galleryTitle || "Highlight & Dokumentasi"}</h3>
      </div>

      <div className={`alr-doc-grid${isSingle ? " is-single" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isSingle || (isEditorial && slot.idx === 0);
          return (
            <figure
              key={slot.idx}
              className={`alr-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`alr-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="alr-doc-img" />
                ) : (
                  <div className="alr-doc-placeholder">
                    <span className="alr-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Momen #${slot.idx + 1}`}
                    </span>
                    <span className="alr-doc-ph-hint">
                      {hasAnyPhoto ? "Slot dokumentasi opsional" : "Siap diisi foto program / venue gala"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="alr-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
