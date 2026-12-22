"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingTwilightSkyline } from "@/themes/shared/FallingTwilightSkyline";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../locationMeta";
import {
  SkylineDividerSvg,
  TwilightDateIconSvg,
  TwilightHourIconSvg,
  TwilightRooftopIconSvg,
  TwilightSkylineCrestSvg,
  TwilightStarBulletSvg,
  TwilightTimeIconSvg,
  VellumSkylineBandSvg,
} from "./TwilightOrnamentsSvg";
import { TwilightSkylineGallery } from "./TwilightSkylineGallery";
import { TwilightSkylineOverlay } from "./TwilightSkylineOverlay";
import "./twilight-skyline-gold.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bendahara Panitia Reuni" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Bendahara Panitia Reuni" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1B2B41", "#D1A254", "#FAF6EE", "#41474F", "#3A4935"];

const TWILIGHT_SWATCH_LABELS: Record<string, string> = {
  "#1B2B41": "Twilight Indigo",
  "#D1A254": "Amber Gold",
  "#FAF6EE": "Ivory Cream",
  "#41474F": "Gunmetal Slate",
  "#3A4935": "Olive Dusk",
};

const DEFAULT_RUNDOWN = [
  {
    time: "18.30",
    title: "Sunset Check-In & Rooftop Welcome Mocktail",
    desc: "Registrasi tamu, sesi foto berlatar city skyline senja, dan welcome drink di terrace lounge.",
  },
  {
    time: "19.30",
    title: "Opening Toast, Dinner & Reunion Showcase",
    desc: "Sambutan hangat panitia, santap malam di bawah lampu taman rooftop, dan kilas balik angkatan.",
  },
  {
    time: "21.00",
    title: "Live Acoustic Lounge, Awarding & Citylight Finale",
    desc: "Musik akustik modern, sesi networking, pembagian apresiasi, dan foto bersama skyline malam.",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  { nama: "Budi Santoso, S.T.", keterangan: "Ketua Panitia" },
  { nama: "Rina Kartika", keterangan: "Sekretaris" },
  { nama: "Dwi Prasetyo", keterangan: "Bendahara" },
  { nama: "Hendra Wijaya", keterangan: "Koordinator Rooftop & Acara" },
];

const MONTH_NAMES_ID = [
  "JANUARI",
  "FEBRUARI",
  "MARET",
  "APRIL",
  "MEI",
  "JUNI",
  "JULI",
  "AGUSTUS",
  "SEPTEMBER",
  "OKTOBER",
  "NOVEMBER",
  "DESEMBER",
];

function formatEventTime(raw: unknown, fallback: string): string {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  const sqlTime = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (sqlTime) {
    return `Pukul ${sqlTime[1].padStart(2, "0")}.${sqlTime[2]} WIB`;
  }
  return trimmed;
}

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T18:30:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T18:30:00+07:00");
}

function buildCalendarMonth(dateObj: Date) {
  const year = dateObj.getFullYear();
  const month = dateObj.getMonth();
  const highlightDay = dateObj.getDate();
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<number | null> = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return {
    monthYear: `${MONTH_NAMES_ID[month]} ${year}`,
    highlightDay,
    cells,
  };
}

function getSkylinePhaseMeta(index: number, total: number): {
  code: string;
  phase: string;
  variant: "cocktail" | "toast" | "citylight";
} {
  if (index === 0) {
    return { code: "DUSK", phase: "SUNSET CHECK-IN", variant: "cocktail" };
  }
  if (index === total - 1) {
    return { code: "CITYLIGHT", phase: "NIGHT LOUNGE", variant: "citylight" };
  }
  return {
    code: `HOUR 0${index + 1}`,
    phase: "TWILIGHT DINNER",
    variant: index % 2 === 1 ? "toast" : "cocktail",
  };
}

