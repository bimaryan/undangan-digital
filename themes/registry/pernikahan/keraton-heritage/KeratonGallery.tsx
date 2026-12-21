"use client";

import React, { useEffect, useId, useMemo, useState } from "react";

export type KeratonGalleryItem = {
  url?: string;
  caption?: string;
};

type ResolvedSlot = {
  index: number;
  roman: string;
  url: string;
  caption: string;
  fallbackLabel: string;
};

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"] as const;

const DEFAULT_CAPTIONS = [
  "Gerbang Pahargyan",
  "Sanding Pusaka",
  "Anggun Kebaya",
  "Kasih Luhur",
  "Gunungan Kasih",
  "Restu Keluarga",
  "Cahaya Keraton",
  "Abadi Selamanya",
] as const;

type KeratonGalleryProps = {
  items: KeratonGalleryItem[];
  coupleDisplay?: string;
  weddingYear?: string;
  maxSlots?: number;
  previewMode?: boolean;
};

function KeratonPlaceholder({
  roman,
  label,
  compact = false,
}: {
  roman: string;
  label: string;
  compact?: boolean;
}) {
  return (
    <div className={`kh-gal-placeholder${compact ? " is-compact" : ""}`}>
      <svg
        width={compact ? 18 : 24}
        height={compact ? 18 : 24}
        viewBox="0 0 28 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        aria-hidden="true"
      >
        <path d="M14 2 C19 9 24 16 23 24 C23 27 20 29 14 29 C8 29 5 27 5 24 C4 16 9 9 14 2 Z" />
        <path d="M14 7 L14 25 M9 18 L19 18" opacity="0.55" />
      </svg>
      <span className="kh-gal-placeholder-roman">{roman}</span>
      <span className="kh-gal-placeholder-label">{label}</span>
    </div>
  );
}

/**
 * Bingkai Siluet Gunungan Wayang (SVG clipPath khas Keraton Jawa).
 */
