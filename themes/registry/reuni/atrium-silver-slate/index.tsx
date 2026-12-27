"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingAtriumSilver } from "@/themes/shared/FallingAtriumSilver";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../locationMeta";
import { AtriumGlassOverlay } from "./AtriumGlassOverlay";
import {
  AtriumBuildingIconSvg,
  AtriumCubeBulletSvg,
  AtriumCubeDividerSvg,
  AtriumDateIconSvg,
  AtriumModuleIconSvg,
  AtriumTimeIconSvg,
  AtriumTrussCrestSvg,
  VellumOfficeSketchBandSvg,
} from "./AtriumOrnamentsSvg";
import { AtriumSilverGallery } from "./AtriumSilverGallery";
import "./atrium-silver-slate.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bendahara Panitia Gathering" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Bendahara Panitia Gathering" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#F8F7F4", "#C9CED1", "#647E89", "#DECAB2", "#52704F"];

const ATRIUM_SWATCH_LABELS: Record<string, string> = {
  "#F8F7F4": "Crisp Ivory",
  "#C9CED1": "Dove Grey",
  "#647E89": "Slate Teal",
  "#DECAB2": "Nordic Birch",
  "#52704F": "Botanical Leaf",
};

const DEFAULT_RUNDOWN = [
  {
    time: "15.00",
    title: "Atrium Check-In & Coffee Lounge Welcome",
    desc: "Registrasi alumni & rekan kantor serta sesi ramah tamah di lounge atrium.",
  },
  {
    time: "16.00",
    title: "Homecoming Keynote, Campus Tour & Panel Talk",
    desc: "Sambutan hangat, kilas balik perjalanan tim & alumni, dan bincang inspiratif di bawah langit-langit kaca.",
  },
  {
    time: "17.30",
    title: "Live Acoustic Session, Networking & Group Photo",
    desc: "Hiburan musik akustik santai, jamuan sore bersama, pembagian apresiasi, dan foto bersama di atrium utama.",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  { nama: "Budi Santoso, S.T.", keterangan: "Ketua Panitia" },
  { nama: "Rina Kartika", keterangan: "Sekretaris" },
  { nama: "Dwi Prasetyo", keterangan: "Bendahara" },
  { nama: "Hendra Wijaya", keterangan: "Koordinator Atrium & Acara" },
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
    const parsed = new Date(`${clean}T15:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T15:00:00+07:00");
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

function getSummitModuleMeta(index: number, total: number): {
  code: string;
  phase: string;
  variant: "lounge" | "keynote" | "network";
} {
  const num = String(index + 1).padStart(2, "0");
  if (index === 0) {
    return { code: `MOD ${num}`, phase: "ATRIUM LOUNGE", variant: "lounge" };
  }
  if (index === total - 1) {
    return { code: `MOD ${num}`, phase: "NETWORKING", variant: "network" };
  }
  return {
    code: `MOD ${num}`,
    phase: "KEYNOTE & PANEL",
    variant: index % 2 === 1 ? "keynote" : "lounge",
  };
}

export default function AtriumSilverSlateTheme({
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
  const [glassActive, setGlassActive] = useState(false);
  const [glassOrigin, setGlassOrigin] = useState<{ x: number; y: number } | null>(null);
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

  // Content fields with bright contemporary office homecoming defaults
  const judulSampul = (dj.judul_sampul || "ATRIUM & SILVER SLATE").trim();
  const mainTitle = (data?.nama_anak || "OFFICE HOMECOMING & REUNION").trim();
  const cohortSubtitle = (dj.label_acara || "ALUMNI & TEAM • CREATIVE CAMPUS GATHERING")
    .replace(/:$/, "")
    .trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);
  const eventYear = eventDateObj.getFullYear();

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 15.00 WIB");
  const venueShort = (dj.tempat_singkat || "The Atrium Lounge, Kantor Pusat Jakarta").trim();
  const addressText = (data?.lokasi || "The Atrium Lounge, Gedung Kantor Pusat, Jakarta Selatan").trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;
  const regionLabel = extractLocationRegion(venueShort, addressText, "ATRIUM");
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
  const coverPhotoSrc = customCoverPhoto || "/images/atrium-silver-editorial-cover.jpg";
  const mastheadPhotoSrc = customEventPhoto || coverPhotoSrc;
  const hasCustomMasthead = Boolean(customEventPhoto || customCoverPhoto);

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (dj.dresscode_note || "Smart Casual & Light Neutrals").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const hiburanRaw = (
    data?.hiburan || "Live Acoustic Atrium, Specialty Coffee Bar, Campus Photo Wall & Doorprize"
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

  const organizerName = (data?.nama_orang_tua || "Panitia Office Homecoming & Reunion").trim();
  const greetingText = (
    data?.ayat?.trim() ||
    "Dalam suasana atrium terang yang hangat dan terbuka, kami mengundang Bapak/Ibu serta seluruh rekan alumni dan tim untuk kembali bersilaturahmi, bertukar inspirasi, dan merayakan kebersamaan."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan kehormatan bagi kami dapat menyambut kehadiran Bapak/Ibu dan seluruh rekan di The Atrium Lounge."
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

  const handleOpenAtrium = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    if (sealBtnRef.current) {
      const rect = sealBtnRef.current.getBoundingClientRect();
      setGlassOrigin({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    } else {
      setGlassOrigin(null);
    }
    setIsOpening(true);
    setGlassActive(true);
  };

  const handleDoorsPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleGlassComplete = () => {
    setGlassActive(false);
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
      : "Atrium Morning Lounge";

  const gallerySectionBlock = showGallery ? (
    <AtriumSilverGallery
      spec={gridSpec}
      items={galleryItems}
      previewMode={previewMode}
    />
  ) : null;

  return (
    <div className={`ass-root${previewMode ? " is-preview" : ""}`}>
      {/* Honed Travertine Stone & Draped Dove-Grey Linen Backdrop */}
      <div className="ass-backdrop" aria-hidden="true" />

      {/* Gently Drifting Silver Glints, Isometric Cubes & Nordic Botanical Leaves */}
      <FallingAtriumSilver density={effectiveIsOpen ? "calm" : "normal"} />

      {/* HD 3D Hinged Perspective Brushed-Silver Corporate Glass Atrium Doors Engine */}
      <AtriumGlassOverlay
        active={glassActive}
        origin={glassOrigin}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleGlassComplete}
      />

      {/* 60fps Platinum Glass Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`ass-glass-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: SWISS ARCHITECTURAL MONOGRAPH & SUNLIT ATRIUM DOSSIER COVER
          Full interactive edition aligned with the Atrium & Silver Slate catalog cover
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="ass-cover-stage">
          <div className={`ass-dossier-frame${isOpening ? " is-opening" : ""}`}>
            {/* Architectural Corner Registration Marks (+) */}
            <span className="ass-cross is-tl" aria-hidden="true">+</span>
            <span className="ass-cross is-tr" aria-hidden="true">+</span>
            <span className="ass-cross is-bl" aria-hidden="true">+</span>
            <span className="ass-cross is-br" aria-hidden="true">+</span>

            {/* Top Swiss Architectural Index Bar */}
            <header className="ass-dossier-topbar">
              <span>{regionLabel}</span>
              <span className="ass-dossier-brand">{judulSampul}</span>
              <span>{eventYear}</span>
            </header>

            {/* Bright Cover Viewport (Admin Group/Organization Photo or Default Glass Corporate Atrium) */}
            <div className="ass-atrium-viewport">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverPhotoSrc}
                alt={
                  hasCustomCover
                    ? `Foto Sampul ${mainTitle}`
                    : "Atrium & Silver Slate Glass Corporate Lounge"
                }
                className="ass-atrium-hero-photo"
                style={hasCustomCover ? { objectPosition: "center 28%" } : undefined}
              />
              <div className="ass-daylight-sheen" aria-hidden="true" />
              <span className="ass-atrium-tab">{mapsCoords || "ATRIUM DOSSIER"}</span>
            </div>

            {/* Split Frosted Vellum Office Perspective Sketch Sash + Silver Cube Wax Seal */}
            <div className="ass-card-sash-wrap">
              <div className="ass-vellum-half is-left" aria-hidden="true">
                <VellumOfficeSketchBandSvg className="ass-card-vellum-svg" />
              </div>
              <div className="ass-vellum-half is-right" aria-hidden="true">
                <VellumOfficeSketchBandSvg className="ass-card-vellum-svg" />
              </div>
              <button
                ref={sealBtnRef}
                type="button"
                className={`ass-cube-seal-btn${isOpening ? " is-unsealing" : ""}`}
                onClick={handleOpenAtrium}
                aria-label="Ketuk segel lilin kubus perak untuk membuka pintu atrium"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/atrium-silver-slate-wax-seal.png"
                  alt="Segel Lilin Kubus Arsitektur Perak"
                  className="ass-cube-seal-img"
                />
              </button>
            </div>

            {/* Lower Crisp Warm-White Swiss Dossier Panel */}
            <section
              className="ass-dossier-panel"
              aria-label="Informasi Utama Undangan Atrium & Silver Slate"
            >
              <div className="ass-dossier-copy">
                <span className="ass-dossier-kicker">{cohortSubtitle}</span>
                <h1 className="ass-dossier-title">{mainTitle}</h1>
                <div className="ass-dossier-meta">
                  <span>{venueShort}</span>
                  <span className="ass-dossier-sep" aria-hidden="true">/</span>
                  <span>
                    {dateDisplay} · {timeDisplay}
                  </span>
                </div>
                {showDresscode ? (
                  <div className="ass-dossier-dress">Attire: {dresscodeNote}</div>
                ) : null}
              </div>

              {/* Clean Dove-Grey & Slate-Teal Guest Credential Plaque */}
              <div className="ass-guest-plaque">
                <span className="ass-guest-kicker">Kepada Yth. Rekan &amp; Kolega</span>
                <span className="ass-guest-name">{guestName}</span>
              </div>

              <button
                type="button"
                className="ass-open-btn"
                onClick={handleOpenAtrium}
                disabled={isOpening}
              >
                <span>{isOpening ? "Membuka Pintu Atrium..." : "Buka Executive Dossier"}</span>
                <span aria-hidden="true">→</span>
              </button>
              <p className="ass-open-hint">
                Ketuk segel kubus perak atau tombol di atas untuk membuka agenda acara
              </p>
            </section>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SWISS ARCHITECTURAL SUMMIT DOSSIER (SECTION 2 & 3)
           ================================================================ */
        <main className="ass-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`ass-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Muted Slate-Teal & Brushed-Platinum Architectural Masthead */}
              <header className="ass-masthead">
                <div className="ass-masthead-bg" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mastheadPhotoSrc}
                    alt=""
                    className="ass-masthead-img"
                    style={hasCustomMasthead ? { objectPosition: "center 28%" } : undefined}
                  />
                  <div className="ass-masthead-scrim" />
                </div>

                <div className="ass-masthead-inner">
                  <div className="ass-masthead-meta">
                    <span>SUMMIT DOSSIER · {eventYear}</span>
                    <span>{mapsCoords || regionLabel}</span>
                  </div>

                  <AtriumTrussCrestSvg className="ass-masthead-crest" />

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/atrium-silver-slate-wax-seal.png"
                    alt=""
                    className="ass-hero-seal"
                    aria-hidden="true"
                  />

                  <span className="ass-masthead-kicker">{judulSampul}</span>
                  <h1 className="ass-hero-title">{mainTitle}</h1>
                  <div className="ass-hero-sub">{cohortSubtitle}</div>

                  {showProfilUtama ? <p className="ass-hero-story">{greetingText}</p> : null}
                </div>
              </header>

              {/* Architectural Precision Countdown Strip */}
              {showCountdown ? (
                <section className="ass-precision-clock" aria-label="Hitung mundur acara">
                  <div className="ass-clock-head">
                    <span className="ass-clock-label">SUMMIT COMMENCES IN</span>
                    <span className="ass-clock-date">{dateDisplay}</span>
                  </div>
                  <div className="ass-countdown-grid">
                    <div className="ass-countdown-box">
                      <span className="ass-countdown-num">
                        {String(countdown.days).padStart(2, "0")}
                      </span>
                      <span className="ass-countdown-lbl">Hari</span>
                    </div>
                    <div className="ass-countdown-box">
                      <span className="ass-countdown-num">
                        {String(countdown.hours).padStart(2, "0")}
                      </span>
                      <span className="ass-countdown-lbl">Jam</span>
                    </div>
                    <div className="ass-countdown-box">
                      <span className="ass-countdown-num">
                        {String(countdown.mins).padStart(2, "0")}
                      </span>
                      <span className="ass-countdown-lbl">Menit</span>
                    </div>
                    <div className="ass-countdown-box">
                      <span className="ass-countdown-num">
                        {String(countdown.secs).padStart(2, "0")}
                      </span>
                      <span className="ass-countdown-lbl">Detik</span>
                    </div>
                  </div>
                </section>
              ) : null}

              <div className="ass-sheet-body">
                {/* Detail Acara & Lokasi — Square Architectural Badges & Slate-Teal Calendar */}
                <section className="ass-block">
                  <div className="ass-section-head">
                    <span className="ass-kicker">Atrium Venue &amp; Schedule</span>
                    <h2 className="ass-section-title">Waktu &amp; Lokasi</h2>
                    <AtriumCubeDividerSvg className="ass-deco-divider" />
                  </div>

                  <div className="ass-event-grid">
                    <div className="ass-info-list">
                      <div className="ass-info-row">
                        <span className="ass-arch-badge" aria-hidden="true">
                          <AtriumDateIconSvg className="ass-arch-icon" />
                        </span>
                        <div>
                          <span className="ass-info-label">Hari &amp; Tanggal</span>
                          <span className="ass-info-val">{dateDisplay}</span>
                        </div>
                      </div>
                      <div className="ass-info-row">
                        <span className="ass-arch-badge" aria-hidden="true">
                          <AtriumTimeIconSvg className="ass-arch-icon" />
                        </span>
                        <div>
                          <span className="ass-info-label">Waktu Pelaksanaan</span>
                          <span className="ass-info-val">{timeDisplay}</span>
                        </div>
                      </div>
                      <div className="ass-info-row">
                        <span className="ass-arch-badge" aria-hidden="true">
                          <AtriumBuildingIconSvg className="ass-arch-icon" />
                        </span>
                        <div>
                          <span className="ass-info-label">Atrium &amp; Lokasi</span>
                          <span className="ass-info-val">{venueShort}</span>
                          {addressText !== venueShort ? (
                            <span className="ass-info-sub">{addressText}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Muted Slate-Teal & Brushed Silver Architectural Calendar */}
                    <div className="ass-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                      <div className="ass-cal-header">
                        <span className="ass-cal-month">{calendarData.monthYear}</span>
                        <span className="ass-cal-daytag">{hariAcara.toUpperCase()}</span>
                      </div>
                      <div className="ass-cal-grid">
                        {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                          <span key={i} className="ass-cal-dow">
                            {dow}
                          </span>
                        ))}
                        {calendarData.cells.map((day, idx) => (
                          <span
                            key={idx}
                            className={`ass-cal-day${
                              day === calendarData.highlightDay ? " is-today" : ""
                            }`}
                          >
                            {day ?? ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="ass-action-row">
                    <a href={mapsUrl} target="_blank" rel="noreferrer" className="ass-btn-primary">
                      <span>Petunjuk Arah Atrium</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                    <a
                      href={handleBuildGoogleCalendarUrl()}
                      target="_blank"
                      rel="noreferrer"
                      className="ass-btn-secondary"
                    >
                      <span>Simpan Kalender</span>
                    </a>
                  </div>
                </section>

                {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                {/* RUNDOWN ACARA — Swiss Architectural Agenda Modules (Mandatory) */}
                <section className="ass-block">
                  <div className="ass-section-head">
                    <span className="ass-kicker">Agenda Modules</span>
                    <h2 className="ass-section-title">Rundown Acara</h2>
                    <AtriumCubeDividerSvg className="ass-deco-divider" />
                  </div>

                  <div className="ass-modules-list">
                    {rundownItems.map((item, idx) => {
                      const mod = getSummitModuleMeta(idx, rundownItems.length);
                      return (
                        <div key={idx} className="ass-module-row">
                          <div className="ass-module-emblem" aria-hidden="true">
                            <AtriumModuleIconSvg variant={mod.variant} className="ass-module-svg" />
                          </div>
                          <div className="ass-module-card">
                            <div className="ass-module-meta">
                              <span className="ass-module-badge">
                                {mod.code} · {mod.phase}
                              </span>
                              {item.time ? (
                                <span className="ass-module-time">{item.time} WIB</span>
                              ) : null}
                            </div>
                            <div className="ass-module-title">{item.title}</div>
                            {item.desc ? <p className="ass-module-desc">{item.desc}</p> : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* DRESSCODE — Modern Executive Material Sample Board */}
                {showDresscode ? (
                  <section className="ass-block">
                    <div className="ass-section-head">
                      <span className="ass-kicker">Architectural Material Board</span>
                      <h2 className="ass-section-title">Dresscode</h2>
                      <AtriumCubeDividerSvg className="ass-deco-divider" />
                    </div>
                    <div className="ass-material-grid" aria-label="Palet warna busana">
                      {dresscodeSwatches.map((hex, idx) => {
                        const upper = hex.toUpperCase();
                        const label = ATRIUM_SWATCH_LABELS[upper] || `Tone 0${idx + 1}`;
                        return (
                          <div key={`${hex}-${idx}`} className="ass-material-tile" title={hex}>
                            <span
                              className="ass-material-chip"
                              style={{ backgroundColor: hex }}
                            />
                            <span className="ass-material-code">0{idx + 1}</span>
                            <span className="ass-material-name">{label}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="ass-dress-note">{dresscodeNote}</p>
                  </section>
                ) : null}

                {/* GALERI 16:10 (After Rundown & Dresscode per Reuni preset) */}
                {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                {/* INFO HIBURAN — Muted Slate-Teal Atrium Lounge Board (Mandatory) */}
                <section className="ass-lounge-board">
                  <div className="ass-section-head is-dark">
                    <span className="ass-kicker is-dark">Atrium Lounge Programme</span>
                    <h2 className="ass-section-title is-dark">Info Hiburan</h2>
                    <AtriumCubeDividerSvg className="ass-deco-divider" />
                  </div>
                  <div className="ass-lounge-grid">
                    {hiburanList.map((item, idx) => (
                      <div key={idx} className="ass-lounge-plaque">
                        <AtriumCubeBulletSvg className="ass-lounge-bullet" />
                        <span className="ass-lounge-text">{item}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* SUSUNAN KEPANITIAAN — Executive Organizing Board */}
                {showCommittee && committeeList.length > 0 ? (
                  <section className="ass-block">
                    <div className="ass-section-head">
                      <span className="ass-kicker">Organizing Board</span>
                      <h2 className="ass-section-title">Susunan Kepanitiaan</h2>
                      <AtriumCubeDividerSvg className="ass-deco-divider" />
                    </div>
                    <div className="ass-committee-grid">
                      {committeeList.map((member, idx) => (
                        <div key={idx} className="ass-committee-card">
                          <span className="ass-committee-role">
                            {member.keterangan || "Panitia Acara"}
                          </span>
                          <span className="ass-committee-name">{member.nama}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}

                <div className="ass-nav-row">
                  <button
                    type="button"
                    className="ass-nav-btn"
                    onClick={() => handleSwitchSection("rsvp")}
                  >
                    <span>Lanjut ke Konfirmasi Kehadiran &amp; RSVP</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: EXECUTIVE ATTENDANCE & RSVP DOSSIER
               ============================================================ */
            <article
              key="section-rsvp"
              className={`ass-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Muted Slate-Teal & Brushed Platinum RSVP Header */}
              <header className="ass-rsvp-header">
                <div className="ass-rsvp-meta">
                  <span>EXECUTIVE ATTENDANCE · RSVP</span>
                  <span>{regionLabel}</span>
                </div>
                <AtriumTrussCrestSvg className="ass-rsvp-crest" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/atrium-silver-slate-wax-seal.png"
                  alt="Segel Kubus Perak"
                  className="ass-rsvp-seal"
                />
                <h2 className="ass-rsvp-title">Konfirmasi Kehadiran &amp; Pesan</h2>
                <p className="ass-rsvp-sub">{venueShort}</p>
              </header>

              <div className="ass-sheet-body">
                {/* Turut Mengundang (Top of Section 3 when enabled) */}
                {showTurut && turutList.length > 0 ? (
                  <section className="ass-block" style={{ marginTop: 0 }}>
                    <div className="ass-section-head">
                      <span className="ass-kicker">Mitra &amp; Koordinator</span>
                      <h2 className="ass-section-title">Turut Mengundang</h2>
                      <AtriumCubeDividerSvg className="ass-deco-divider" />
                    </div>
                    <div className="ass-turut-list">
                      {turutList.map((person, idx) => (
                        <div key={idx}>{person}</div>
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* Amplop Digital / Kontribusi (Optional, default OFF) */}
                {showAmplop ? (
                  <section
                    className="ass-block"
                    style={{ marginTop: showTurut && turutList.length > 0 ? 18 : 0 }}
                  >
                    <div className="ass-section-head">
                      <span className="ass-kicker">Kontribusi &amp; Apresiasi</span>
                      <h2 className="ass-section-title">Amplop Digital</h2>
                      <AtriumCubeDividerSvg className="ass-deco-divider" />
                    </div>
                    <div className="ass-account-grid">
                      {accounts.map((acc, idx) => {
                        const accKey = acc.id || `${acc.label}-${idx}`;
                        const isCopied = copiedId === accKey;
                        return (
                          <div key={accKey} className="ass-account-card">
                            <div>
                              <div className="ass-account-bank">{acc.label}</div>
                              <div className="ass-account-no">{acc.no}</div>
                              <div className="ass-account-name">a.n. {acc.name}</div>
                            </div>
                            <button
                              type="button"
                              className={`ass-copy-btn${isCopied ? " is-copied" : ""}`}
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

                {/* Executive RSVP Form */}
                <section
                  className="ass-rsvp-section"
                  style={{
                    marginTop: (showTurut && turutList.length > 0) || showAmplop ? 20 : 0,
                  }}
                >
                  {rsvpSubmitted ? (
                    <div className="ass-rsvp-done">
                      <span className="ass-rsvp-stamp">ATTENDANCE REGISTERED</span>
                      <h4>Terima Kasih, {rsvpName || guestName}</h4>
                      <p>
                        Konfirmasi kehadiran dan pesan Anda telah tercatat oleh panitia. Kami
                        nantikan kehadiran Anda di The Atrium Lounge!
                      </p>
                    </div>
                  ) : (
                    <form className="ass-form" onSubmit={handleRsvpSubmit}>
                      <div className="ass-field">
                        <label htmlFor="ass-rsvp-name" className="ass-field-label">
                          Nama Tamu / Divisi
                        </label>
                        <input
                          id="ass-rsvp-name"
                          type="text"
                          className="ass-input"
                          placeholder="Tuliskan nama Anda"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="ass-field">
                        <span className="ass-field-label">Konfirmasi Kehadiran</span>
                        <div className="ass-attend-row">
                          <button
                            type="button"
                            className={`ass-attend-btn${rsvpHadir ? " is-active" : ""}`}
                            onClick={() => setRsvpHadir(true)}
                          >
                            ✓ Hadir di Atrium
                          </button>
                          <button
                            type="button"
                            className={`ass-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                            onClick={() => setRsvpHadir(false)}
                          >
                            Maaf Berhalangan
                          </button>
                        </div>
                      </div>

                      <div className="ass-field">
                        <label htmlFor="ass-rsvp-msg" className="ass-field-label">
                          Ucapan &amp; Pesan untuk Rekan
                        </label>
                        <textarea
                          id="ass-rsvp-msg"
                          rows={3}
                          className="ass-textarea"
                          placeholder="Tuliskan salam hangat atau pesan terbaik untuk rekan alumni dan tim..."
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
                        className="ass-submit-btn"
                        disabled={rsvpSubmitting}
                      >
                        {rsvpSubmitting ? "Mencatat..." : "Konfirmasi Kehadiran"}
                      </button>
                    </form>
                  )}
                </section>

                <div className="ass-nav-row">
                  <button
                    type="button"
                    className="ass-nav-btn is-secondary"
                    onClick={() => handleSwitchSection("event")}
                  >
                    <span aria-hidden="true">←</span>
                    <span>Kembali ke Summit Dossier</span>
                  </button>
                </div>

                <footer className="ass-closing">
                  <p className="ass-closing-text">{footerText}</p>
                  <div className="ass-closing-host">{organizerName}</div>
                </footer>
              </div>
            </article>
          )}

          {/* Sticky Bottom Navigation — Slate-Teal & Brushed Silver Bar (NO Back-to-Cover!) */}
          <nav className="ass-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`ass-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Summit Dossier
            </button>
            <button
              type="button"
              className={`ass-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              Attendance RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
