"use client";

import React, { useEffect, useId, useMemo, useState } from "react";

export type RoyalAmethystGalleryItem = {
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
  "Pesona Awal",
  "Lembayung Senja",
  "Gulungan Janji",
  "Permata Hati",
  "Karangan Kasih",
  "Kilau Keanggunan",
  "Taman Wisteria",
  "Mahkota Kebahagiaan",
] as const;

type RoyalAmethystGalleryProps = {
  items: RoyalAmethystGalleryItem[];
  kicker?: string;
  title?: string;
  coupleDisplay?: string;
  maxSlots?: number;
  previewMode?: boolean;
};

function AmethystPlaceholder({
  num,
  label,
  compact = false,
}: {
  num: string;
  label: string;
  compact?: boolean;
}) {
  return (
    <div className={`ra-gal-placeholder${compact ? " is-compact" : ""}`}>
      <svg
        width={compact ? 16 : 20}
        height={compact ? 16 : 20}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        aria-hidden="true"
      >
        <path d="M12 2.5 19.5 9.5 12 21.5 4.5 9.5 12 2.5Z" />
        <path d="M4.5 9.5h15M9 9.5 12 2.5l3 7M9 9.5l3 12 3-12" opacity="0.6" />
      </svg>
      <span className="ra-gal-placeholder-num">{num}</span>
      <span className="ra-gal-placeholder-label">{label}</span>
    </div>
  );
}

/**
 * Jendela lengkung runcing bergaya Katedral / Gothic Arch (SVG clipPath).
 */
