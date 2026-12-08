"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { CategoryId, ThemeItem } from "@/lib/catalog";
import {
  getCategoryGridSpec,
  getCategoryLayoutLabel,
  type FeatureId,
  type LayoutId,
} from "@/lib/orderPresets";
import { getCategoryById as getFullCategoryById } from "@/themes";
import type { CustomThemeDesign } from "@/themes/customThemeTypes";
import { FallingPetals } from "@/themes/shared/FallingPetals";
import { SharedGallery } from "@/themes/shared/SharedGallery";
import ThemeRenderer from "@/themes/ThemeRenderer";
import type { InvitationData } from "@/themes/types";
import styles from "../home.module.css";

export type PreviewThemeItem = ThemeItem & {
  customDesign?: CustomThemeDesign;
};

type PreviewSection = 1 | 2 | 3;

type ThemeVisualProfile = {
  bgGradient: string;
  altBg: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  cardBg: string;
  cardBorder: string;
  photoBg: string;
  headingFont: string;
  scriptFont: string;
  frameStyle: "arch" | "oval" | "circle" | "gold-double" | "editorial";
  cardRadius: number;
  photoRadius: string;
  florals: boolean;
  floraTop?: "tl" | "tr";
  floraBottom?: "bl" | "br";
  floraOpacity: number;
  floraFilter?: string;
  petals: boolean;
  petalFilter?: string;
  petalOpacity: number;
  glowColor?: string;
  ornament?: "crescent" | "star" | "diamond" | "masthead" | "none";
  swatches: string[];
};

const THEME_VISUAL_PROFILES: Record<string, ThemeVisualProfile> = {
  "biru-teduh": {
    bgGradient: "linear-gradient(170deg, #ECF5F7 0%, #DFECF0 100%)",
    altBg: "#E3EFF2",
    ink: "#1E3A4A",
    muted: "#4D7486",
    accent: "#3F6E82",
    accentInk: "#FFFFFF",
    cardBg: "rgba(255, 255, 255, 0.84)",
    cardBorder: "rgba(63, 110, 130, 0.26)",
    photoBg: "linear-gradient(145deg, #D2E4EA 0%, #B8D2DC 100%)",
    headingFont: '"Cormorant Garamond", Georgia, serif',
    scriptFont: '"Pinyon Script", cursive',
    frameStyle: "circle",
    cardRadius: 18,
    photoRadius: "50%",
    florals: true,
    floraTop: "tl",
    floraBottom: "br",
    floraOpacity: 0.52,
    petals: true,
    petalFilter: "hue-rotate(-14deg) saturate(0.85)",
    petalOpacity: 0.65,
    ornament: "crescent",
    swatches: ["#ECF5F7", "#B8D2DC", "#3F6E82", "#1E3A4A"],
  },
  "emas-malam": {
    bgGradient: "linear-gradient(160deg, #171A23 0%, #222634 100%)",
    altBg: "#1B1F2B",
    ink: "#F1E6C8",
    muted: "#CFC4A8",
    accent: "#C9A86A",
    accentInk: "#171A23",
    cardBg: "rgba(255, 255, 255, 0.04)",
    cardBorder: "rgba(201, 168, 106, 0.42)",
    photoBg: "linear-gradient(155deg, rgba(201,168,106,0.22) 0%, rgba(28,32,45,0.85) 100%)",
    headingFont: '"Playfair Display", Georgia, serif',
    scriptFont: '"Pinyon Script", cursive',
    frameStyle: "gold-double",
    cardRadius: 10,
    photoRadius: "10px",
    florals: false,
    floraOpacity: 0,
    petals: true,
    petalFilter: "sepia(1) hue-rotate(8deg) saturate(1.8)",
    petalOpacity: 0.36,
    glowColor: "rgba(201, 168, 106, 0.16)",
    ornament: "diamond",
    swatches: ["#171A23", "#2A3042", "#C9A86A", "#F1E6C8"],
  },
};

function getProfileForTheme(theme: ThemeItem): ThemeVisualProfile {
  const known = THEME_VISUAL_PROFILES[theme.id];
  if (known) return known;
  return {
    bgGradient: theme.bg,
    altBg: theme.bg,
    ink: theme.ink,
    muted: `color-mix(in srgb, ${theme.ink} 72%, transparent)`,
    accent: theme.accent,
    accentInk: theme.bg,
    cardBg: `color-mix(in srgb, ${theme.ink} 6%, transparent)`,
    cardBorder: `color-mix(in srgb, ${theme.ink} 20%, transparent)`,
    photoBg: `color-mix(in srgb, ${theme.accent} 22%, transparent)`,
    headingFont: '"Cormorant Garamond", Georgia, serif',
    scriptFont: '"Pinyon Script", cursive',
    frameStyle: "arch",
    cardRadius: 16,
    photoRadius: theme.radius || "96px 96px 12px 12px",
    florals: true,
    floraTop: "tr",
    floraBottom: "bl",
    floraOpacity: 0.45,
    petals: true,
    petalOpacity: 0.55,
    ornament: "none",
    swatches: [theme.bg, theme.accent, theme.ink],
  };
}

const SAMPLE_COPY: Record<
  CategoryId,
  {
    eyebrow: string;
    title: string;
    labelAcara: string;
    dateLabel: string;
    dayLabel: string;
    timeLabel: string;
    placeShort: string;
    location: string;
    greeting: string;
    opening: string;
    rundown: Array<{ k: string; d: string }>;
    entertainment: string;
    committee?: Array<{ role: string; name: string }>;
    footerText: string;
  }
