"use client";

import React, { useEffect, useId, useMemo, useState } from "react";

export type CelestialGalleryItem = {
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
  "Rasi Pertama",
  "Kubah Samudra",
  "Gelombang Emas",
  "Mutiara Kasih",
  "Perisai Janji",
  "Cahaya Bintang",
  "Alunan Ombak",
  "Abadi di Cakrawala",
] as const;

type CelestialTideGalleryProps = {
  items: CelestialGalleryItem[];
  coupleDisplay?: string;
  weddingYear?: string;
  maxSlots?: number;
  previewMode?: boolean;
};

function CelestialPlaceholder({
  num,
  label,
  light = false,
  compact = false,
}: {
  num: string;
  label: string;
  light?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={`ct-gal-placeholder${light ? " is-light" : ""}${compact ? " is-compact" : ""}`}
    >
      <svg
        width={compact ? 16 : 22}
        height={compact ? 16 : 22}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        aria-hidden="true"
      >
        <path d="M12 2.5 13.7 8.8 20 10.5 13.7 12.2 12 18.5 10.3 12.2 4 10.5 10.3 8.8 12 2.5Z" />
        <path d="M4 20c2.5-1.5 5-1.5 8 0s5.5 1.5 8 0" opacity="0.6" />
      </svg>
      <span className="ct-gal-placeholder-num">✦ {num}</span>
      <span className="ct-gal-placeholder-label">{label}</span>
    </div>
  );
}

/**
 * Bingkai Perisai Kerajaan (Shield Crest Frame via SVG clipPath).
 */
