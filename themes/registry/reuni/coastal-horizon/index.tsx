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
import {
  CoastalHorizonLinerSvg,
  TideDividerSvg,
  VellumWaveBandSvg,
} from "./CoastalOrnamentsSvg";
import "./coastal-horizon.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bendahara Panitia Reuni" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Bendahara Panitia Reuni" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#C6B29B", "#FAF8F3", "#2C3E50", "#8FA595", "#C7A56B"];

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
  // Required (Always ON): sampul, detail_acara, lokasi_maps, rsvp, rundown, hiburan
  // Recommended (Default ON, toggleable): profil_utama, countdown, dresscode, galeri, susunan_kepanitiaan
  // Optional (Default OFF): musik, amplop, turut_mengundang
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

  // Content fields with refined Coastal Horizon beach reunion defaults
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

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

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
          SECTION 1: COASTAL HORIZON EDITORIAL FLAT-LAY DIORAMA
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="ch-cover-stage">
          <div className={`ch-diorama${isOpening ? " is-opening" : ""}`}>
            {/* Prop 1: Top-Left Matte Warm Taupe Envelope + Animated Coastal Horizon Liner */}
            <aside className="ch-envelope-wrap" aria-hidden="true">
              <div className="ch-envelope-shell">
                <div className="ch-envelope-flap">
                  <div className="ch-envelope-liner">
                    <CoastalHorizonLinerSvg className="ch-envelope-liner-svg" />
                  </div>
                </div>
                <div className="ch-envelope-pocket" />
                <div className="ch-env-corner-badge">✦</div>
              </div>
            </aside>

            {/* Center Main Deckle-Edge Embossed Cotton Card + Living Coastal Botanicals + Unobstructed Compass Wax Seal */}
            <section className="ch-main-card" aria-label="Kartu Utama Undangan Coastal Horizon">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/coastal-horizon-card-frame.png"
                alt=""
                className="ch-main-card-bg"
                aria-hidden="true"
              />

              {/* Warm Golden-Hour Sunlight Sheen */}
              <div className="ch-sun-sheen" aria-hidden="true" />

              {/* Gently Swaying Coastal Botanicals (Pampas, Eucalyptus & Sea Oats) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/coastal-horizon-botanical-tr.png"
                alt=""
                className="ch-cover-breeze-tr"
                aria-hidden="true"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/coastal-horizon-botanical-bl.png"
                alt=""
                className="ch-cover-breeze-bl"
                aria-hidden="true"
              />

              <div className="ch-main-card-copy">
                <span className="ch-cover-eyebrow">{judulSampul}</span>
                <h1 className="ch-cover-title">{mainTitle}</h1>
                <div className="ch-cover-cohort">{cohortSubtitle}</div>
                <div className="ch-cover-datetime">
                  {dateDisplay} | {timeDisplay}
                </div>
                <div className="ch-cover-venue">{venueShort}</div>
                {showDresscode ? (
                  <div className="ch-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>

              {/* Frosted Vellum Wave Sash (splits left & right on open!) + Prominent Compass Wax Seal */}
              <div className="ch-card-sash-wrap">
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
            </section>

            {/* Guest Greeting & Open Invitation CTA */}
            <div className="ch-cover-cta-bar">
              <div className="ch-guest-pill">
                <span className="ch-guest-kicker">Kepada Yth. Bapak / Ibu / Rekan</span>
                <span className="ch-guest-name">{guestName}</span>
              </div>
              <button
                type="button"
                className="ch-open-btn"
                onClick={handleOpenHorizon}
                disabled={isOpening}
              >
                <span>{isOpening ? "Membuka Undangan..." : "Buka Undangan"}</span>
                <span aria-hidden="true">→</span>
              </button>
              <span className="ch-open-hint">
                Ketuk segel kompas emas atau tombol di atas untuk membuka itinerary
              </span>
            </div>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (DETAIL & ITINERARY) & SECTION 3 (RSVP)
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

              {/* Hero Welcome Header */}
              <header className="ch-hero-banner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/coastal-horizon-compass-seal.png"
                  alt=""
                  className="ch-hero-seal"
                  aria-hidden="true"
                />
                <span className="ch-kicker">{judulSampul}</span>
                <h1 className="ch-hero-title">{mainTitle}</h1>
                <div className="ch-hero-sub">{cohortSubtitle}</div>
                <TideDividerSvg className="ch-tide-divider" />

                {showProfilUtama ? <p className="ch-hero-story">{greetingText}</p> : null}

                {showCountdown ? (
                  <div className="ch-countdown-grid" aria-label="Hitung mundur acara">
                    <div className="ch-countdown-box">
                      <span className="ch-countdown-num">{countdown.days}</span>
                      <span className="ch-countdown-lbl">Hari</span>
                    </div>
                    <div className="ch-countdown-box">
                      <span className="ch-countdown-num">{countdown.hours}</span>
                      <span className="ch-countdown-lbl">Jam</span>
                    </div>
                    <div className="ch-countdown-box">
                      <span className="ch-countdown-num">{countdown.mins}</span>
                      <span className="ch-countdown-lbl">Menit</span>
                    </div>
                    <div className="ch-countdown-box">
                      <span className="ch-countdown-num">{countdown.secs}</span>
                      <span className="ch-countdown-lbl">Detik</span>
                    </div>
                  </div>
                ) : null}
              </header>

              {/* Detail Acara & Lokasi (Required) */}
              <section className="ch-block">
                <div className="ch-section-head">
                  <span className="ch-kicker">Venue &amp; Schedule</span>
                  <h2 className="ch-section-title">Waktu &amp; Lokasi</h2>
                  <TideDividerSvg className="ch-tide-divider" />
                </div>

                <div className="ch-event-grid">
                  <div className="ch-info-list">
                    <div className="ch-info-row">
                      <span className="ch-info-dot" aria-hidden="true">
                        📅
                      </span>
                      <div>
                        <span className="ch-info-label">Hari &amp; Tanggal</span>
                        <span className="ch-info-val">{dateDisplay}</span>
                      </div>
                    </div>
                    <div className="ch-info-row">
                      <span className="ch-info-dot" aria-hidden="true">
                        🕒
                      </span>
                      <div>
                        <span className="ch-info-label">Waktu Pelaksanaan</span>
                        <span className="ch-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="ch-info-row">
                      <span className="ch-info-dot" aria-hidden="true">
                        🧭
                      </span>
                      <div>
                        <span className="ch-info-label">Lokasi Acara</span>
                        <span className="ch-info-val">{venueShort}</span>
                        {addressText !== venueShort ? (
                          <span className="ch-info-sub">{addressText}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="ch-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="ch-cal-month">{calendarData.monthYear}</div>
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
                  <a href={mapsUrl} target="_blank" rel="noreferrer" className="ch-btn-primary">
                    <span>Petunjuk Arah Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={handleBuildGoogleCalendarUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="ch-btn-secondary"
                  >
                    <span>Simpan Kalender</span>
                  </a>
                </div>
              </section>

              {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* RUNDOWN ACARA — MANDATORY FOR REUNI & KANTOR */}
              <section className="ch-block">
                <div className="ch-section-head">
                  <span className="ch-kicker">Coastal Itinerary</span>
                  <h2 className="ch-section-title">Rundown Acara</h2>
                  <TideDividerSvg className="ch-tide-divider" />
                </div>

                <div className="ch-rundown-list">
                  {rundownItems.map((item, idx) => (
                    <div key={idx} className="ch-rundown-item">
                      {item.time ? <span className="ch-rundown-time">{item.time} WIB</span> : null}
                      <div className="ch-rundown-title">{item.title}</div>
                      {item.desc ? <p className="ch-rundown-desc">{item.desc}</p> : null}
                    </div>
                  ))}
                </div>
              </section>

              {/* DRESSCODE (Recommended) */}
              {showDresscode ? (
                <section className="ch-block">
                  <div className="ch-section-head">
                    <span className="ch-kicker">Attire Guide</span>
                    <h2 className="ch-section-title">Dresscode</h2>
                    <TideDividerSvg className="ch-tide-divider" />
                  </div>
                  <div className="ch-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="ch-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="ch-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* GALERI 16:10 (After Rundown & Dresscode per Reuni preset) */}
              {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* INFO HIBURAN — MANDATORY FOR REUNI & KANTOR */}
              <section className="ch-block">
                <div className="ch-section-head">
                  <span className="ch-kicker">Entertainment &amp; Highlights</span>
                  <h2 className="ch-section-title">Info Hiburan</h2>
                  <TideDividerSvg className="ch-tide-divider" />
                </div>
                <div className="ch-hiburan-chips">
                  {hiburanList.map((item, idx) => (
                    <span key={idx} className="ch-hiburan-chip">
                      ✦ {item}
                    </span>
                  ))}
                </div>
              </section>

              {/* SUSUNAN KEPANITIAAN (Recommended Optional for Reuni & Kantor) */}
              {showCommittee && committeeList.length > 0 ? (
                <section className="ch-block">
                  <div className="ch-section-head">
                    <span className="ch-kicker">Organizing Committee</span>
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
                  <span>Konfirmasi Kehadiran &amp; Ucapan</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: TURUT MENGUNDANG -> AMPLOP (OPT) -> RSVP ARCH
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

              {/* RSVP & Ucapan (Clean Mauve Couture proportions, NO public guest wish list) */}
              <section
                className="ch-rsvp-section"
                style={{
                  marginTop: (showTurut && turutList.length > 0) || showAmplop ? 22 : 0,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/coastal-horizon-compass-seal.png"
                  alt="Segel Kompas Emas"
                  className="ch-rsvp-seal"
                />
                <div className="ch-section-head">
                  <span className="ch-kicker">Attendance Reply</span>
                  <h2 className="ch-section-title">RSVP &amp; Ucapan</h2>
                  <TideDividerSvg className="ch-tide-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="ch-rsvp-done">
                    <h4>Terima Kasih, {rsvpName || guestName}</h4>
                    <p>
                      Konfirmasi kehadiran dan pesan hangat Anda telah tercatat oleh panitia. Sampai
                      berjumpa di tepi pantai!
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
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Konfirmasi"}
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
                  <span>Kembali ke Detail &amp; Itinerary</span>
                </button>
              </div>

              <footer className="ch-closing">
                <p className="ch-closing-text">{footerText}</p>
                <div className="ch-closing-host">{organizerName}</div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="ch-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`ch-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Detail &amp; Itinerary
            </button>
            <button
              type="button"
              className={`ch-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              RSVP &amp; Ucapan
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
