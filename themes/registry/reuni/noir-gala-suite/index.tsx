"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingNoirGala } from "@/themes/shared/FallingNoirGala";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../locationMeta";
import { NoirBallroomOverlay } from "./NoirBallroomOverlay";
import { NoirGalaGallery } from "./NoirGalaGallery";
import {
  ArtDecoDividerSvg,
  NoirActIconSvg,
  NoirBallroomIconSvg,
  NoirDateIconSvg,
  NoirSpotlightBulletSvg,
  NoirSunburstCrestSvg,
  NoirTimeIconSvg,
  VellumArtDecoBandSvg,
} from "./NoirGalaOrnamentsSvg";
import "./noir-gala-suite.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bendahara Panitia Gala" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Bendahara Panitia Gala" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#15181D", "#CFA968", "#FAF7F2", "#3E2F26", "#625B56"];

const NOIR_SWATCH_LABELS: Record<string, string> = {
  "#15181D": "Obsidian Tux",
  "#CFA968": "Champagne Gold",
  "#FAF7F2": "Ivory Silk",
  "#3E2F26": "Espresso Velvet",
  "#625B56": "Charcoal Satin",
};

const DEFAULT_RUNDOWN = [
  {
    time: "19.00",
    title: "Red Carpet Arrival & Champagne Reception",
    desc: "Registrasi tamu kehormatan, sesi foto red carpet, dan welcome cocktail di foyer ballroom.",
  },
  {
    time: "20.00",
    title: "Opening Remarks, Gala Dinner & Tribute Reel",
    desc: "Sambutan ketua panitia, santap malam formal, dan pemutaran video perjalanan angkatan.",
  },
  {
    time: "21.30",
    title: "Live Jazz Orchestra, Awarding & Grand Doorprize",
    desc: "Hiburan musik jazz elegan, malam penghargaan, foto angkatan, dan pengundian grand prize.",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  { nama: "Budi Santoso, S.T.", keterangan: "Ketua Panitia Gala" },
  { nama: "Rina Kartika", keterangan: "Sekretaris" },
  { nama: "Dwi Prasetyo", keterangan: "Bendahara" },
  { nama: "Hendra Wijaya", keterangan: "Koordinator Acara & Ballroom" },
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

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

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
    const parsed = new Date(`${clean}T19:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T19:00:00+07:00");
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

function getGalaActMeta(index: number, total: number): {
  code: string;
  stage: string;
  variant: "champagne" | "dining" | "jazz";
} {
  const roman = ROMAN_NUMERALS[index] || String(index + 1);
  if (index === 0) {
    return { code: `ACT ${roman}`, stage: "RECEPTION", variant: "champagne" };
  }
  if (index === total - 1) {
    return { code: "FINALE", stage: "SPOTLIGHT", variant: "jazz" };
  }
  return {
    code: `ACT ${roman}`,
    stage: "GALA COURSE",
    variant: index % 2 === 1 ? "dining" : "champagne",
  };
}

export default function NoirGalaSuiteTheme({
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
    "Tamu Kehormatan";

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [isOpening, setIsOpening] = useState(false);
  const [ballroomActive, setBallroomActive] = useState(false);
  const [ballroomOrigin, setBallroomOrigin] = useState<{ x: number; y: number } | null>(null);
  const sealBtnRef = useRef<HTMLButtonElement | null>(null);
  const [activeSection, setActiveSection] = useState<"event" | "rsvp">(
    previewSection === 3 ? "rsvp" : "event"
  );
  const [turnAnim, setTurnAnim] = useState<"idle" | "out-next" | "out-prev">("idle");
  const [veilKey, setVeilKey] = useState(0);
  const [veilActive, setVeilActive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // RSVP state
  const [rsvpName, setRsvpName] = useState(guestName !== "Tamu Kehormatan" ? guestName : "");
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

  // Content fields with black-tie grand ballroom defaults
  const judulSampul = (dj.judul_sampul || "NOIR GALA SUITE").trim();
  const mainTitle = (data?.nama_anak || "ANNUAL GALA & REUNION").trim();
  const cohortSubtitle = (dj.label_acara || "ANGKATAN 2016 • GRAND BALLROOM EVENING")
    .replace(/:$/, "")
    .trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);
  const eventYear = eventDateObj.getFullYear();

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 19.00 WIB");
  const venueShort = (dj.tempat_singkat || "The Grand Ballroom, Hotel Mulia Jakarta").trim();
  const addressText = (data?.lokasi || "The Grand Ballroom, Hotel Mulia Senayan, Jakarta").trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;
  const regionLabel = extractLocationRegion(venueShort, addressText, "GRAND BALLROOM");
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
  const coverPhotoSrc = customCoverPhoto || "/images/noir-gala-ballroom-cover.jpg";
  const mastheadPhotoSrc = customEventPhoto || coverPhotoSrc;
  const hasCustomMasthead = Boolean(customEventPhoto || customCoverPhoto);

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (dj.dresscode_note || "Formal & Black Tie Optional").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const hiburanRaw = (
    data?.hiburan || "Live Jazz Orchestra, Red Carpet Photo Wall, Gala Awarding & Grand Doorprize"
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

  const organizerName = (data?.nama_orang_tua || "Panitia Pelaksana Annual Gala & Reunion").trim();
  const greetingText = (
    data?.ayat?.trim() ||
    "Dalam balutan malam elegan di bawah kilau lampu kristal ballroom, kami mengundang Bapak/Ibu dan seluruh rekan untuk merayakan kebersamaan, nostalgia, serta pencapaian bersama."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan suatu kehormatan bagi kami atas kehadiran Bapak/Ibu & seluruh rekan pada malam gala ini."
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

  const handleOpenBallroom = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    if (sealBtnRef.current) {
      const rect = sealBtnRef.current.getBoundingClientRect();
      setBallroomOrigin({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    } else {
      setBallroomOrigin(null);
    }
    setIsOpening(true);
    setBallroomActive(true);
  };

  const handleDoorsClosed = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleBallroomComplete = () => {
    setBallroomActive(false);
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
      : "Noir Ballroom Jazz";

  const gallerySectionBlock = showGallery ? (
    <NoirGalaGallery
      spec={gridSpec}
      items={galleryItems}
      previewMode={previewMode}
    />
  ) : null;

  return (
    <div className={`ngs-root${previewMode ? " is-preview" : ""}`}>
      {/* Studio Nero Marquina Marble, Charcoal Silk, Cufflinks & Pen Backdrop */}
      <div className="ngs-backdrop" aria-hidden="true" />

      {/* Gently Drifting Champagne Gold Sparkles & Ivory Calla Petals */}
      <FallingNoirGala density={effectiveIsOpen ? "calm" : "normal"} />

      {/* 60–120fps Grand Art Deco Ballroom Doors & Crystal Chandelier Opening Engine */}
      <NoirBallroomOverlay
        active={ballroomActive}
        origin={ballroomOrigin}
        onDoorsClosed={handleDoorsClosed}
        onComplete={handleBallroomComplete}
      />

      {/* 60fps Champagne Gold Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`ngs-gala-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: 1920s ART DECO GRAND BALLROOM PLAYBILL COVER
          Full interactive edition aligned with the Noir Gala Suite catalog cover
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="ngs-cover-stage">
          <div className={`ngs-playbill-frame${isOpening ? " is-opening" : ""}`}>
            <div className="ngs-playbill-inner">
              {/* Top Dynamic Art Deco Marquee Header */}
              <header className="ngs-playbill-topbar">
                <span>{regionLabel}</span>
                <span className="ngs-playbill-brand">{judulSampul}</span>
                <span>{eventYear}</span>
              </header>

              {/* Symmetrical Cover Portal (Admin Group/Organization Photo or Default Grand Ballroom) */}
              <div className="ngs-ballroom-window">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverPhotoSrc}
                  alt={hasCustomCover ? `Foto Sampul ${mainTitle}` : "Noir Gala Suite Grand Ballroom"}
                  className="ngs-ballroom-hero-photo"
                  style={hasCustomCover ? { objectPosition: "center 28%" } : undefined}
                />
                <div className="ngs-sun-sheen" aria-hidden="true" />
                <div className="ngs-ballroom-scrim" aria-hidden="true" />
              </div>

              {/* Split Frosted Vellum Art Deco Lattice Sash + Interactive Archway Gold Wax Seal */}
              <div className="ngs-card-sash-wrap">
                <div className="ngs-vellum-half is-left" aria-hidden="true">
                  <VellumArtDecoBandSvg className="ngs-card-vellum-svg" />
                </div>
                <div className="ngs-vellum-half is-right" aria-hidden="true">
                  <VellumArtDecoBandSvg className="ngs-card-vellum-svg" />
                </div>
                <button
                  ref={sealBtnRef}
                  type="button"
                  className={`ngs-arch-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenBallroom}
                  aria-label="Ketuk segel lilin gerbang emas untuk membuka pintu ballroom"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/noir-gala-wax-seal.png"
                    alt="Segel Lilin Gerbang Arsitektur Emas"
                    className="ngs-arch-seal-img"
                  />
                </button>
              </div>

              {/* Lower Obsidian Velvet & Gold-Foil Theater Marquee Panel */}
              <section
                className="ngs-playbill-marquee"
                aria-label="Informasi Utama Undangan Noir Gala Suite"
              >
                <NoirSunburstCrestSvg className="ngs-playbill-crest" />
                <span className="ngs-playbill-kicker">{cohortSubtitle}</span>
                <h1 className="ngs-playbill-title">{mainTitle}</h1>

                <div className="ngs-playbill-details">
                  <span>{venueShort}</span>
                  <span className="ngs-playbill-diamond" aria-hidden="true">◆</span>
                  <span>
                    {dateDisplay} · {timeDisplay}
                  </span>
                </div>

                {showDresscode ? (
                  <div className="ngs-playbill-dress">Attire: {dresscodeNote}</div>
                ) : null}

                {/* Gold-Trimmed Guest of Honor Plaque */}
                <div className="ngs-guest-plaque">
                  <span className="ngs-guest-kicker">Kepada Yth. Tamu Kehormatan</span>
                  <span className="ngs-guest-name">{guestName}</span>
                </div>

                <button
                  type="button"
                  className="ngs-open-btn"
                  onClick={handleOpenBallroom}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Pintu Ballroom..." : "Masuki Grand Ballroom"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <p className="ngs-open-hint">
                  Ketuk segel gerbang emas atau tombol di atas untuk membuka program gala
                </p>
              </section>
            </div>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: BLACK-TIE GALA PROGRAMME BOOKLET (SECTION 2 & 3)
           ================================================================ */
        <main className="ngs-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`ngs-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Obsidian Velvet & Champagne-Gold Art Deco Ballroom Masthead */}
              <header className="ngs-masthead">
                <div className="ngs-masthead-bg" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mastheadPhotoSrc}
                    alt=""
                    className="ngs-masthead-img"
                    style={hasCustomMasthead ? { objectPosition: "center 28%" } : undefined}
                  />
                  <div className="ngs-masthead-scrim" />
                </div>

                <div className="ngs-masthead-inner">
                  <div className="ngs-masthead-meta">
                    <span>GALA PROGRAMME · {eventYear}</span>
                    <span>{mapsCoords || regionLabel}</span>
                  </div>

                  <NoirSunburstCrestSvg className="ngs-masthead-crest" />

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/noir-gala-wax-seal.png"
                    alt=""
                    className="ngs-hero-seal"
                    aria-hidden="true"
                  />

                  <span className="ngs-masthead-kicker">{judulSampul}</span>
                  <h1 className="ngs-hero-title">{mainTitle}</h1>
                  <div className="ngs-hero-sub">{cohortSubtitle}</div>

                  {showProfilUtama ? <p className="ngs-hero-story">{greetingText}</p> : null}
                </div>
              </header>

              {/* Art Deco Stepped-Diamond Countdown Marquee */}
              {showCountdown ? (
                <section className="ngs-marquee-countdown" aria-label="Hitung mundur malam gala">
                  <div className="ngs-marquee-head">
                    <span className="ngs-marquee-label">CURTAIN RISES IN</span>
                    <span className="ngs-marquee-date">{dateDisplay}</span>
                  </div>
                  <div className="ngs-countdown-grid">
                    <div className="ngs-countdown-box">
                      <span className="ngs-countdown-num">
                        {String(countdown.days).padStart(2, "0")}
                      </span>
                      <span className="ngs-countdown-lbl">Hari</span>
                    </div>
                    <div className="ngs-countdown-box">
                      <span className="ngs-countdown-num">
                        {String(countdown.hours).padStart(2, "0")}
                      </span>
                      <span className="ngs-countdown-lbl">Jam</span>
                    </div>
                    <div className="ngs-countdown-box">
                      <span className="ngs-countdown-num">
                        {String(countdown.mins).padStart(2, "0")}
                      </span>
                      <span className="ngs-countdown-lbl">Menit</span>
                    </div>
                    <div className="ngs-countdown-box">
                      <span className="ngs-countdown-num">
                        {String(countdown.secs).padStart(2, "0")}
                      </span>
                      <span className="ngs-countdown-lbl">Detik</span>
                    </div>
                  </div>
                </section>
              ) : null}

              <div className="ngs-sheet-body">
                {/* Detail Acara & Lokasi — Octagonal Art Deco Medallions & Obsidian Gala Calendar */}
                <section className="ngs-block">
                  <div className="ngs-section-head">
                    <span className="ngs-kicker">Ballroom &amp; Evening Details</span>
                    <h2 className="ngs-section-title">Waktu &amp; Lokasi</h2>
                    <ArtDecoDividerSvg className="ngs-deco-divider" />
                  </div>

                  <div className="ngs-event-grid">
                    <div className="ngs-info-list">
                      <div className="ngs-info-row">
                        <span className="ngs-deco-medallion" aria-hidden="true">
                          <NoirDateIconSvg className="ngs-deco-icon" />
                        </span>
                        <div>
                          <span className="ngs-info-label">Hari &amp; Tanggal</span>
                          <span className="ngs-info-val">{dateDisplay}</span>
                        </div>
                      </div>
                      <div className="ngs-info-row">
                        <span className="ngs-deco-medallion" aria-hidden="true">
                          <NoirTimeIconSvg className="ngs-deco-icon" />
                        </span>
                        <div>
                          <span className="ngs-info-label">Waktu Pelaksanaan</span>
                          <span className="ngs-info-val">{timeDisplay}</span>
                        </div>
                      </div>
                      <div className="ngs-info-row">
                        <span className="ngs-deco-medallion" aria-hidden="true">
                          <NoirBallroomIconSvg className="ngs-deco-icon" />
                        </span>
                        <div>
                          <span className="ngs-info-label">Grand Ballroom</span>
                          <span className="ngs-info-val">{venueShort}</span>
                          {addressText !== venueShort ? (
                            <span className="ngs-info-sub">{addressText}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Obsidian & Champagne-Gold Art Deco Gala Calendar */}
                    <div className="ngs-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                      <div className="ngs-cal-header">
                        <span className="ngs-cal-month">{calendarData.monthYear}</span>
                        <span className="ngs-cal-daytag">{hariAcara.toUpperCase()}</span>
                      </div>
                      <div className="ngs-cal-grid">
                        {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                          <span key={i} className="ngs-cal-dow">
                            {dow}
                          </span>
                        ))}
                        {calendarData.cells.map((day, idx) => (
                          <span
                            key={idx}
                            className={`ngs-cal-day${
                              day === calendarData.highlightDay ? " is-today" : ""
                            }`}
                          >
                            {day ?? ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="ngs-action-row">
                    <a href={mapsUrl} target="_blank" rel="noreferrer" className="ngs-btn-primary">
                      <span>Petunjuk Arah Ballroom</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                    <a
                      href={handleBuildGoogleCalendarUrl()}
                      target="_blank"
                      rel="noreferrer"
                      className="ngs-btn-secondary"
                    >
                      <span>Simpan Kalender</span>
                    </a>
                  </div>
                </section>

                {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                {/* RUNDOWN ACARA — Theatrical Gala Playbill Acts (Mandatory) */}
                <section className="ngs-block">
                  <div className="ngs-section-head">
                    <span className="ngs-kicker">Programme of Events</span>
                    <h2 className="ngs-section-title">Rundown Acara</h2>
                    <ArtDecoDividerSvg className="ngs-deco-divider" />
                  </div>

                  <div className="ngs-acts-list">
                    {rundownItems.map((item, idx) => {
                      const act = getGalaActMeta(idx, rundownItems.length);
                      return (
                        <div key={idx} className="ngs-act-row">
                          <div className="ngs-act-emblem" aria-hidden="true">
                            <NoirActIconSvg variant={act.variant} className="ngs-act-svg" />
                          </div>
                          <div className="ngs-act-card">
                            <div className="ngs-act-meta">
                              <span className="ngs-act-badge">
                                {act.code} · {act.stage}
                              </span>
                              {item.time ? (
                                <span className="ngs-act-time">{item.time} WIB</span>
                              ) : null}
                            </div>
                            <div className="ngs-act-title">{item.title}</div>
                            {item.desc ? <p className="ngs-act-desc">{item.desc}</p> : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* DRESSCODE — Black-Tie Tuxedo & Velvet Swatch Cards */}
                {showDresscode ? (
                  <section className="ngs-block">
                    <div className="ngs-section-head">
                      <span className="ngs-kicker">Black-Tie Attire</span>
                      <h2 className="ngs-section-title">Dresscode</h2>
                      <ArtDecoDividerSvg className="ngs-deco-divider" />
                    </div>
                    <div className="ngs-velvet-swatches" aria-label="Palet warna busana">
                      {dresscodeSwatches.map((hex, idx) => {
                        const upper = hex.toUpperCase();
                        const label = NOIR_SWATCH_LABELS[upper] || `Shade 0${idx + 1}`;
                        return (
                          <div key={`${hex}-${idx}`} className="ngs-velvet-card" title={hex}>
                            <span
                              className="ngs-velvet-chip"
                              style={{ backgroundColor: hex }}
                            />
                            <span className="ngs-velvet-stud" aria-hidden="true" />
                            <span className="ngs-velvet-name">{label}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="ngs-dress-note">{dresscodeNote}</p>
                  </section>
                ) : null}

                {/* GALERI 16:10 (After Rundown & Dresscode per Reuni preset) */}
                {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                {/* INFO HIBURAN — Obsidian & Gold Grand Ballroom Stage Marquee (Mandatory) */}
                <section className="ngs-stage-marquee">
                  <div className="ngs-section-head is-dark">
                    <span className="ngs-kicker is-dark">Grand Ballroom Stage</span>
                    <h2 className="ngs-section-title is-dark">Info Hiburan</h2>
                    <ArtDecoDividerSvg className="ngs-deco-divider" />
                  </div>
                  <div className="ngs-stage-grid">
                    {hiburanList.map((item, idx) => (
                      <div key={idx} className="ngs-stage-plaque">
                        <NoirSpotlightBulletSvg className="ngs-stage-bullet" />
                        <span className="ngs-stage-text">{item}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* SUSUNAN KEPANITIAAN — Gala Hosts & Executive Committee */}
                {showCommittee && committeeList.length > 0 ? (
                  <section className="ngs-block">
                    <div className="ngs-section-head">
                      <span className="ngs-kicker">Gala Executive Committee</span>
                      <h2 className="ngs-section-title">Susunan Kepanitiaan</h2>
                      <ArtDecoDividerSvg className="ngs-deco-divider" />
                    </div>
                    <div className="ngs-committee-grid">
                      {committeeList.map((member, idx) => (
                        <div key={idx} className="ngs-committee-card">
                          <span className="ngs-committee-role">
                            {member.keterangan || "Panitia Gala"}
                          </span>
                          <span className="ngs-committee-name">{member.nama}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}

                <div className="ngs-nav-row">
                  <button
                    type="button"
                    className="ngs-nav-btn"
                    onClick={() => handleSwitchSection("rsvp")}
                  >
                    <span>Lanjut ke Konfirmasi Kehadiran Gala</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: BLACK-TIE GALA R.S.V.P. CARD & GUESTBOOK
               ============================================================ */
            <article
              key="section-rsvp"
              className={`ngs-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Obsidian & Gold Art Deco R.S.V.P. Header */}
              <header className="ngs-rsvp-header">
                <div className="ngs-rsvp-meta">
                  <span>R.S.V.P. · BLACK-TIE REGISTRY</span>
                  <span>{regionLabel}</span>
                </div>
                <NoirSunburstCrestSvg className="ngs-rsvp-crest" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/noir-gala-wax-seal.png"
                  alt="Segel Gerbang Emas"
                  className="ngs-rsvp-seal"
                />
                <h2 className="ngs-rsvp-title">Konfirmasi Kehadiran &amp; Ucapan</h2>
                <p className="ngs-rsvp-sub">{venueShort}</p>
              </header>

              <div className="ngs-sheet-body">
                {/* Turut Mengundang (Top of Section 3 when enabled) */}
                {showTurut && turutList.length > 0 ? (
                  <section className="ngs-block" style={{ marginTop: 0 }}>
                    <div className="ngs-section-head">
                      <span className="ngs-kicker">Mitra &amp; Koordinator</span>
                      <h2 className="ngs-section-title">Turut Mengundang</h2>
                      <ArtDecoDividerSvg className="ngs-deco-divider" />
                    </div>
                    <div className="ngs-turut-list">
                      {turutList.map((person, idx) => (
                        <div key={idx}>{person}</div>
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* Amplop Digital / Kontribusi (Optional, default OFF) */}
                {showAmplop ? (
                  <section
                    className="ngs-block"
                    style={{ marginTop: showTurut && turutList.length > 0 ? 18 : 0 }}
                  >
                    <div className="ngs-section-head">
                      <span className="ngs-kicker">Kontribusi &amp; Apresiasi</span>
                      <h2 className="ngs-section-title">Amplop Digital</h2>
                      <ArtDecoDividerSvg className="ngs-deco-divider" />
                    </div>
                    <div className="ngs-account-grid">
                      {accounts.map((acc, idx) => {
                        const accKey = acc.id || `${acc.label}-${idx}`;
                        const isCopied = copiedId === accKey;
                        return (
                          <div key={accKey} className="ngs-account-card">
                            <div>
                              <div className="ngs-account-bank">{acc.label}</div>
                              <div className="ngs-account-no">{acc.no}</div>
                              <div className="ngs-account-name">a.n. {acc.name}</div>
                            </div>
                            <button
                              type="button"
                              className={`ngs-copy-btn${isCopied ? " is-copied" : ""}`}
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

                {/* Gala RSVP Form */}
                <section
                  className="ngs-rsvp-section"
                  style={{
                    marginTop: (showTurut && turutList.length > 0) || showAmplop ? 20 : 0,
                  }}
                >
                  {rsvpSubmitted ? (
                    <div className="ngs-rsvp-done">
                      <span className="ngs-rsvp-stamp">GUEST LIST CONFIRMED</span>
                      <h4>Terima Kasih, {rsvpName || guestName}</h4>
                      <p>
                        Konfirmasi kehadiran dan pesan hangat Anda telah tercatat oleh panitia gala.
                        Kami nantikan kehadiran Anda di Grand Ballroom!
                      </p>
                    </div>
                  ) : (
                    <form className="ngs-form" onSubmit={handleRsvpSubmit}>
                      <div className="ngs-field">
                        <label htmlFor="ngs-rsvp-name" className="ngs-field-label">
                          Nama Tamu / Divisi
                        </label>
                        <input
                          id="ngs-rsvp-name"
                          type="text"
                          className="ngs-input"
                          placeholder="Tuliskan nama Anda"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="ngs-field">
                        <span className="ngs-field-label">Konfirmasi Kehadiran Gala</span>
                        <div className="ngs-attend-row">
                          <button
                            type="button"
                            className={`ngs-attend-btn${rsvpHadir ? " is-active" : ""}`}
                            onClick={() => setRsvpHadir(true)}
                          >
                            ✓ Hadir di Malam Gala
                          </button>
                          <button
                            type="button"
                            className={`ngs-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                            onClick={() => setRsvpHadir(false)}
                          >
                            Maaf Berhalangan
                          </button>
                        </div>
                      </div>

                      <div className="ngs-field">
                        <label htmlFor="ngs-rsvp-msg" className="ngs-field-label">
                          Ucapan &amp; Sapaan Rekan
                        </label>
                        <textarea
                          id="ngs-rsvp-msg"
                          rows={3}
                          className="ngs-textarea"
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
                        className="ngs-submit-btn"
                        disabled={rsvpSubmitting}
                      >
                        {rsvpSubmitting ? "Mengirim..." : "Konfirmasi Kehadiran Gala"}
                      </button>
                    </form>
                  )}
                </section>

                <div className="ngs-nav-row">
                  <button
                    type="button"
                    className="ngs-nav-btn is-secondary"
                    onClick={() => handleSwitchSection("event")}
                  >
                    <span aria-hidden="true">←</span>
                    <span>Kembali ke Gala Programme</span>
                  </button>
                </div>

                <footer className="ngs-closing">
                  <p className="ngs-closing-text">{footerText}</p>
                  <div className="ngs-closing-host">{organizerName}</div>
                </footer>
              </div>
            </article>
          )}

          {/* Sticky Bottom Navigation — Obsidian & Champagne Gold Art Deco Bar (NO Back-to-Cover!) */}
          <nav className="ngs-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`ngs-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Gala Programme
            </button>
            <button
              type="button"
              className={`ngs-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              Gala RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