function CathedralArchCard({
  slot,
  elevated = false,
  onOpen,
}: {
  slot: ResolvedSlot;
  elevated?: boolean;
  onOpen: (index: number) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `ra-gothic-clip-${uid}`;
  const hasImage = Boolean(slot.url);

  return (
    <button
      type="button"
      className={`ra-gal-cathedral${elevated ? " is-elevated" : ""}${hasImage ? " is-clickable" : ""}`}
      onClick={() => hasImage && onOpen(slot.index)}
      disabled={!hasImage}
      aria-label={hasImage ? `Lihat foto ${slot.num}: ${slot.caption}` : slot.caption}
    >
      <svg
        viewBox="0 0 180 236"
        className="ra-gal-cathedral-svg"
        role="img"
        aria-label={slot.caption}
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M 18 220 L 18 102 Q 18 46 90 18 Q 162 46 162 102 L 162 220 Z" />
          </clipPath>
          <linearGradient id={`${clipId}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#efe7f4" />
            <stop offset="100%" stopColor="#dccce6" />
          </linearGradient>
        </defs>

        {/* Puncak permata finial di apex katedral */}
        <path d="M 90 3 L 95 10 L 90 16 L 85 10 Z" fill="#b89352" />

        {/* Bingkai luar emas + perkamen */}
        <path
          d="M 10 228 L 10 100 Q 10 38 90 10 Q 170 38 170 100 L 170 228 Z"
          fill="#fbf7ee"
          stroke="#b89352"
          strokeWidth="1.8"
        />
        {/* Garis dalam tipis ungu amethyst */}
        <path
          d="M 14 224 L 14 101 Q 14 42 90 14 Q 166 42 166 101 L 166 224 Z"
          fill="none"
          stroke="rgba(90, 46, 114, 0.35)"
          strokeWidth="1"
        />

        {/* Latar & Foto terpotong bentuk Gothic Arch */}
        <path
          d="M 18 220 L 18 102 Q 18 46 90 18 Q 162 46 162 102 L 162 220 Z"
          fill={`url(#${clipId}-bg)`}
        />

        {hasImage ? (
          <image
            href={slot.url}
            x="16"
            y="16"
            width="148"
            height="206"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
        ) : (
          <g fill="#5a2e72" opacity="0.72">
            <path
              d="M90 88 L98 97 L90 112 L82 97 Z"
              fill="none"
              stroke="#5a2e72"
              strokeWidth="1.3"
            />
            <text
              x="90"
              y="132"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              letterSpacing="2.2"
              fontFamily="Cormorant Garamond, Georgia, serif"
            >
              {slot.num}
            </text>
            <text
              x="90"
              y="151"
              textAnchor="middle"
              fontSize="12"
              fontStyle="italic"
              fontFamily="Cormorant Garamond, Georgia, serif"
            >
              {slot.fallbackLabel}
            </text>
          </g>
        )}

        {/* Garis pemanis sudut bawah */}
        <path
          d="M 18 220 L 18 102 Q 18 46 90 18 Q 162 46 162 102 L 162 220 Z"
          fill="none"
          stroke="#d8be88"
          strokeWidth="1.2"
        />
      </svg>

      <div className="ra-gal-cathedral-foot">
        <span className="ra-gal-gem-badge">◆ {slot.num}</span>
        <span className="ra-gal-caption-text">{slot.caption}</span>
      </div>
    </button>
  );
}

export function RoyalAmethystGallery({
  items,
  kicker = "Galeri Istana",
  title = "Potret Permata Kasih",
  coupleDisplay = "Mempelai",
  maxSlots = 8,
  previewMode = false,
}: RoyalAmethystGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const slots = useMemo<ResolvedSlot[]>(() => {
    const count = Math.max(1, Math.min(8, maxSlots));
    const full = Array.from({ length: count }, (_, idx) => {
      const raw = items[idx];
      const fallbackLabel = DEFAULT_CAPTIONS[idx] || `Potret ${idx + 1}`;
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

  const twinCathedrals = [slots[0], slots[1]].filter(Boolean) as ResolvedSlot[];
  const scrollSlot = slots[2];
  const showcaseSlots = [slots[3], slots[4], slots[5]].filter(Boolean) as ResolvedSlot[];
  const closingPair = [slots[6], slots[7]].filter(Boolean) as ResolvedSlot[];
  const activeLightbox = lightboxIdx !== null ? clickableSlots[lightboxIdx] : null;

  return (
    <section className="ra-gallery" aria-label={title}>
      {/* HEADER GALERI KERAJAAN AMETHYST */}
      <header className="ra-gal-head">
        <div className="ra-gal-crest" aria-hidden="true">
          <span className="ra-gal-crest-line" />
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2.5 18.5 9.5 12 21.5 5.5 9.5 12 2.5Z"
              fill="rgba(158, 124, 184, 0.2)"
              stroke="#b89352"
              strokeWidth="1.4"
            />
            <path d="M5.5 9.5h13" stroke="#b89352" strokeWidth="1" />
          </svg>
          <span className="ra-gal-crest-line" />
        </div>
        <p className="ra-eyebrow ra-gal-kicker">{kicker}</p>
        <h3 className="ra-script ra-gal-title">{title}</h3>
        <p className="ra-gal-sub">
          {coupleDisplay} · {String(slots.length).padStart(2, "0")} Bingkai Royal Amethyst
        </p>
      </header>

      <div className="ra-gal-stack">
        {/* BABAK 1 — FOTO 01 & 02: TWIN POINTED CATHEDRAL WINDOWS */}
        {twinCathedrals.length > 0 ? (
          <div
            className={`ra-gal-cathedral-pair${twinCathedrals.length === 1 ? " is-single" : ""}`}
          >
            {twinCathedrals.map((slot, idx) => (
              <CathedralArchCard
                key={slot.index}
                slot={slot}
                elevated={idx === 1 && twinCathedrals.length === 2}
                onOpen={openLightboxBySlotIndex}
              />
            ))}
          </div>
        ) : null}

        {/* BABAK 2 — FOTO 03: ROYAL PARCHMENT SCROLL PANORAMA */}
        {scrollSlot ? (
          <button
            type="button"
            className={`ra-gal-scroll-card${scrollSlot.url ? " is-clickable" : ""}`}
            onClick={() => scrollSlot.url && openLightboxBySlotIndex(scrollSlot.index)}
            disabled={!scrollSlot.url}
            aria-label={
              scrollSlot.url ? `Lihat foto ${scrollSlot.num}: ${scrollSlot.caption}` : scrollSlot.caption
            }
          >
            <div className="ra-gal-scroll-wrap">
              <span className="ra-gal-scroll-rod is-left" aria-hidden="true" />
              <div className="ra-gal-scroll-paper">
                <div className="ra-gal-scroll-photo">
                  {scrollSlot.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={scrollSlot.url} alt={scrollSlot.caption} className="ra-gal-img" />
                  ) : (
                    <AmethystPlaceholder
                      num={scrollSlot.num}
                      label={scrollSlot.fallbackLabel}
                    />
                  )}
                </div>
                <div className="ra-gal-scroll-foot">
                  <span className="ra-gal-scroll-ribbon">
                    ◆ {scrollSlot.num} · {scrollSlot.caption}
                  </span>
                </div>
              </div>
              <span className="ra-gal-scroll-rod is-right" aria-hidden="true" />
            </div>
          </button>
        ) : null}

        {/* BABAK 3 — FOTO 04, 05 & 06: OCTAGON GEM HERO + WREATH MEDALLION & CUSHION JEWEL */}
        {showcaseSlots.length > 0 ? (
          <div className={`ra-gal-showcase count-${showcaseSlots.length}`}>
            {/* FOTO 04: OCTAGONAL EMERALD-CUT AMETHYST FRAME */}
            {showcaseSlots[0] ? (
              <button
                type="button"
                className={`ra-gal-octagon-card${showcaseSlots[0].url ? " is-clickable" : ""}`}
                onClick={() =>
                  showcaseSlots[0].url && openLightboxBySlotIndex(showcaseSlots[0].index)
                }
                disabled={!showcaseSlots[0].url}
                aria-label={
                  showcaseSlots[0].url
                    ? `Lihat foto ${showcaseSlots[0].num}: ${showcaseSlots[0].caption}`
                    : showcaseSlots[0].caption
                }
              >
                <div className="ra-gal-octagon-border">
                  <div className="ra-gal-octagon-inner">
                    {showcaseSlots[0].url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={showcaseSlots[0].url}
                        alt={showcaseSlots[0].caption}
                        className="ra-gal-img"
                      />
                    ) : (
                      <AmethystPlaceholder
                        num={showcaseSlots[0].num}
                        label={showcaseSlots[0].fallbackLabel}
                      />
                    )}
                    <span className="ra-gal-float-tag">
                      ◆ {showcaseSlots[0].num} · {showcaseSlots[0].caption}
                    </span>
                  </div>
                </div>
              </button>
            ) : null}

            {/* KOLOM KANAN: FOTO 05 (WREATH MEDALLION) + FOTO 06 (CUSHION JEWEL) */}
            {showcaseSlots.length > 1 ? (
              <div className="ra-gal-showcase-side">
                {showcaseSlots[1] ? (
                  <button
                    type="button"
                    className={`ra-gal-wreath-card${showcaseSlots[1].url ? " is-clickable" : ""}`}
                    onClick={() =>
                      showcaseSlots[1].url && openLightboxBySlotIndex(showcaseSlots[1].index)
                    }
                    disabled={!showcaseSlots[1].url}
                    aria-label={
                      showcaseSlots[1].url
                        ? `Lihat foto ${showcaseSlots[1].num}: ${showcaseSlots[1].caption}`
                        : showcaseSlots[1].caption
                    }
                  >
                    <div className="ra-gal-wreath-ring">
                      <svg
                        viewBox="0 0 140 140"
                        className="ra-gal-wreath-svg"
                        aria-hidden="true"
                      >
                        <circle
                          cx="70"
                          cy="70"
                          r="65"
                          fill="none"
                          stroke="#b89352"
                          strokeWidth="1.2"
                          strokeDasharray="3 3"
                        />
                        <circle
                          cx="70"
                          cy="70"
                          r="60"
                          fill="none"
                          stroke="rgba(158, 124, 184, 0.5)"
                          strokeWidth="1"
                        />
                        <circle cx="70" cy="5" r="3" fill="#b89352" />
                        <circle cx="70" cy="135" r="3" fill="#b89352" />
                        <circle cx="5" cy="70" r="2.5" fill="#9e7cb8" />
                        <circle cx="135" cy="70" r="2.5" fill="#9e7cb8" />
                      </svg>
                      <div className="ra-gal-wreath-photo">
                        {showcaseSlots[1].url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={showcaseSlots[1].url}
                            alt={showcaseSlots[1].caption}
                            className="ra-gal-img"
                          />
                        ) : (
                          <AmethystPlaceholder
                            num={showcaseSlots[1].num}
                            label={showcaseSlots[1].fallbackLabel}
                            compact
                          />
                        )}
                      </div>
                    </div>
                    <span className="ra-gal-mini-caption">
                      <em>{showcaseSlots[1].num}</em> · {showcaseSlots[1].caption}
                    </span>
                  </button>
                ) : null}

                {showcaseSlots[2] ? (
                  <button
                    type="button"
                    className={`ra-gal-cushion-card${showcaseSlots[2].url ? " is-clickable" : ""}`}
                    onClick={() =>
                      showcaseSlots[2].url && openLightboxBySlotIndex(showcaseSlots[2].index)
                    }
                    disabled={!showcaseSlots[2].url}
                    aria-label={
                      showcaseSlots[2].url
                        ? `Lihat foto ${showcaseSlots[2].num}: ${showcaseSlots[2].caption}`
                        : showcaseSlots[2].caption
                    }
                  >
                    <div className="ra-gal-cushion-photo">
                      {showcaseSlots[2].url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={showcaseSlots[2].url}
                          alt={showcaseSlots[2].caption}
                          className="ra-gal-img"
                        />
                      ) : (
                        <AmethystPlaceholder
                          num={showcaseSlots[2].num}
                          label={showcaseSlots[2].fallbackLabel}
                          compact
                        />
                      )}
                      <span className="ra-gal-corner-num">{showcaseSlots[2].num}</span>
                    </div>
                    <span className="ra-gal-mini-caption">{showcaseSlots[2].caption}</span>
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* BABAK 4 — FOTO 07 & 08: BOTANICAL PILL FOLIO & SILK RIBBON FINALE */}
        {closingPair.length > 0 ? (
          <div className={`ra-gal-closing-pair count-${closingPair.length}`}>
            {closingPair[0] ? (
              <button
                type="button"
                className={`ra-gal-pill-card${closingPair[0].url ? " is-clickable" : ""}`}
                onClick={() =>
                  closingPair[0].url && openLightboxBySlotIndex(closingPair[0].index)
                }
                disabled={!closingPair[0].url}
                aria-label={
                  closingPair[0].url
                    ? `Lihat foto ${closingPair[0].num}: ${closingPair[0].caption}`
                    : closingPair[0].caption
                }
              >
                <div className="ra-gal-pill-frame">
                  <div className="ra-gal-pill-photo">
                    {closingPair[0].url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={closingPair[0].url}
                        alt={closingPair[0].caption}
                        className="ra-gal-img"
                      />
                    ) : (
                      <AmethystPlaceholder
                        num={closingPair[0].num}
                        label={closingPair[0].fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                </div>
                <span className="ra-gal-mini-caption">
                  <em>{closingPair[0].num}</em> · {closingPair[0].caption}
                </span>
              </button>
            ) : null}

            {closingPair[1] ? (
              <button
                type="button"
                className={`ra-gal-finale-card${closingPair[1].url ? " is-clickable" : ""}`}
                onClick={() =>
                  closingPair[1].url && openLightboxBySlotIndex(closingPair[1].index)
                }
                disabled={!closingPair[1].url}
                aria-label={
                  closingPair[1].url
                    ? `Lihat foto ${closingPair[1].num}: ${closingPair[1].caption}`
                    : closingPair[1].caption
                }
              >
                <span className="ra-gal-silk-ribbon" aria-hidden="true">
                  ✦ {closingPair[1].num}
                </span>
                <div className="ra-gal-finale-photo">
                  {closingPair[1].url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={closingPair[1].url}
                      alt={closingPair[1].caption}
                      className="ra-gal-img"
                    />
                  ) : (
                    <AmethystPlaceholder
                      num={closingPair[1].num}
                      label={closingPair[1].fallbackLabel}
                      compact
                    />
                  )}
                </div>
                <div className="ra-gal-finale-foot">
                  <span className="ra-gal-finale-caption">{closingPair[1].caption}</span>
                </div>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* ROYAL AMETHYST LIGHTBOX MODAL */}
      {activeLightbox ? (
        <div
          className="ra-gal-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${activeLightbox.num}: ${activeLightbox.caption}`}
          onClick={() => setLightboxIdx(null)}
        >
          <div className="ra-gal-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="ra-gal-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Tutup galeri"
            >
              ×
            </button>
            <div className="ra-gal-lightbox-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightbox.url}
                alt={activeLightbox.caption}
                className="ra-gal-lightbox-img"
              />
            </div>
            <div className="ra-gal-lightbox-bar">
              <div>
                <span className="ra-gal-lightbox-num">
                  ◆ {activeLightbox.num} · {(lightboxIdx ?? 0) + 1} / {clickableSlots.length}
                </span>
                <p className="ra-gal-lightbox-caption">{activeLightbox.caption}</p>
              </div>
              {clickableSlots.length > 1 ? (
                <div className="ra-gal-lightbox-nav">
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
