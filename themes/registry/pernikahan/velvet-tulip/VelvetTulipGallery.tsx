"use client";

import React, { useEffect, useMemo, useState } from "react";

export type VelvetTulipGalleryItem = {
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
  "Kelopak Pertama",
  "Lembut Bersemi",
  "Cahaya Pagi",
  "Senyum Hangat",
  "Genggaman Kasih",
  "Kuncup Bahagia",
  "Janji Suci",
  "Surat Cinta Kita",
] as const;

type VelvetTulipGalleryProps = {
  items: VelvetTulipGalleryItem[];
  coupleDisplay?: string;
  weddingYear?: string;
  maxSlots?: number;
  previewMode?: boolean;
};

function TulipPlaceholder({
  num,
  label,
  compact = false,
}: {
  num: string;
  label: string;
  compact?: boolean;
}) {
  return (
    <div className={`vt-gal-placeholder${compact ? " is-compact" : ""}`}>
      <svg
        width={compact ? 16 : 22}
        height={compact ? 16 : 22}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        aria-hidden="true"
      >
        <path d="M12 20V12" stroke="#738b67" />
        <path d="M12 16C9 15.5 7.5 13.5 7.5 11.5C9.5 11.5 11.2 13 12 16Z" stroke="#738b67" />
        <path d="M12 12C9 12 7 9.5 7.5 5.5C9.4 6.5 10.8 8 12 10C13.2 8 14.6 6.5 16.5 5.5C17 9.5 15 12 12 12Z" />
        <path d="M12 12C10.4 9.5 10.6 6.2 12 4C13.4 6.2 13.6 9.5 12 12Z" opacity="0.7" />
      </svg>
      <span className="vt-gal-placeholder-num">{num}</span>
      <span className="vt-gal-placeholder-label">{label}</span>
    </div>
  );
}

