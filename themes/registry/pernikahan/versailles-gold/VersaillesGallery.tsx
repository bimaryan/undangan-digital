"use client";

import React, { useEffect, useId, useMemo, useState } from "react";

export type VersaillesGalleryItem = {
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
  "Elegansi Awal",
  "Pesona Beludru",
  "Cermin Istana",
  "Janji Keemasan",
  "Malam Bertabur Cahaya",
  "Mahkota Kasih",
  "Potret Abadi",
  "Galerie des Glaces",
] as const;

type VersaillesGalleryProps = {
  items: VersaillesGalleryItem[];
  coupleDisplay?: string;
  weddingYear?: string;
  maxSlots?: number;
  previewMode?: boolean;
};

function BaroquePlaceholder({
  roman,
  label,
  compact = false,
}: {
  roman: string;
  label: string;
  compact?: boolean;
}) {
  return (
    <div className={`vg-gal-placeholder${compact ? " is-compact" : ""}`}>
      <svg
        width={compact ? 16 : 22}
        height={compact ? 16 : 22}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        aria-hidden="true"
      >
        <path d="M4 17h16l-1.5-9-4.5 3.5L12 5.5l-2 6L5.5 8 4 17Z" />
        <path d="M5 20h14" opacity="0.7" />
      </svg>
      <span className="vg-gal-placeholder-roman">{roman}</span>
      <span className="vg-gal-placeholder-label">{label}</span>
    </div>
  );
}

/**
 * Bingkai Cartouche Baroque dengan 4 sudut berlekuk ke dalam (SVG clipPath).
 */
