"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type WellnessGalleryItem = {
  url?: string;
  caption?: string;
};

type WellnessGalleryProps = {
  spec: CategoryGridSpec;
  items: WellnessGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Sanctuary Wellness Studio · Sinar Matahari Pagi",
  "Sesi Gentle Vinyasa & Mindful Stretching",
  "Sound Healing & Singing Bowl Meditation",
  "Organic Chamomile Herbal Tea & Healthy Bites",
  "Ruang Tenang Khusus Wanita & Komunitas Mindful",
  "Momen Refleksi, Journaling & Kebersamaan",
];

/**
 * Event Showcase Gallery supporting all 3 Event layouts (1 / 4 / 6 slots).
 */
export function WellnessGallery({ spec, items }: WellnessGalleryProps) {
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
    <section className="mwl-section" aria-label={spec.galleryTitle || "Galeri & Suasana Studio Yoga"}>
      <div className="mwl-sec-head">
        <span className="mwl-sec-kicker">{spec.galleryKicker || "Sanctuary Moments"}</span>
        <h3 className="mwl-sec-title">{spec.galleryTitle || "Galeri & Suasana Studio"}</h3>
      </div>

      <div className={`mwl-doc-grid${isSingle ? " is-single" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isSingle || (isEditorial && slot.idx === 0);
          return (
            <figure
              key={slot.idx}
              className={`mwl-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`mwl-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="mwl-doc-img" />
                ) : (
                  <div className="mwl-doc-placeholder">
                    <span className="mwl-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Sesi #${slot.idx + 1}`}
                    </span>
                    <span className="mwl-doc-ph-hint">
                      {hasAnyPhoto ? "Slot dokumentasi opsional" : "Siap diisi foto sesi yoga / studio pagi"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="mwl-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