> = {
  pernikahan: {
    eyebrow: "THE WEDDING OF",
    title: "Raka & Nadia",
    labelAcara: "Pernikahan :",
    dateLabel: "20 Desember 2026",
    dayLabel: "Minggu",
    timeLabel: "Pkl. 09.00 WIB s/d Selesai",
    placeShort: "Cirebon, Desember 2026",
    location: "Ballroom Hotel Grage, Jl. R.A. Kartini No. 77, Cirebon",
    greeting: "Assalamu'alaikum Wr. Wb.",
    opening:
      "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami yang insya Allah dilaksanakan pada :",
    rundown: [
      { k: "08.00 · Akad Nikah", d: "Prosesi ijab kabul bersama keluarga inti." },
      { k: "11.00 · Resepsi", d: "Ramah tamah & pemberian ucapan selamat." },
    ],
    entertainment: "Chamber Orchestra & Live Acoustic",
    footerText: "Merupakan kehormatan & kebahagiaan bagi kami atas kehadiran dan doa restu Anda.",
  },
  khitanan: {
    eyebrow: "WALIMATUL KHITAN",
    title: "Rafa Pratama",
    labelAcara: "Khitanan :",
    dateLabel: "18 November 2026",
    dayLabel: "Rabu",
    timeLabel: "Pkl. 08.00 WIB s/d Selesai",
    placeShort: "Indramayu, November 2026",
    location: "Kediaman Bpk. Hendra Pratama, Jl. Sudirman No. 12, Indramayu",
    greeting: "Assalamu'alaikum Wr. Wb.",
    opening:
      "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan syukuran khitanan putra kami yang insya Allah dilaksanakan pada :",
    rundown: [
      { k: "08.00 · Pembukaan & Doa", d: "Penyambutan tamu & pembacaan doa syukur." },
      { k: "09.30 · Acara Inti", d: "Prosesi walimatul khitan & ramah tamah keluarga." },
    ],
    entertainment: "Hadroh & Hiburan Keluarga",
    footerText: "Terima kasih atas kehadiran dan doa restu Bapak/Ibu/Saudara/i.",
  },
  aqiqah: {
    eyebrow: "TASYAKURAN AQIQAH",
    title: "Aisyah Humaira",
    labelAcara: "Aqiqah :",
    dateLabel: "05 Desember 2026",
    dayLabel: "Sabtu",
    timeLabel: "Pkl. 09.00 WIB s/d Selesai",
    placeShort: "Indramayu, Desember 2026",
    location: "Kediaman Bpk. Dimas & Ibu Aulia, Perum Bumi Asri Blok C4",
    greeting: "Assalamu'alaikum Wr. Wb.",
    opening:
      "Alhamdulillah telah lahir putri kami tercinta. Kami bermaksud menyelenggarakan tasyakuran aqiqah yang insya Allah dilaksanakan pada :",
    rundown: [
      { k: "09.00 · Pembukaan & Doa", d: "Pembacaan doa syukur & shalawat bersama." },
      { k: "10.00 · Cukur Rambut", d: "Prosesi pemotongan rambut bersama sesepuh." },
    ],
    entertainment: "Marhaban & Pembacaan Maulid",
    footerText: "Terima kasih atas doa terbaik untuk buah hati kami.",
  },
  ulangtahun: {
    eyebrow: "BIRTHDAY CELEBRATION",
    title: "Nayla Putri · 17th",
    labelAcara: "Perayaan Ulang Tahun :",
    dateLabel: "20 Desember 2026",
    dayLabel: "Minggu",
    timeLabel: "Pkl. 16.00 – 20.00 WIB",
    placeShort: "Bandung, Desember 2026",
    location: "Garden Pavilion Café, Jl. Ciumbuleuit No. 45, Bandung",
    greeting: "Halo Sahabat & Keluarga!",
    opening:
      "Dengan penuh sukacita, kami mengundang kehadiran teman-teman dan keluarga untuk merayakan momen spesial bersama pada :",
    rundown: [
      { k: "16.00 · Open Gate & Photo Booth", d: "Registrasi tamu & foto bersama di photobooth." },
      { k: "17.00 · Sambutan & Tiup Lilin", d: "Pemotongan kue ulang tahun & harapan bersama." },
    ],
    entertainment: "Live Acoustic & Photo Booth",
    footerText: "Sampai jumpa dan mari rayakan momen spesial ini bersama!",
  },
  syukuran: {
    eyebrow: "UNDANGAN SYUKURAN",
    title: "Keluarga Bpk. H. Ridwan",
    labelAcara: "Tasyakuran :",
    dateLabel: "27 Desember 2026",
    dayLabel: "Minggu",
    timeLabel: "Pkl. 10.00 WIB s/d Selesai",
    placeShort: "Indramayu, Desember 2026",
    location: "Kediaman Baru Jl. Merdeka No. 28, Karangampel, Indramayu",
    greeting: "Assalamu'alaikum Wr. Wb.",
    opening:
      "Sebagai wujud rasa syukur ke hadirat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara tasyakuran yang dilaksanakan pada :",
    rundown: [
      { k: "10.00 · Pembukaan & Doa", d: "Doa bersama & ungkapan rasa syukur." },
      { k: "11.30 · Ramah Tamah", d: "Santap siang bersama tamu undangan." },
    ],
    entertainment: "Hadroh & Pengajian",
    footerText: "Atas kehadiran dan doa Bapak/Ibu/Saudara/i kami ucapkan terima kasih.",
  },
  reuni: {
    eyebrow: "REUNI AKBAR",
    title: "Angkatan 2001",
    labelAcara: "Reuni & Silaturahmi :",
    dateLabel: "10 Januari 2027",
    dayLabel: "Minggu",
    timeLabel: "Pkl. 09.00 – 15.00 WIB",
    placeShort: "Indramayu, Januari 2027",
    location: "Aula Utama SMAN 1 Indramayu, Jl. Soekarno Hatta",
    greeting: "Salam Hangat & Nostalgia",
    opening:
      "Mari merajut kembali kenangan indah dan mempererat silaturahmi lintas kelas dalam acara Reuni Akbar yang diselenggarakan pada :",
    rundown: [
      { k: "09.00 · Registrasi & Coffee Break", d: "Pengambilan name tag & temu kangen." },
      { k: "11.00 · Nostalgia & Doorprize", d: "Video kenangan, foto angkatan, dan hiburan." },
    ],
    entertainment: "Live Band & Doorprize",
    committee: [
      { role: "Ketua Panitia", name: "Budi Santoso, S.T." },
      { role: "Sekretaris", name: "Rina Kartika" },
      { role: "Bendahara", name: "Dwi Prasetyo" },
      { role: "Koordinator Acara", name: "Hendra Wijaya" },
    ],
    footerText: "Mari pererat kembali tali silaturahmi dan kenangan indah kita.",
  },
};

