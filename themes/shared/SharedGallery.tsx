"use client";

import React from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";

export type SharedGalleryItem = {
  url?: string;
  caption?: string;
};

export type SharedGalleryTokens = {
  ink: string;
  muted: string;
  accent: string;
  cardBg: string;
  cardBorder: string;
  photoBg: string;
  photoBorder?: string;
  badgeBg?: string;
  badgeInk?: string;
  frameBg?: string;
  frameInk?: string;
  headingFont: string;
  scriptFont: string;
  sharpCorners?: boolean;
};

function isLightHexColor(color: string): boolean {
  const clean = color.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}

type SharedGalleryProps = {
  spec: CategoryGridSpec;
  items: SharedGalleryItem[];
  tokens: SharedGalleryTokens;
  previewMode?: boolean;
  isBannerSingle?: boolean;
};

function PhotoTile({
  url,
  caption,
  badge,
  height,
  radius,
  tokens,
  showCaptionOverlay = false,
}: {
  url?: string;
  caption: string;
  badge?: string;
  height: number | string;
  radius: string;
  tokens: SharedGalleryTokens;
  showCaptionOverlay?: boolean;
}) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height,
        borderRadius: radius,
        background: tokens.photoBg,
        border: `${tokens.photoBorder ? "1.5px" : "3px"} solid ${
          tokens.photoBorder ?? (tokens.sharpCorners ? tokens.cardBorder : "rgba(255,255,255,0.92)")
        }`,
        boxShadow: "0 6px 18px rgba(19, 27, 46, 0.14)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: tokens.ink,
      }}
    >
      {url ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={url}
          alt={caption}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 5,
            padding: 8,
            textAlign: "center",
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            style={{ opacity: 0.7 }}
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <circle cx="9" cy="10" r="1.7" />
            <path d="m21 16-5-5-9 9" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 600, opacity: 0.85, lineHeight: 1.2 }}>
            {caption}
          </span>
        </div>
      )}

      {badge ? (
        <span
          style={{
            position: "absolute",
            left: 7,
            bottom: 7,
            padding: "2px 8px",
            borderRadius: tokens.sharpCorners ? 3 : 999,
            background: tokens.badgeBg ?? "rgba(255, 255, 255, 0.9)",
            color: tokens.badgeInk ?? "#1b1f4a",
            border: tokens.photoBorder ? `1px solid ${tokens.photoBorder}` : undefined,
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.06em",
          }}
        >
          {badge}
        </span>
      ) : null}

      {showCaptionOverlay && url && caption ? (
        <span
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            padding: "14px 10px 6px",
            background: "linear-gradient(to top, rgba(16, 22, 38, 0.72), transparent)",
            color: "#ffffff",
            fontSize: 12,
            fontWeight: 600,
            textAlign: "left",
          }}
        >
          {caption}
        </span>
      ) : null}
    </div>
  );
}

