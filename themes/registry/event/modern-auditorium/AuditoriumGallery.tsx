"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type AuditoriumGalleryItem = {
  url?: string;
  caption?: string;
};

type AuditoriumGalleryProps = {
  spec: CategoryGridSpec;
  items: AuditoriumGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Main Keynote Stage · Auditorium Utama",
  "Sesi Panel Diskusi Inovasi & Transformasi Digital",
  "Networking Lounge & Technology Showcase",
  "Workshop Interaktif bersama Praktisi Industri",
  "Antusiasme Peserta & Sesi Tanya Jawab",
  "Penyerahan Apresiasi & Foto Bersama Pembicara",
];

/**
 * Event Showcase Gallery supporting all 3 Event layouts (1 / 4 / 6 slots).
 */
export function AuditoriumGallery({ spec, items }: AuditoriumGalleryProps) {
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
    <section className="mad-section" aria-label={spec.galleryTitle || "Highlight & Dokumentasi Seminar"}>
      <div className="mad-sec-head">
        <span className="mad-sec-kicker">{spec.galleryKicker || "Conference Showcase"}</span>
        <h3 className="mad-sec-title">{spec.galleryTitle || "Highlight & Dokumentasi"}</h3>
      </div>

      <div className={`mad-doc-grid${isSingle ? " is-single" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isSingle || (isEditorial && slot.idx === 0);
          return (
            <figure
              key={slot.idx}
              className={`mad-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`mad-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="mad-doc-img" />
                ) : (
                  <div className="mad-doc-placeholder">
                    <span className="mad-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Sesi #${slot.idx + 1}`}
                    </span>
                    <span className="mad-doc-ph-hint">
                      {hasAnyPhoto ? "Slot dokumentasi opsional" : "Siap diisi foto pembicara / auditorium"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="mad-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
