"use client";

import React, { useEffect, useMemo, useState } from "react";

export type VerdantGalleryItem = {
  url?: string;
  caption?: string;
};

type ResolvedSlot = {
  index: number;
  num: string;
  url: string;
  caption: string;
  fallbackLabel: string;
};

const DEFAULT_CAPTIONS = [
  "Tumbuh Bersama",
  "Sinar Pagi",
  "Teduh Berdua",
  "Langkah Tenang",
  "Harmoni Alam",
  "Jejak Kasih",
  "Kubah Harapan",
  "Lembaran Abadi",
] as const;

type VerdantGalleryProps = {
  items: VerdantGalleryItem[];
  coupleDisplay?: string;
  monogram?: string;
  weddingYear?: string;
  maxSlots?: number;
  previewMode?: boolean;
};

function BotanicalPlaceholder({
  num,
  label,
  compact = false,
}: {
  num: string;
  label: string;
  compact?: boolean;
}) {
  return (
    <div className={`vm-gal-placeholder${compact ? " is-compact" : ""}`}>
      <svg
        width={compact ? 16 : 22}
        height={compact ? 16 : 22}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        aria-hidden="true"
      >
        <path d="M5 19C5 10.5 11.5 5 19 5c0 7.5-5.5 14-14 14Z" />
        <path d="M5 19c4-4 8.5-8.5 14-14" opacity="0.65" />
      </svg>
      <span className="vm-gal-placeholder-num">FIG. {num}</span>
      <span className="vm-gal-placeholder-label">{label}</span>
    </div>
  );
}