function OrnamentIcon({ type, color }: { type?: ThemeVisualProfile["ornament"]; color: string }) {
  if (type === "crescent") {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        <path d="M17 5l.6 1.4L19 7l-1.4.6L17 9l-.6-1.4L15 7l1.4-.6L17 5z" fill={color} />
      </svg>
    );
  }
  if (type === "star") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <path d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2z" />
      </svg>
    );
  }
  if (type === "diamond") {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.35" aria-hidden="true">
        <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" />
        <rect x="8.5" y="8.5" width="7" height="7" />
      </svg>
    );
  }
  return null;
}

function ThemedPhotoPlaceholder({
  profile,
  label,
  badge,
  radius,
  height,
}: {
  profile: ThemeVisualProfile;
  label: string;
  badge?: string;
  radius?: string;
  height: number | string;
}) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height,
        borderRadius: radius ?? profile.photoRadius,
        background: profile.photoBg,
        border: `3px solid ${profile.frameStyle === "editorial" ? profile.cardBorder : "rgba(255,255,255,0.85)"}`,
        boxShadow: "0 8px 20px rgba(0, 0, 0, 0.12)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        color: profile.ink,
        overflow: "hidden",
        padding: 10,
        textAlign: "center",
      }}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        style={{ opacity: 0.72 }}
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <circle cx="9" cy="10" r="1.7" />
        <path d="m21 16-5-5-9 9" />
      </svg>
      <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.85, lineHeight: 1.2 }}>{label}</span>
      {badge ? (
        <span
          style={{
            position: "absolute",
            left: 8,
            bottom: 8,
            padding: "2px 8px",
            borderRadius: 999,
            background: profile.cardBg,
            border: `1px solid ${profile.cardBorder}`,
            color: profile.ink,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
          }}
        >
          {badge}
        </span>
      ) : null}
    </div>
  );
}

