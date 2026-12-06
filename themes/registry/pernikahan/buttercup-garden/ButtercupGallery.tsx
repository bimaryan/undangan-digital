"use client";

import React, { useEffect, useId, useMemo, useState } from "react";

export type ButtercupGalleryItem = {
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
  "Taman Pagi Kita",
  "Surat Bunga Liar",
  "Kotak Janji Sage",
  "Sabuk Kenangan",
  "Bingkai Kelopak",
  "Langkah Hangat",
  "Mekar Bersama",
  "Surya Kebahagiaan",
] as const;

type ButtercupGalleryProps = {
  items: ButtercupGalleryItem[];
  coupleDisplay?: string;
  weddingYear?: string;
  maxSlots?: number;
  previewMode?: boolean;
};

function GardenPlaceholder({
  num,
  label,
  compact = false,
}: {
  num: string;
  label: string;
  compact?: boolean;
}) {
  return (
    <div className={`bg-gal-placeholder${compact ? " is-compact" : ""}`}>
      <svg
        width={compact ? 16 : 22}
        height={compact ? 16 : 22}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        aria-hidden="true"
      >
        <circle cx="12" cy="8.5" r="2.2" fill="rgba(238, 203, 104, 0.5)" />
        <circle cx="8.5" cy="11" r="2.2" fill="rgba(238, 203, 104, 0.45)" />
        <circle cx="15.5" cy="11" r="2.2" fill="rgba(238, 203, 104, 0.45)" />
        <circle cx="9.8" cy="14.6" r="2.2" fill="rgba(238, 203, 104, 0.4)" />
        <circle cx="14.2" cy="14.6" r="2.2" fill="rgba(238, 203, 104, 0.4)" />
        <circle cx="12" cy="11.5" r="1.4" fill="#c79e3b" />
        <path d="M12 16.5V21M12 19C9.5 18.5 8 17 8 15.5" stroke="#738a6a" />
      </svg>
      <span className="bg-gal-placeholder-num">{num}</span>
      <span className="bg-gal-placeholder-label">{label}</span>
    </div>
  );
}

/**
 * Bingkai kartu berlekuk bergelombang (Scalloped Frame via SVG clipPath).
 */