function GununganPhotoSlot({
  slot,
  onOpen,
}: {
  slot: ResolvedSlot;
  onOpen: (index: number) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `kh-gunungan-clip-${uid}`;
  const hasImage = Boolean(slot.url);

  return (
    <button
      type="button"
      className={`kh-gal-gunungan-card${hasImage ? " is-clickable" : ""}`}
      onClick={() => hasImage && onOpen(slot.index)}
      disabled={!hasImage}
      aria-label={hasImage ? `Lihat foto ${slot.roman}: ${slot.caption}` : slot.caption}
    >
      <svg
        viewBox="0 0 180 232"
        className="kh-gal-gunungan-svg"
        role="img"
        aria-label={slot.caption}
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M 90 18 C 122 58 158 108 156 172 C 155 196 140 212 90 214 C 40 212 25 196 24 172 C 22 108 58 58 90 18 Z" />
          </clipPath>
          <linearGradient id={`${clipId}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f4d999" />
            <stop offset="50%" stopColor="#d9ae56" />
            <stop offset="100%" stopColor="#9c722c" />
          </linearGradient>
          <linearGradient id={`${clipId}-bg`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3c2112" />
            <stop offset="100%" stopColor="#211007" />
          </linearGradient>
        </defs>

        {/* Puncak Mustaka Emas */}
        <circle cx="90" cy="7" r="3.5" fill="#f4d999" />
        <path d="M 90 10 L 94 16 L 86 16 Z" fill="#d9ae56" />

        {/* Bingkai Luar Kayu Sogan + Emas */}
        <path
          d="M 90 11 C 127 54 166 108 164 175 C 163 202 145 220 90 222 C 35 220 17 202 16 175 C 14 108 53 54 90 11 Z"
          fill="#261309"
          stroke={`url(#${clipId}-gold)`}
          strokeWidth="2.4"
        />

        {/* Garis Ukiran Halus Putus-Putus */}
        <path
          d="M 90 15 C 124 56 161 108 159 173 C 158 198 142 216 90 218 C 38 216 22 198 21 173 C 19 108 56 56 90 15 Z"
          fill="none"
          stroke="rgba(244, 217, 153, 0.52)"
          strokeWidth="1"
          strokeDasharray="2.5 2.5"
        />

        {/* Latar & Foto di dalam Gunungan */}
        <path
          d="M 90 18 C 122 58 158 108 156 172 C 155 196 140 212 90 214 C 40 212 25 196 24 172 C 22 108 58 58 90 18 Z"
          fill={`url(#${clipId}-bg)`}
        />

        {hasImage ? (
          <image
            href={slot.url}
            x="20"
            y="18"
            width="140"
            height="198"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
        ) : (
          <g fill="#f4d999" opacity="0.82">
            <text
              x="90"
              y="124"
              textAnchor="middle"
              fontSize="16"
              fontWeight="700"
              letterSpacing="2.5"
              fontFamily="Cinzel, Georgia, serif"
            >
              {slot.roman}
            </text>
            <text
              x="90"
              y="146"
              textAnchor="middle"
              fontSize="12"
              fontStyle="italic"
              fill="#e7cfa0"
              fontFamily="Cormorant Garamond, Georgia, serif"
            >
              {slot.fallbackLabel}
            </text>
          </g>
        )}

        {/* List Emas Dalam */}
        <path
          d="M 90 18 C 122 58 158 108 156 172 C 155 196 140 212 90 214 C 40 212 25 196 24 172 C 22 108 58 58 90 18 Z"
          fill="none"
          stroke="rgba(217, 174, 86, 0.72)"
          strokeWidth="1.2"
        />
      </svg>
      <span className="kh-gal-gunungan-cap">
        <em>{slot.roman}</em> · {slot.caption}
      </span>
    </button>
  );
}

export function KeratonGallery({
  items,
  coupleDisplay = "Mempelai",
  weddingYear = "2026",
  maxSlots = 8,
  previewMode = false,
}: KeratonGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const slots = useMemo<ResolvedSlot[]>(() => {
    const count = Math.max(1, Math.min(8, maxSlots));
    const full = Array.from({ length: count }, (_, idx) => {
      const raw = items[idx];
      const fallbackLabel = DEFAULT_CAPTIONS[idx] || `Potret ${idx + 1}`;
      return {
        index: idx,
        roman: ROMAN_NUMERALS[idx] || String(idx + 1),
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
          roman: ROMAN_NUMERALS[newIdx] || String(newIdx + 1),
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

  const pendopo01 = slots[0];
  const gebyokPair = [slots[1], slots[2]].filter(Boolean) as ResolvedSlot[];
  const gununganTriptych = [slots[3], slots[4], slots[5]].filter(Boolean) as ResolvedSlot[];
  const closingPair = [slots[6], slots[7]].filter(Boolean) as ResolvedSlot[];
  const activeLightbox = lightboxIdx !== null ? clickableSlots[lightboxIdx] : null;

  return (
    <div className="kh-gallery">
      <div className="kh-gal-subbar" aria-hidden="true">
        <span className="kh-gal-subline" />
        <span>
          GALERI PENDOPO · {String(slots.length).padStart(2, "0")} PUSAKA · {weddingYear}
        </span>
        <span className="kh-gal-subline" />
      </div>

      <div className="kh-gal-stack">
        {/* BABAK 1 — FOTO 01: GERBANG PENDOPO AGUNG PANORAMA */}
        {pendopo01 ? (
          <button
            type="button"
            className={`kh-gal-pendopo-card${pendopo01.url ? " is-clickable" : ""}`}
            onClick={() => pendopo01.url && openLightboxBySlotIndex(pendopo01.index)}
            disabled={!pendopo01.url}
            aria-label={
              pendopo01.url
                ? `Lihat foto ${pendopo01.roman}: ${pendopo01.caption}`
                : pendopo01.caption
            }
          >
            <div className="kh-gal-mustaka" aria-hidden="true">
              <svg width="74" height="18" viewBox="0 0 74 18" fill="none">
                <path
                  d="M2 15 Q20 15 37 3 Q54 15 72 15"
                  stroke="#d9ae56"
                  strokeWidth="1.4"
                  fill="rgba(217, 174, 86, 0.14)"
                />
                <circle cx="37" cy="4" r="2.6" fill="#f4d999" />
              </svg>
            </div>
            <div className="kh-gal-pendopo-frame">
              <span className="kh-gal-bracket tl" aria-hidden="true" />
              <span className="kh-gal-bracket tr" aria-hidden="true" />
              <span className="kh-gal-bracket bl" aria-hidden="true" />
              <span className="kh-gal-bracket br" aria-hidden="true" />
              <div className="kh-gal-pendopo-photo">
                {pendopo01.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={pendopo01.url} alt={pendopo01.caption} className="kh-gal-img" />
                ) : (
                  <KeratonPlaceholder
                    roman={pendopo01.roman}
                    label={pendopo01.fallbackLabel}
                  />
                )}
              </div>
              <div className="kh-gal-plaque">
                <span className="kh-gal-plaque-roman">{pendopo01.roman}</span>
                <span className="kh-gal-plaque-text">{pendopo01.caption}</span>
              </div>
            </div>
          </button>
        ) : null}

        {/* BABAK 2 — FOTO 02 & 03: SEPASANG DAUN PINTU GEBYOK */}
        {gebyokPair.length > 0 ? (
          <div className={`kh-gal-gebyok-pair count-${gebyokPair.length}`}>
            {gebyokPair.map((slot, idx) => (
              <button
                key={slot.index}
                type="button"
                className={`kh-gal-gebyok-door ${idx === 0 ? "is-left" : "is-right"}${slot.url ? " is-clickable" : ""}`}
                onClick={() => slot.url && openLightboxBySlotIndex(slot.index)}
                disabled={!slot.url}
                aria-label={slot.url ? `Lihat foto ${slot.roman}: ${slot.caption}` : slot.caption}
              >
                <div className="kh-gal-gebyok-inner">
                  <div className="kh-gal-gebyok-photo">
                    {slot.url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={slot.url} alt={slot.caption} className="kh-gal-img" />
                    ) : (
                      <KeratonPlaceholder
                        roman={slot.roman}
                        label={slot.fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                  <span className="kh-gal-gebyok-knob" aria-hidden="true" />
                  <div className="kh-gal-gebyok-foot">
                    <span className="kh-gal-gold-roman">{slot.roman}</span>
                    <span className="kh-gal-gebyok-cap">{slot.caption}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : null}

        {/* BABAK 3 — FOTO 04, 05 & 06: TRIPTYCH KUBAH + GUNUNGAN WAYANG TENGAH */}
        {gununganTriptych.length > 0 ? (
          <div className={`kh-gal-triptych count-${gununganTriptych.length}`}>
            {gununganTriptych.map((slot, idx) => {
              const isGununganCenter =
                (gununganTriptych.length === 3 && idx === 1) ||
                (gununganTriptych.length === 2 && idx === 1) ||
                gununganTriptych.length === 1;

              if (isGununganCenter) {
                return (
                  <GununganPhotoSlot
                    key={slot.index}
                    slot={slot}
                    onOpen={openLightboxBySlotIndex}
                  />
                );
              }

              return (
                <button
                  key={slot.index}
                  type="button"
                  className={`kh-gal-pillar-card${slot.url ? " is-clickable" : ""}`}
                  onClick={() => slot.url && openLightboxBySlotIndex(slot.index)}
                  disabled={!slot.url}
                  aria-label={
                    slot.url ? `Lihat foto ${slot.roman}: ${slot.caption}` : slot.caption
                  }
                >
                  <div className="kh-gal-pillar-photo">
                    {slot.url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={slot.url} alt={slot.caption} className="kh-gal-img" />
                    ) : (
                      <KeratonPlaceholder
                        roman={slot.roman}
                        label={slot.fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                  <span className="kh-gal-pillar-cap">
                    <em>{slot.roman}</em> · {slot.caption}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* BABAK 4 — FOTO 07 & 08: MEDALI WAJIK KAWUNG + PIGURA PENUTUP UKIR */}
        {closingPair.length > 0 ? (
          <div className={`kh-gal-closing-pair count-${closingPair.length}`}>
            {closingPair[0] ? (
              <button
                type="button"
                className={`kh-gal-wajik-card${closingPair[0].url ? " is-clickable" : ""}`}
                onClick={() =>
                  closingPair[0].url && openLightboxBySlotIndex(closingPair[0].index)
                }
                disabled={!closingPair[0].url}
                aria-label={
                  closingPair[0].url
                    ? `Lihat foto ${closingPair[0].roman}: ${closingPair[0].caption}`
                    : closingPair[0].caption
                }
              >
                <div className="kh-gal-wajik-frame">
                  <div className="kh-gal-wajik-photo">
                    {closingPair[0].url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={closingPair[0].url}
                        alt={closingPair[0].caption}
                        className="kh-gal-img"
                      />
                    ) : (
                      <KeratonPlaceholder
                        roman={closingPair[0].roman}
                        label={closingPair[0].fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                </div>
                <span className="kh-gal-pillar-cap">
                  <em>{closingPair[0].roman}</em> · {closingPair[0].caption}
                </span>
              </button>
            ) : null}

            {closingPair[1] ? (
              <button
                type="button"
                className={`kh-gal-finale-card${closingPair[1].url ? " is-clickable" : ""}`}
                onClick={() =>
                  closingPair[1].url && openLightboxBySlotIndex(closingPair[1].index)
                }
                disabled={!closingPair[1].url}
                aria-label={
                  closingPair[1].url
                    ? `Lihat foto ${closingPair[1].roman}: ${closingPair[1].caption}`
                    : closingPair[1].caption
                }
              >
                <div className="kh-gal-finale-photo">
                  {closingPair[1].url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={closingPair[1].url}
                      alt={closingPair[1].caption}
                      className="kh-gal-img"
                    />
                  ) : (
                    <KeratonPlaceholder
                      roman={closingPair[1].roman}
                      label={closingPair[1].fallbackLabel}
                      compact
                    />
                  )}
                </div>
                <div className="kh-gal-finale-plaque">
                  <span className="kh-gal-gold-roman">{closingPair[1].roman}</span>
                  <span className="kh-gal-finale-cap">{closingPair[1].caption}</span>
                  <span className="kh-gal-finale-couple">{coupleDisplay}</span>
                </div>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* KERATON HERITAGE GOLD LIGHTBOX */}
      {activeLightbox ? (
        <div
          className="kh-gal-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${activeLightbox.roman}: ${activeLightbox.caption}`}
          onClick={() => setLightboxIdx(null)}
        >
          <div className="kh-gal-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="kh-gal-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Tutup galeri"
            >
              ×
            </button>
            <div className="kh-gal-lightbox-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightbox.url}
                alt={activeLightbox.caption}
                className="kh-gal-lightbox-img"
              />
            </div>
            <div className="kh-gal-lightbox-bar">
              <div>
                <span className="kh-gal-lightbox-num">
                  ✦ {activeLightbox.roman} · {(lightboxIdx ?? 0) + 1} / {clickableSlots.length}
                </span>
                <p className="kh-gal-lightbox-caption">{activeLightbox.caption}</p>
              </div>
              {clickableSlots.length > 1 ? (
                <div className="kh-gal-lightbox-nav">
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