function CatalogThemeFullPreview({
  theme,
  category,
  features,
  layoutId,
  eventTitle,
  section,
  onChangeSection,
}: {
  theme: ThemeItem;
  category: CategoryId;
  features: FeatureId[];
  layoutId: LayoutId;
  eventTitle?: string;
  section: PreviewSection;
  onChangeSection: (sec: PreviewSection) => void;
}) {
  const profile = getProfileForTheme(theme);
  const sample = SAMPLE_COPY[category] ?? SAMPLE_COPY.khitanan;
  const displayTitle = eventTitle?.trim() || sample.title;
  const active = useMemo(() => new Set<FeatureId>(features), [features]);
  const gridSpec = useMemo(() => getCategoryGridSpec(category, layoutId), [category, layoutId]);

  const coupleParts = useMemo(() => {
    if (displayTitle.includes("&")) {
      const [first, second] = displayTitle.split("&").map((s) => s.trim());
      return { first: first || "Raka", second: second || "Nadia" };
    }
    return { first: "Raka Pratama", second: "Nadia Putri" };
  }, [displayTitle]);

  const showGallery =
    gridSpec.galleryVariant !== "none" &&
    (active.has("galeri") || layoutId !== "ringkas" || gridSpec.gallerySlotCount >= 2);
  const showTimeline = active.has("love_story") || active.has("rundown");

  const galleryBlock = showGallery ? (
    <SharedGallery
      spec={gridSpec}
      items={[]}
      previewMode
      isBannerSingle={category === "reuni"}
      tokens={{
        ink: profile.ink,
        muted: profile.muted,
        accent: profile.accent,
        cardBg: profile.cardBg,
        cardBorder: profile.cardBorder,
        photoBg: profile.photoBg,
        headingFont: profile.headingFont,
        scriptFont: profile.scriptFont,
        sharpCorners: profile.frameStyle === "editorial",
      }}
    />
  ) : null;

  const cardStyle: React.CSSProperties = {
    background: profile.cardBg,
    border: `1px solid ${profile.cardBorder}`,
    borderRadius: profile.cardRadius,
    padding: "18px 18px",
  };

  const buttonStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 46,
    padding: "0 26px",
    borderRadius: profile.frameStyle === "editorial" ? 4 : 999,
    border: `1.5px solid ${profile.accent}`,
    background: profile.accent,
    color: profile.accentInk,
    fontFamily: profile.headingFont,
    fontSize: 17,
    fontWeight: 700,
    cursor: "pointer",
    width: "100%",
    maxWidth: 260,
  };

  const ghostBtnStyle: React.CSSProperties = {
    ...buttonStyle,
    background: "transparent",
    color: profile.ink,
    borderColor: profile.cardBorder,
  };

  return (
    <div
      style={{
        position: "relative",
        width: 390,
        minHeight: 700,
        background: section === 2 ? profile.altBg : profile.bgGradient,
        color: profile.ink,
        fontFamily: profile.headingFont,
        fontSize: 17,
        lineHeight: 1.5,
        overflow: "hidden",
      }}
    >
      {/* Real animated falling petals matching each theme's tone */}
      {profile.petals ? (
        <FallingPetals
          contained
          count={11}
          filter={profile.petalFilter}
          opacityScale={profile.petalOpacity}
        />
      ) : null}

      {/* Radial golden glow (Senja Emas / Emas Malam) */}
      {profile.glowColor ? (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -50,
            right: -50,
            width: 220,
            height: 220,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${profile.glowColor} 0%, transparent 70%)`,
            pointerEvents: "none",
          }}
        />
      ) : null}

      {/* Authentic corner florals */}
      {profile.florals && profile.floraTop ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={`/images/flora-${profile.floraTop}.png`}
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -24,
            ...(profile.floraTop === "tl" ? { left: -24 } : { right: -24 }),
            width: 175,
            height: 175,
            objectFit: "contain",
            opacity: profile.floraOpacity,
            filter: profile.floraFilter,
            pointerEvents: "none",
            zIndex: 1,
          }}
        />
      ) : null}

      {profile.florals && profile.floraBottom ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={`/images/flora-${profile.floraBottom}.png`}
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: -26,
            ...(profile.floraBottom === "bl" ? { left: -24 } : { right: -24 }),
            width: 175,
            height: 175,
            objectFit: "contain",
            opacity: profile.floraOpacity,
            filter: profile.floraFilter,
            pointerEvents: "none",
            zIndex: 1,
          }}
        />
      ) : null}

      {/* ==================== SECTION 1: SAMPUL ==================== */}
      {section === 1 ? (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            minHeight: 700,
            padding: "42px 20px 34px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              padding: profile.frameStyle === "editorial" ? "20px 18px" : "28px 20px",
              textAlign: "center",
              borderRadius:
                profile.frameStyle === "arch"
                  ? "165px 165px 16px 16px"
                  : profile.frameStyle === "gold-double"
                    ? 14
                    : profile.frameStyle === "editorial"
                      ? 4
                      : 24,
              border:
                profile.frameStyle === "editorial"
                  ? `1.5px solid ${profile.ink}`
                  : `1.5px solid ${profile.cardBorder}`,
              background:
                profile.frameStyle === "gold-double" || profile.frameStyle === "arch"
                  ? profile.cardBg
                  : "rgba(255, 255, 255, 0.14)",
              boxShadow:
                profile.frameStyle === "gold-double"
                  ? `inset 0 0 0 6px transparent, inset 0 0 0 7px ${profile.cardBorder}`
                  : undefined,
            }}
          >
            {profile.ornament === "masthead" || layoutId === "editorial" ? (
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: profile.muted,
                  borderBottom: `1.5px solid ${profile.ink}`,
                  paddingBottom: 8,
                }}
              >
                <span>{sample.eyebrow}</span>
                <span>{sample.dateLabel}</span>
              </div>
            ) : (
              <>
                <OrnamentIcon type={profile.ornament} color={profile.accent} />
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: "0.24em",
                    textTransform: "uppercase",
                    color: profile.accent,
                  }}
                >
                  {sample.eyebrow}
                </span>
              </>
            )}

            {/* Cover layout morphs automatically based on layoutId */}
            {layoutId === "editorial" ? (
              <div
                style={{
                  width: "100%",
                  display: "grid",
                  gridTemplateColumns: "1fr 1.05fr",
                  gap: 14,
                  alignItems: "center",
                  marginTop: 6,
                }}
              >
                <div style={{ textAlign: "left" }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: profile.accent,
                    }}
                  >
                    Edisi Spesial
                  </span>
                  <h2
                    style={{
                      margin: "8px 0 0",
                      fontFamily: profile.scriptFont,
                      fontSize: profile.frameStyle === "editorial" ? 30 : 38,
                      fontStyle: profile.frameStyle === "editorial" ? "italic" : "normal",
                      fontWeight: 500,
                      lineHeight: 1.06,
                      color: profile.ink,
                    }}
                  >
                    {displayTitle}
                  </h2>
                  <div
                    style={{
                      width: 38,
                      height: 1.5,
                      background: profile.accent,
                      margin: "12px 0 8px",
                    }}
                  />
                  <span style={{ fontSize: 13, color: profile.muted }}>{sample.placeShort}</span>
                </div>
                <ThemedPhotoPlaceholder
                  profile={profile}
                  label="Foto Sampul"
                  height={196}
                  radius={profile.frameStyle === "editorial" ? "4px" : "88px 88px 12px 12px"}
                />
              </div>
            ) : layoutId === "galeri" ? (
              <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ width: "78%", margin: "0 auto" }}>
                  <ThemedPhotoPlaceholder
                    profile={profile}
                    label="Foto Utama"
                    height={162}
                    radius={
                      profile.frameStyle === "editorial"
                        ? "4px"
                        : "100px 100px 16px 16px"
                    }
                  />
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 8,
                    width: "84%",
                    margin: "-14px auto 0",
                    position: "relative",
                    zIndex: 2,
                  }}
                >
                  <ThemedPhotoPlaceholder profile={profile} label="Momen 1" height={74} radius="12px" />
                  <ThemedPhotoPlaceholder profile={profile} label="Momen 2" height={74} radius="12px" />
                </div>
                <h2
                  style={{
                    margin: "4px 0 0",
                    fontFamily: profile.scriptFont,
                    fontSize: profile.frameStyle === "editorial" ? 32 : 42,
                    fontStyle: profile.frameStyle === "editorial" ? "italic" : "normal",
                    fontWeight: 500,
                    lineHeight: 1.06,
                    color: profile.ink,
                  }}
                >
                  {displayTitle}
                </h2>
              </div>
            ) : (
              <>
                {!gridSpec.allowNoPhoto ? (
                  <div style={{ width: 176, margin: "4px auto 0" }}>
                    <ThemedPhotoPlaceholder
                      profile={profile}
                      label="Foto Sampul"
                      height={profile.frameStyle === "circle" ? 176 : 196}
                      radius={profile.photoRadius}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      padding: "8px 18px",
                      borderRadius: 999,
                      border: `1px solid ${profile.cardBorder}`,
                      fontSize: 12,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: profile.accent,
                    }}
                  >
                    Tipografi Khidmat
                  </div>
                )}
                <div style={{ width: 42, height: 1, background: profile.accent, opacity: 0.65 }} />
                <h2
                  style={{
                    margin: 0,
                    fontFamily: profile.scriptFont,
                    fontSize: profile.frameStyle === "editorial" ? 34 : 44,
                    fontStyle: profile.frameStyle === "editorial" ? "italic" : "normal",
                    fontWeight: 500,
                    lineHeight: 1.08,
                    color: profile.ink,
                  }}
                >
                  {displayTitle}
                </h2>
                <span style={{ fontSize: 15, letterSpacing: "0.14em", color: profile.muted }}>
                  {sample.dateLabel}
                </span>
              </>
            )}

            <div
              style={{
                width: "100%",
                maxWidth: 270,
                padding: "12px 16px",
                borderRadius: profile.frameStyle === "editorial" ? 4 : 16,
                background: profile.cardBg,
                border: `1px solid ${profile.cardBorder}`,
                marginTop: 6,
              }}
            >
              <div style={{ fontSize: 12, color: profile.muted }}>Kepada Yth.</div>
              <div style={{ fontSize: 20, fontStyle: "italic", fontWeight: 600, marginTop: 2 }}>
                Tamu Undangan
              </div>
            </div>

            <button
              type="button"
              style={{ ...buttonStyle, marginTop: 6 }}
              onClick={() => onChangeSection(2)}
            >
              Buka Undangan
            </button>
          </div>
        </div>
      ) : null}

      {/* ==================== SECTION 2: ISI & GRID ==================== */}
      {section === 2 ? (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            padding: "48px 20px 44px",
            display: "flex",
            flexDirection: "column",
            gap: 24,
            textAlign: "center",
          }}
        >
          {/* PROFIL */}
          <div>
            <OrnamentIcon type={profile.ornament} color={profile.accent} />
            {active.has("profil_mempelai") ? (
              <div
                style={{
                  marginTop: 10,
                  display: "grid",
                  gridTemplateColumns: "1fr auto 1fr",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ width: 108 }}>
                    <ThemedPhotoPlaceholder
                      profile={profile}
                      label="Pria"
                      height={108}
                      radius="50%"
                    />
                  </div>
                  <strong
                    style={{
                      marginTop: 10,
                      fontFamily: profile.scriptFont,
                      fontSize: 28,
                      fontWeight: 500,
                      color: profile.accent,
                      lineHeight: 1.08,
                    }}
                  >
                    {coupleParts.first}
                  </strong>
                  <span style={{ fontSize: 13, color: profile.muted }}>Putra Keluarga</span>
                </div>
                <span
                  style={{
                    fontFamily: profile.scriptFont,
                    fontSize: 34,
                    color: profile.accent,
                    marginTop: -20,
                  }}
                >
                  &amp;
                </span>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ width: 108 }}>
                    <ThemedPhotoPlaceholder
                      profile={profile}
                      label="Wanita"
                      height={108}
                      radius="50%"
                    />
                  </div>
                  <strong
                    style={{
                      marginTop: 10,
                      fontFamily: profile.scriptFont,
                      fontSize: 28,
                      fontWeight: 500,
                      color: profile.accent,
                      lineHeight: 1.08,
                    }}
                  >
                    {coupleParts.second}
                  </strong>
                  <span style={{ fontSize: 13, color: profile.muted }}>Putri Keluarga</span>
                </div>
              </div>
            ) : (
              <>
                {!gridSpec.allowNoPhoto ? (
                  <div style={{ width: 146, margin: "8px auto 0" }}>
                    <ThemedPhotoPlaceholder
                      profile={profile}
                      label="Foto Profil"
                      height={146}
                      radius={profile.frameStyle === "editorial" ? "4px" : "50%"}
                    />
                  </div>
                ) : null}
                <p style={{ margin: "14px 0 0", fontSize: 15, color: profile.muted }}>
                  {sample.labelAcara}
                </p>
                <h2
                  style={{
                    margin: "4px 0 0",
                    fontFamily: profile.scriptFont,
                    fontSize: profile.frameStyle === "editorial" ? 32 : 42,
                    fontStyle: profile.frameStyle === "editorial" ? "italic" : "normal",
                    fontWeight: 500,
                    color: profile.accent,
                    lineHeight: 1.08,
                  }}
                >
                  {displayTitle}
                </h2>
              </>
            )}
          </div>

          {/* COUNTDOWN */}
          {active.has("countdown") ? (
            <div style={cardStyle}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: profile.muted,
                  marginBottom: 12,
                }}
              >
                Menuju Hari Acara
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                {[
                  { v: "14", l: "Hari" },
                  { v: "08", l: "Jam" },
                  { v: "25", l: "Menit" },
                ].map((c) => (
                  <div
                    key={c.l}
                    style={{
                      background: profile.accent,
                      color: profile.accentInk,
                      borderRadius: profile.frameStyle === "editorial" ? 4 : 12,
                      padding: "10px 4px",
                    }}
                  >
                    <strong style={{ display: "block", fontSize: 28, lineHeight: 1 }}>{c.v}</strong>
                    <small style={{ fontSize: 13 }}>{c.l}</small>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* JADWAL ACARA */}
          <div>
            <p style={{ margin: 0, fontSize: 14, color: profile.muted }}>{sample.placeShort}</p>
            <p style={{ margin: "8px 0 0", fontSize: 20, fontWeight: 700 }}>
              {sample.greeting}
            </p>
            <p style={{ margin: "8px 0 16px", fontSize: 16, lineHeight: 1.55 }}>{sample.opening}</p>

            {active.has("akad_resepsi") ? (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ ...cardStyle, padding: "14px 12px" }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: profile.accent,
                    }}
                  >
                    Akad Nikah
                  </span>
                  <div style={{ fontWeight: 700, marginTop: 6 }}>{sample.dayLabel}</div>
                  <div style={{ fontSize: 15 }}>{sample.dateLabel}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: profile.accent, marginTop: 4 }}>
                    08.00 – 10.00 WIB
                  </div>
                </div>
                <div style={{ ...cardStyle, padding: "14px 12px" }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: profile.accent,
                    }}
                  >
                    Resepsi
                  </span>
                  <div style={{ fontWeight: 700, marginTop: 6 }}>{sample.dayLabel}</div>
                  <div style={{ fontSize: 15 }}>{sample.dateLabel}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: profile.accent, marginTop: 4 }}>
                    11.00 WIB – Selesai
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ ...cardStyle, textAlign: "left" }}>
                {[
                  { k: "Hari", v: sample.dayLabel },
                  { k: "Tanggal", v: sample.dateLabel },
                  { k: "Waktu", v: sample.timeLabel },
                  { k: "Tempat", v: sample.location },
                ].map((row, idx) => (
                  <div
                    key={row.k}
                    style={{
                      display: "flex",
                      gap: 12,
                      padding: "8px 0",
                      borderTop: idx > 0 ? `1px solid ${profile.cardBorder}` : undefined,
                    }}
                  >
                    <span
                      style={{
                        width: 72,
                        flexShrink: 0,
                        fontSize: 13,
                        fontWeight: 700,
                        letterSpacing: "0.12em",
                        textTransform: "uppercase",
                        color: profile.muted,
                      }}
                    >
                      {row.k}
                    </span>
                    <span style={{ fontSize: 16 }}>{row.v}</span>
                  </div>
                ))}
              </div>
            )}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
                marginTop: 16,
              }}
            >
              <button type="button" style={buttonStyle}>
                Lihat Lokasi di Google Maps
              </button>
              <button type="button" style={ghostBtnStyle}>
                Simpan ke Kalender
              </button>
            </div>
          </div>

          {/* GALERI FOTO (sebelum timeline jika bukan kategori rundown-first) */}
          {!gridSpec.timelineBeforeGallery ? galleryBlock : null}

          {/* TIMELINE (KISAH CINTA / RUNDOWN) */}
          {showTimeline ? (
            <div style={{ ...cardStyle, textAlign: "left" }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: profile.accent,
                  marginBottom: 12,
                }}
              >
                {active.has("love_story") ? "Kisah Cinta" : "Susunan Acara"}
              </div>
              <div
                style={{
                  borderLeft: `1.5px solid ${profile.cardBorder}`,
                  paddingLeft: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                {(active.has("love_story")
                  ? [
                      { k: "2022 · Pertemuan", d: "Awal kisah penuh kesan yang tak terlupakan." },
                      { k: "2025 · Lamaran", d: "Mengikat janji suci bersama keluarga besar." },
                    ]
                  : sample.rundown
                ).map((item) => (
                  <div key={item.k} style={{ position: "relative" }}>
                    <span
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        left: -20,
                        top: 7,
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: profile.accent,
                      }}
                    />
                    <strong style={{ display: "block", fontSize: 16 }}>{item.k}</strong>
                    <span style={{ fontSize: 14, color: profile.muted }}>{item.d}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* DRESSCODE */}
          {active.has("dresscode") ? (
            <div style={cardStyle}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: profile.accent,
                }}
              >
                Dresscode Tamu
              </div>
              <p style={{ margin: "6px 0 10px", fontSize: 14, color: profile.muted }}>
                Nuansa selaras tema {theme.name}
              </p>
              <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
                {profile.swatches.map((hex) => (
                  <span
                    key={hex}
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      background: hex,
                      border: `2px solid ${profile.cardBorder}`,
                    }}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {/* GALERI FOTO (setelah rundown & dresscode untuk kategori Reuni / Ulang Tahun) */}
          {gridSpec.timelineBeforeGallery ? galleryBlock : null}

          {/* HIBURAN */}
          {active.has("hiburan") ? (
            <div>
              <div style={{ fontSize: 14, color: profile.muted }}>Hiburan :</div>
              <div style={{ fontSize: 22, fontStyle: "italic", color: profile.accent, marginTop: 4 }}>
                ” {sample.entertainment} “
              </div>
            </div>
          ) : null}

          {/* SUSUNAN KEPANITIAAN */}
          {active.has("susunan_kepanitiaan") ? (
            <div style={cardStyle}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: profile.accent,
                  marginBottom: 12,
                }}
              >
                Susunan Kepanitiaan
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                  textAlign: "left",
                }}
              >
                {(
                  sample.committee && sample.committee.length > 0
                    ? sample.committee
                    : [
                        { role: "Ketua Panitia", name: "Budi Santoso, S.T." },
                        { role: "Sekretaris", name: "Rina Kartika" },
                        { role: "Bendahara", name: "Dwi Prasetyo" },
                        { role: "Koordinator Acara", name: "Hendra Wijaya" },
                      ]
                ).map((member) => (
                  <div
                    key={member.role}
                    style={{
                      padding: "9px 10px",
                      borderRadius: profile.cardRadius,
                      border: `1px solid ${profile.cardBorder}`,
                      background: theme.bg,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        color: profile.accent,
                      }}
                    >
                      {member.role}
                    </div>
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 600,
                        color: profile.ink,
                        marginTop: 2,
                        lineHeight: 1.25,
                      }}
                    >
                      {member.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}>
            <button type="button" style={buttonStyle} onClick={() => onChangeSection(3)}>
              Selanjutnya →
            </button>
          </div>
        </div>
      ) : null}

      {/* ==================== SECTION 3: KELUARGA, RSVP & AMPLOP ==================== */}
      {section === 3 ? (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            padding: "48px 20px 44px",
            display: "flex",
            flexDirection: "column",
            gap: 24,
            textAlign: "center",
          }}
        >
          {active.has("turut_mengundang") ? (
            <div style={cardStyle}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: profile.accent,
                  marginBottom: 12,
                }}
              >
                Turut Mengundang
              </div>
              <div style={{ textAlign: "left", fontSize: 15, display: "flex", flexDirection: "column", gap: 8 }}>
                <div>1. Keluarga Besar Bpk. H. Ahmad</div>
                <div style={{ borderTop: `1px solid ${profile.cardBorder}`, paddingTop: 8 }}>
                  2. Keluarga Besar Bpk. Santoso
                </div>
                <div style={{ borderTop: `1px solid ${profile.cardBorder}`, paddingTop: 8 }}>
                  3. Segenap Sahabat &amp; Kerabat
                </div>
              </div>
            </div>
          ) : null}

          {/* RSVP */}
          <div style={{ ...cardStyle, textAlign: "left" }}>
            <h3 style={{ margin: "0 0 14px", textAlign: "center", fontSize: 25, fontWeight: 600 }}>
              Konfirmasi Kehadiran
            </h3>
            <div style={{ fontSize: 13, fontWeight: 700, color: profile.muted }}>Nama Tamu</div>
            <div
              style={{
                marginTop: 6,
                padding: "10px 12px",
                borderRadius: 10,
                border: `1px solid ${profile.cardBorder}`,
                fontSize: 15,
                color: profile.muted,
              }}
            >
              Nama lengkap Anda
            </div>
            <div style={{ display: "flex", gap: 18, margin: "14px 0", fontSize: 15 }}>
              <span>● Hadir</span>
              <span style={{ opacity: 0.6 }}>○ Berhalangan</span>
            </div>
            <div
              style={{
                padding: "10px 12px",
                height: 64,
                borderRadius: 10,
                border: `1px solid ${profile.cardBorder}`,
                fontSize: 14,
                color: profile.muted,
              }}
            >
              Tulis ucapan &amp; doa terbaik...
            </div>
            <button type="button" style={{ ...buttonStyle, maxWidth: "100%", marginTop: 14 }}>
              Kirim Ucapan
            </button>
          </div>

          {/* AMPLOP DIGITAL */}
          {active.has("amplop") ? (
            <div>
              <h3 style={{ margin: 0, fontSize: 26, fontWeight: 600 }}>Amplop Digital</h3>
              <p style={{ margin: "8px 0 14px", fontSize: 14, color: profile.muted }}>
                Doa restu Bapak/Ibu adalah hadiah terindah. Bila berkenan memberi tanda kasih:
              </p>
              <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 14 }}>
                {["BCA", "BRI", "DANA"].map((bank, i) => (
                  <span
                    key={bank}
                    style={{
                      padding: "5px 14px",
                      borderRadius: 999,
                      border: `1px solid ${profile.accent}`,
                      background: i === 0 ? profile.accent : "transparent",
                      color: i === 0 ? profile.accentInk : profile.ink,
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    {bank}
                  </span>
                ))}
              </div>
              <div
                style={{
                  padding: "20px 18px",
                  borderRadius: profile.cardRadius,
                  background: profile.accent,
                  color: profile.accentInk,
                  textAlign: "left",
                }}
              >
                <div style={{ fontSize: 12, letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.85 }}>
                  Transfer Bank
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>Bank BCA</div>
                <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "0.08em", marginTop: 4 }}>
                  1234 5678 90
                </div>
                <div style={{ fontSize: 14, opacity: 0.9, marginTop: 4 }}>a.n. Tuan Rumah</div>
              </div>
            </div>
          ) : null}

          <footer style={{ paddingTop: 12, fontSize: 14, color: profile.muted }}>
            {sample.footerText}
          </footer>
        </div>
      ) : null}
    </div>
  );
}

export function ThemeLayoutPreview({
  theme,
  category,
  features,
  layoutId,
  eventTitle,
}: {
  theme: PreviewThemeItem;
  category: CategoryId;
  features: FeatureId[];
  layoutId: LayoutId;
  eventTitle?: string;
}) {
  const [section, setSection] = useState<PreviewSection>(2);
  const [previewEventDate] = useState(() =>
    new Date(Date.now() + 14 * 86400 * 1000).toISOString().slice(0, 10)
  );
  const screenRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.72);
  const [innerHeight, setInnerHeight] = useState(760);

  const isBuiltInLiveTheme = Boolean(theme.hasLiveDemo) && !theme.customDesign;
  const hasCustomDesign = Boolean(theme.customDesign && theme.customDesign.pages?.length > 0);

  const sampleMeta = useMemo(() => getFullCategoryById(category), [category]);
  const copy = SAMPLE_COPY[category] ?? SAMPLE_COPY.khitanan;

  const liveDemoData = useMemo<InvitationData>(() => {
    const base = sampleMeta.sampleData;
    const baseJson = base.data_json || {};
    const title = eventTitle?.trim() || copy.title;
    return {
      ...base,
      kategori: category,
      tema_id: theme.id,
      nama_anak: title,
      tanggal: previewEventDate,
      jam: "08:00",
      // Pastikan foto klien lama tidak pernah muncul di pratinjau pemesanan
      foto_cover: "",
      foto_acara: "",
      data_json: {
        ...baseJson,
        kategori: category,
        tema_id: theme.id,
        judul_sampul: copy.eyebrow,
        tanggal_sampul: `${copy.dayLabel}, ${copy.dateLabel}`,
        label_acara: copy.labelAcara,
        tempat_singkat: copy.placeShort,
        hari_acara: copy.dayLabel,
        tanggal_acara: copy.dateLabel,
        jam_acara: copy.timeLabel,
        fitur: features,
        layout_id: layoutId,
        musik_url: "",
      },
    };
  }, [sampleMeta, category, theme.id, eventTitle, copy, features, layoutId, previewEventDate]);

  useEffect(() => {
    const screenEl = screenRef.current;
    if (!screenEl) return;
    const updateScale = () => {
      const w = screenEl.clientWidth;
      if (w > 120) {
        setScale(w / 390);
      }
    };
    updateScale();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(updateScale);
    ro.observe(screenEl);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const innerEl = innerRef.current;
    if (!innerEl) return;
    const updateH = () => {
      const h = innerEl.scrollHeight || innerEl.offsetHeight;
      if (h > 200) {
        setInnerHeight(h);
      }
    };
    updateH();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(updateH);
    ro.observe(innerEl);
    return () => ro.disconnect();
  }, [section, layoutId, features, theme.id, category]);

  const handleSectionChange = (next: PreviewSection) => {
    setSection(next);
    if (screenRef.current) {
      screenRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className={styles.phonePreviewCol}>
      <div className={styles.phonePreviewTopBar}>
        <span className={styles.phonePreviewBadge}>Pratinjau Asli · {theme.name}</span>
        <span className={styles.phonePreviewMode}>
          {getCategoryLayoutLabel(category, layoutId)}
        </span>
      </div>

      {/* Switcher Halaman Pratinjau */}
      {!hasCustomDesign ? (
        <div className={styles.previewTabRow} role="tablist" aria-label="Bagian pratinjau">
          {(
            [
              { id: 1 as const, label: "1. Sampul" },
              { id: 2 as const, label: "2. Isi & Grid" },
              { id: 3 as const, label: "3. RSVP" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={section === tab.id}
              onClick={() => handleSectionChange(tab.id)}
              className={`${styles.previewTabBtn} ${
                section === tab.id ? styles.previewTabBtnActive : ""
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className={styles.phoneFrame}>
        <div className={styles.phoneNotch} aria-hidden="true" />
        <div
          ref={screenRef}
          className={styles.phoneScreenLive}
          style={{ background: theme.bg }}
        >
          {hasCustomDesign && theme.customDesign ? (
            <div style={{ width: "100%", height: "100%", position: "relative" }}>
              <Suspense fallback={null}>
                <ThemeRenderer
                  themeId={theme.id}
                  customDesign={theme.customDesign}
                  data={liveDemoData}
                  guest="Tamu Undangan"
                  previewMode
                />
              </Suspense>
            </div>
          ) : (
            <div
              style={{
                width: "100%",
                height: Math.ceil(innerHeight * scale),
                overflow: "hidden",
                position: "relative",
              }}
            >
              <div
                ref={innerRef}
                style={{
                  width: 390,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                {isBuiltInLiveTheme ? (
                  <Suspense fallback={null}>
                    <ThemeRenderer
                      themeId={theme.id}
                      data={liveDemoData}
                      guest="Tamu Undangan"
                      previewMode
                      previewSection={section}
                      onPreviewSectionChange={handleSectionChange}
                    />
                  </Suspense>
                ) : (
                  <CatalogThemeFullPreview
                    theme={theme}
                    category={category}
                    features={features}
                    layoutId={layoutId}
                    eventTitle={eventTitle}
                    section={section}
                    onChangeSection={handleSectionChange}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <p className={styles.phonePreviewHint}>
        Tampilan asli skala HP · Klik pilihan grid di kiri atau ganti tab <strong>Sampul / Isi &amp; Grid / RSVP</strong>.
      </p>
    </div>
  );
}