export function SharedGallery({
  spec,
  items,
  tokens,
  previewMode = false,
  isBannerSingle = false,
}: SharedGalleryProps) {
  if (spec.galleryVariant === "none" || spec.gallerySlotCount === 0) {
    return null;
  }

  const slotCount = spec.gallerySlotCount;
  const normalized = Array.from({ length: slotCount }, (_, idx) => {
    const raw = items[idx];
    const slotMeta = spec.slotSpecs[idx];
    return {
      url: raw?.url?.trim() || "",
      caption:
        raw?.caption?.trim() ||
        slotMeta?.captionPlaceholder?.replace(/^Contoh:\s*/i, "") ||
        `Foto ${idx + 1}`,
    };
  });

  // Pada halaman undangan asli (bukan pratinjau), jika admin sudah mengisi sebagian foto,
  // tampilkan foto yang sudah terisi agar tidak ada kotak placeholder kosong.
  const hasAnyUploaded = normalized.some((item) => Boolean(item.url));
  const visibleItems =
    !previewMode && hasAnyUploaded ? normalized.filter((item) => Boolean(item.url)) : normalized;

  const rStd = tokens.sharpCorners ? "4px" : "16px";
  const rArch = tokens.sharpCorners ? "4px" : "86px 86px 14px 14px";

  const headingEl = (
    <div style={{ textAlign: "center", marginBottom: 14 }}>
      <p
        style={{
          margin: 0,
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: tokens.muted,
        }}
      >
        {spec.galleryKicker}
      </p>
      <h3
        style={{
          margin: "4px 0 0",
          fontFamily: tokens.scriptFont,
          fontSize: tokens.sharpCorners ? 28 : 35,
          fontStyle: tokens.sharpCorners ? "italic" : "normal",
          fontWeight: 500,
          lineHeight: 1.06,
          color: tokens.accent,
        }}
      >
        {spec.galleryTitle}
      </h3>
    </div>
  );

  // 1. SINGLE (1 foto sorotan — Khitanan / Ultah Ringkas / Reuni Banner)
  if (spec.galleryVariant === "single") {
    const first = visibleItems[0];
    if (!first) return null;
    return (
      <div style={{ marginTop: 28 }}>
        {headingEl}
        <PhotoTile
          url={first.url}
          caption={first.caption}
          height={isBannerSingle ? 168 : 196}
          radius={isBannerSingle ? rStd : rArch}
          tokens={tokens}
          showCaptionOverlay
        />
      </div>
    );
  }

  // 2. PAIR LANDSCAPE (2 foto mendatar — Pernikahan Ringkas / Syukuran Dokumentasi)
  if (spec.galleryVariant === "pair-landscape") {
    return (
      <div style={{ marginTop: 28 }}>
        {headingEl}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {visibleItems.map((item, idx) => (
            <PhotoTile
              key={idx}
              url={item.url}
              caption={item.caption}
              height={152}
              radius={rStd}
              tokens={tokens}
              showCaptionOverlay
            />
          ))}
        </div>
      </div>
    );
  }

  // 3. TRIPTYCH (3 foto lembut — 1 lebar atas + 2 sejajar bawah)
  if (spec.galleryVariant === "triptych") {
    return (
      <div style={{ marginTop: 28 }}>
        {headingEl}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {visibleItems[0] ? (
            <div style={{ gridColumn: "span 2" }}>
              <PhotoTile
                url={visibleItems[0].url}
                caption={visibleItems[0].caption}
                height={158}
                radius={tokens.sharpCorners ? "4px" : "24px"}
                tokens={tokens}
                showCaptionOverlay
              />
            </div>
          ) : null}
          {visibleItems.slice(1).map((item, idx) => (
            <PhotoTile
              key={idx + 1}
              url={item.url}
              caption={item.caption}
              height={132}
              radius={tokens.sharpCorners ? "4px" : "20px"}
              tokens={tokens}
              showCaptionOverlay
            />
          ))}
        </div>
      </div>
    );
  }

  // 4. PREWED MASONRY (6 foto prewedding — Pernikahan Galeri Prewed)
  if (spec.galleryVariant === "prewed-masonry") {
    const leftCol = visibleItems.filter((_, i) => i % 2 === 0);
    const rightCol = visibleItems.filter((_, i) => i % 2 === 1);
    return (
      <div style={{ marginTop: 28 }}>
        {headingEl}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {leftCol.map((item, i) => (
              <PhotoTile
                key={`l-${i}`}
                url={item.url}
                caption={item.caption}
                height={i === 0 ? 186 : i === 1 ? 128 : 154}
                radius={i === 0 ? rArch : rStd}
                tokens={tokens}
                showCaptionOverlay
              />
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {rightCol.map((item, i) => (
              <PhotoTile
                key={`r-${i}`}
                url={item.url}
                caption={item.caption}
                height={i === 0 ? 128 : i === 1 ? 186 : 154}
                radius={i === 1 ? rArch : rStd}
                tokens={tokens}
                showCaptionOverlay
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 5. PREWED EDITORIAL (8 foto majalah — Pernikahan Editorial Majalah)
  if (spec.galleryVariant === "prewed-editorial") {
    const first3 = visibleItems.slice(0, 3);
    const panoMid = visibleItems[3];
    const strip3 = visibleItems.slice(4, 7);
    const panoEnd = visibleItems[7];

    return (
      <div style={{ marginTop: 28 }}>
        {headingEl}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {/* Top Bento 3 */}
          {first3.length >= 3 ? (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.18fr 0.82fr",
                gridTemplateRows: "108px 108px",
                gap: 10,
              }}
            >
              <div style={{ gridRow: "span 2" }}>
                <PhotoTile
                  url={first3[0].url}
                  caption={first3[0].caption}
                  badge="01"
                  height="100%"
                  radius={rArch}
                  tokens={tokens}
                />
              </div>
              <PhotoTile
                url={first3[1].url}
                caption={first3[1].caption}
                badge="02"
                height="100%"
                radius={rStd}
                tokens={tokens}
              />
              <PhotoTile
                url={first3[2].url}
                caption={first3[2].caption}
                badge="03"
                height="100%"
                radius={rStd}
                tokens={tokens}
              />
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {first3.map((item, idx) => (
                <PhotoTile
                  key={idx}
                  url={item.url}
                  caption={item.caption}
                  badge={`0${idx + 1}`}
                  height={146}
                  radius={idx === 0 ? rArch : rStd}
                  tokens={tokens}
                />
              ))}
            </div>
          )}

          {/* Mid Panorama */}
          {panoMid ? (
            <PhotoTile
              url={panoMid.url}
              caption={panoMid.caption}
              badge="04 · Panorama"
              height={128}
              radius={rStd}
              tokens={tokens}
              showCaptionOverlay
            />
          ) : null}

          {/* 3-Column Portrait Strip */}
          {strip3.length > 0 ? (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${Math.min(3, strip3.length)}, 1fr)`,
                gap: 8,
              }}
            >
              {strip3.map((item, idx) => (
                <PhotoTile
                  key={`s-${idx}`}
                  url={item.url}
                  caption={item.caption}
                  badge={`0${idx + 5}`}
                  height={118}
                  radius={rStd}
                  tokens={tokens}
                />
              ))}
            </div>
          ) : null}

          {/* Closing Panorama */}
          {panoEnd ? (
            <PhotoTile
              url={panoEnd.url}
              caption={panoEnd.caption}
              badge="08 · Penutup"
              height={124}
              radius={rStd}
              tokens={tokens}
              showCaptionOverlay
            />
          ) : null}
        </div>
      </div>
    );
  }

  // 6. POLAROID COLLAGE (4 atau 6 foto — Ulang Tahun)
  if (spec.galleryVariant === "polaroid") {
    const tilts = [-1.6, 1.4, 1.2, -1.5, -1.1, 1.5];
    const polaroidCaptionColor =
      tokens.frameInk ??
      (tokens.frameBg
        ? tokens.ink
        : isLightHexColor(tokens.ink)
          ? "#2F261D"
          : tokens.ink);
    return (
      <div style={{ marginTop: 28 }}>
        {headingEl}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 14,
            padding: "4px 4px 8px",
          }}
        >
          {visibleItems.map((item, idx) => (
            <div
              key={idx}
              style={{
                background: tokens.frameBg ?? "#ffffff",
                padding: "7px 7px 22px",
                borderRadius: 6,
                border: `1px solid ${tokens.cardBorder}`,
                boxShadow: "0 8px 18px rgba(19, 27, 46, 0.14)",
                transform: `rotate(${tilts[idx % tilts.length]}deg)`,
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: 118,
                  borderRadius: 3,
                  background: tokens.photoBg,
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: tokens.ink,
                }}
              >
                {item.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.url}
                    alt={item.caption}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    style={{ opacity: 0.65 }}
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="3" />
                    <circle cx="9" cy="10" r="1.7" />
                    <path d="m21 16-5-5-9 9" />
                  </svg>
                )}
              </div>
              <div
                style={{
                  marginTop: 7,
                  fontFamily: tokens.headingFont,
                  fontStyle: "italic",
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: polaroidCaptionColor,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.caption}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 7. LANDSCAPE NOSTALGIA (4 atau 6 foto 16:10 — Reuni & Acara Kantor)
  if (spec.galleryVariant === "landscape-nostalgia") {
    return (
      <div style={{ marginTop: 28 }}>
        {headingEl}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {visibleItems.map((item, idx) => {
            const hasHeroSpan = visibleItems.length >= 5;
            const remainingCount = hasHeroSpan ? visibleItems.length - 1 : visibleItems.length;
            const isSpan2 =
              (hasHeroSpan && idx === 0) ||
              (idx === visibleItems.length - 1 && remainingCount % 2 === 1);
            return (
            <div
              key={idx}
              style={{
                gridColumn: isSpan2 ? "span 2" : undefined,
                background: tokens.cardBg,
                border: `1px solid ${tokens.cardBorder}`,
                borderRadius: tokens.sharpCorners ? 4 : 14,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: isSpan2 ? 148 : 98,
                  background: tokens.photoBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: tokens.ink,
                }}
              >
                {item.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.url}
                    alt={item.caption}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    style={{ opacity: 0.65 }}
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="3" />
                    <circle cx="9" cy="10" r="1.7" />
                    <path d="m21 16-5-5-9 9" />
                  </svg>
                )}
              </div>
              <div
                style={{
                  padding: "6px 8px",
                  fontSize: 12,
                  fontWeight: 600,
                  color: tokens.ink,
                  textAlign: "left",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.caption}
              </div>
            </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 8. GRID 2×2 (default — Khitanan Galeri Keluarga)
  return (
    <div style={{ marginTop: 28 }}>
      {headingEl}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {visibleItems.map((item, idx) => (
          <PhotoTile
            key={idx}
            url={item.url}
            caption={item.caption}
            height={142}
            radius={rStd}
            tokens={tokens}
            showCaptionOverlay
          />
        ))}
      </div>
    </div>
  );
}
