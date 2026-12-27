"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingCoastalHorizon } from "@/themes/shared/FallingCoastalHorizon";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { CoastalHorizonGallery } from "./CoastalHorizonGallery";
import { CoastalTideOverlay } from "./CoastalTideOverlay";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../locationMeta";
import {
  CoastalDateIconSvg,
  CoastalHorizonMastheadSvg,
  CoastalLocationIconSvg,
  CoastalPostmarkSvg,
  CoastalSolarPhaseIconSvg,
  CoastalTimeIconSvg,
  TideDividerSvg,
  VellumWaveBandSvg,
} from "./CoastalOrnamentsSvg";
import "./coastal-horizon.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bendahara Panitia Reuni" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Bendahara Panitia Reuni" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#C6B29B", "#FAF8F3", "#2C3E50", "#8FA595", "#C7A56B"];
const DEFAULT_LINEN_NAMES = ["Warm Sand", "Crisp Ivory", "Deep Navy", "Sea Sage", "Champagne"];

const DEFAULT_RUNDOWN = [
  {
    time: "16.00",
    title: "Registrasi & Welcome Drink Pesisir",
    desc: "Penyambutan rekan angkatan, pembagian lanyard & coffee break di beranda pantai.",
  },
  {
    time: "17.15",
    title: "Sambutan Panitia & Sunset Photo Session",
    desc: "Sesi foto bersama berlatar cakrawala senja pantai dan pemutaran video kenangan.",
  },
  {
    time: "18.30",
    title: "Coastal Gala Dinner, Live Acoustic & Doorprize",
    desc: "Santap malam tepi pantai, hiburan musik akustik, ramah tamah, dan pembagian doorprize.",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  { nama: "Budi Santoso, S.T.", keterangan: "Ketua Panitia" },
  { nama: "Rina Kartika", keterangan: "Sekretaris" },
  { nama: "Dwi Prasetyo", keterangan: "Bendahara" },
  { nama: "Hendra Wijaya", keterangan: "Koordinator Acara & Dokumentasi" },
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
    const parsed = new Date(`${clean}T16:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T16:00:00+07:00");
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

function getSolarPhase(idx: number, total: number): {
  phase: "afternoon" | "sunset" | "evening";
  label: string;
} {
  if (idx === 0) return { phase: "afternoon", label: "Afternoon Breeze" };
  if (idx === total - 1 && total > 1) return { phase: "evening", label: "Starlit Shore" };
  return { phase: "sunset", label: "Golden Horizon" };
}

export default function CoastalHorizonTheme({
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
    "Rekan & Kolega";

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [isOpening, setIsOpening] = useState(false);
  const [tideActive, setTideActive] = useState(false);
  const [tideOrigin, setTideOrigin] = useState<{ x: number; y: number } | null>(null);
  const sealBtnRef = useRef<HTMLButtonElement | null>(null);
  const [activeSection, setActiveSection] = useState<"event" | "rsvp">(
    previewSection === 3 ? "rsvp" : "event"
  );
  const [turnAnim, setTurnAnim] = useState<"idle" | "out-next" | "out-prev">("idle");
  const [veilKey, setVeilKey] = useState(0);
  const [veilActive, setVeilActive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // RSVP state
  const [rsvpName, setRsvpName] = useState(guestName !== "Rekan & Kolega" ? guestName : "");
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

  // Content fields with refined Coastal Horizon seaside resort defaults
  const judulSampul = (dj.judul_sampul || "COASTAL HORIZON").trim();
  const mainTitle = (data?.nama_anak || "ANNUAL GATHERING & REUNION").trim();
  const cohortSubtitle = (dj.label_acara || "ANGKATAN 2016 • COASTAL RETREAT")
    .replace(/:$/, "")
    .trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 16.00 WIB");
  const venueShort = (dj.tempat_singkat || "Sunset Beach Pavilion, Bali").trim();
  const addressText = (data?.lokasi || "Sunset Beach Pavilion, Jl. Pantai Jimbaran, Bali").trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;
  const regionLabel = extractLocationRegion(venueShort, addressText, "COASTAL");
  const mapsCoords = extractCoordsFromMapsUrl(data?.maps_url);

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const customCoverPhoto =
    typeof data?.foto_cover === "string" && data.foto_cover.trim()
      ? data.foto_cover.trim()
      : "";
  const hasCustomCover = Boolean(customCoverPhoto);
  const coverPhotoSrc = customCoverPhoto || "/images/coastal-horizon-resort-cover.jpg";

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (dj.dresscode_note || "Resort Smart Casual & Linen").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const hiburanRaw = (
    data?.hiburan || "Sunset Live Acoustic, Beach Games, Photo Booth & Doorprize"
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

  const organizerName = (data?.nama_orang_tua || "Panitia Pelaksana Reuni & Gathering").trim();
  const greetingText = (
    data?.ayat?.trim() ||
    "Di tepi cakrawala yang tenang, mari kita merajut kembali kenangan hangat, mempererat silaturahmi, dan berbagi cerita baru bersama seluruh rekan."
  ).trim();
  const footerText = (
    dj.footer_text || "Kami nantikan kehadiran seluruh rekan untuk merayakan kebersamaan di tepi pantai."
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

  const handleOpenHorizon = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    if (sealBtnRef.current) {
      const rect = sealBtnRef.current.getBoundingClientRect();
      setTideOrigin({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    } else {
      setTideOrigin(null);
    }
    setIsOpening(true);
    setTideActive(true);
  };

  const handleTidePeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleTideComplete = () => {
    setTideActive(false);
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
      : "Coastal Sunset Breeze";

  const gallerySectionBlock = showGallery ? (
    <CoastalHorizonGallery
      spec={gridSpec}
      items={galleryItems}
      previewMode={previewMode}
    />
  ) : null;

  return (
    <div className={`ch-root${previewMode ? " is-preview" : ""}`}>
      {/* Studio Coastal Linen, Travertine, Brass Compass & Pen Backdrop */}
      <div className="ch-backdrop" aria-hidden="true" />

      {/* Subtle Drifting Eucalyptus, Sea Oats & Champagne Sparkles */}
      <FallingCoastalHorizon density={effectiveIsOpen ? "calm" : "normal"} />

      {/* 60–120fps HTML5 Canvas Coastal Tide & Golden Horizon Opening Engine */}
      <CoastalTideOverlay
        active={tideActive}
        origin={tideOrigin}
        onCoverPeak={handleTidePeak}
        onComplete={handleTideComplete}
      />

      {/* 60fps Champagne Horizon Wave Veil (for Section 2 <-> Section 3 Turn) */}
      <div
        key={veilKey}
        className={`ch-horizon-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: SUNLIT BALI BEACHFRONT PAVILION & SEASIDE POSTCARD COVER
          Interactive full-sized edition matching the Coastal Horizon catalog cover
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="ch-cover-stage">
          <div className={`ch-resort-cover-frame${isOpening ? " is-opening" : ""}`}>
            <div className="ch-resort-cover-inner">
              {/* Full-Bleed Cover Photo (Admin Group/Organization Photo or Default Beachfront Pavilion) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverPhotoSrc}
                alt={
                  hasCustomCover
                    ? `Foto Sampul ${mainTitle}`
                    : "Coastal Horizon Seaside Beachfront Pavilion"
                }
                className="ch-resort-hero-photo"
                style={hasCustomCover ? { objectPosition: "center 28%" } : undefined}
              />

              {/* Warm Golden-Hour Sunlight Sheen */}
              <div className="ch-sun-sheen" aria-hidden="true" />

              {/* Top Dynamic Location / Coordinates & Edition Pill Strip */}
              <header className="ch-resort-topbar">
                <span className="ch-resort-pill">{mapsCoords || regionLabel}</span>
                <span className="ch-resort-pill is-gold">{judulSampul}</span>
              </header>

              {/* Editorial Masthead Framed Naturally Inside the Sunlit Limestone Arch Sky */}
              <section
                className={`ch-arch-masthead${hasCustomCover ? " is-custom-cover" : ""}`}
                aria-label="Judul Utama Undangan Coastal Horizon"
              >
                <span className="ch-arch-kicker">{cohortSubtitle}</span>
                <h1 className="ch-arch-title">{mainTitle}</h1>
                <TideDividerSvg className="ch-arch-wave-rule" />
              </section>

              {/* Atmospheric Bottom Gradient to Anchor the Seaside Postcard Panel */}
              <div className="ch-resort-scrim" aria-hidden="true" />

              {/* Lower Interactive Seaside Postcard Guest & Action Strip */}
              <aside className="ch-postcard-cover" aria-label="Kartu Tamu & Buka Undangan">
                <div className="ch-postcard-airmail" aria-hidden="true" />

                <div className="ch-postcard-top">
                  <div className="ch-postcard-guest-block">
                    <span className="ch-boarding-kicker">Kepada Yth. Bapak / Ibu / Rekan</span>
                    <strong className="ch-boarding-guest">{guestName}</strong>
                  </div>
                  <div className="ch-postcard-event-line">
                    <span>{venueShort}</span>
                    <span className="ch-postcard-dot" aria-hidden="true">·</span>
                    <span>{dateDisplay} | {timeDisplay}</span>
                  </div>
                  {showDresscode ? (
                    <div className="ch-postcard-dress">Attire: {dresscodeNote}</div>
                  ) : null}
                </div>

                {/* Split Frosted Vellum Wave Sash + Prominent Interactive Compass Wax Seal */}
                <div className="ch-boarding-sash-wrap">
                  <div className="ch-vellum-half is-left" aria-hidden="true">
                    <VellumWaveBandSvg className="ch-card-vellum-svg" />
                  </div>
                  <div className="ch-vellum-half is-right" aria-hidden="true">
                    <VellumWaveBandSvg className="ch-card-vellum-svg" />
                  </div>
                  <button
                    ref={sealBtnRef}
                    type="button"
                    className={`ch-compass-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenHorizon}
                    aria-label="Ketuk segel kompas emas untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/coastal-horizon-compass-seal.png"
                      alt="Segel Lilin Kompas Emas"
                      className="ch-compass-seal-img"
                    />
                  </button>
                </div>

                <div className="ch-boarding-bottom">
                  <button
                    type="button"
                    className="ch-open-btn"
                    onClick={handleOpenHorizon}
                    disabled={isOpening}
                  >
                    <span>{isOpening ? "Membuka Jurnal Pesisir..." : "Buka Undangan"}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <span className="ch-boarding-hint">
                    Ketuk segel kompas emas atau tombol di atas untuk membuka itinerary pesisir
                  </span>
                </div>
              </aside>
            </div>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: LUXURY SEASIDE RESORT MAGAZINE & VOYAGE LOG
           SECTION 2 (VOYAGE & ITINERARY) · SECTION 3 (SEASIDE POSTCARD RSVP)
           ================================================================ */
        <main className="ch-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`ch-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Delicate Coastal Botanicals on Corners */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/coastal-horizon-botanical-tr.png"
                alt=""
                className="ch-sheet-botanical-tr"
                aria-hidden="true"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/coastal-horizon-botanical-bl.png"
                alt=""
                className="ch-sheet-botanical-bl"
                aria-hidden="true"
              />

              {/* Resort Magazine Masthead Strip */}
              <div className="ch-masthead-bar">
                <span>{mapsCoords || regionLabel}</span>
                <span className="ch-masthead-center">{judulSampul}</span>
                <span>RESORT LOGBOOK</span>
              </div>

              {/* Hero Panorama Welcome Header */}
              <header className="ch-hero-banner">
                <CoastalHorizonMastheadSvg className="ch-hero-panorama" />
                <h1 className="ch-hero-title">{mainTitle}</h1>
                <div className="ch-hero-sub">{cohortSubtitle}</div>

                {showProfilUtama ? (
                  <blockquote className="ch-hero-editorial-quote">{greetingText}</blockquote>
                ) : null}

                {/* Nautical Compass Instrument Dial Countdown */}
                {showCountdown ? (
                  <div className="ch-dial-countdown" aria-label="Hitung mundur acara">
                    <div className="ch-dial-unit">
                      <span className="ch-dial-num">{countdown.days}</span>
                      <span className="ch-dial-lbl">Hari</span>
                    </div>
                    <div className="ch-dial-unit">
                      <span className="ch-dial-num">{countdown.hours}</span>
                      <span className="ch-dial-lbl">Jam</span>
                    </div>
                    <div className="ch-dial-unit">
                      <span className="ch-dial-num">{countdown.mins}</span>
                      <span className="ch-dial-lbl">Menit</span>
                    </div>
                    <div className="ch-dial-unit">
                      <span className="ch-dial-num">{countdown.secs}</span>
                      <span className="ch-dial-lbl">Detik</span>
                    </div>
                  </div>
                ) : null}
              </header>

              {/* Detail Acara & Lokasi — Custom Maritime Porthole Icons + Coastal Tide Calendar */}
              <section className="ch-block ch-venue-block">
                <div className="ch-section-head">
                  <span className="ch-kicker">Harbor &amp; Schedule</span>
                  <h2 className="ch-section-title">Waktu &amp; Lokasi</h2>
                  <TideDividerSvg className="ch-tide-divider" />
                </div>

                <div className="ch-event-grid">
                  <div className="ch-info-list">
                    <div className="ch-info-row">
                      <span className="ch-porthole-icon" aria-hidden="true">
                        <CoastalDateIconSvg className="ch-porthole-svg" />
                      </span>
                      <div>
                        <span className="ch-info-label">Hari &amp; Tanggal</span>
                        <span className="ch-info-val">{dateDisplay}</span>
                      </div>
                    </div>
                    <div className="ch-info-row">
                      <span className="ch-porthole-icon" aria-hidden="true">
                        <CoastalTimeIconSvg className="ch-porthole-svg" />
                      </span>
                      <div>
                        <span className="ch-info-label">Waktu Pelaksanaan</span>
                        <span className="ch-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="ch-info-row">
                      <span className="ch-porthole-icon" aria-hidden="true">
                        <CoastalLocationIconSvg className="ch-porthole-svg" />
                      </span>
                      <div>
                        <span className="ch-info-label">Lokasi Pesisir</span>
                        <span className="ch-info-val">{venueShort}</span>
                        {addressText !== venueShort ? (
                          <span className="ch-info-sub">{addressText}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Coastal Tide Calendar Card */}
                  <div className="ch-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="ch-cal-header">
                      <span className="ch-cal-eyebrow">SAIL DATE</span>
                      <div className="ch-cal-month">{calendarData.monthYear}</div>
                    </div>
                    <div className="ch-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="ch-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`ch-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="ch-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="ch-btn-primary"
                  >
                    <span>Petunjuk Arah Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="ch-btn-secondary"
                  >
                    <span>Simpan Kalender</span>
                  </a>
                </div>
              </section>

              {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* RUNDOWN ACARA — COASTAL SUN-TO-SUNSET VOYAGE ITINERARY */}
              <section className="ch-block">
                <div className="ch-section-head">
                  <span className="ch-kicker">Sun-to-Sunset Schedule</span>
                  <h2 className="ch-section-title">Rundown Acara</h2>
                  <TideDividerSvg className="ch-tide-divider" />
                </div>

                <div className="ch-solar-itinerary">
                  {rundownItems.map((item, idx) => {
                    const solar = getSolarPhase(idx, rundownItems.length);
                    return (
                      <div key={idx} className="ch-solar-row">
                        <div className="ch-solar-time-col">
                          <span className="ch-solar-badge" aria-hidden="true">
                            <CoastalSolarPhaseIconSvg phase={solar.phase} className="ch-solar-svg" />
                          </span>
                          {item.time ? (
                            <span className="ch-solar-clock">{item.time} WIB</span>
                          ) : null}
                          <span className="ch-solar-phase-lbl">{solar.label}</span>
                        </div>
                        <div className="ch-solar-body">
                          <div className="ch-solar-title">{item.title}</div>
                          {item.desc ? <p className="ch-solar-desc">{item.desc}</p> : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* DRESSCODE — RESORT LINEN FABRIC SWATCH BOARD */}
              {showDresscode ? (
                <section className="ch-block">
                  <div className="ch-section-head">
                    <span className="ch-kicker">Resort Wardrobe Palette</span>
                    <h2 className="ch-section-title">Dresscode</h2>
                    <TideDividerSvg className="ch-tide-divider" />
                  </div>
                  <div className="ch-linen-board" aria-label="Palet kain busana pesisir">
                    {dresscodeSwatches.map((hex, idx) => (
                      <div key={`${hex}-${idx}`} className="ch-linen-swatch-card">
                        <span
                          className="ch-linen-chip"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                        <span className="ch-linen-name">
                          {DEFAULT_LINEN_NAMES[idx] || `Tone ${idx + 1}`}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="ch-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* GALERI 16:10 (After Rundown & Dresscode per Reuni preset) */}
              {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* INFO HIBURAN — SEASIDE PAVILION NUMBERED HIGHLIGHTS */}
              <section className="ch-block">
                <div className="ch-section-head">
                  <span className="ch-kicker">Pavilion Highlights</span>
                  <h2 className="ch-section-title">Info Hiburan</h2>
                  <TideDividerSvg className="ch-tide-divider" />
                </div>
                <div className="ch-highlights-grid">
                  {hiburanList.map((item, idx) => (
                    <div key={idx} className="ch-highlight-card">
                      <span className="ch-highlight-num">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="ch-highlight-label">{item}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* SUSUNAN KEPANITIAAN — VOYAGE HOST & COMMITTEE ROSTER */}
              {showCommittee && committeeList.length > 0 ? (
                <section className="ch-block">
                  <div className="ch-section-head">
                    <span className="ch-kicker">Host &amp; Crew Roster</span>
                    <h2 className="ch-section-title">Susunan Kepanitiaan</h2>
                    <TideDividerSvg className="ch-tide-divider" />
                  </div>
                  <div className="ch-committee-grid">
                    {committeeList.map((member, idx) => (
                      <div key={idx} className="ch-committee-card">
                        <span className="ch-committee-role">
                          {member.keterangan || "Panitia Pelaksana"}
                        </span>
                        <span className="ch-committee-name">{member.nama}</span>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              <div className="ch-nav-row">
                <button
                  type="button"
                  className="ch-nav-btn"
                  onClick={() => handleSwitchSection("rsvp")}
                >
                  <span>Isi Kartu Pos RSVP &amp; Ucapan</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: SEASIDE RESORT POSTCARD RSVP, TURUT & AMPLOP
               ============================================================ */
            <article
              key="section-rsvp"
              className={`ch-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/coastal-horizon-botanical-tr.png"
                alt=""
                className="ch-sheet-botanical-tr"
                aria-hidden="true"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/coastal-horizon-botanical-bl.png"
                alt=""
                className="ch-sheet-botanical-bl"
                aria-hidden="true"
              />

              {/* Turut Mengundang (Top of Section 3 when enabled) */}
              {showTurut && turutList.length > 0 ? (
                <section className="ch-block" style={{ marginTop: 0 }}>
                  <div className="ch-section-head">
                    <span className="ch-kicker">Mitra &amp; Koordinator</span>
                    <h2 className="ch-section-title">Turut Mengundang</h2>
                    <TideDividerSvg className="ch-tide-divider" />
                  </div>
                  <div className="ch-turut-list">
                    {turutList.map((person, idx) => (
                      <div key={idx}>{person}</div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Amplop Digital / Kontribusi Reuni (Optional, default OFF) */}
              {showAmplop ? (
                <section
                  className="ch-block"
                  style={{ marginTop: showTurut && turutList.length > 0 ? 20 : 0 }}
                >
                  <div className="ch-section-head">
                    <span className="ch-kicker">Kontribusi &amp; Apresiasi</span>
                    <h2 className="ch-section-title">Amplop Digital</h2>
                    <TideDividerSvg className="ch-tide-divider" />
                  </div>
                  <div className="ch-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="ch-account-card">
                          <div>
                            <div className="ch-account-bank">{acc.label}</div>
                            <div className="ch-account-no">{acc.no}</div>
                            <div className="ch-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`ch-copy-btn${isCopied ? " is-copied" : ""}`}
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

              {/* Seaside Resort Postcard RSVP */}
              <section
                className="ch-postcard-rsvp"
                style={{
                  marginTop: (showTurut && turutList.length > 0) || showAmplop ? 22 : 0,
                }}
              >
                <div className="ch-postcard-topbar">
                  <div className="ch-postcard-meta">
                    <span className="ch-kicker" style={{ marginBottom: 2 }}>
                      PAR AVION · SEASIDE REPLY CARD
                    </span>
                    <h2 className="ch-postcard-title">RSVP &amp; Ucapan</h2>
                  </div>
                  <div className="ch-postcard-stamp-wrap" aria-hidden="true">
                    <CoastalPostmarkSvg
                      className="ch-postmark-svg"
                      subtitle={mapsCoords || regionLabel}
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/coastal-horizon-compass-seal.png"
                      alt=""
                      className="ch-postcard-seal"
                    />
                  </div>
                </div>

                {rsvpSubmitted ? (
                  <div className="ch-rsvp-done">
                    <h4>Terima Kasih, {rsvpName || guestName}</h4>
                    <p>
                      Kartu balasan kehadiran dan pesan hangat Anda telah tercatat oleh panitia.
                      Sampai berjumpa di tepi pantai!
                    </p>
                  </div>
                ) : (
                  <form className="ch-form" onSubmit={handleRsvpSubmit}>
                    <div className="ch-field">
                      <label htmlFor="ch-rsvp-name" className="ch-field-label">
                        Nama Tamu / Divisi
                      </label>
                      <input
                        id="ch-rsvp-name"
                        type="text"
                        className="ch-input"
                        placeholder="Tuliskan nama Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="ch-field">
                      <span className="ch-field-label">Konfirmasi Kehadiran</span>
                      <div className="ch-attend-row">
                        <button
                          type="button"
                          className={`ch-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Hadir Bergabung
                        </button>
                        <button
                          type="button"
                          className={`ch-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="ch-field">
                      <label htmlFor="ch-rsvp-msg" className="ch-field-label">
                        Ucapan &amp; Sapaan Rekan
                      </label>
                      <textarea
                        id="ch-rsvp-msg"
                        rows={3}
                        className="ch-textarea"
                        placeholder="Tuliskan salam hangat atau pesan kenangan untuk rekan-rekan..."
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
                      className="ch-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Kartu Pos RSVP"}
                    </button>
                  </form>
                )}
              </section>

              <div className="ch-nav-row">
                <button
                  type="button"
                  className="ch-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Jurnal &amp; Itinerary</span>
                </button>
              </div>

              <footer className="ch-closing">
                <p className="ch-closing-text">{footerText}</p>
                <div className="ch-closing-host">{organizerName}</div>
              </footer>
            </article>
          )}

          {/* Sticky Nautical Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="ch-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`ch-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Voyage &amp; Itinerary
            </button>
            <button
              type="button"
              className={`ch-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              Postcard RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