function CartouchePortraitCard({
  slot,
  onOpen,
}: {
  slot: ResolvedSlot;
  onOpen: (index: number) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `vg-cartouche-clip-${uid}`;
  const hasImage = Boolean(slot.url);

  // Bentuk cartouche Eropa dengan lekuk cekung di 4 sudut
  const outerPath =
    "M 26 8 L 154 8 A 18 18 0 0 0 172 26 L 172 194 A 18 18 0 0 0 154 212 L 26 212 A 18 18 0 0 0 8 194 L 8 26 A 18 18 0 0 0 26 8 Z";
  const innerPath =
    "M 30 14 L 150 14 A 16 16 0 0 0 166 30 L 166 190 A 16 16 0 0 0 150 206 L 30 206 A 16 16 0 0 0 14 190 L 14 30 A 16 16 0 0 0 30 14 Z";

  return (
    <button
      type="button"
      className={`vg-gal-cartouche-card${hasImage ? " is-clickable" : ""}`}
      onClick={() => hasImage && onOpen(slot.index)}
      disabled={!hasImage}
      aria-label={hasImage ? `Lihat foto ${slot.roman}: ${slot.caption}` : slot.caption}
    >
      <svg
        viewBox="0 0 180 220"
        className="vg-gal-cartouche-svg"
        role="img"
        aria-label={slot.caption}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={innerPath} />
          </clipPath>
          <linearGradient id={`${clipId}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5de9b" />
            <stop offset="50%" stopColor="#d9b258" />
            <stop offset="100%" stopColor="#9e782e" />
          </linearGradient>
          <linearGradient id={`${clipId}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#262830" />
            <stop offset="100%" stopColor="#121317" />
          </linearGradient>
        </defs>

        <path d={outerPath} fill="#141519" stroke={`url(#${clipId}-gold)`} strokeWidth="2.2" />
        <path d={innerPath} fill={`url(#${clipId}-bg)`} />

        {hasImage ? (
          <image
            href={slot.url}
            x="12"
            y="12"
            width="156"
            height="196"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
        ) : (
          <g fill="#f5de9b" opacity="0.82">
            <text
              x="90"
              y="106"
              textAnchor="middle"
              fontSize="15"
              fontWeight="700"
              letterSpacing="2.4"
              fontFamily="Cinzel, Georgia, serif"
            >
              {slot.roman}
            </text>
            <text
              x="90"
              y="126"
              textAnchor="middle"
              fontSize="12"
              fontStyle="italic"
              fill="#e2cfa0"
              fontFamily="Cormorant Garamond, Georgia, serif"
            >
              {slot.fallbackLabel}
            </text>
          </g>
        )}

        <path d={innerPath} fill="none" stroke="rgba(245, 222, 155, 0.72)" strokeWidth="1.2" />
        {/* 4 permata kecil di tiap sudut cartouche */}
        <circle cx="15" cy="15" r="2.2" fill="#f5de9b" />
        <circle cx="165" cy="15" r="2.2" fill="#f5de9b" />
        <circle cx="15" cy="205" r="2.2" fill="#f5de9b" />
        <circle cx="165" cy="205" r="2.2" fill="#f5de9b" />
      </svg>

      {/* Plakat Kuningan Museum */}
      <div className="vg-gal-brass-plaque">
        <span className="vg-gal-plaque-roman">{slot.roman}</span>
        <span className="vg-gal-plaque-cap">{slot.caption}</span>
      </div>
    </button>
  );
}

export function VersaillesGallery({
  items,
  coupleDisplay = "Mempelai",
  weddingYear = "2026",
  maxSlots = 8,
  previewMode = false,
}: VersaillesGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const slots = useMemo<ResolvedSlot[]>(() => {
    const count = Math.max(1, Math.min(8, maxSlots));
    const full = Array.from({ length: count }, (_, idx) => {
      const raw = items[idx];
      const fallbackLabel = DEFAULT_CAPTIONS[idx] || `Karya ${idx + 1}`;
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

  const salonTrio = [slots[0], slots[1], slots[2]].filter(Boolean) as ResolvedSlot[];
  const cartouchePair = [slots[3], slots[4]].filter(Boolean) as ResolvedSlot[];
  const royalDuo = [slots[5], slots[6]].filter(Boolean) as ResolvedSlot[];
  const hallOfMirrors = slots[7];
  const activeLightbox = lightboxIdx !== null ? clickableSlots[lightboxIdx] : null;

  return (
    <div className="vg-gallery">
      <div className="vg-gal-subbar" aria-hidden="true">
        <span className="vg-gal-subline" />
        <span>
          SALON DE VERSAILLES · {String(slots.length).padStart(2, "0")} PORTRAITS · {weddingYear}
        </span>
        <span className="vg-gal-subline" />
      </div>

      <div className="vg-gal-stack">
        {/* BABAK 1 — FOTO 01, 02 & 03: ASYMMETRIC SALON WALL (2 MINIATUR KIRI + GRAND BAROQUE MIRROR KANAN) */}
        {salonTrio.length > 0 ? (
          <div className={`vg-gal-salon count-${salonTrio.length}`}>
            {/* KOLOM KIRI: FOTO 01 (OVAL MINIATUR) & FOTO 02 (BEVELED MUSEUM PORTRAIT) */}
            {salonTrio.length >= 2 ? (
              <div className="vg-gal-salon-left">
                {salonTrio[0] ? (
                  <button
                    type="button"
                    className={`vg-gal-mini-oval${salonTrio[0].url ? " is-clickable" : ""}`}
                    onClick={() => salonTrio[0].url && openLightboxBySlotIndex(salonTrio[0].index)}
                    disabled={!salonTrio[0].url}
                    aria-label={
                      salonTrio[0].url
                        ? `Lihat foto ${salonTrio[0].roman}: ${salonTrio[0].caption}`
                        : salonTrio[0].caption
                    }
                  >
                    <div className="vg-gal-mini-oval-frame">
                      <div className="vg-gal-mini-oval-photo">
                        {salonTrio[0].url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={salonTrio[0].url}
                            alt={salonTrio[0].caption}
                            className="vg-gal-img"
                          />
                        ) : (
                          <BaroquePlaceholder
                            roman={salonTrio[0].roman}
                            label={salonTrio[0].fallbackLabel}
                            compact
                          />
                        )}
                      </div>
                    </div>
                    <span className="vg-gal-mini-plaque">
                      <em>{salonTrio[0].roman}</em> · {salonTrio[0].caption}
                    </span>
                  </button>
                ) : null}

                {salonTrio[1] ? (
                  <button
                    type="button"
                    className={`vg-gal-bevel-card${salonTrio[1].url ? " is-clickable" : ""}`}
                    onClick={() => salonTrio[1].url && openLightboxBySlotIndex(salonTrio[1].index)}
                    disabled={!salonTrio[1].url}
                    aria-label={
                      salonTrio[1].url
                        ? `Lihat foto ${salonTrio[1].roman}: ${salonTrio[1].caption}`
                        : salonTrio[1].caption
                    }
                  >
                    <div className="vg-gal-bevel-photo">
                      {salonTrio[1].url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={salonTrio[1].url}
                          alt={salonTrio[1].caption}
                          className="vg-gal-img"
                        />
                      ) : (
                        <BaroquePlaceholder
                          roman={salonTrio[1].roman}
                          label={salonTrio[1].fallbackLabel}
                          compact
                        />
                      )}
                    </div>
                    <span className="vg-gal-mini-plaque">
                      <em>{salonTrio[1].roman}</em> · {salonTrio[1].caption}
                    </span>
                  </button>
                ) : null}
              </div>
            ) : null}

            {/* KOLOM KANAN: FOTO 03 (GRAND BAROQUE MIRROR — atau slot tunggal bila hanya 1 foto) */}
            {(salonTrio[2] || (salonTrio.length === 1 ? salonTrio[0] : null)) ? (
              (() => {
                const mirrorSlot = salonTrio[2] || salonTrio[0];
                return (
                  <button
                    type="button"
                    className={`vg-gal-mirror-card${mirrorSlot.url ? " is-clickable" : ""}`}
                    onClick={() => mirrorSlot.url && openLightboxBySlotIndex(mirrorSlot.index)}
                    disabled={!mirrorSlot.url}
                    aria-label={
                      mirrorSlot.url
                        ? `Lihat foto ${mirrorSlot.roman}: ${mirrorSlot.caption}`
                        : mirrorSlot.caption
                    }
                  >
                    <div className="vg-gal-mirror-crest" aria-hidden="true">
                      <svg width="82" height="22" viewBox="0 0 82 22" fill="none">
                        <path
                          d="M6 19 C22 19 30 6 41 3 C52 6 60 19 76 19"
                          stroke="#d9b258"
                          strokeWidth="1.5"
                          fill="rgba(217, 178, 88, 0.16)"
                        />
                        <circle cx="41" cy="5" r="3" fill="#f5de9b" />
                        <circle cx="24" cy="14" r="1.8" fill="#d9b258" />
                        <circle cx="58" cy="14" r="1.8" fill="#d9b258" />
                      </svg>
                    </div>
                    <div className="vg-gal-mirror-outer">
                      <div className="vg-gal-mirror-photo">
                        {mirrorSlot.url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={mirrorSlot.url}
                            alt={mirrorSlot.caption}
                            className="vg-gal-img"
                          />
                        ) : (
                          <BaroquePlaceholder
                            roman={mirrorSlot.roman}
                            label={mirrorSlot.fallbackLabel}
                          />
                        )}
                      </div>
                      <div className="vg-gal-brass-plaque is-compact">
                        <span className="vg-gal-plaque-roman">{mirrorSlot.roman}</span>
                        <span className="vg-gal-plaque-cap">{mirrorSlot.caption}</span>
                      </div>
                    </div>
                  </button>
                );
              })()
            ) : null}
          </div>
        ) : null}

        {/* BABAK 2 — FOTO 04 & 05: TWIN BAROQUE CARTOUCHE PORTRAITS */}
        {cartouchePair.length > 0 ? (
          <div className={`vg-gal-cartouche-pair count-${cartouchePair.length}`}>
            {cartouchePair.map((slot) => (
              <CartouchePortraitCard
                key={slot.index}
                slot={slot}
                onOpen={openLightboxBySlotIndex}
              />
            ))}
          </div>
        ) : null}

        {/* BABAK 3 — FOTO 06 & 07: ROYAL CREST LAUREL OVAL + GILT ROSETTE GALLERY FRAME */}
        {royalDuo.length > 0 ? (
          <div className={`vg-gal-royal-duo count-${royalDuo.length}`}>
            {royalDuo[0] ? (
              <button
                type="button"
                className={`vg-gal-crest-oval${royalDuo[0].url ? " is-clickable" : ""}`}
                onClick={() => royalDuo[0].url && openLightboxBySlotIndex(royalDuo[0].index)}
                disabled={!royalDuo[0].url}
                aria-label={
                  royalDuo[0].url
                    ? `Lihat foto ${royalDuo[0].roman}: ${royalDuo[0].caption}`
                    : royalDuo[0].caption
                }
              >
                <div className="vg-gal-crest-ring">
                  <div className="vg-gal-crest-photo">
                    {royalDuo[0].url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={royalDuo[0].url}
                        alt={royalDuo[0].caption}
                        className="vg-gal-img"
                      />
                    ) : (
                      <BaroquePlaceholder
                        roman={royalDuo[0].roman}
                        label={royalDuo[0].fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                </div>
                <div className="vg-gal-brass-plaque is-compact">
                  <span className="vg-gal-plaque-roman">{royalDuo[0].roman}</span>
                  <span className="vg-gal-plaque-cap">{royalDuo[0].caption}</span>
                </div>
              </button>
            ) : null}

            {royalDuo[1] ? (
              <button
                type="button"
                className={`vg-gal-rosette-card${royalDuo[1].url ? " is-clickable" : ""}`}
                onClick={() => royalDuo[1].url && openLightboxBySlotIndex(royalDuo[1].index)}
                disabled={!royalDuo[1].url}
                aria-label={
                  royalDuo[1].url
                    ? `Lihat foto ${royalDuo[1].roman}: ${royalDuo[1].caption}`
                    : royalDuo[1].caption
                }
              >
                <span className="vg-gal-rosette tl" aria-hidden="true">
                  ✦
                </span>
                <span className="vg-gal-rosette tr" aria-hidden="true">
                  ✦
                </span>
                <span className="vg-gal-rosette bl" aria-hidden="true">
                  ✦
                </span>
                <span className="vg-gal-rosette br" aria-hidden="true">
                  ✦
                </span>
                <div className="vg-gal-rosette-photo">
                  {royalDuo[1].url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={royalDuo[1].url}
                      alt={royalDuo[1].caption}
                      className="vg-gal-img"
                    />
                  ) : (
                    <BaroquePlaceholder
                      roman={royalDuo[1].roman}
                      label={royalDuo[1].fallbackLabel}
                      compact
                    />
                  )}
                </div>
                <div className="vg-gal-brass-plaque is-compact">
                  <span className="vg-gal-plaque-roman">{royalDuo[1].roman}</span>
                  <span className="vg-gal-plaque-cap">{royalDuo[1].caption}</span>
                </div>
              </button>
            ) : null}
          </div>
        ) : null}

        {/* BABAK 4 — FOTO 08: GALERIE DES GLACES GRAND PANORAMA FINALE */}
        {hallOfMirrors ? (
          <button
            type="button"
            className={`vg-gal-grand-finale${hallOfMirrors.url ? " is-clickable" : ""}`}
            onClick={() =>
              hallOfMirrors.url && openLightboxBySlotIndex(hallOfMirrors.index)
            }
            disabled={!hallOfMirrors.url}
            aria-label={
              hallOfMirrors.url
                ? `Lihat foto ${hallOfMirrors.roman}: ${hallOfMirrors.caption}`
                : hallOfMirrors.caption
            }
          >
            <div className="vg-gal-grand-molding">
              <div className="vg-gal-grand-photo">
                {hallOfMirrors.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={hallOfMirrors.url}
                    alt={hallOfMirrors.caption}
                    className="vg-gal-img"
                  />
                ) : (
                  <BaroquePlaceholder
                    roman={hallOfMirrors.roman}
                    label={hallOfMirrors.fallbackLabel}
                  />
                )}
              </div>
              <div className="vg-gal-grand-foot">
                <div className="vg-gal-brass-plaque is-wide">
                  <span className="vg-gal-plaque-roman">{hallOfMirrors.roman}</span>
                  <span className="vg-gal-plaque-cap">{hallOfMirrors.caption}</span>
                </div>
                <span className="vg-gal-grand-script">{coupleDisplay}</span>
              </div>
            </div>
          </button>
        ) : null}
      </div>

      {/* VERSAILLES 24K GOLD LIGHTBOX */}
      {activeLightbox ? (
        <div
          className="vg-gal-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${activeLightbox.roman}: ${activeLightbox.caption}`}
          onClick={() => setLightboxIdx(null)}
        >
          <div className="vg-gal-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="vg-gal-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Tutup galeri"
            >
              ×
            </button>
            <div className="vg-gal-lightbox-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightbox.url}
                alt={activeLightbox.caption}
                className="vg-gal-lightbox-img"
              />
            </div>
            <div className="vg-gal-lightbox-bar">
              <div>
                <span className="vg-gal-lightbox-num">
                  ♛ {activeLightbox.roman} · {(lightboxIdx ?? 0) + 1} / {clickableSlots.length}
                </span>
                <p className="vg-gal-lightbox-caption">{activeLightbox.caption}</p>
              </div>
              {clickableSlots.length > 1 ? (
                <div className="vg-gal-lightbox-nav">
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
