"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type SunlitGalleryItem = {
  url?: string;
  caption?: string;
};

type SunlitGalleryProps = {
  spec: CategoryGridSpec;
  items: SunlitGalleryItem[];
};

const FALLBACK_CAPTIONS = [
  "Halaman Utama SMA Negeri Nusantara — Pelepasan Siswa Angkatan XXV",
  "Foto Bersama Kelas & Wali Kelas di Koridor Sekolah",
  "Prosesi Pengalungan Medali & Lengkungan Mawar",
  "Persembahan Paduan Suara & Musik Akustik Angkatan",
  "Ramah Tamah Siang Hari di Bawah Pohon Kamboja",
  "Kenangan Indah Tiga Tahun Masa SMA",
];

/**
 * Event Showcase Gallery supporting all 3 Event layouts (1 / 4 / 6 slots).
 */
export function SunlitGallery({ spec, items }: SunlitGalleryProps) {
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
    <section className="scv-section" aria-label={spec.galleryTitle || "Galeri Kenangan Angkatan"}>
      <div className="scv-sec-head">
        <span className="scv-sec-kicker">{spec.galleryKicker || "Sunlit Memories · Class XXV"}</span>
        <h3 className="scv-sec-title">{spec.galleryTitle || "Galeri & Kenangan Angkatan"}</h3>
      </div>

      <div className={`scv-doc-grid${isSingle ? " is-single" : ""}`}>
        {normalized.map((slot) => {
          const isWide = isSingle || (isEditorial && slot.idx === 0);
          return (
            <figure
              key={slot.idx}
              className={`scv-doc-card${isWide ? " is-span2" : ""}`}
            >
              <div className={`scv-doc-frame${isWide ? " is-wide" : ""}`}>
                {slot.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot.url} alt={slot.caption} className="scv-doc-img" />
                ) : (
                  <div className="scv-doc-placeholder">
                    <span className="scv-doc-ph-badge">
                      {spec.slotSpecs[slot.idx]?.badge || `Kenangan #${slot.idx + 1}`}
                    </span>
                    <span className="scv-doc-ph-hint">
                      {hasAnyPhoto ? "Slot dokumentasi opsional" : "Siap diisi foto pelepasan / wisuda"}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="scv-doc-caption">{slot.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
