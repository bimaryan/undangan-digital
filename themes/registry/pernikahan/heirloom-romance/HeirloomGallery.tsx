"use client";

import React, { useEffect, useId, useMemo, useState } from "react";

export type HeirloomGalleryItem = {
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
  "Tatapan Pertama",
  "Bisikan Hangat",
  "Langkah Beriringan",
  "Janji di Ufuk Senja",
  "Pelukan Kasih",
  "Dua Hati Menyatu",
  "Cahaya Kebahagiaan",
  "Kisah Abadi Kita",
] as const;

type HeirloomGalleryProps = {
  items: HeirloomGalleryItem[];
  kicker?: string;
  title?: string;
  coupleDisplay?: string;
  weddingYear?: string;
  maxSlots?: number;
  previewMode?: boolean;
};

function VintagePlaceholder({
  roman,
  label,
  compact = false,
}: {
  roman: string;
  label: string;
  compact?: boolean;
}) {
  return (
    <div className={`hr-gal-placeholder${compact ? " is-compact" : ""}`}>
      <svg
        width={compact ? 18 : 22}
        height={compact ? 18 : 22}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        aria-hidden="true"
      >
        <path d="M12 20.4C6.5 16.5 3.2 12.8 3.2 8.7 3.2 5.8 5.4 3.8 8 3.8c1.7 0 3.2.9 4 2.4.8-1.5 2.3-2.4 4-2.4 2.6 0 4.8 2 4.8 4.9 0 4.1-3.3 7.8-8.8 11.7Z" />
      </svg>
      <span className="hr-gal-placeholder-roman">{roman}</span>
      <span className="hr-gal-placeholder-label">{label}</span>
    </div>
  );
}