export function VelvetTulipGallery({
  items,
  coupleDisplay = "Mempelai",
  weddingYear = "2026",
  maxSlots = 8,
  previewMode = false,
}: VelvetTulipGalleryProps) {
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

  const tapedPair = [slots[0], slots[1]].filter(Boolean) as ResolvedSlot[];
  const filmStrip = [slots[2], slots[3], slots[4]].filter(Boolean) as ResolvedSlot[];
  const tulipDuo = [slots[5], slots[6]].filter(Boolean) as ResolvedSlot[];
  const envelopeFinale = slots[7];
  const activeLightbox = lightboxIdx !== null ? clickableSlots[lightboxIdx] : null;

  return (
    <div className="vt-gallery">
      <div className="vt-gal-subbar" aria-hidden="true">
        <span>VELVET COTTON ALBUM</span>
        <span className="vt-gal-subdot" />
        <span>
          {String(slots.length).padStart(2, "0")} FRAMES · {weddingYear}
        </span>
      </div>

      <div className="vt-gal-stack">
        {/* BABAK 1 — FOTO 01 & 02: DECKLE-EDGE COTTON PRINTS + SILK RIBBON TAPE */}
        {tapedPair.length > 0 ? (
          <div className={`vt-gal-taped-pair count-${tapedPair.length}`}>
            {tapedPair.map((slot, idx) => (
              <button
                key={slot.index}
                type="button"
                className={`vt-gal-cotton-card ${idx === 0 ? "is-first" : "is-second"}${slot.url ? " is-clickable" : ""}`}
                onClick={() => slot.url && openLightboxBySlotIndex(slot.index)}
                disabled={!slot.url}
                aria-label={slot.url ? `Lihat foto ${slot.num}: ${slot.caption}` : slot.caption}
              >
                <span
                  className={`vt-gal-silk-tape ${idx === 0 ? "is-tl" : "is-tr"}`}
                  aria-hidden="true"
                />
                <div className="vt-gal-cotton-photo">
                  {slot.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={slot.url} alt={slot.caption} className="vt-gal-img" />
                  ) : (
                    <TulipPlaceholder
                      num={slot.num}
                      label={slot.fallbackLabel}
                      compact
                    />
                  )}
                </div>
                <div className="vt-gal-cotton-foot">
                  <span className="vt-gal-sage-num">{slot.num}</span>
                  <span className="vt-gal-cotton-cap">{slot.caption}</span>
                </div>
              </button>
            ))}
          </div>
        ) : null}

        {/* BABAK 2 — FOTO 03, 04 & 05: PARISIAN BLUSH 35MM ANALOG FILMSTRIP */}
        {filmStrip.length > 0 ? (
          <div className="vt-gal-filmstrip">
            <div className="vt-gal-film-perf is-top" aria-hidden="true">
              <span className="vt-gal-film-code">TULIP 35MM · {weddingYear}</span>
              <span className="vt-gal-film-holes" />
              <span className="vt-gal-film-code">BLUSH FOLIO</span>
            </div>

            <div className={`vt-gal-film-frames count-${filmStrip.length}`}>
              {filmStrip.map((slot) => (
                <button
                  key={slot.index}
                  type="button"
                  className={`vt-gal-film-cell${slot.url ? " is-clickable" : ""}`}
                  onClick={() => slot.url && openLightboxBySlotIndex(slot.index)}
                  disabled={!slot.url}
                  aria-label={slot.url ? `Lihat foto ${slot.num}: ${slot.caption}` : slot.caption}
                >
                  <div className="vt-gal-film-photo">
                    {slot.url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={slot.url} alt={slot.caption} className="vt-gal-img" />
                    ) : (
                      <TulipPlaceholder
                        num={slot.num}
                        label={slot.fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                  <span className="vt-gal-film-label">
                    <em>{slot.num}A</em> {slot.caption}
                  </span>
                </button>
              ))}
            </div>

            <div className="vt-gal-film-perf is-bottom" aria-hidden="true">
              <span className="vt-gal-film-holes" />
            </div>
          </div>
        ) : null}

        {/* BABAK 3 — FOTO 06 & 07: TULIP-BUD SILHOUETTE + PARISIAN GEOMETRIC NOTCHED CARD */}
        {tulipDuo.length > 0 ? (
          <div className={`vt-gal-duo count-${tulipDuo.length}`}>
            {tulipDuo[0] ? (
              <button
                type="button"
                className={`vt-gal-tulip-cup${tulipDuo[0].url ? " is-clickable" : ""}`}
                onClick={() => tulipDuo[0].url && openLightboxBySlotIndex(tulipDuo[0].index)}
                disabled={!tulipDuo[0].url}
                aria-label={
                  tulipDuo[0].url
                    ? `Lihat foto ${tulipDuo[0].num}: ${tulipDuo[0].caption}`
                    : tulipDuo[0].caption
                }
              >
                <div className="vt-gal-tulip-cup-outer">
                  <div className="vt-gal-tulip-cup-photo">
                    {tulipDuo[0].url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={tulipDuo[0].url}
                        alt={tulipDuo[0].caption}
                        className="vt-gal-img"
                      />
                    ) : (
                      <TulipPlaceholder
                        num={tulipDuo[0].num}
                        label={tulipDuo[0].fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                </div>
                <span className="vt-gal-duo-cap">
                  <em>{tulipDuo[0].num}</em> · {tulipDuo[0].caption}
                </span>
              </button>
            ) : null}

            {tulipDuo[1] ? (
              <button
                type="button"
                className={`vt-gal-geo-card${tulipDuo[1].url ? " is-clickable" : ""}`}
                onClick={() => tulipDuo[1].url && openLightboxBySlotIndex(tulipDuo[1].index)}
                disabled={!tulipDuo[1].url}
                aria-label={
                  tulipDuo[1].url
                    ? `Lihat foto ${tulipDuo[1].num}: ${tulipDuo[1].caption}`
                    : tulipDuo[1].caption
                }
              >
                <div className="vt-gal-geo-border">
                  <div className="vt-gal-geo-photo">
                    {tulipDuo[1].url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={tulipDuo[1].url}
                        alt={tulipDuo[1].caption}
                        className="vt-gal-img"
                      />
                    ) : (
                      <TulipPlaceholder
                        num={tulipDuo[1].num}
                        label={tulipDuo[1].fallbackLabel}
                        compact
                      />
                    )}
                  </div>
                  <div className="vt-gal-geo-foot">
                    <span className="vt-gal-gold-num">{tulipDuo[1].num}</span>
                    <span className="vt-gal-geo-cap">{tulipDuo[1].caption}</span>
                  </div>
                </div>
              </button>
            ) : null}
          </div>
        ) : null}

        {/* BABAK 4 — FOTO 08: WAX-SEALED DUSTY PINK ENVELOPE FINALE */}
        {envelopeFinale ? (
          <button
            type="button"
            className={`vt-gal-envelope-finale${envelopeFinale.url ? " is-clickable" : ""}`}
            onClick={() =>
              envelopeFinale.url && openLightboxBySlotIndex(envelopeFinale.index)
            }
            disabled={!envelopeFinale.url}
            aria-label={
              envelopeFinale.url
                ? `Lihat foto ${envelopeFinale.num}: ${envelopeFinale.caption}`
                : envelopeFinale.caption
            }
          >
            <div className="vt-gal-env-sheet">
              <div className="vt-gal-env-photo">
                {envelopeFinale.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={envelopeFinale.url}
                    alt={envelopeFinale.caption}
                    className="vt-gal-img"
                  />
                ) : (
                  <TulipPlaceholder
                    num={envelopeFinale.num}
                    label={envelopeFinale.fallbackLabel}
                  />
                )}
              </div>
              <div className="vt-gal-env-seal" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 19V11.5M12 11.5C9.4 11.5 7.8 9.2 8.2 5.8C9.8 6.8 11 8 12 9.6C13 8 14.2 6.8 15.8 5.8C16.2 9.2 14.6 11.5 12 11.5Z"
                    stroke="#fbf8f1"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
            <div className="vt-gal-env-foot">
              <span className="vt-gal-env-script">{envelopeFinale.caption}</span>
              <span className="vt-gal-env-couple">
                {envelopeFinale.num} · {coupleDisplay}
              </span>
            </div>
          </button>
        ) : null}
      </div>

      {/* VELVET TULIP LIGHTBOX */}
      {activeLightbox ? (
        <div
          className="vt-gal-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${activeLightbox.num}: ${activeLightbox.caption}`}
          onClick={() => setLightboxIdx(null)}
        >
          <div className="vt-gal-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="vt-gal-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Tutup galeri"
            >
              ×
            </button>
            <div className="vt-gal-lightbox-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightbox.url}
                alt={activeLightbox.caption}
                className="vt-gal-lightbox-img"
              />
            </div>
            <div className="vt-gal-lightbox-bar">
              <div>
                <span className="vt-gal-lightbox-num">
                  FRAME {activeLightbox.num} · {(lightboxIdx ?? 0) + 1} / {clickableSlots.length}
                </span>
                <p className="vt-gal-lightbox-caption">{activeLightbox.caption}</p>
              </div>
              {clickableSlots.length > 1 ? (
                <div className="vt-gal-lightbox-nav">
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