function ScallopedPortraitSlot({
  slot,
  onOpen,
}: {
  slot: ResolvedSlot;
  onOpen: (index: number) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `bg-scallop-clip-${uid}`;
  const hasImage = Boolean(slot.url);

  const outerScallop =
    "M 34 12 Q 62 2 90 12 Q 118 2 146 12 Q 170 14 168 42 Q 178 74 168 106 Q 178 138 168 170 Q 170 198 146 200 Q 118 210 90 200 Q 62 210 34 200 Q 10 198 12 170 Q 2 138 12 106 Q 2 74 12 42 Q 10 14 34 12 Z";
  const innerScallop =
    "M 38 19 Q 64 10 90 19 Q 116 10 142 19 Q 162 21 160 46 Q 169 76 160 106 Q 169 136 160 166 Q 162 191 142 193 Q 116 202 90 193 Q 64 202 38 193 Q 18 191 20 166 Q 11 136 20 106 Q 11 76 20 46 Q 18 21 38 19 Z";

  return (
    <button
      type="button"
      className={`bg-gal-scallop-card${hasImage ? " is-clickable" : ""}`}
      onClick={() => hasImage && onOpen(slot.index)}
      disabled={!hasImage}
      aria-label={hasImage ? `Lihat foto ${slot.num}: ${slot.caption}` : slot.caption}
    >
      <svg
        viewBox="0 0 180 212"
        className="bg-gal-scallop-svg"
        role="img"
        aria-label={slot.caption}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={innerScallop} />
          </clipPath>
          <linearGradient id={`${clipId}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#faf1d6" />
            <stop offset="100%" stopColor="#ece2c3" />
          </linearGradient>
        </defs>

        <path d={outerScallop} fill="#fbf8ef" stroke="#d9bc73" strokeWidth="1.8" />
        <path d={innerScallop} fill={`url(#${clipId}-bg)`} />

        {hasImage ? (
          <image
            href={slot.url}
            x="10"
            y="10"
            width="160"
            height="192"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
        ) : (
          <g fill="#5c523c" opacity="0.78">
            <text
              x="90"
              y="102"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              letterSpacing="2"
              fontFamily="Cormorant Garamond, Georgia, serif"
            >
              {slot.num}
            </text>
            <text
              x="90"
              y="122"
              textAnchor="middle"
              fontSize="12"
              fontStyle="italic"
              fontFamily="Cormorant Garamond, Georgia, serif"
            >
              {slot.fallbackLabel}
            </text>
          </g>
        )}

        <path d={innerScallop} fill="none" stroke="rgba(130, 150, 122, 0.55)" strokeWidth="1.1" />
      </svg>
      <span className="bg-gal-mini-cap">
        <em>{slot.num}</em> · {slot.caption}
      </span>
    </button>
  );
}

export function ButtercupGallery({
  items,
  coupleDisplay = "Mempelai",
  weddingYear = "2026",
  maxSlots = 8,
  previewMode = false,
}: ButtercupGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const slots = useMemo<ResolvedSlot[]>(() => {
    const count = Math.max(1, Math.min(8, maxSlots));
    const full = Array.from({ length: count }, (_, idx) => {
      const raw = items[idx];
      const fallbackLabel = DEFAULT_CAPTIONS[idx] || `Momen ${idx + 1}`;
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

  const heroArch01 = slots[0];
  const stampVelvetPair = [slots[1], slots[2]].filter(Boolean) as ResolvedSlot[];
  const bellyScallopPair = [slots[3], slots[4]].filter(Boolean) as ResolvedSlot[];
  const meadowTriptych = [slots[5], slots[6], slots[7]].filter(Boolean) as ResolvedSlot[];
  const activeLightbox = lightboxIdx !== null ? clickableSlots[lightboxIdx] : null;

  return (
    <div className="bg-gallery">
      <div className="bg-gal-subbar" aria-hidden="true">
        <span>WILDFLOWER GARDEN ALBUM</span>
        <span className="bg-gal-subdot" />
        <span>
          {String(slots.length).padStart(2, "0")} CARDS · {weddingYear}
        </span>
      </div>

      <div className="bg-gal-stack">
        {/* BABAK 1 — FOTO 01: DIE-CUT BUTTERCUP GARDEN ARCH CARD */}
        {heroArch01 ? (
          <button
            type="button"
            className={`bg-gal-arch-hero${heroArch01.url ? " is-clickable" : ""}`}
            onClick={() => heroArch01.url && openLightboxBySlotIndex(heroArch01.index)}
            disabled={!heroArch01.url}
            aria-label={
              heroArch01.url
                ? `Lihat foto ${heroArch01.num}: ${heroArch01.caption}`
                : heroArch01.caption
            }
          >
            <div className="bg-gal-arch-outer">
              <span className="bg-gal-diecut-bloom" aria-hidden="true">
                <svg width="42" height="42" viewBox="0 0 42 42" fill="none">
                  <path
                    d="M21 21 C12 20 6 15 5 9 C11 9 17 13 21 21 Z"
                    fill="#82967a"
                    opacity="0.85"
                  />
                  <path
                    d="M21 21 C26 12 32 7 38 8 C37 14 31 19 21 21 Z"
                    fill="#95a88d"
                    opacity="0.8"
                  />
                  <circle cx="21" cy="14" r="6.2" fill="#f7e29a" />
                  <circle cx="15" cy="18.5" r="6" fill="#f2d57c" />
                  <circle cx="27" cy="18.5" r="6" fill="#f2d57c" />
                  <circle cx="17.2" cy="24.8" r="5.8" fill="#f8e8b0" />
                  <circle cx="24.8" cy="24.8" r="5.8" fill="#f8e8b0" />
                  <circle cx="21" cy="19.8" r="3.4" fill="#d9ab43" />
                </svg>
              </span>
              <div className="bg-gal-arch-photo">
                {heroArch01.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={heroArch01.url} alt={heroArch01.caption} className="bg-gal-img" />
                ) : (
                  <GardenPlaceholder num={heroArch01.num} label={heroArch01.fallbackLabel} />
                )}
              </div>
              <div className="bg-gal-arch-foot">
                <span className="bg-gal-sage-pill">NO. {heroArch01.num}</span>
                <span className="bg-gal-arch-cap">{heroArch01.caption}</span>
              </div>
            </div>
          </button>
        ) : null}

        {/* BABAK 2 — FOTO 02 & 03: VINTAGE POSTAGE STAMP + SAGE VELVET RING-BOX MAT */}
        {stampVelvetPair.length > 0 ? (
          <div className={`bg-gal-pair count-${stampVelvetPair.length}`}>
            {stampVelvetPair[0] ? (
              <button
                type="button"
                className={`bg-gal-stamp-card${stampVelvetPair[0].url ? " is-clickable" : ""}`}
                onClick={() =>
                  stampVelvetPair[0].url && openLightboxBySlotIndex(stampVelvetPair[0].index)
                }
                disabled={!stampVelvetPair[0].url}
                aria-label={
                  stampVelvetPair[0].url
                    ? `Lihat foto ${stampVelvetPair[0].num}: ${stampVelvetPair[0].caption}`
                    : stampVelvetPair[0].caption
                }
              >
                <div className="bg-gal-stamp-inner">
                  <div className="bg-gal-stamp-top">
                    <span>POSTES · {weddingYear}</span>
                    <strong>{stampVelvetPair[0].num}¢</strong>
                  </div>
                  <div className="bg-gal-stamp-photo">
                    {stampVelvetPair[0].url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={stampVelvetPair[0].url}
                        alt={stampVelvetPair[0].caption}
                        className="bg-gal-img"
                      />
                    ) : (
                      <GardenPlaceholder
                        num={stampVelvetPair[0].num}
                        label={stampVelvetPair[0].fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                  <span className="bg-gal-stamp-cap">{stampVelvetPair[0].caption}</span>
                </div>
              </button>
            ) : null}

            {stampVelvetPair[1] ? (
              <button
                type="button"
                className={`bg-gal-velvet-box${stampVelvetPair[1].url ? " is-clickable" : ""}`}
                onClick={() =>
                  stampVelvetPair[1].url && openLightboxBySlotIndex(stampVelvetPair[1].index)
                }
                disabled={!stampVelvetPair[1].url}
                aria-label={
                  stampVelvetPair[1].url
                    ? `Lihat foto ${stampVelvetPair[1].num}: ${stampVelvetPair[1].caption}`
                    : stampVelvetPair[1].caption
                }
              >
                <div className="bg-gal-velvet-photo">
                  {stampVelvetPair[1].url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={stampVelvetPair[1].url}
                      alt={stampVelvetPair[1].caption}
                      className="bg-gal-img"
                    />
                  ) : (
                    <GardenPlaceholder
                      num={stampVelvetPair[1].num}
                      label={stampVelvetPair[1].fallbackLabel}
                      compact
                    />
                  )}
                </div>
                <div className="bg-gal-velvet-foot">
                  <span className="bg-gal-velvet-num">{stampVelvetPair[1].num}</span>
                  <span className="bg-gal-velvet-cap">{stampVelvetPair[1].caption}</span>
                </div>
              </button>
            ) : null}
          </div>
        ) : null}

        {/* BABAK 3 — FOTO 04 & 05: WILDFLOWER BELLY-BAND WAX CARD + SCALLOPED PORTRAIT */}
        {bellyScallopPair.length > 0 ? (
          <div className={`bg-gal-belly-row count-${bellyScallopPair.length}`}>
            {bellyScallopPair[0] ? (
              <button
                type="button"
                className={`bg-gal-belly-card${bellyScallopPair[0].url ? " is-clickable" : ""}`}
                onClick={() =>
                  bellyScallopPair[0].url && openLightboxBySlotIndex(bellyScallopPair[0].index)
                }
                disabled={!bellyScallopPair[0].url}
                aria-label={
                  bellyScallopPair[0].url
                    ? `Lihat foto ${bellyScallopPair[0].num}: ${bellyScallopPair[0].caption}`
                    : bellyScallopPair[0].caption
                }
              >
                <div className="bg-gal-belly-photo">
                  {bellyScallopPair[0].url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={bellyScallopPair[0].url}
                      alt={bellyScallopPair[0].caption}
                      className="bg-gal-img"
                    />
                  ) : (
                    <GardenPlaceholder
                      num={bellyScallopPair[0].num}
                      label={bellyScallopPair[0].fallbackLabel}
                      compact
                    />
                  )}
                </div>
                {/* Sabuk kertas motif bunga liar (Belly Band) + Segel Lilin Hijau Sage */}
                <div className="bg-gal-belly-band">
                  <span className="bg-gal-mini-seal" aria-hidden="true">
                    ✿
                  </span>
                  <span className="bg-gal-belly-cap">
                    <em>{bellyScallopPair[0].num}</em> · {bellyScallopPair[0].caption}
                  </span>
                </div>
              </button>
            ) : null}

            {bellyScallopPair[1] ? (
              <ScallopedPortraitSlot
                slot={bellyScallopPair[1]}
                onOpen={openLightboxBySlotIndex}
              />
            ) : null}
          </div>
        ) : null}

        {/* BABAK 4 — FOTO 06, 07 & 08: WILDFLOWER MEADOW CLOSING TRIPTYCH */}
        {meadowTriptych.length > 0 ? (
          <div className="bg-gal-meadow-wrap">
            <div className={`bg-gal-meadow count-${meadowTriptych.length}`}>
              {meadowTriptych.map((slot, idx) => {
                const isCenterRound =
                  (meadowTriptych.length === 3 && idx === 1) || meadowTriptych.length === 1;
                return (
                  <button
                    key={slot.index}
                    type="button"
                    className={`bg-gal-meadow-item ${isCenterRound ? "is-center-round" : "is-side-arch"}${slot.url ? " is-clickable" : ""}`}
                    onClick={() => slot.url && openLightboxBySlotIndex(slot.index)}
                    disabled={!slot.url}
                    aria-label={slot.url ? `Lihat foto ${slot.num}: ${slot.caption}` : slot.caption}
                  >
                    <div className="bg-gal-meadow-photo">
                      {slot.url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={slot.url} alt={slot.caption} className="bg-gal-img" />
                      ) : (
                        <GardenPlaceholder
                          num={slot.num}
                          label={slot.fallbackLabel}
                          compact
                        />
                      )}
                    </div>
                    <span className="bg-gal-mini-cap">
                      <em>{slot.num}</em> · {slot.caption}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="bg-gal-meadow-sign">
              <span>{coupleDisplay}</span>
            </div>
          </div>
        ) : null}
      </div>

      {/* BUTTERCUP GARDEN LIGHTBOX */}
      {activeLightbox ? (
        <div
          className="bg-gal-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${activeLightbox.num}: ${activeLightbox.caption}`}
          onClick={() => setLightboxIdx(null)}
        >
          <div className="bg-gal-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="bg-gal-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Tutup galeri"
            >
              ×
            </button>
            <div className="bg-gal-lightbox-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightbox.url}
                alt={activeLightbox.caption}
                className="bg-gal-lightbox-img"
              />
            </div>
            <div className="bg-gal-lightbox-bar">
              <div>
                <span className="bg-gal-lightbox-num">
                  GARDEN {activeLightbox.num} · {(lightboxIdx ?? 0) + 1} / {clickableSlots.length}
                </span>
                <p className="bg-gal-lightbox-caption">{activeLightbox.caption}</p>
              </div>
              {clickableSlots.length > 1 ? (
                <div className="bg-gal-lightbox-nav">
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