function HeartLocketSlot({
  slot,
  onOpen,
}: {
  slot: ResolvedSlot;
  onOpen: (index: number) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `hr-gal-heart-clip-${uid}`;
  const hasImage = Boolean(slot.url);

  return (
    <button
      type="button"
      className={`hr-gal-heart-card${hasImage ? " is-clickable" : ""}`}
      onClick={() => hasImage && onOpen(slot.index)}
      disabled={!hasImage}
      aria-label={hasImage ? `Lihat foto ${slot.roman}: ${slot.caption}` : slot.caption}
    >
      <svg
        viewBox="0 0 180 176"
        className="hr-gal-heart-svg"
        role="img"
        aria-label={slot.caption}
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M 90 156 C 24 114 14 54 48 30 C 67 17 83 31 90 42 C 97 31 113 17 132 30 C 166 54 156 114 90 156 Z" />
          </clipPath>
          <linearGradient id={`${clipId}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#efe2ce" />
            <stop offset="100%" stopColor="#dcc5a6" />
          </linearGradient>
        </defs>

        {/* Pita / loop penggantung kecil di puncak */}
        <circle cx="90" cy="14" r="6" fill="none" stroke="#6e1119" strokeWidth="1.8" />
        <circle cx="90" cy="14" r="2.2" fill="#851822" />

        {/* Bingkai luar renda burgundy */}
        <path
          d="M 90 166 C 16 120 4 53 43 24 C 65 8 83 24 90 36 C 97 24 115 8 137 24 C 176 53 164 120 90 166 Z"
          fill="#6e1119"
          stroke="#f7efe3"
          strokeWidth="2.4"
        />
        {/* Jahitan renda tipis */}
        <path
          d="M 90 160 C 20 116 10 54 46 28 C 66 13 83 28 90 39 C 97 28 114 13 134 28 C 170 54 160 116 90 160 Z"
          fill="none"
          stroke="#ebdec8"
          strokeWidth="1.2"
          strokeDasharray="3 2.5"
        />

        {/* Dasar & Foto di dalam Hati */}
        <path
          d="M 90 156 C 24 114 14 54 48 30 C 67 17 83 31 90 42 C 97 31 113 17 132 30 C 166 54 156 114 90 156 Z"
          fill={`url(#${clipId}-bg)`}
        />

        {hasImage ? (
          <image
            href={slot.url}
            x="16"
            y="20"
            width="148"
            height="140"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
        ) : (
          <g fill="#6e1119" opacity="0.72">
            <text
              x="90"
              y="84"
              textAnchor="middle"
              fontSize="16"
              fontWeight="700"
              letterSpacing="2"
              fontFamily="Cormorant Garamond, Georgia, serif"
            >
              {slot.roman}
            </text>
            <text
              x="90"
              y="104"
              textAnchor="middle"
              fontSize="11"
              fontStyle="italic"
              fontFamily="Cormorant Garamond, Georgia, serif"
            >
              {slot.fallbackLabel}
            </text>
          </g>
        )}
      </svg>
      <span className="hr-gal-heart-caption">
        <em>{slot.roman}</em> · {slot.caption}
      </span>
    </button>
  );
}

export function HeirloomGallery({
  items,
  kicker = "Album Pusaka",
  title = "Kenangan dalam Bingkai",
  coupleDisplay = "Mempelai",
  weddingYear = "2026",
  maxSlots = 8,
  previewMode = false,
}: HeirloomGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const slots = useMemo<ResolvedSlot[]>(() => {
    const count = Math.max(1, Math.min(8, maxSlots));
    const full = Array.from({ length: count }, (_, idx) => {
      const raw = items[idx];
      const fallbackLabel = DEFAULT_CAPTIONS[idx] || `Kenangan ${idx + 1}`;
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

  const slot0 = slots[0];
  const pairPolaroids = [slots[1], slots[2]].filter(Boolean) as ResolvedSlot[];
  const slot3 = slots[3];
  const triptych = [slots[4], slots[5], slots[6]].filter(Boolean) as ResolvedSlot[];
  const slot7 = slots[7];
  const activeLightbox = lightboxIdx !== null ? clickableSlots[lightboxIdx] : null;

  return (
    <section className="hr-gallery" aria-label={title}>
      {/* HEADER ALBUM PUSAKA */}
      <header className="hr-gal-head">
        <div className="hr-gal-ornament" aria-hidden="true">
          <span className="hr-gal-line" />
          <span className="hr-gal-heart-mini">♥</span>
          <span className="hr-gal-line" />
        </div>
        <p className="hr-eyebrow hr-gal-kicker">{kicker}</p>
        <h3 className="hr-script hr-gal-title">{title}</h3>
        <p className="hr-gal-sub">
          {coupleDisplay} · {String(slots.length).padStart(2, "0")} Lembar Kenangan
        </p>
      </header>

      <div className="hr-gal-stack">
        {/* BABAK 1 — FOTO 01: GRAND CAMEO OVAL MEDALLION */}
        {slot0 ? (
          <div className="hr-gal-cameo-wrap">
            <div className="hr-gal-ribbon-bow" aria-hidden="true">
              <svg width="86" height="32" viewBox="0 0 86 32" fill="none">
                <path
                  d="M43 16 C32 4 12 4 14 15 C16 24 31 23 43 16 Z"
                  fill="#6e1119"
                  stroke="#ebdec8"
                  strokeWidth="1.2"
                />
                <path
                  d="M43 16 C54 4 74 4 72 15 C70 24 55 23 43 16 Z"
                  fill="#6e1119"
                  stroke="#ebdec8"
                  strokeWidth="1.2"
                />
                <path
                  d="M39 18 L28 30 M47 18 L58 30"
                  stroke="#6e1119"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx="43" cy="16" r="5" fill="#851822" stroke="#f7efe3" strokeWidth="1.4" />
              </svg>
            </div>
            <button
              type="button"
              className={`hr-gal-cameo-btn${slot0.url ? " is-clickable" : ""}`}
              onClick={() => slot0.url && openLightboxBySlotIndex(slot0.index)}
              disabled={!slot0.url}
              aria-label={slot0.url ? `Lihat foto I: ${slot0.caption}` : slot0.caption}
            >
              <div className="hr-gal-cameo-outer">
                <div className="hr-gal-cameo-inner">
                  {slot0.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={slot0.url} alt={slot0.caption} className="hr-gal-img" />
                  ) : (
                    <VintagePlaceholder roman={slot0.roman} label={slot0.fallbackLabel} />
                  )}
                </div>
              </div>
              <span className="hr-gal-cameo-plaque">
                <strong>{slot0.roman}</strong> · {slot0.caption}
              </span>
            </button>
          </div>
        ) : null}

        {/* BABAK 2 — FOTO 02 & 03: TWIN WAX-PINNED POLAROID LETTERS */}
        {pairPolaroids.length > 0 ? (
          <div
            className={`hr-gal-polaroid-pair${pairPolaroids.length === 1 ? " is-single" : ""}`}
          >
            {pairPolaroids.map((slot, i) => (
              <button
                key={slot.index}
                type="button"
                className={`hr-gal-polaroid ${i === 0 ? "is-tilt-left" : "is-tilt-right"}${slot.url ? " is-clickable" : ""}`}
                onClick={() => slot.url && openLightboxBySlotIndex(slot.index)}
                disabled={!slot.url}
                aria-label={slot.url ? `Lihat foto ${slot.roman}: ${slot.caption}` : slot.caption}
              >
                <span className="hr-gal-wax-pin" aria-hidden="true">
                  ♥
                </span>
                <div className="hr-gal-polaroid-photo">
                  {slot.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={slot.url} alt={slot.caption} className="hr-gal-img" />
                  ) : (
                    <VintagePlaceholder
                      roman={slot.roman}
                      label={slot.fallbackLabel}
                      compact
                    />
                  )}
                </div>
                <div className="hr-gal-polaroid-foot">
                  <span className="hr-gal-roman-chip">{slot.roman}</span>
                  <span className="hr-gal-polaroid-caption">{slot.caption}</span>
                </div>
              </button>
            ))}
          </div>
        ) : null}

        {/* BABAK 3 — FOTO 04: VINTAGE LOVE POSTAGE STAMP PANORAMA */}
        {slot3 ? (
          <button
            type="button"
            className={`hr-gal-stamp-card${slot3.url ? " is-clickable" : ""}`}
            onClick={() => slot3.url && openLightboxBySlotIndex(slot3.index)}
            disabled={!slot3.url}
            aria-label={slot3.url ? `Lihat foto ${slot3.roman}: ${slot3.caption}` : slot3.caption}
          >
            <div className="hr-gal-stamp-frame">
              <div className="hr-gal-stamp-photo">
                {slot3.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot3.url} alt={slot3.caption} className="hr-gal-img" />
                ) : (
                  <VintagePlaceholder roman={slot3.roman} label={slot3.fallbackLabel} />
                )}
              </div>
              <div className="hr-gal-stamp-meta">
                <span className="hr-gal-stamp-caption">
                  <em>{slot3.roman}</em> — {slot3.caption}
                </span>
                <span className="hr-gal-postmark" aria-hidden="true">
                  ♥ POST · {weddingYear}
                </span>
              </div>
            </div>
          </button>
        ) : null}

        {/* BABAK 4 — FOTO 05, 06 & 07: TRIPTYCH ARCH + CENTER HEART LOCKET */}
        {triptych.length > 0 ? (
          <div className={`hr-gal-triptych count-${triptych.length}`}>
            {triptych.map((slot, idx) => {
              const isHeartCenter =
                (triptych.length === 3 && idx === 1) ||
                (triptych.length === 2 && idx === 1) ||
                triptych.length === 1;

              if (isHeartCenter) {
                return (
                  <HeartLocketSlot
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
                  className={`hr-gal-arch-card${slot.url ? " is-clickable" : ""}`}
                  onClick={() => slot.url && openLightboxBySlotIndex(slot.index)}
                  disabled={!slot.url}
                  aria-label={
                    slot.url ? `Lihat foto ${slot.roman}: ${slot.caption}` : slot.caption
                  }
                >
                  <span className="hr-gal-arch-dot" aria-hidden="true" />
                  <div className="hr-gal-arch-photo">
                    {slot.url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={slot.url} alt={slot.caption} className="hr-gal-img" />
                    ) : (
                      <VintagePlaceholder
                        roman={slot.roman}
                        label={slot.fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                  <span className="hr-gal-arch-caption">
                    <em>{slot.roman}</em> · {slot.caption}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* BABAK 5 — FOTO 08: ANTIQUE PHOTO-CORNER KEEPSAKE CLOSING CARD */}
        {slot7 ? (
          <button
            type="button"
            className={`hr-gal-closing-card${slot7.url ? " is-clickable" : ""}`}
            onClick={() => slot7.url && openLightboxBySlotIndex(slot7.index)}
            disabled={!slot7.url}
            aria-label={slot7.url ? `Lihat foto ${slot7.roman}: ${slot7.caption}` : slot7.caption}
          >
            <div className="hr-gal-closing-mat">
              <span className="hr-gal-corner hr-gal-corner-tl" aria-hidden="true" />
              <span className="hr-gal-corner hr-gal-corner-tr" aria-hidden="true" />
              <span className="hr-gal-corner hr-gal-corner-bl" aria-hidden="true" />
              <span className="hr-gal-corner hr-gal-corner-br" aria-hidden="true" />
              <div className="hr-gal-closing-photo">
                {slot7.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={slot7.url} alt={slot7.caption} className="hr-gal-img" />
                ) : (
                  <VintagePlaceholder roman={slot7.roman} label={slot7.fallbackLabel} />
                )}
              </div>
            </div>
            <div className="hr-gal-closing-foot">
              <span className="hr-gal-closing-roman">{slot7.roman}</span>
              <span className="hr-gal-closing-caption">{slot7.caption}</span>
              <span className="hr-gal-closing-heart" aria-hidden="true">
                ♥
              </span>
            </div>
          </button>
        ) : null}
      </div>

      {/* HEIRLOOM LIGHTBOX MODAL */}
      {activeLightbox ? (
        <div
          className="hr-gal-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${activeLightbox.roman}: ${activeLightbox.caption}`}
          onClick={() => setLightboxIdx(null)}
        >
          <div className="hr-gal-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="hr-gal-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Tutup galeri"
            >
              ×
            </button>
            <div className="hr-gal-lightbox-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightbox.url}
                alt={activeLightbox.caption}
                className="hr-gal-lightbox-img"
              />
            </div>
            <div className="hr-gal-lightbox-bar">
              <div>
                <span className="hr-gal-lightbox-num">
                  {activeLightbox.roman} · {(lightboxIdx ?? 0) + 1} / {clickableSlots.length}
                </span>
                <p className="hr-gal-lightbox-caption">{activeLightbox.caption}</p>
              </div>
              {clickableSlots.length > 1 ? (
                <div className="hr-gal-lightbox-nav">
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
    </section>
  );
}
