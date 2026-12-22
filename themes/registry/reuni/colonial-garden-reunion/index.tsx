"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingColonialPetals } from "@/themes/shared/FallingColonialPetals";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../locationMeta";
import { ColonialGardenGallery } from "./ColonialGardenGallery";
import {
  ColonialChapterIconSvg,
  ColonialDateIconSvg,
  ColonialKeyDividerSvg,
  ColonialOliveBulletSvg,
  ColonialPorticoCrestSvg,
  ColonialTimeIconSvg,
  ColonialVillaIconSvg,
  VellumColonialArchBandSvg,
} from "./ColonialOrnamentsSvg";
import { ColonialShutterOverlay } from "./ColonialShutterOverlay";
import "./colonial-garden-reunion.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bendahara Panitia Reuni" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Bendahara Panitia Reuni" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#F5EFE4", "#B85D43", "#4F6649", "#B9914A", "#8C422D"];

const SWATCH_NAMES: Record<string, string> = {
  "#f5efe4": "Parchment Ivory",
  "#b85d43": "Warm Terracotta",
  "#c17456": "Clay Terracotta",
  "#4f6649": "Botanical Olive",
  "#5e7254": "Sage Olive",
  "#b9914a": "Antique Brass",
  "#b08b4f": "Vintage Brass",
  "#8c422d": "Clay Sienna",
  "#8e4b35": "Baked Clay",
};

const RUNDOWN_CHAPTERS: Array<{
  badge: string;
  icon: "tea" | "luncheon" | "garden";
}> = [
  { badge: "BABAK I · VERANDA TEA", icon: "tea" },
  { badge: "BABAK II · COURTYARD LUNCHEON", icon: "luncheon" },
  { badge: "BABAK III · GARDEN NOSTALGIA", icon: "garden" },
];