export default function TwilightSkylineGoldTheme({
  data,
  guest,
  previewMode = false,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps) {
  const searchParams = useSearchParams();
  const dj = data?.data_json || {};

  const guestName =
    guest?.trim() ||
    searchParams?.get("to")?.trim() ||
    searchParams?.get("tamu")?.trim() ||
    "Tamu Undangan";

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [isOpening, setIsOpening] = useState(false);
  const [skylineActive, setSkylineActive] = useState(false);
  const [skylineOrigin, setSkylineOrigin] = useState<{ x: number; y: number } | null>(null);
  const sealBtnRef = useRef<HTMLButtonElement | null>(null);
  const [activeSection, setActiveSection] = useState<"event" | "rsvp">(
    previewSection === 3 ? "rsvp" : "event"
  );
  const [turnAnim, setTurnAnim] = useState<"idle" | "out-next" | "out-prev">("idle");
  const [veilKey, setVeilKey] = useState(0);
  const [veilActive, setVeilActive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // RSVP state
  const [rsvpName, setRsvpName] = useState(guestName !== "Tamu Undangan" ? guestName : "");
  const [rsvpHadir, setRsvpHadir] = useState(true);
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const timerRefs = useRef<number[]>([]);

  const effectiveIsOpen = previewMode && previewSection ? previewSection > 1 : isOpen;
  const effectiveSection: "event" | "rsvp" =
    previewMode && previewSection
      ? previewSection >= 3
        ? "rsvp"
        : "event"
      : activeSection;

  // Feature flags strictly aligned with Reuni & Kantor category personalization:
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);

  const showProfilUtama = isOn("profil_utama", true);
  const showCountdown = isOn("countdown", true);
  const showDresscode = isOn("dresscode", true);
  const showGallery = isOn("galeri", true);
  const showCommittee = isOn("susunan_kepanitiaan", true);
  const showMusik = isOn("musik", false) && dj.musik_disabled !== true;
  const showAmplop = isOn("amplop", false);
  const showTurut = isOn("turut_mengundang", false);

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "reuni") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "editorial" || dj.layout_id === "galeri"
      ? dj.layout_id
      : "editorial";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Content fields with cosmopolitan rooftop lounge defaults
  const judulSampul = (dj.judul_sampul || "TWILIGHT SKYLINE & GOLD").trim();
  const mainTitle = (data?.nama_anak || "ANNUAL GATHERING & REUNION").trim();
  const cohortSubtitle = (dj.label_acara || "ANGKATAN 2016 • SKYLINE ROOFTOP LOUNGE")
    .replace(/:$/, "")
    .trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);
  const eventYear = eventDateObj.getFullYear();

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 18.30 WIB");
  const venueShort = (dj.tempat_singkat || "Skyline Rooftop Bar, SCBD Jakarta").trim();
  const addressText = (data?.lokasi || "Skyline Rooftop Lounge, Kawasan SCBD, Jakarta Selatan").trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;
  const regionLabel = extractLocationRegion(venueShort, addressText, "SKYLINE");
  const mapsCoords = extractCoordsFromMapsUrl(data?.maps_url);

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const customCoverPhoto =
    typeof data?.foto_cover === "string" && data.foto_cover.trim()
      ? data.foto_cover.trim()
      : "";
  const customEventPhoto =
    typeof data?.foto_acara === "string" && data.foto_acara.trim()
      ? data.foto_acara.trim()
      : "";
  const hasCustomCover = Boolean(customCoverPhoto);
  const coverPhotoSrc = customCoverPhoto || "/images/twilight-skyline-rooftop-cover.jpg";
  const mastheadPhotoSrc = customEventPhoto || coverPhotoSrc;
  const hasCustomMasthead = Boolean(customEventPhoto || customCoverPhoto);

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (dj.dresscode_note || "Urban Chic & Cocktail Attire").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const hiburanRaw = (
    data?.hiburan || "Live Acoustic Rooftop, Sunset Photo Terrace, Doorprize & Citylight Networking"
  ).trim();
  const hiburanList = hiburanRaw
    .split(/[,\n&]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const committeeList: HostPerson[] =
    Array.isArray(data?.orang_berbahagia) &&
    data.orang_berbahagia.some((p) => p?.nama?.trim())
      ? data.orang_berbahagia.filter((p) => p?.nama?.trim())
      : DEFAULT_COMMITTEE;

  const accounts: AccountItem[] =
    Array.isArray(data?.rekening) && data.rekening.length > 0 ? data.rekening : DEFAULT_ACCOUNTS;

  const turutList = Array.isArray(data?.turut_mengundang)
    ? data.turut_mengundang.filter((t) => Boolean(t && t.trim()))
    : [];

  const organizerName = (data?.nama_orang_tua || "Panitia Pelaksana Annual Gathering & Reunion").trim();
  const greetingText = (
    data?.ayat?.trim() ||
    "Di bawah cahaya senja dan gemerlap lampu kota dari ketinggian rooftop lounge, kami mengundang Bapak/Ibu serta seluruh rekan untuk kembali bertemu, berbagi cerita, dan merayakan kebersamaan."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Suatu kebahagiaan bagi kami dapat menyambut kehadiran Bapak/Ibu dan seluruh rekan pada malam kebersamaan ini."
  ).trim();

  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, mins, secs });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [eventTargetMs]);

  useEffect(() => {
    const timers = timerRefs.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleOpenRooftop = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    if (sealBtnRef.current) {
      const rect = sealBtnRef.current.getBoundingClientRect();
      setSkylineOrigin({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    } else {
      setSkylineOrigin(null);
    }
    setIsOpening(true);
    setSkylineActive(true);
  };

  const handleSkylinePeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleSkylineComplete = () => {
    setSkylineActive(false);
  };

  const handleSwitchSection = (target: "event" | "rsvp") => {
    if (previewMode) {
      onPreviewSectionChange?.(target === "rsvp" ? 3 : 2);
      return;
    }
    if (target === effectiveSection || turnAnim !== "idle") return;
    setTurnAnim(target === "rsvp" ? "out-next" : "out-prev");
    setVeilKey((k) => k + 1);
    setVeilActive(true);

    const t1 = window.setTimeout(() => {
      setActiveSection(target);
      setTurnAnim("idle");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 260);
    const t2 = window.setTimeout(() => {
      setVeilActive(false);
    }, 660);
    timerRefs.current.push(t1, t2);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text.replace(/\s+/g, ""));
      setCopiedId(id);
      const t = window.setTimeout(() => setCopiedId(null), 1800);
      timerRefs.current.push(t);
    } catch {
      setCopiedId(id);
    }
  };

  const handleBuildGoogleCalendarUrl = () => {
    const startIso = eventDateObj.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const endDate = new Date(eventDateObj.getTime() + 4 * 60 * 60 * 1000);
    const endIso = endDate.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${mainTitle} — ${cohortSubtitle}`,
      dates: `${startIso}/${endIso}`,
      location: addressText,
      details: greetingText,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const handleRsvpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) {
      setRsvpError("Mohon tulis nama Anda terlebih dahulu.");
      return;
    }
    setRsvpError(null);
    setRsvpSubmitting(true);

    if (previewMode || !data?.slug) {
      const t = window.setTimeout(() => {
        setRsvpSubmitting(false);
        setRsvpSubmitted(true);
      }, 360);
      timerRefs.current.push(t);
      return;
    }

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          nama: rsvpName.trim(),
          hadir: rsvpHadir,
          ucapan: rsvpMessage.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim konfirmasi.");
      setRsvpSubmitted(true);
    } catch {
      setRsvpError("Konfirmasi belum terkirim, silakan coba lagi sebentar.");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const musicSrc = typeof dj.musik_url === "string" ? dj.musik_url.trim() : "";
  const musicTitle =
    typeof dj.musik_judul === "string" && dj.musik_judul.trim()
      ? dj.musik_judul.trim()
      : "Twilight Rooftop Acoustic";

  const gallerySectionBlock = showGallery ? (
    <TwilightSkylineGallery
      spec={gridSpec}
      items={galleryItems}
      previewMode={previewMode}
    />
  ) : null;

  return (
    <div className={`tsg-root${previewMode ? " is-preview" : ""}`}>
      {/* Cosmopolitan Gunmetal Slate, Indigo Silk, Brass Stirrer, Cufflinks & Pen Backdrop */}
      <div className="tsg-backdrop" aria-hidden="true" />

      {/* Gently Drifting Rooftop Fairy-Light Bokeh & Twinkling Twilight Stars */}
      <FallingTwilightSkyline density={effectiveIsOpen ? "calm" : "normal"} />

      {/* 60–120fps Illuminated Photorealistic City Skyline Terrace Doors Opening Engine */}
      <TwilightSkylineOverlay
        active={skylineActive}
        origin={skylineOrigin}
        onSkylinePeak={handleSkylinePeak}
        onComplete={handleSkylineComplete}
      />

      {/* 60fps Warm Amber Twilight Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`tsg-twilight-veil${veilActive ? " is-sweeping" : ""}`}
        aria-hidden="true"
      />

      {/* Optional Music Player (default OFF for Reuni & Kantor unless enabled) */}
      {showMusik && musicSrc && effectiveIsOpen && !previewMode ? (
        <MusicPlayer
          src={musicSrc}
          title={musicTitle}
          startTime={dj.musik_start}
          endTime={dj.musik_end}
        />
      ) : null}

      {/* ================================================================
          SECTION 1: METROPOLITAN SKY-LOUNGE MAGAZINE & ROOFTOP TERRACE COVER
          Full interactive edition aligned with the Twilight Skyline & Gold catalog cover
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="tsg-cover-stage">
          <div className={`tsg-magazine-frame${isOpening ? " is-opening" : ""}`}>
            {/* Full-Bleed Cover Photo (Admin Group/Organization Photo or Default Rooftop Terrace) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverPhotoSrc}
              alt={hasCustomCover ? `Foto Sampul ${mainTitle}` : "Twilight Skyline Rooftop Lounge"}
              className="tsg-magazine-photo"
              style={hasCustomCover ? { objectPosition: "center 26%" } : undefined}
            />
            <div className="tsg-sun-sheen" aria-hidden="true" />
            <div className="tsg-magazine-top-scrim" aria-hidden="true" />
            <div className="tsg-magazine-bottom-scrim" aria-hidden="true" />
            <div className="tsg-magazine-hairline" aria-hidden="true" />

            {/* Upper Blue-Hour Sky Editorial Masthead */}
            <header className="tsg-sky-masthead">
              <div className="tsg-sky-meta-row">
                <span className="tsg-sky-pill">{mapsCoords || regionLabel}</span>
                <span className="tsg-sky-year">{eventYear}</span>
              </div>

              <div className="tsg-sky-title-wrap">
                <span className="tsg-sky-kicker">
                  <span className="tsg-sky-rule" aria-hidden="true" />
                  {judulSampul}
                </span>
                <h1 className="tsg-sky-title">{mainTitle}</h1>
                <div className="tsg-sky-cohort">{cohortSubtitle}</div>
              </div>
            </header>

            {/* Lower Frosted Midnight-Indigo Glass Penthouse Terrace Card */}
            <aside className="tsg-glass-card" aria-label="Detail Acara & Tamu Rooftop">
              <div className="tsg-glass-top">
                <div className="tsg-glass-guest">
                  <span className="tsg-guest-kicker">Kepada Yth. Bapak / Ibu / Rekan</span>
                  <strong className="tsg-guest-name">{guestName}</strong>
                </div>
                <div className="tsg-glass-meta">
                  <span>{venueShort}</span>
                  <span className="tsg-glass-dot" aria-hidden="true">✦</span>
                  <span>
                    {dateDisplay} · {timeDisplay}
                  </span>
                </div>
                {showDresscode ? (
                  <div className="tsg-glass-dress">Attire: {dresscodeNote}</div>
                ) : null}
              </div>

              {/* Split Frosted Vellum City-Skyline Band + Interactive Warm Brass Wax Seal */}
              <div className="tsg-card-sash-wrap">
                <div className="tsg-vellum-half is-left" aria-hidden="true">
                  <VellumSkylineBandSvg className="tsg-card-vellum-svg" />
                </div>
                <div className="tsg-vellum-half is-right" aria-hidden="true">
                  <VellumSkylineBandSvg className="tsg-card-vellum-svg" />
                </div>
                <button
                  ref={sealBtnRef}
                  type="button"
                  className={`tsg-arch-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenRooftop}
                  aria-label="Ketuk segel lilin pencakar langit untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/twilight-skyline-wax-seal.png"
                    alt="Segel Lilin Pencakar Langit & Bulan Sabit"
                    className="tsg-arch-seal-img"
                  />
                </button>
              </div>

              <div className="tsg-glass-bottom">
                <button
                  type="button"
                  className="tsg-open-btn"
                  onClick={handleOpenRooftop}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Skyline Rooftop..." : "Buka Skyline Rooftop"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <p className="tsg-open-hint">
                  Ketuk segel pencakar langit emas atau tombol di atas untuk membuka night guide
                </p>
              </div>
            </aside>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: METROPOLITAN PENTHOUSE NIGHT GUIDE (SECTION 2 & 3)
           ================================================================ */
        <main className="tsg-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`tsg-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Panoramic Twilight Indigo & Golden Citylight Masthead */}
              <header className="tsg-masthead">
                <div className="tsg-masthead-bg" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mastheadPhotoSrc}
                    alt=""
                    className="tsg-masthead-img"
                    style={hasCustomMasthead ? { objectPosition: "center 28%" } : undefined}
                  />
                  <div className="tsg-masthead-scrim" />
                </div>

                <div className="tsg-masthead-inner">
                  <div className="tsg-masthead-meta">
                    <span>SKY-LOUNGE GUIDE · {eventYear}</span>
                    <span>{mapsCoords || regionLabel}</span>
                  </div>

                  <TwilightSkylineCrestSvg className="tsg-masthead-crest" />

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/twilight-skyline-wax-seal.png"
                    alt=""
                    className="tsg-hero-seal"
                    aria-hidden="true"
                  />

                  <span className="tsg-masthead-kicker">{judulSampul}</span>
                  <h1 className="tsg-hero-title">{mainTitle}</h1>
                  <div className="tsg-hero-sub">{cohortSubtitle}</div>

                  {showProfilUtama ? <p className="tsg-hero-story">{greetingText}</p> : null}
                </div>
              </header>

              {/* Metropolitan Skyline Countdown Bar */}
              {showCountdown ? (
                <section className="tsg-skyline-clock" aria-label="Hitung mundur acara">
                  <div className="tsg-clock-head">
                    <span className="tsg-clock-label">TWILIGHT HOUR IN</span>
                    <span className="tsg-clock-date">{dateDisplay}</span>
                  </div>
                  <div className="tsg-countdown-grid">
                    <div className="tsg-countdown-box">
                      <span className="tsg-countdown-num">
                        {String(countdown.days).padStart(2, "0")}
                      </span>
                      <span className="tsg-countdown-lbl">Hari</span>
                    </div>
                    <div className="tsg-countdown-box">
                      <span className="tsg-countdown-num">
                        {String(countdown.hours).padStart(2, "0")}
                      </span>
                      <span className="tsg-countdown-lbl">Jam</span>
                    </div>
                    <div className="tsg-countdown-box">
                      <span className="tsg-countdown-num">
                        {String(countdown.mins).padStart(2, "0")}
                      </span>
                      <span className="tsg-countdown-lbl">Menit</span>
                    </div>
                    <div className="tsg-countdown-box">
                      <span className="tsg-countdown-num">
                        {String(countdown.secs).padStart(2, "0")}
                      </span>
                      <span className="tsg-countdown-lbl">Detik</span>
                    </div>
                  </div>
                </section>
              ) : null}

              <div className="tsg-sheet-body">
                {/* Detail Acara & Lokasi — Bespoke Skyline Icons & Twilight Indigo Calendar */}
                <section className="tsg-block">
                  <div className="tsg-section-head">
                    <span className="tsg-kicker">Rooftop Terrace &amp; Schedule</span>
                    <h2 className="tsg-section-title">Waktu &amp; Lokasi</h2>
                    <SkylineDividerSvg className="tsg-deco-divider" />
                  </div>

                  <div className="tsg-event-grid">
                    <div className="tsg-info-list">
                      <div className="tsg-info-row">
                        <span className="tsg-sky-badge" aria-hidden="true">
                          <TwilightDateIconSvg className="tsg-sky-icon" />
                        </span>
                        <div>
                          <span className="tsg-info-label">Hari &amp; Tanggal</span>
                          <span className="tsg-info-val">{dateDisplay}</span>
                        </div>
                      </div>
                      <div className="tsg-info-row">
                        <span className="tsg-sky-badge" aria-hidden="true">
                          <TwilightTimeIconSvg className="tsg-sky-icon" />
                        </span>
                        <div>
                          <span className="tsg-info-label">Waktu Pelaksanaan</span>
                          <span className="tsg-info-val">{timeDisplay}</span>
                        </div>
                      </div>
                      <div className="tsg-info-row">
                        <span className="tsg-sky-badge" aria-hidden="true">
                          <TwilightRooftopIconSvg className="tsg-sky-icon" />
                        </span>
                        <div>
                          <span className="tsg-info-label">Lokasi Rooftop</span>
                          <span className="tsg-info-val">{venueShort}</span>
                          {addressText !== venueShort ? (
                            <span className="tsg-info-sub">{addressText}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Midnight Twilight Indigo & Amber-Gold Rooftop Calendar */}
                    <div className="tsg-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                      <div className="tsg-cal-header">
                        <span className="tsg-cal-month">{calendarData.monthYear}</span>
                        <span className="tsg-cal-daytag">{hariAcara.toUpperCase()}</span>
                      </div>
                      <div className="tsg-cal-grid">
                        {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                          <span key={i} className="tsg-cal-dow">
                            {dow}
                          </span>
                        ))}
                        {calendarData.cells.map((day, idx) => (
                          <span
                            key={idx}
                            className={`tsg-cal-day${
                              day === calendarData.highlightDay ? " is-today" : ""
                            }`}
                          >
                            {day ?? ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="tsg-action-row">
                    <a href={mapsUrl} target="_blank" rel="noreferrer" className="tsg-btn-primary">
                      <span>Navigasi ke Rooftop</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                    <a
                      href={handleBuildGoogleCalendarUrl()}
                      target="_blank"
                      rel="noreferrer"
                      className="tsg-btn-secondary"
                    >
                      <span>Simpan Kalender</span>
                    </a>
                  </div>
                </section>

                {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                {/* RUNDOWN ACARA — Dusk-to-Citylight Skyline Schedule (Mandatory) */}
                <section className="tsg-block">
                  <div className="tsg-section-head">
                    <span className="tsg-kicker">Dusk to Citylight</span>
                    <h2 className="tsg-section-title">Rundown Acara</h2>
                    <SkylineDividerSvg className="tsg-deco-divider" />
                  </div>

                  <div className="tsg-hours-list">
                    {rundownItems.map((item, idx) => {
                      const ph = getSkylinePhaseMeta(idx, rundownItems.length);
                      return (
                        <div key={idx} className="tsg-hour-row">
                          <div className="tsg-hour-emblem" aria-hidden="true">
                            <TwilightHourIconSvg variant={ph.variant} className="tsg-hour-svg" />
                          </div>
                          <div className="tsg-hour-card">
                            <div className="tsg-hour-meta">
                              <span className="tsg-hour-badge">
                                {ph.code} · {ph.phase}
                              </span>
                              {item.time ? (
                                <span className="tsg-hour-time">{item.time} WIB</span>
                              ) : null}
                            </div>
                            <div className="tsg-hour-title">{item.title}</div>
                            {item.desc ? <p className="tsg-hour-desc">{item.desc}</p> : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* DRESSCODE — Urban Chic & Cocktail Palette Cards */}
                {showDresscode ? (
                  <section className="tsg-block">
                    <div className="tsg-section-head">
                      <span className="tsg-kicker">Urban Chic &amp; Cocktail</span>
                      <h2 className="tsg-section-title">Dresscode</h2>
                      <SkylineDividerSvg className="tsg-deco-divider" />
                    </div>
                    <div className="tsg-urban-swatches" aria-label="Palet warna busana">
                      {dresscodeSwatches.map((hex, idx) => {
                        const upper = hex.toUpperCase();
                        const label = TWILIGHT_SWATCH_LABELS[upper] || `Tone 0${idx + 1}`;
                        return (
                          <div key={`${hex}-${idx}`} className="tsg-urban-chip" title={hex}>
                            <span
                              className="tsg-urban-dot"
                              style={{ backgroundColor: hex }}
                            />
                            <span className="tsg-urban-name">{label}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="tsg-dress-note">{dresscodeNote}</p>
                  </section>
                ) : null}

                {/* GALERI 16:10 (After Rundown & Dresscode per Reuni preset) */}
                {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                {/* INFO HIBURAN — Midnight Sky-Lounge Entertainment Panel (Mandatory) */}
                <section className="tsg-lounge-panel">
                  <div className="tsg-section-head is-dark">
                    <span className="tsg-kicker is-dark">Citylight Terrace Lounge</span>
                    <h2 className="tsg-section-title is-dark">Info Hiburan</h2>
                    <SkylineDividerSvg className="tsg-deco-divider" />
                  </div>
                  <div className="tsg-lounge-grid">
                    {hiburanList.map((item, idx) => (
                      <div key={idx} className="tsg-lounge-plaque">
                        <TwilightStarBulletSvg className="tsg-lounge-bullet" />
                        <span className="tsg-lounge-text">{item}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* SUSUNAN KEPANITIAAN — Rooftop Hosts & Committee */}
                {showCommittee && committeeList.length > 0 ? (
                  <section className="tsg-block">
                    <div className="tsg-section-head">
                      <span className="tsg-kicker">Rooftop Organizing Hosts</span>
                      <h2 className="tsg-section-title">Susunan Kepanitiaan</h2>
                      <SkylineDividerSvg className="tsg-deco-divider" />
                    </div>
                    <div className="tsg-committee-grid">
                      {committeeList.map((member, idx) => (
                        <div key={idx} className="tsg-committee-card">
                          <span className="tsg-committee-role">
                            {member.keterangan || "Panitia Acara"}
                          </span>
                          <span className="tsg-committee-name">{member.nama}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}

                <div className="tsg-nav-row">
                  <button
                    type="button"
                    className="tsg-nav-btn"
                    onClick={() => handleSwitchSection("rsvp")}
                  >
                    <span>Lanjut ke Rooftop Guest List &amp; RSVP</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: METROPOLITAN ROOFTOP GUEST LIST & RSVP
               ============================================================ */
            <article
              key="section-rsvp"
              className={`tsg-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Midnight Twilight Indigo & Brushed Brass RSVP Header */}
              <header className="tsg-rsvp-header">
                <div className="tsg-rsvp-meta">
                  <span>SKYLINE GUEST LIST · RSVP</span>
                  <span>{regionLabel}</span>
                </div>
                <TwilightSkylineCrestSvg className="tsg-rsvp-crest" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/twilight-skyline-wax-seal.png"
                  alt="Segel Pencakar Langit Emas"
                  className="tsg-rsvp-seal"
                />
                <h2 className="tsg-rsvp-title">Konfirmasi Kehadiran &amp; Ucapan</h2>
                <p className="tsg-rsvp-sub">{venueShort}</p>
              </header>

              <div className="tsg-sheet-body">
                {/* Turut Mengundang (Top of Section 3 when enabled) */}
                {showTurut && turutList.length > 0 ? (
                  <section className="tsg-block" style={{ marginTop: 0 }}>
                    <div className="tsg-section-head">
                      <span className="tsg-kicker">Mitra &amp; Koordinator</span>
                      <h2 className="tsg-section-title">Turut Mengundang</h2>
                      <SkylineDividerSvg className="tsg-deco-divider" />
                    </div>
                    <div className="tsg-turut-list">
                      {turutList.map((person, idx) => (
                        <div key={idx}>{person}</div>
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* Amplop Digital / Kontribusi (Optional, default OFF) */}
                {showAmplop ? (
                  <section
                    className="tsg-block"
                    style={{ marginTop: showTurut && turutList.length > 0 ? 18 : 0 }}
                  >
                    <div className="tsg-section-head">
                      <span className="tsg-kicker">Kontribusi &amp; Apresiasi</span>
                      <h2 className="tsg-section-title">Amplop Digital</h2>
                      <SkylineDividerSvg className="tsg-deco-divider" />
                    </div>
                    <div className="tsg-account-grid">
                      {accounts.map((acc, idx) => {
                        const accKey = acc.id || `${acc.label}-${idx}`;
                        const isCopied = copiedId === accKey;
                        return (
                          <div key={accKey} className="tsg-account-card">
                            <div>
                              <div className="tsg-account-bank">{acc.label}</div>
                              <div className="tsg-account-no">{acc.no}</div>
                              <div className="tsg-account-name">a.n. {acc.name}</div>
                            </div>
                            <button
                              type="button"
                              className={`tsg-copy-btn${isCopied ? " is-copied" : ""}`}
                              onClick={() => handleCopy(accKey, acc.no)}
                            >
                              {isCopied ? "Tersalin ✓" : "Salin"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ) : null}

                {/* Rooftop Guest List RSVP Form */}
                <section
                  className="tsg-rsvp-section"
                  style={{
                    marginTop: (showTurut && turutList.length > 0) || showAmplop ? 20 : 0,
                  }}
                >
                  {rsvpSubmitted ? (
                    <div className="tsg-rsvp-done">
                      <span className="tsg-rsvp-stamp">ROOFTOP GUEST CONFIRMED</span>
                      <h4>Terima Kasih, {rsvpName || guestName}</h4>
                      <p>
                        Konfirmasi kehadiran dan pesan hangat Anda telah tercatat oleh panitia. Kami
                        nantikan kehadiran Anda di Skyline Rooftop Lounge!
                      </p>
                    </div>
                  ) : (
                    <form className="tsg-form" onSubmit={handleRsvpSubmit}>
                      <div className="tsg-field">
                        <label htmlFor="tsg-rsvp-name" className="tsg-field-label">
                          Nama Tamu / Divisi
                        </label>
                        <input
                          id="tsg-rsvp-name"
                          type="text"
                          className="tsg-input"
                          placeholder="Tuliskan nama Anda"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="tsg-field">
                        <span className="tsg-field-label">Konfirmasi Kehadiran Rooftop</span>
                        <div className="tsg-attend-row">
                          <button
                            type="button"
                            className={`tsg-attend-btn${rsvpHadir ? " is-active" : ""}`}
                            onClick={() => setRsvpHadir(true)}
                          >
                            ✓ Hadir di Rooftop
                          </button>
                          <button
                            type="button"
                            className={`tsg-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                            onClick={() => setRsvpHadir(false)}
                          >
                            Maaf Berhalangan
                          </button>
                        </div>
                      </div>

                      <div className="tsg-field">
                        <label htmlFor="tsg-rsvp-msg" className="tsg-field-label">
                          Ucapan &amp; Sapaan Rekan
                        </label>
                        <textarea
                          id="tsg-rsvp-msg"
                          rows={3}
                          className="tsg-textarea"
                          placeholder="Tuliskan salam hangat atau pesan terbaik untuk rekan-rekan..."
                          value={rsvpMessage}
                          onChange={(e) => setRsvpMessage(e.target.value)}
                        />
                      </div>

                      {rsvpError ? (
                        <p style={{ color: "#991b1b", fontSize: "0.78rem", fontWeight: 600 }}>
                          {rsvpError}
                        </p>
                      ) : null}

                      <button
                        type="submit"
                        className="tsg-submit-btn"
                        disabled={rsvpSubmitting}
                      >
                        {rsvpSubmitting ? "Mengirim..." : "Konfirmasi Kehadiran"}
                      </button>
                    </form>
                  )}
                </section>

                <div className="tsg-nav-row">
                  <button
                    type="button"
                    className="tsg-nav-btn is-secondary"
                    onClick={() => handleSwitchSection("event")}
                  >
                    <span aria-hidden="true">←</span>
                    <span>Kembali ke Rooftop Guide</span>
                  </button>
                </div>

                <footer className="tsg-closing">
                  <p className="tsg-closing-text">{footerText}</p>
                  <div className="tsg-closing-host">{organizerName}</div>
                </footer>
              </div>
            </article>
          )}

          {/* Sticky Bottom Navigation — Twilight Indigo & Amber Gold Glass Bar (NO Back-to-Cover!) */}
          <nav className="tsg-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`tsg-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Rooftop Guide
            </button>
            <button
              type="button"
              className={`tsg-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              Guest List RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