export function VerdantGallery({
  items,
  coupleDisplay = "Mempelai",
  monogram = "A · A",
  weddingYear = "2026",
  maxSlots = 8,
  previewMode = false,
}: VerdantGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const slots = useMemo<ResolvedSlot[]>(() => {
    const count = Math.max(1, Math.min(8, maxSlots));
    const full = Array.from({ length: count }, (_, idx) => {
      const raw = items[idx];
      const fallbackLabel = DEFAULT_CAPTIONS[idx] || `Spesimen ${idx + 1}`;
      return {
        index: idx,
        num: String(idx + 1).padStart(2, "0"),
        url: raw?.url?.trim() || "",
        caption: raw?.caption?.trim() || fallbackLabel,
        fallbackLabel,
      };
    });

    const hasAnyUploaded = full.some((s) => Boolean(s.url));
    if (!previewMode && hasAnyUploaded) {
      return full
        .filter((s) => Boolean(s.url))
        .map((s, newIdx) => ({
          ...s,
          index: newIdx,
          num: String(newIdx + 1).padStart(2, "0"),
        }));
    }
    return full;
  }, [items, maxSlots, previewMode]);

  const clickableSlots = useMemo(() => slots.filter((s) => Boolean(s.url)), [slots]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIdx(null);
      } else if (e.key === "ArrowRight" && clickableSlots.length > 1) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % clickableSlots.length
        );
      } else if (e.key === "ArrowLeft" && clickableSlots.length > 1) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + clickableSlots.length) % clickableSlots.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, clickableSlots.length]);

  const openLightboxBySlotIndex = (slotIdx: number) => {
    const pos = clickableSlots.findIndex((s) => s.index === slotIdx);
    if (pos >= 0) setLightboxIdx(pos);
  };

  if (slots.length === 0) return null;

  const plate01 = slots[0];
  const stripSlots = [slots[1], slots[2], slots[3]].filter(Boolean) as ResolvedSlot[];
  const leafPair = [slots[4], slots[5]].filter(Boolean) as ResolvedSlot[];
  const arch07 = slots[6];
  const finale08 = slots[7];
  const activeLightbox = lightboxIdx !== null ? clickableSlots[lightboxIdx] : null;

  return (
    <div className="vm-gallery">
      {/* SUB-HEADER KATALOG HERBARIUM */}
      <div className="vm-gal-index-bar" aria-hidden="true">
        <span>HERBARIUM LOOKBOOK</span>
        <span className="vm-gal-index-dot" />
        <span>
          {String(slots.length).padStart(2, "0")} PLATES · {weddingYear}
        </span>
      </div>

      <div className="vm-gal-stack">
        {/* BABAK 1 — FOTO 01: EDITORIAL HERBARIUM SPLIT PLATE */}
        {plate01 ? (
          <button
            type="button"
            className={`vm-gal-plate01${plate01.url ? " is-clickable" : ""}`}
            onClick={() => plate01.url && openLightboxBySlotIndex(plate01.index)}
            disabled={!plate01.url}
            aria-label={
              plate01.url ? `Lihat foto ${plate01.num}: ${plate01.caption}` : plate01.caption
            }
          >
            <div className="vm-gal-plate01-photo">
              {plate01.url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={plate01.url} alt={plate01.caption} className="vm-gal-img" />
              ) : (
                <BotanicalPlaceholder num={plate01.num} label={plate01.fallbackLabel} />
              )}
            </div>
            <div className="vm-gal-plate01-aside">
              <span className="vm-gal-plate-code">PLATE {plate01.num}</span>
              <svg
                width="34"
                height="24"
                viewBox="0 0 38 26"
                fill="none"
                className="vm-gal-twig"
                aria-hidden="true"
              >
                <path
                  d="M4 20C12 16 22 10 34 6"
                  stroke="#86a391"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <path
                  d="M14 14C11 9 13 5 18 6C19 10 17 13 14 14Z"
                  fill="rgba(134, 163, 145, 0.35)"
                  stroke="#4e8074"
                  strokeWidth="1"
                />
                <path
                  d="M23 11C24 6 28 4 31 7C29 11 26 12 23 11Z"
                  fill="rgba(184, 155, 103, 0.35)"
                  stroke="#b89b67"
                  strokeWidth="1"
                />
              </svg>
              <strong className="vm-gal-plate01-caption">{plate01.caption}</strong>
              <span className="vm-gal-plate01-meta">
                {monogram} · {weddingYear}
              </span>
            </div>
          </button>
        ) : null}

        {/* BABAK 2 — FOTO 02, 03 & 04: 3-COLUMN GLASSHOUSE HERBARIUM STRIP */}
        {stripSlots.length > 0 ? (
          <div className={`vm-gal-strip count-${stripSlots.length}`}>
            {stripSlots.map((slot, idx) => {
              const shapeClass =
                stripSlots.length === 3
                  ? idx === 0
                    ? "is-dome-left"
                    : idx === 1
                      ? "is-dome-mid"
                      : "is-dome-right"
                  : "is-dome-mid";
              return (
                <button
                  key={slot.index}
                  type="button"
                  className={`vm-gal-specimen${slot.url ? " is-clickable" : ""}`}
                  onClick={() => slot.url && openLightboxBySlotIndex(slot.index)}
                  disabled={!slot.url}
                  aria-label={slot.url ? `Lihat foto ${slot.num}: ${slot.caption}` : slot.caption}
                >
                  <div className="vm-gal-specimen-head">
                    <span>FIG. {slot.num}</span>
                    <span className="vm-gal-specimen-leaf" aria-hidden="true">
                      ❦
                    </span>
                  </div>
                  <div className={`vm-gal-specimen-photo ${shapeClass}`}>
                    {slot.url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={slot.url} alt={slot.caption} className="vm-gal-img" />
                    ) : (
                      <BotanicalPlaceholder
                        num={slot.num}
                        label={slot.fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                  <span className="vm-gal-specimen-cap">{slot.caption}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* BABAK 3 — FOTO 05 & 06: ORGANIC LEAF-DROP ASYMMETRIC PAIR */}
        {leafPair.length > 0 ? (
          <div className={`vm-gal-leaf-pair count-${leafPair.length}`}>
            {leafPair[0] ? (
              <button
                type="button"
                className={`vm-gal-leaf-card is-left${leafPair[0].url ? " is-clickable" : ""}`}
                onClick={() => leafPair[0].url && openLightboxBySlotIndex(leafPair[0].index)}
                disabled={!leafPair[0].url}
                aria-label={
                  leafPair[0].url
                    ? `Lihat foto ${leafPair[0].num}: ${leafPair[0].caption}`
                    : leafPair[0].caption
                }
              >
                <div className="vm-gal-leaf-photo is-left">
                  {leafPair[0].url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={leafPair[0].url} alt={leafPair[0].caption} className="vm-gal-img" />
                  ) : (
                    <BotanicalPlaceholder num={leafPair[0].num} label={leafPair[0].fallbackLabel} />
                  )}
                  <span className="vm-gal-leaf-tag">
                    {leafPair[0].num} — {leafPair[0].caption}
                  </span>
                </div>
              </button>
            ) : null}

            {leafPair[1] ? (
              <button
                type="button"
                className={`vm-gal-leaf-card is-right${leafPair[1].url ? " is-clickable" : ""}`}
                onClick={() => leafPair[1].url && openLightboxBySlotIndex(leafPair[1].index)}
                disabled={!leafPair[1].url}
                aria-label={
                  leafPair[1].url
                    ? `Lihat foto ${leafPair[1].num}: ${leafPair[1].caption}`
                    : leafPair[1].caption
                }
              >
                <div className="vm-gal-leaf-offset-wrap">
                  <div className="vm-gal-leaf-photo is-right">
                    {leafPair[1].url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={leafPair[1].url}
                        alt={leafPair[1].caption}
                        className="vm-gal-img"
                      />
                    ) : (
                      <BotanicalPlaceholder
                        num={leafPair[1].num}
                        label={leafPair[1].fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                </div>
                <span className="vm-gal-leaf-subcap">
                  <em>{leafPair[1].num}</em> · {leafPair[1].caption}
                </span>
              </button>
            ) : null}
          </div>
        ) : null}

        {/* BABAK 4 — FOTO 07: ARCHITECTURAL GLASSHOUSE SEMICIRCLE ARCH */}
        {arch07 ? (
          <button
            type="button"
            className={`vm-gal-greenhouse${arch07.url ? " is-clickable" : ""}`}
            onClick={() => arch07.url && openLightboxBySlotIndex(arch07.index)}
            disabled={!arch07.url}
            aria-label={
              arch07.url ? `Lihat foto ${arch07.num}: ${arch07.caption}` : arch07.caption
            }
          >
            <div className="vm-gal-greenhouse-outer">
              <div className="vm-gal-greenhouse-photo">
                {arch07.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={arch07.url} alt={arch07.caption} className="vm-gal-img" />
                ) : (
                  <BotanicalPlaceholder num={arch07.num} label={arch07.fallbackLabel} />
                )}
              </div>
            </div>
            <div className="vm-gal-greenhouse-foot">
              <span className="vm-gal-code-pill">ARCH {arch07.num}</span>
              <span className="vm-gal-greenhouse-cap">{arch07.caption}</span>
            </div>
          </button>
        ) : null}

        {/* BABAK 5 — FOTO 08: MINIMALIST MUSEUM LINEN PRINT FINALE */}
        {finale08 ? (
          <button
            type="button"
            className={`vm-gal-linen-finale${finale08.url ? " is-clickable" : ""}`}
            onClick={() => finale08.url && openLightboxBySlotIndex(finale08.index)}
            disabled={!finale08.url}
            aria-label={
              finale08.url ? `Lihat foto ${finale08.num}: ${finale08.caption}` : finale08.caption
            }
          >
            <div className="vm-gal-linen-photo">
              {finale08.url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={finale08.url} alt={finale08.caption} className="vm-gal-img" />
              ) : (
                <BotanicalPlaceholder num={finale08.num} label={finale08.fallbackLabel} />
              )}
            </div>
            <div className="vm-gal-linen-bar">
              <div className="vm-gal-linen-left">
                <span className="vm-gal-linen-kicker">
                  ARCHIVE {finale08.num} / {String(slots.length).padStart(2, "0")}
                </span>
                <span className="vm-gal-linen-cap">{finale08.caption}</span>
              </div>
              <span className="vm-gal-linen-sign">{coupleDisplay}</span>
            </div>
          </button>
        ) : null}
      </div>

      {/* VERDANT MINIMALIST LIGHTBOX */}
      {activeLightbox ? (
        <div
          className="vm-gal-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${activeLightbox.num}: ${activeLightbox.caption}`}
          onClick={() => setLightboxIdx(null)}
        >
          <div className="vm-gal-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="vm-gal-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Tutup galeri"
            >
              ×
            </button>
            <div className="vm-gal-lightbox-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightbox.url}
                alt={activeLightbox.caption}
                className="vm-gal-lightbox-img"
              />
            </div>
            <div className="vm-gal-lightbox-bar">
              <div>
                <span className="vm-gal-lightbox-num">
                  FIG. {activeLightbox.num} · {(lightboxIdx ?? 0) + 1} / {clickableSlots.length}
                </span>
                <p className="vm-gal-lightbox-caption">{activeLightbox.caption}</p>
              </div>
              {clickableSlots.length > 1 ? (
                <div className="vm-gal-lightbox-nav">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + clickableSlots.length) % clickableSlots.length
                      )
                    }
                    aria-label="Foto sebelumnya"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null ? 0 : (prev + 1) % clickableSlots.length
                      )
                    }
                    aria-label="Foto berikutnya"
                  >
                    ›
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