const DEFAULT_RUNDOWN = [
  {
    time: "11.30",
    title: "Courtyard Welcome & Herbal Refreshment",
    desc: "Penyambutan alumni & rekan kantor di beranda pilar putih lengkap dengan jamuan minuman rempah dingin.",
  },
  {
    time: "12.30",
    title: "Heritage Luncheon & Kilas Balik Kenangan",
    desc: "Santap siang hangat di taman villa kolonial diiringi sambutan angkatan dan pemutaran arsip nostalgia.",
  },
  {
    time: "14.15",
    title: "Acoustic Garden Session, Games & Foto Bersama",
    desc: "Musik akustik santai di bawah sulur bougenville, permainan keakraban, dan sesi foto bersama di lantai tegel klasik.",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  { nama: "Ir. Dimas Prakoso", keterangan: "Ketua Panitia" },
  { nama: "Larasati Wulandari", keterangan: "Sekretaris" },
  { nama: "Bagus Mahendra", keterangan: "Bendahara" },
  { nama: "Nadia Kusuma", keterangan: "Koordinator Acara & Villa" },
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
    const parsed = new Date(`${clean}T11:30:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T11:30:00+07:00");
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
    year,
    highlightDay,
    cells,
  };
}

function getSwatchLabel(hex: string, idx: number): string {
  const hit = SWATCH_NAMES[hex.trim().toLowerCase()];
  if (hit) return hit;
  return `Earth Tone ${idx + 1}`;
}

export default function ColonialGardenReunionTheme({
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
  const [shutterActive, setShutterActive] = useState(false);
  const [shutterOrigin, setShutterOrigin] = useState<{ x: number; y: number } | null>(null);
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

  // Feature flags strictly aligned with Reuni & Kantor category personalization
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

  // Content fields with warm colonial heritage courtyard defaults
  const judulSampul = (dj.judul_sampul || "COLONIAL GARDEN REUNION").trim();
  const mainTitle = (data?.nama_anak || "ANNUAL GATHERING & REUNION").trim();
  const cohortSubtitle = (dj.label_acara || "ANGKATAN 2016 • HERITAGE COURTYARD LUNCHEON")
    .replace(/:$/, "")
    .trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 11.30 WIB");
  const venueShort = (dj.tempat_singkat || "Villa Menteng Heritage Courtyard, Jakarta").trim();
  const addressText = (
    data?.lokasi || "Villa Menteng Heritage Courtyard, Jl. Teuku Umar, Jakarta Pusat"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;

  // 100% Dynamic location & coordinates derived strictly from admin data (ZERO hardcoded cities!)
  const regionLabel = extractLocationRegion(dj.tempat_singkat, data?.lokasi, "HERITAGE COURTYARD");
  const parsedCoords = extractCoordsFromMapsUrl(data?.maps_url);
  const almanacEditionMeta = parsedCoords || calendarData.monthYear;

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
  const coverPhotoSrc = customCoverPhoto || "/images/colonial-garden-editorial-cover.jpg";
  const mastheadPhotoSrc = customEventPhoto || coverPhotoSrc;
  const hasCustomMasthead = Boolean(customEventPhoto || customCoverPhoto);

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (dj.dresscode_note || "Resort Classic & Earth Neutrals").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const hiburanRaw = (
    data?.hiburan ||
    "Acoustic Garden Trio, Heritage Tea & Coffee Cart, Courtyard Photo Corner & Doorprize"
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

  const organizerName = (data?.nama_orang_tua || "Panitia Colonial Garden Reunion").trim();
  const greetingText = (
    data?.ayat?.trim() ||
    "Di bawah teduh pilar kolonial dan semerbak taman bougenville, kami mengundang Bapak/Ibu serta seluruh sahabat untuk kembali bersua, merawat cerita lama, dan merayakan keakraban yang tak lekang oleh waktu."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan kebahagiaan tersendiri bagi kami dapat menyambut kehadiran Bapak/Ibu dan seluruh rekan di halaman taman villa kolonial."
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

  const handleOpenCourtyard = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    if (sealBtnRef.current) {
      const rect = sealBtnRef.current.getBoundingClientRect();
      setShutterOrigin({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    } else {
      setShutterOrigin(null);
    }
    setIsOpening(true);
    setShutterActive(true);
  };

  const handleDoorsPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleShutterComplete = () => {
    setShutterActive(false);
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
      : "Colonial Courtyard Acoustic";

  const gallerySectionBlock = showGallery ? (
    <ColonialGardenGallery
      spec={gridSpec}
      items={galleryItems}
      previewMode={previewMode}
    />
  ) : null;

  return (
    <div className={`cgr-root${previewMode ? " is-preview" : ""}`}>
      {/* Rustic Terracotta Clay Tiles, Parchment Linen & Olive Sprigs Backdrop */}
      <div className="cgr-backdrop" aria-hidden="true" />

      {/* Gently Drifting Bougainvillea Petals, Olive Leaves & Warm Brass Glints */}
      <FallingColonialPetals density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Cinema-Grade HD 3D Hinged Colonial Olive-Sage Double Doors Engine */}
      <ColonialShutterOverlay
        active={shutterActive}
        origin={shutterOrigin}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleShutterComplete}
      />

      {/* Warm Brass & Parchment Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`cgr-courtyard-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: HERITAGE VILLA BOTANICAL ALMANAC & TEGEL-BORDERED COVER
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="cgr-cover-stage">
          <div className={`cgr-almanac-wrap${isOpening ? " is-opening" : ""}`}>
            {/* Outer Terracotta & Antique-Brass Vintage Tegel Mosaic Frame */}
            <section
              className="cgr-almanac-board"
              aria-label="Sampul Undangan Colonial Garden Reunion"
            >
              <div className="cgr-almanac-sheet">
                {/* Top Dynamic Gazette Masthead Bar */}
                <div className="cgr-almanac-topbar">
                  <span className="cgr-almanac-pill">
                    <span className="cgr-almanac-dot" aria-hidden="true" />
                    {regionLabel}
                  </span>
                  <span className="cgr-almanac-edition">{calendarData.year} EDITION</span>
                </div>

                {/* Keyed Colonial Veranda Archway Framing Admin Group Photo or Default HD Villa Photo */}
                <div className="cgr-arch-window">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverPhotoSrc}
                    alt={
                      hasCustomCover
                        ? `Foto Sampul ${mainTitle}`
                        : "Beranda Villa Kolonial, Pilar Putih, Lantai Tegel & Bunga Bougenville"
                    }
                    className="cgr-arch-photo"
                    style={hasCustomCover ? { objectPosition: "center 28%" } : undefined}
                  />
                  <div className="cgr-arch-vignette" aria-hidden="true" />
                  <div className="cgr-arch-filigree" aria-hidden="true" />
                  <div className="cgr-sun-sheen" aria-hidden="true" />
                </div>

                {/* Split Frosted Vellum Colonial Arch Belly Band + Antique Brass Key Wax Seal */}
                <div className="cgr-card-sash-wrap">
                  <div className="cgr-vellum-half is-left" aria-hidden="true">
                    <VellumColonialArchBandSvg className="cgr-card-vellum-svg" />
                  </div>
                  <div className="cgr-vellum-half is-right" aria-hidden="true">
                    <VellumColonialArchBandSvg className="cgr-card-vellum-svg" />
                  </div>
                  <button
                    ref={sealBtnRef}
                    type="button"
                    className={`cgr-arch-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenCourtyard}
                    aria-label="Ketuk segel lilin kunci antik kuningan untuk membuka pintu villa kolonial"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/colonial-garden-wax-seal.png"
                      alt="Segel Lilin Kunci Antik Kuningan"
                      className="cgr-arch-seal-img"
                    />
                  </button>
                </div>

                {/* Parchment Ivory Almanac Typography & Event Summary */}
                <div className="cgr-almanac-copy">
                  <div className="cgr-cover-kicker">{judulSampul}</div>
                  <h1 className="cgr-cover-title">{mainTitle}</h1>
                  <div className="cgr-cover-cohort">{cohortSubtitle}</div>
                  <ColonialKeyDividerSvg className="cgr-cover-divider" />
                  <div className="cgr-cover-meta-row">
                    <span>{dateDisplay}</span>
                    <span className="cgr-meta-sep" aria-hidden="true">
                      ✦
                    </span>
                    <span>{timeDisplay}</span>
                  </div>
                  <div className="cgr-cover-venue">{venueShort}</div>
                  {showDresscode ? (
                    <div className="cgr-cover-dress">Dress Code: {dresscodeNote}</div>
                  ) : null}
                </div>

                {/* Guest Plaque & Open Heritage Villa Doors CTA */}
                <div className="cgr-cover-footer">
                  <div className="cgr-guest-plaque">
                    <span className="cgr-guest-kicker">Kepada Yth. Bapak / Ibu / Sahabat</span>
                    <span className="cgr-guest-name">{guestName}</span>
                  </div>
                  <button
                    type="button"
                    className="cgr-open-btn"
                    onClick={handleOpenCourtyard}
                    disabled={isOpening}
                  >
                    <span>
                      {isOpening ? "Membuka Pintu Villa Kolonial..." : "Buka Pintu Villa Kolonial"}
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <span className="cgr-open-hint">
                    Ketuk segel kunci antik atau tombol di atas untuk memasuki halaman villa
                  </span>
                </div>
              </div>
            </section>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (GARDEN ALMANAC) & SECTION 3 (RSVP)
           ================================================================ */
        <main className="cgr-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`cgr-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Heritage Villa Terracotta & Olive Almanac Masthead */}
              <header className="cgr-hero-masthead">
                <div className="cgr-hero-masthead-top">
                  <span>{regionLabel}</span>
                  <span>{almanacEditionMeta}</span>
                </div>

                <ColonialPorticoCrestSvg className="cgr-hero-crest" />

                <div className="cgr-hero-arch-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mastheadPhotoSrc}
                    alt={
                      hasCustomMasthead
                        ? `Foto Acara ${mainTitle}`
                        : "Beranda Halaman Villa Kolonial"
                    }
                    className="cgr-hero-arch-img"
                    style={hasCustomMasthead ? { objectPosition: "center 28%" } : undefined}
                  />
                </div>

                <span className="cgr-hero-kicker">{judulSampul}</span>
                <h1 className="cgr-hero-title">{mainTitle}</h1>
                <div className="cgr-hero-sub">{cohortSubtitle}</div>
              </header>

              {/* Greeting Letter & Heritage Courtyard Countdown */}
              <div className="cgr-hero-body">
                {showProfilUtama ? <p className="cgr-hero-story">{greetingText}</p> : null}

                {showCountdown ? (
                  <div className="cgr-countdown-grid" aria-label="Hitung mundur acara">
                    <div className="cgr-countdown-box">
                      <span className="cgr-countdown-num">{countdown.days}</span>
                      <span className="cgr-countdown-lbl">Hari</span>
                    </div>
                    <div className="cgr-countdown-box">
                      <span className="cgr-countdown-num">{countdown.hours}</span>
                      <span className="cgr-countdown-lbl">Jam</span>
                    </div>
                    <div className="cgr-countdown-box">
                      <span className="cgr-countdown-num">{countdown.mins}</span>
                      <span className="cgr-countdown-lbl">Menit</span>
                    </div>
                    <div className="cgr-countdown-box">
                      <span className="cgr-countdown-num">{countdown.secs}</span>
                      <span className="cgr-countdown-lbl">Detik</span>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Detail Acara & Lokasi (Required — Bespoke SVG Badges, ZERO OS emojis) */}
              <section className="cgr-block">
                <div className="cgr-section-head">
                  <span className="cgr-kicker">Heritage Courtyard Details</span>
                  <h2 className="cgr-section-title">Waktu &amp; Lokasi</h2>
                  <ColonialKeyDividerSvg className="cgr-deco-divider" />
                </div>

                <div className="cgr-event-grid">
                  <div className="cgr-info-list">
                    <div className="cgr-info-row">
                      <span className="cgr-info-badge" aria-hidden="true">
                        <ColonialDateIconSvg className="cgr-info-svg" />
                      </span>
                      <div>
                        <span className="cgr-info-label">Hari &amp; Tanggal</span>
                        <span className="cgr-info-val">{dateDisplay}</span>
                      </div>
                    </div>
                    <div className="cgr-info-row">
                      <span className="cgr-info-badge" aria-hidden="true">
                        <ColonialTimeIconSvg className="cgr-info-svg" />
                      </span>
                      <div>
                        <span className="cgr-info-label">Waktu Pelaksanaan</span>
                        <span className="cgr-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="cgr-info-row">
                      <span className="cgr-info-badge" aria-hidden="true">
                        <ColonialVillaIconSvg className="cgr-info-svg" />
                      </span>
                      <div>
                        <span className="cgr-info-label">Lokasi Villa</span>
                        <span className="cgr-info-val">{venueShort}</span>
                        {addressText !== venueShort ? (
                          <span className="cgr-info-sub">{addressText}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Botanical Olive & Terracotta Tegel Mini Calendar */}
                  <div className="cgr-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="cgr-cal-header">
                      <span className="cgr-cal-month">{calendarData.monthYear}</span>
                    </div>
                    <div className="cgr-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="cgr-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`cgr-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="cgr-action-row">
                  <a href={mapsUrl} target="_blank" rel="noreferrer" className="cgr-btn-primary">
                    <span>Petunjuk Arah Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={handleBuildGoogleCalendarUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="cgr-btn-secondary"
                  >
                    <span>Simpan Kalender</span>
                  </a>
                </div>
              </section>

              {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* RUNDOWN ACARA — ALMANAC COURTYARD CHAPTERS */}
              <section className="cgr-block">
                <div className="cgr-section-head">
                  <span className="cgr-kicker">Courtyard Almanac Program</span>
                  <h2 className="cgr-section-title">Rundown Acara</h2>
                  <ColonialKeyDividerSvg className="cgr-deco-divider" />
                </div>

                <div className="cgr-rundown-list">
                  {rundownItems.map((item, idx) => {
                    const chapter =
                      RUNDOWN_CHAPTERS[idx % RUNDOWN_CHAPTERS.length] || RUNDOWN_CHAPTERS[0];
                    return (
                      <div key={idx} className="cgr-rundown-item">
                        <div className="cgr-rundown-medallion" aria-hidden="true">
                          <ColonialChapterIconSvg
                            variant={chapter.icon}
                            className="cgr-rundown-svg"
                          />
                        </div>
                        <div className="cgr-rundown-body">
                          <div className="cgr-rundown-top">
                            <span className="cgr-rundown-chapter">{chapter.badge}</span>
                            {item.time ? (
                              <span className="cgr-rundown-time">{item.time} WIB</span>
                            ) : null}
                          </div>
                          <div className="cgr-rundown-title">{item.title}</div>
                          {item.desc ? <p className="cgr-rundown-desc">{item.desc}</p> : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* DRESSCODE — VINTAGE TEGEL COLOR SWATCH PLAQUES */}
              {showDresscode ? (
                <section className="cgr-block">
                  <div className="cgr-section-head">
                    <span className="cgr-kicker">Resort &amp; Earth Palette</span>
                    <h2 className="cgr-section-title">Dresscode</h2>
                    <ColonialKeyDividerSvg className="cgr-deco-divider" />
                  </div>
                  <div className="cgr-swatch-grid" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <div key={`${hex}-${idx}`} className="cgr-swatch-tile">
                        <span
                          className="cgr-swatch-diamond"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                        <span className="cgr-swatch-name">{getSwatchLabel(hex, idx)}</span>
                      </div>
                    ))}
                  </div>
                  <p className="cgr-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* GALERI 16:10 */}
              {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* INFO HIBURAN — WARM TERRACOTTA COURTYARD SIGNBOARD */}
              <section className="cgr-block">
                <div className="cgr-section-head">
                  <span className="cgr-kicker">Garden Lounge &amp; Activities</span>
                  <h2 className="cgr-section-title">Info Hiburan</h2>
                  <ColonialKeyDividerSvg className="cgr-deco-divider" />
                </div>
                <div className="cgr-signboard">
                  <div className="cgr-signboard-head">VERANDA PROGRAMME · COURTYARD LOUNGE</div>
                  <div className="cgr-signboard-grid">
                    {hiburanList.map((item, idx) => (
                      <div key={idx} className="cgr-signboard-item">
                        <ColonialOliveBulletSvg className="cgr-signboard-bullet" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* SUSUNAN KEPANITIAAN */}
              {showCommittee && committeeList.length > 0 ? (
                <section className="cgr-block">
                  <div className="cgr-section-head">
                    <span className="cgr-kicker">Organizing Committee</span>
                    <h2 className="cgr-section-title">Susunan Kepanitiaan</h2>
                    <ColonialKeyDividerSvg className="cgr-deco-divider" />
                  </div>
                  <div className="cgr-committee-grid">
                    {committeeList.map((member, idx) => (
                      <div key={idx} className="cgr-committee-card">
                        <span className="cgr-committee-role">
                          {member.keterangan || "Panitia Acara"}
                        </span>
                        <span className="cgr-committee-name">{member.nama}</span>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              <div className="cgr-nav-row">
                <button
                  type="button"
                  className="cgr-nav-btn"
                  onClick={() => handleSwitchSection("rsvp")}
                >
                  <span>Guestbook &amp; Konfirmasi RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: HERITAGE GUESTBOOK HEADER -> TURUT -> AMPLOP -> RSVP
               ============================================================ */
            <article
              key="section-rsvp"
              className={`cgr-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Heritage Guestbook Terracotta & Olive Header */}
              <header className="cgr-rsvp-masthead">
                <div className="cgr-hero-masthead-top">
                  <span>{regionLabel}</span>
                  <span>GUESTBOOK &amp; RSVP</span>
                </div>
                <ColonialPorticoCrestSvg className="cgr-hero-crest" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/colonial-garden-wax-seal.png"
                  alt="Segel Lilin Kunci Antik Kuningan"
                  className="cgr-rsvp-seal"
                />
                <h2 className="cgr-rsvp-masthead-title">Buku Tamu Villa</h2>
                <p className="cgr-rsvp-masthead-sub">
                  Konfirmasi kehadiran dan titipkan salam hangat bagi sahabat di taman villa kolonial
                </p>
              </header>

              {/* Turut Mengundang (When enabled) */}
              {showTurut && turutList.length > 0 ? (
                <section className="cgr-block">
                  <div className="cgr-section-head">
                    <span className="cgr-kicker">Mitra &amp; Koordinator</span>
                    <h2 className="cgr-section-title">Turut Mengundang</h2>
                    <ColonialKeyDividerSvg className="cgr-deco-divider" />
                  </div>
                  <div className="cgr-turut-list">
                    {turutList.map((person, idx) => (
                      <div key={idx}>{person}</div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Amplop Digital / Kontribusi (Optional, default OFF) */}
              {showAmplop ? (
                <section className="cgr-block">
                  <div className="cgr-section-head">
                    <span className="cgr-kicker">Kontribusi &amp; Apresiasi</span>
                    <h2 className="cgr-section-title">Amplop Digital</h2>
                    <ColonialKeyDividerSvg className="cgr-deco-divider" />
                  </div>
                  <div className="cgr-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="cgr-account-card">
                          <div>
                            <div className="cgr-account-bank">{acc.label}</div>
                            <div className="cgr-account-no">{acc.no}</div>
                            <div className="cgr-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`cgr-copy-btn${isCopied ? " is-copied" : ""}`}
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

              {/* RSVP & Ucapan Form */}
              <section className="cgr-rsvp-section">
                <div className="cgr-section-head">
                  <span className="cgr-kicker">Program &amp; Confirmation</span>
                  <h2 className="cgr-section-title">RSVP &amp; Ucapan</h2>
                  <ColonialKeyDividerSvg className="cgr-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="cgr-rsvp-done">
                    <h4>Terima Kasih, {rsvpName || guestName}</h4>
                    <p>
                      Konfirmasi kehadiran dan pesan hangat Anda telah tercatat oleh panitia. Kami
                      nantikan kehadiran Anda di taman villa kolonial!
                    </p>
                  </div>
                ) : (
                  <form className="cgr-form" onSubmit={handleRsvpSubmit}>
                    <div className="cgr-field">
                      <label htmlFor="cgr-rsvp-name" className="cgr-field-label">
                        Nama Tamu / Angkatan
                      </label>
                      <input
                        id="cgr-rsvp-name"
                        type="text"
                        className="cgr-input"
                        placeholder="Tuliskan nama Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="cgr-field">
                      <span className="cgr-field-label">Konfirmasi Kehadiran</span>
                      <div className="cgr-attend-row">
                        <button
                          type="button"
                          className={`cgr-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Hadir di Villa
                        </button>
                        <button
                          type="button"
                          className={`cgr-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="cgr-field">
                      <label htmlFor="cgr-rsvp-msg" className="cgr-field-label">
                        Ucapan &amp; Sapaan Sahabat
                      </label>
                      <textarea
                        id="cgr-rsvp-msg"
                        rows={3}
                        className="cgr-textarea"
                        placeholder="Tuliskan salam hangat atau kenangan terbaik untuk teman-teman..."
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
                      className="cgr-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="cgr-nav-row">
                <button
                  type="button"
                  className="cgr-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Garden Almanac</span>
                </button>
              </div>

              <footer className="cgr-closing">
                <p className="cgr-closing-text">{footerText}</p>
                <div className="cgr-closing-host">{organizerName}</div>
              </footer>
            </article>
          )}

          {/* Sticky Botanical Olive & Terracotta Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="cgr-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`cgr-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Garden Almanac
            </button>
            <button
              type="button"
              className={`cgr-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              Guestbook RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