function ShieldCrestPhotoSlot({
  slot,
  onOpen,
}: {
  slot: ResolvedSlot;
  onOpen: (index: number) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `ct-shield-clip-${uid}`;
  const hasImage = Boolean(slot.url);

  const outerShield =
    "M 24 10 Q 90 2 156 10 Q 168 12 168 26 L 168 134 Q 168 182 90 212 Q 12 182 12 134 L 12 26 Q 12 12 24 10 Z";
  const innerShield =
    "M 29 17 Q 90 10 151 17 Q 160 18 160 30 L 160 132 Q 160 174 90 203 Q 20 174 20 132 L 20 30 Q 20 18 29 17 Z";

  return (
    <button
      type="button"
      className={`ct-gal-shield-card${hasImage ? " is-clickable" : ""}`}
      onClick={() => hasImage && onOpen(slot.index)}
      disabled={!hasImage}
      aria-label={hasImage ? `Lihat foto ${slot.num}: ${slot.caption}` : slot.caption}
    >
      <svg
        viewBox="0 0 180 220"
        className="ct-gal-shield-svg"
        role="img"
        aria-label={slot.caption}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={innerShield} />
          </clipPath>
          <linearGradient id={`${clipId}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5de9b" />
            <stop offset="50%" stopColor="#d8b262" />
            <stop offset="100%" stopColor="#9c7830" />
          </linearGradient>
          <linearGradient id={`${clipId}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e3858" />
            <stop offset="100%" stopColor="#0f2036" />
          </linearGradient>
        </defs>

        <path d={outerShield} fill="#12243b" stroke={`url(#${clipId}-gold)`} strokeWidth="2.1" />
        <path d={innerShield} fill={`url(#${clipId}-bg)`} />

        {hasImage ? (
          <image
            href={slot.url}
            x="16"
            y="12"
            width="148"
            height="196"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
        ) : (
          <g fill="#f3d997" opacity="0.86">
            <text
              x="90"
              y="102"
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="700"
              letterSpacing="2.2"
              fontFamily="Cinzel, Georgia, serif"
            >
              ✦ {slot.num}
            </text>
            <text
              x="90"
              y="122"
              textAnchor="middle"
              fontSize="12.5"
              fontStyle="italic"
              fill="#e4ecf7"
              fontFamily="Cormorant Garamond, Georgia, serif"
            >
              {slot.fallbackLabel}
            </text>
          </g>
        )}

        <path d={innerShield} fill="none" stroke="rgba(243, 217, 151, 0.7)" strokeWidth="1.15" />
        {/* Aksen butiran mutiara di puncak & dasar perisai */}
        <circle cx="90" cy="8" r="3" fill="#faf9f5" stroke="#d8b262" strokeWidth="0.8" />
        <circle cx="90" cy="210" r="2.6" fill="#faf9f5" stroke="#d8b262" strokeWidth="0.8" />
      </svg>
      <span className="ct-gal-mini-cap">
        <em>{slot.num}</em> · {slot.caption}
      </span>
    </button>
  );
}

export function CelestialTideGallery({
  items,
  coupleDisplay = "Mempelai",
  weddingYear = "2026",
  maxSlots = 8,
  previewMode = false,
}: CelestialTideGalleryProps) {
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

  const vellumArchPair = [slots[0], slots[1]].filter(Boolean) as ResolvedSlot[];
  const tidePanorama = slots[2];
  const pearlShieldPair = [slots[3], slots[4]].filter(Boolean) as ResolvedSlot[];
  const portholeTrio = [slots[5], slots[6], slots[7]].filter(Boolean) as ResolvedSlot[];
  const activeLightbox = lightboxIdx !== null ? clickableSlots[lightboxIdx] : null;

  return (
    <div className="ct-gallery">
      <div className="ct-gal-subbar" aria-hidden="true">
        <span className="ct-gal-subline" />
        <span>
          CELESTIAL ATLAS · {String(slots.length).padStart(2, "0")} FRAMES · {weddingYear}
        </span>
        <span className="ct-gal-subline" />
      </div>

      <div className="ct-gal-stack">
        {/* BABAK 1 — FOTO 01 & 02: VELLUM CONSTELLATION EYELET TAG + IVORY ARCH CARD */}
        {vellumArchPair.length > 0 ? (
          <div className={`ct-gal-pair count-${vellumArchPair.length}`}>
            {vellumArchPair[0] ? (
              <button
                type="button"
                className={`ct-gal-vellum-tag${vellumArchPair[0].url ? " is-clickable" : ""}`}
                onClick={() =>
                  vellumArchPair[0].url && openLightboxBySlotIndex(vellumArchPair[0].index)
                }
                disabled={!vellumArchPair[0].url}
                aria-label={
                  vellumArchPair[0].url
                    ? `Lihat foto ${vellumArchPair[0].num}: ${vellumArchPair[0].caption}`
                    : vellumArchPair[0].caption
                }
              >
                <span className="ct-gal-eyelet" aria-hidden="true" />
                <div className="ct-gal-vellum-photo">
                  {vellumArchPair[0].url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={vellumArchPair[0].url}
                      alt={vellumArchPair[0].caption}
                      className="ct-gal-img"
                    />
                  ) : (
                    <CelestialPlaceholder
                      num={vellumArchPair[0].num}
                      label={vellumArchPair[0].fallbackLabel}
                      compact
                    />
                  )}
                </div>
                <div className="ct-gal-vellum-wave" aria-hidden="true">
                  <svg viewBox="0 0 120 14" width="100%" height="12" fill="none">
                    <path
                      d="M2 8 Q20 2 40 8 T80 8 T118 8"
                      stroke="#d8b262"
                      strokeWidth="1.1"
                    />
                  </svg>
                </div>
                <span className="ct-gal-mini-cap">
                  <em>{vellumArchPair[0].num}</em> · {vellumArchPair[0].caption}
                </span>
              </button>
            ) : null}

            {vellumArchPair[1] ? (
              <button
                type="button"
                className={`ct-gal-ivory-arch${vellumArchPair[1].url ? " is-clickable" : ""}`}
                onClick={() =>
                  vellumArchPair[1].url && openLightboxBySlotIndex(vellumArchPair[1].index)
                }
                disabled={!vellumArchPair[1].url}
                aria-label={
                  vellumArchPair[1].url
                    ? `Lihat foto ${vellumArchPair[1].num}: ${vellumArchPair[1].caption}`
                    : vellumArchPair[1].caption
                }
              >
                <div className="ct-gal-ivory-arch-photo">
                  {vellumArchPair[1].url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={vellumArchPair[1].url}
                      alt={vellumArchPair[1].caption}
                      className="ct-gal-img"
                    />
                  ) : (
                    <CelestialPlaceholder
                      num={vellumArchPair[1].num}
                      label={vellumArchPair[1].fallbackLabel}
                      light
                      compact
                    />
                  )}
                </div>
                <span className="ct-gal-ivory-cap">
                  <em>{vellumArchPair[1].num}</em> · {vellumArchPair[1].caption}
                </span>
              </button>
            ) : null}
          </div>
        ) : null}

        {/* BABAK 2 — FOTO 03: GOLD-GILDED OCEAN TIDE PANORAMA */}
        {tidePanorama ? (
          <button
            type="button"
            className={`ct-gal-gilded-pano${tidePanorama.url ? " is-clickable" : ""}`}
            onClick={() => tidePanorama.url && openLightboxBySlotIndex(tidePanorama.index)}
            disabled={!tidePanorama.url}
            aria-label={
              tidePanorama.url
                ? `Lihat foto ${tidePanorama.num}: ${tidePanorama.caption}`
                : tidePanorama.caption
            }
          >
            <div className="ct-gal-gilded-photo">
              {tidePanorama.url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={tidePanorama.url} alt={tidePanorama.caption} className="ct-gal-img" />
              ) : (
                <CelestialPlaceholder
                  num={tidePanorama.num}
                  label={tidePanorama.fallbackLabel}
                />
              )}
              <span className="ct-gal-pano-badge">
                ✦ {tidePanorama.num} · {tidePanorama.caption}
              </span>
            </div>
          </button>
        ) : null}

        {/* BABAK 3 — FOTO 04 & 05: PEARL-STUDDED NAVY CANVAS + CORAL SHIELD CREST */}
        {pearlShieldPair.length > 0 ? (
          <div className={`ct-gal-pearl-row count-${pearlShieldPair.length}`}>
            {pearlShieldPair[0] ? (
              <button
                type="button"
                className={`ct-gal-pearl-card${pearlShieldPair[0].url ? " is-clickable" : ""}`}
                onClick={() =>
                  pearlShieldPair[0].url && openLightboxBySlotIndex(pearlShieldPair[0].index)
                }
                disabled={!pearlShieldPair[0].url}
                aria-label={
                  pearlShieldPair[0].url
                    ? `Lihat foto ${pearlShieldPair[0].num}: ${pearlShieldPair[0].caption}`
                    : pearlShieldPair[0].caption
                }
              >
                <span className="ct-gal-pearl tl" aria-hidden="true" />
                <span className="ct-gal-pearl tr" aria-hidden="true" />
                <span className="ct-gal-pearl bl" aria-hidden="true" />
                <span className="ct-gal-pearl br" aria-hidden="true" />
                <div className="ct-gal-pearl-photo">
                  {pearlShieldPair[0].url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={pearlShieldPair[0].url}
                      alt={pearlShieldPair[0].caption}
                      className="ct-gal-img"
                    />
                  ) : (
                    <CelestialPlaceholder
                      num={pearlShieldPair[0].num}
                      label={pearlShieldPair[0].fallbackLabel}
                      compact
                    />
                  )}
                </div>
                <span className="ct-gal-mini-cap">
                  <em>{pearlShieldPair[0].num}</em> · {pearlShieldPair[0].caption}
                </span>
              </button>
            ) : null}

            {pearlShieldPair[1] ? (
              <ShieldCrestPhotoSlot
                slot={pearlShieldPair[1]}
                onOpen={openLightboxBySlotIndex}
              />
            ) : null}
          </div>
        ) : null}

        {/* BABAK 4 — FOTO 06, 07 & 08: TWIN PORTHOLE MEDALLIONS + DECKLE GIFT-TAG FINALE */}
        {portholeTrio.length > 0 ? (
          <div className="ct-gal-trio-wrap">
            <div className={`ct-gal-trio count-${portholeTrio.length}`}>
              {portholeTrio.map((slot, idx) => {
                const isGiftTag = portholeTrio.length === 3 && idx === 2;
                return (
                  <button
                    key={slot.index}
                    type="button"
                    className={`ct-gal-trio-cell ${isGiftTag ? "is-gifttag" : "is-porthole"}${slot.url ? " is-clickable" : ""}`}
                    onClick={() => slot.url && openLightboxBySlotIndex(slot.index)}
                    disabled={!slot.url}
                    aria-label={slot.url ? `Lihat foto ${slot.num}: ${slot.caption}` : slot.caption}
                  >
                    <div className="ct-gal-trio-photo">
                      {slot.url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={slot.url} alt={slot.caption} className="ct-gal-img" />
                      ) : (
                        <CelestialPlaceholder
                          num={slot.num}
                          label={slot.fallbackLabel}
                          light={isGiftTag}
                          compact
                        />
                      )}
                    </div>
                    <span className={isGiftTag ? "ct-gal-ivory-cap" : "ct-gal-mini-cap"}>
                      <em>{slot.num}</em> · {slot.caption}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="ct-gal-trio-sign">
              <span>{coupleDisplay}</span>
            </div>
          </div>
        ) : null}
      </div>

      {/* CELESTIAL TIDE LIGHTBOX */}
      {activeLightbox ? (
        <div
          className="ct-gal-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${activeLightbox.num}: ${activeLightbox.caption}`}
          onClick={() => setLightboxIdx(null)}
        >
          <div className="ct-gal-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="ct-gal-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Tutup galeri"
            >
              ×
            </button>
            <div className="ct-gal-lightbox-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightbox.url}
                alt={activeLightbox.caption}
                className="ct-gal-lightbox-img"
              />
            </div>
            <div className="ct-gal-lightbox-bar">
              <div>
                <span className="ct-gal-lightbox-num">
                  ✦ {activeLightbox.num} · {(lightboxIdx ?? 0) + 1} / {clickableSlots.length}
                </span>
                <p className="ct-gal-lightbox-caption">{activeLightbox.caption}</p>
              </div>
              {clickableSlots.length > 1 ? (
                <div className="ct-gal-lightbox-nav">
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
