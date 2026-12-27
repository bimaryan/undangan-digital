"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingHighlandPine } from "@/themes/shared/FallingHighlandPine";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { HighlandMistOverlay } from "./HighlandMistOverlay";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../locationMeta";
import {
  HighlandDateIconSvg,
  HighlandElevationCrestSvg,
  HighlandLocationIconSvg,
  HighlandMistLinerSvg,
  HighlandPineBulletSvg,
  HighlandTimeIconSvg,
  HighlandWaypointIconSvg,
  TopoDividerSvg,
  VellumTopoBandSvg,
} from "./HighlandOrnamentsSvg";
import { HighlandPineGallery } from "./HighlandPineGallery";
import "./highland-pine-mist.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bendahara Panitia Reuni" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Bendahara Panitia Reuni" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1D3C30", "#FAF7F0", "#B7935B", "#7C7665", "#2E3338"];

const ALPINE_SWATCH_LABELS: Record<string, string> = {
  "#1D3C30": "Deep Pine",
  "#FAF7F0": "Mist Ivory",
  "#B7935B": "Antique Bronze",
  "#7C7665": "Olive Bark",
  "#2E3338": "Charcoal Slate",
};

const DEFAULT_RUNDOWN = [
  {
    time: "16.00",
    title: "Registrasi & Warm Mountain Coffee Break",
    desc: "Penyambutan rekan angkatan di beranda pinus, pengambilan name tag, dan sajian kopi hangat pegunungan.",
  },
  {
    time: "17.30",
    title: "Sambutan Panitia, Video Nostalgia & Foto Angkatan",
    desc: "Sesi ramah tamah, pemutaran arsip kenangan, dan foto bersama berlatar kabut hutan pinus.",
  },
  {
    time: "19.00",
    title: "Highland Gala Dinner, Acoustic Bonfire & Doorprize",
    desc: "Santap malam hangat, musik akustik di tengah udara sejuk pegunungan, dan pembagian doorprize.",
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

function getWaypointMeta(index: number, total: number): {
  code: string;
  stage: string;
  variant: "coffee" | "peaks" | "bonfire";
} {
  if (index === 0) {
    return { code: "POS 01", stage: "BASECAMP", variant: "coffee" };
  }
  if (index === total - 1) {
    return { code: "SUMMIT", stage: "HIGHLIGHT", variant: "bonfire" };
  }
  return {
    code: `POS ${String(index + 1).padStart(2, "0")}`,
    stage: "TRAIL",
    variant: index % 2 === 1 ? "peaks" : "coffee",
  };
}

export default function HighlandPineMistTheme({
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
  const [isEmerging, setIsEmerging] = useState(false);
  const [mistActive, setMistActive] = useState(false);
  const [mistOrigin, setMistOrigin] = useState<{ x: number; y: number } | null>(null);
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

  // Content fields with moody Highland Pine & Mist mountain retreat defaults
  const judulSampul = (dj.judul_sampul || "HIGHLAND PINE & MIST").trim();
  const mainTitle = (data?.nama_anak || "ANNUAL GATHERING & REUNION").trim();
  const cohortSubtitle = (dj.label_acara || "ANGKATAN 2016 • MOUNTAIN RETREAT")
    .replace(/:$/, "")
    .trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 16.00 WIB");
  const venueShort = (dj.tempat_singkat || "Highland Pine Lodge, Bandung").trim();
  const addressText = (data?.lokasi || "Highland Pine Lodge, Lembang, Bandung Barat").trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;
  const regionLabel = extractLocationRegion(venueShort, addressText, "HIGHLANDS");
  const mapsCoords = extractCoordsFromMapsUrl(data?.maps_url);
  const eventYear = eventDateObj.getFullYear();

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const customCoverPhoto =
    typeof data?.foto_cover === "string" && data.foto_cover.trim()
      ? data.foto_cover.trim()
      : "";
  const hasCustomCover = Boolean(customCoverPhoto);
  const coverPhotoSrc = customCoverPhoto || "/images/highland-pine-lodge-cover.jpg";

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (dj.dresscode_note || "Smart Earth Tone & Knitwear").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const hiburanRaw = (
    data?.hiburan || "Acoustic Bonfire Session, Highland Games, Photo Booth & Doorprize"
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
    "Di tengah sejuknya hutan pinus dan kabut pegunungan, mari kita merajut kembali kenangan lama, mempererat silaturahmi, dan berbagi kisah baru bersama seluruh rekan."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Kami nantikan kehadiran seluruh rekan untuk menikmati kehangatan reuni di dataran tinggi."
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

  const handleOpenHighland = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    if (sealBtnRef.current) {
      const rect = sealBtnRef.current.getBoundingClientRect();
      setMistOrigin({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    } else {
      setMistOrigin(null);
    }
    setIsOpening(true);
    setMistActive(true);
  };

  const handleMistEmerge = () => {
    setIsOpen(true);
    setIsOpening(false);
    setIsEmerging(true);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleMistComplete = () => {
    setMistActive(false);
    setIsEmerging(false);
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
      : "Highland Acoustic Breeze";

  const gallerySectionBlock = showGallery ? (
    <HighlandPineGallery
      spec={gridSpec}
      items={galleryItems}
      previewMode={previewMode}
    />
  ) : null;

  return (
    <div className={`hpm-root${previewMode ? " is-preview" : ""}`}>
      {/* Studio Charcoal Slate & Olive Taupe Linen Flat-Lay Backdrop */}
      <div className="hpm-backdrop" aria-hidden="true" />

      {/* Gently Drifting Pine Needles, Eucalyptus & Antique Bronze Sparkles */}
      <FallingHighlandPine density={effectiveIsOpen ? "calm" : "normal"} />

      {/* 60–120fps Two-Layer Realistic Alpine Mountain & Emerging Invitation Engine */}
      <HighlandMistOverlay
        active={mistActive}
        origin={mistOrigin}
        onStartEmerge={handleMistEmerge}
        onComplete={handleMistComplete}
      />

      {/* 60fps Highland Mist Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`hpm-mist-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: HARDCOVER ALPINE EXPEDITION FIELD BOOK COVER
          Interactive full-sized edition matching the Highland Pine & Mist catalog cover
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="hpm-cover-stage">
          <div className={`hpm-book-cover${isOpening ? " is-opening" : ""}`}>
            {/* Left Stitched Deep-Pine Leather Book Spine with Brass Binding Rivets */}
            <aside className="hpm-book-spine" aria-hidden="true">
              <span className="hpm-rivet" />
              <div className="hpm-spine-stitch" />
              <span className="hpm-spine-stamp">FIELD GUIDE · {eventYear}</span>
              <div className="hpm-spine-stitch" />
              <span className="hpm-rivet" />
            </aside>

            {/* Main Front Cover: Upper Misty A-Frame Lodge Window + Lower Deep-Pine Bookcloth */}
            <div className="hpm-book-front">
              {/* Upper Panoramic Cover Window (Admin Group/Organization Photo or Default Highland Lodge) */}
              <div className="hpm-book-photo-window">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverPhotoSrc}
                  alt={hasCustomCover ? `Foto Sampul ${mainTitle}` : "Highland Pine Lodge"}
                  className="hpm-book-hero-photo"
                  style={hasCustomCover ? { objectPosition: "center 28%" } : undefined}
                />

                {/* Top Dynamic Location & Maps Coordinate / Date Strip */}
                <header className="hpm-book-photo-top">
                  <span className="hpm-book-badge">{regionLabel}</span>
                  <span className="hpm-book-coord">
                    {mapsCoords || calendarData.monthYear}
                  </span>
                </header>

                {/* Atmospheric Mist Transition Blending Into Bookcloth */}
                <div className="hpm-book-photo-scrim" aria-hidden="true" />
              </div>

              {/* Split Frosted Vellum Topographic Band + Prominent Bronze Pine Wax Seal on Seam */}
              <div className="hpm-card-sash-wrap">
                <div className="hpm-vellum-half is-left" aria-hidden="true">
                  <VellumTopoBandSvg className="hpm-card-vellum-svg" />
                </div>
                <div className="hpm-vellum-half is-right" aria-hidden="true">
                  <VellumTopoBandSvg className="hpm-card-vellum-svg" />
                </div>
                <button
                  ref={sealBtnRef}
                  type="button"
                  className={`hpm-pine-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenHighland}
                  aria-label="Ketuk segel lilin pinus perunggu untuk membuka field guide"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/highland-pine-wax-seal.png"
                    alt="Segel Lilin Pinus & Puncak Gunung Perunggu"
                    className="hpm-pine-seal-img"
                  />
                </button>
              </div>

              {/* Lower Deep Forest-Green Matte Bookcloth Panel */}
              <section
                className="hpm-book-cloth"
                aria-label="Informasi Undangan Highland Pine & Mist"
              >
                <div className="hpm-dispatch-topo-bg" aria-hidden="true">
                  <VellumTopoBandSvg className="hpm-dispatch-topo-svg" />
                </div>

                <div className="hpm-book-header-copy">
                  <span className="hpm-book-kicker">
                    {judulSampul} · {cohortSubtitle}
                  </span>
                  <h1 className="hpm-book-title">{mainTitle}</h1>
                  <div className="hpm-book-schedule-line">
                    <span>{venueShort}</span>
                    <span className="hpm-coord-dot" aria-hidden="true" />
                    <span>
                      {dateDisplay} · {timeDisplay}
                    </span>
                  </div>
                  {showDresscode ? (
                    <div className="hpm-book-attire">Attire: {dresscodeNote}</div>
                  ) : null}
                </div>

                {/* Embossed Basecamp Guest Plaque */}
                <div className="hpm-dispatch-guest">
                  <span className="hpm-guest-kicker">Kepada Yth. Bapak / Ibu / Rekan</span>
                  <span className="hpm-guest-name">{guestName}</span>
                </div>

                <button
                  type="button"
                  className="hpm-open-btn"
                  onClick={handleOpenHighland}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Menyingkap Kabut Gunung..." : "Buka Field Guide"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <p className="hpm-open-hint">
                  Ketuk segel pinus perunggu atau tombol di atas untuk membuka panduan acara
                </p>
              </section>
            </div>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (MOUNTAIN LODGE FIELD GUIDE) & SECTION 3 (CHECK-IN)
           ================================================================ */
        <main className={`hpm-content-shell${isEmerging ? " is-emerging" : ""}`}>
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`hpm-sheet${isEmerging ? " is-emerging-from-mountains" : ""}${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Panoramic Dark Forest-Green Mountain Ridge Masthead */}
              <header className="hpm-masthead">
                <div className="hpm-masthead-art" aria-hidden="true">
                  <HighlandMistLinerSvg className="hpm-masthead-svg" />
                  <div className="hpm-masthead-scrim" />
                </div>

                <div className="hpm-masthead-inner">
                  <div className="hpm-masthead-meta">
                    <span>FIELD GUIDE · {eventYear}</span>
                    <span>{mapsCoords || regionLabel}</span>
                  </div>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/highland-pine-wax-seal.png"
                    alt=""
                    className="hpm-hero-seal"
                    aria-hidden="true"
                  />

                  <span className="hpm-masthead-kicker">{judulSampul}</span>
                  <h1 className="hpm-hero-title">{mainTitle}</h1>
                  <div className="hpm-hero-sub">{cohortSubtitle}</div>

                  {showProfilUtama ? <p className="hpm-hero-story">{greetingText}</p> : null}
                </div>
              </header>

              {/* Alpine Altimeter Elevation Scale Countdown */}
              {showCountdown ? (
                <section className="hpm-altimeter" aria-label="Hitung mundur menuju acara">
                  <div className="hpm-altimeter-head">
                    <span className="hpm-altimeter-label">COUNTDOWN TO BASECAMP</span>
                    <span className="hpm-altimeter-coord">{dateDisplay}</span>
                  </div>
                  <div className="hpm-altimeter-grid">
                    <div className="hpm-altimeter-cell">
                      <span className="hpm-altimeter-num">
                        {String(countdown.days).padStart(2, "0")}
                      </span>
                      <span className="hpm-altimeter-unit">HARI</span>
                    </div>
                    <div className="hpm-altimeter-cell">
                      <span className="hpm-altimeter-num">
                        {String(countdown.hours).padStart(2, "0")}
                      </span>
                      <span className="hpm-altimeter-unit">JAM</span>
                    </div>
                    <div className="hpm-altimeter-cell">
                      <span className="hpm-altimeter-num">
                        {String(countdown.mins).padStart(2, "0")}
                      </span>
                      <span className="hpm-altimeter-unit">MENIT</span>
                    </div>
                    <div className="hpm-altimeter-cell">
                      <span className="hpm-altimeter-num">
                        {String(countdown.secs).padStart(2, "0")}
                      </span>
                      <span className="hpm-altimeter-unit">DETIK</span>
                    </div>
                  </div>
                  <div className="hpm-altimeter-scale" aria-hidden="true" />
                </section>
              ) : null}

              <div className="hpm-sheet-body">
                {/* Detail Acara & Lokasi — Basecamp Coordinates & Dark Mountain Calendar */}
                <section className="hpm-block">
                  <div className="hpm-section-head">
                    <span className="hpm-kicker">Basecamp Coordinates</span>
                    <h2 className="hpm-section-title">Waktu &amp; Lokasi</h2>
                    <TopoDividerSvg className="hpm-topo-divider" />
                  </div>

                  <div className="hpm-event-grid">
                    <div className="hpm-info-list">
                      <div className="hpm-info-row">
                        <span className="hpm-trail-badge" aria-hidden="true">
                          <HighlandDateIconSvg className="hpm-trail-icon" />
                        </span>
                        <div>
                          <span className="hpm-info-label">Hari &amp; Tanggal</span>
                          <span className="hpm-info-val">{dateDisplay}</span>
                        </div>
                      </div>
                      <div className="hpm-info-row">
                        <span className="hpm-trail-badge" aria-hidden="true">
                          <HighlandTimeIconSvg className="hpm-trail-icon" />
                        </span>
                        <div>
                          <span className="hpm-info-label">Waktu Pelaksanaan</span>
                          <span className="hpm-info-val">{timeDisplay}</span>
                        </div>
                      </div>
                      <div className="hpm-info-row">
                        <span className="hpm-trail-badge" aria-hidden="true">
                          <HighlandLocationIconSvg className="hpm-trail-icon" />
                        </span>
                        <div>
                          <span className="hpm-info-label">Lodge &amp; Lokasi</span>
                          <span className="hpm-info-val">{venueShort}</span>
                          {addressText !== venueShort ? (
                            <span className="hpm-info-sub">{addressText}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Moody Dark Pine-Slate Mountain Calendar */}
                    <div className="hpm-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                      <div className="hpm-cal-header">
                        <span className="hpm-cal-month">{calendarData.monthYear}</span>
                        <span className="hpm-cal-elev">{hariAcara.toUpperCase()}</span>
                      </div>
                      <div className="hpm-cal-grid">
                        {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                          <span key={i} className="hpm-cal-dow">
                            {dow}
                          </span>
                        ))}
                        {calendarData.cells.map((day, idx) => (
                          <span
                            key={idx}
                            className={`hpm-cal-day${
                              day === calendarData.highlightDay ? " is-today" : ""
                            }`}
                          >
                            {day ?? ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="hpm-action-row">
                    <a href={mapsUrl} target="_blank" rel="noreferrer" className="hpm-btn-primary">
                      <span>Buka Rute Maps</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                    <a
                      href={handleBuildGoogleCalendarUrl()}
                      target="_blank"
                      rel="noreferrer"
                      className="hpm-btn-secondary"
                    >
                      <span>Simpan Kalender</span>
                    </a>
                  </div>
                </section>

                {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                {/* RUNDOWN ACARA — Elevation Trail Waypoint Itinerary (Mandatory) */}
                <section className="hpm-block">
                  <div className="hpm-section-head">
                    <span className="hpm-kicker">Elevation Trail Map</span>
                    <h2 className="hpm-section-title">Rundown Acara</h2>
                    <TopoDividerSvg className="hpm-topo-divider" />
                  </div>

                  <div className="hpm-trail-list">
                    {rundownItems.map((item, idx) => {
                      const wp = getWaypointMeta(idx, rundownItems.length);
                      return (
                        <div key={idx} className="hpm-trail-item">
                          <div className="hpm-trail-pin" aria-hidden="true">
                            <HighlandWaypointIconSvg
                              variant={wp.variant}
                              className="hpm-trail-pin-svg"
                            />
                          </div>
                          <div className="hpm-trail-card">
                            <div className="hpm-trail-meta">
                              <span className="hpm-trail-wp">
                                {wp.code} · {wp.stage}
                              </span>
                              {item.time ? (
                                <span className="hpm-trail-time">{item.time} WIB</span>
                              ) : null}
                            </div>
                            <div className="hpm-trail-title">{item.title}</div>
                            {item.desc ? <p className="hpm-trail-desc">{item.desc}</p> : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* DRESSCODE — Notched Alpine Knit & Earth-Tone Field Tags */}
                {showDresscode ? (
                  <section className="hpm-block">
                    <div className="hpm-section-head">
                      <span className="hpm-kicker">Alpine Field Kit</span>
                      <h2 className="hpm-section-title">Dresscode</h2>
                      <TopoDividerSvg className="hpm-topo-divider" />
                    </div>
                    <div className="hpm-garment-tags" aria-label="Palet warna busana">
                      {dresscodeSwatches.map((hex, idx) => {
                        const upper = hex.toUpperCase();
                        const label = ALPINE_SWATCH_LABELS[upper] || `Tone 0${idx + 1}`;
                        return (
                          <div key={`${hex}-${idx}`} className="hpm-garment-tag" title={hex}>
                            <span className="hpm-garment-eyelet" aria-hidden="true" />
                            <span
                              className="hpm-garment-chip"
                              style={{ backgroundColor: hex }}
                            />
                            <span className="hpm-garment-name">{label}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="hpm-dress-note">{dresscodeNote}</p>
                  </section>
                ) : null}

                {/* GALERI 16:10 (After Rundown & Dresscode per Reuni preset) */}
                {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                {/* INFO HIBURAN — Dark Forest-Green Lodge Timber Signpost Panel (Mandatory) */}
                <section className="hpm-lodge-board">
                  <div className="hpm-lodge-board-topo" aria-hidden="true">
                    <VellumTopoBandSvg className="hpm-lodge-board-svg" />
                  </div>
                  <div className="hpm-section-head is-dark">
                    <span className="hpm-kicker is-dark">Evening Bonfire &amp; Lodge</span>
                    <h2 className="hpm-section-title is-dark">Info Hiburan</h2>
                    <TopoDividerSvg className="hpm-topo-divider" />
                  </div>
                  <div className="hpm-signpost-grid">
                    {hiburanList.map((item, idx) => (
                      <div key={idx} className="hpm-signpost-plaque">
                        <HighlandPineBulletSvg className="hpm-signpost-bullet" />
                        <span className="hpm-signpost-text">{item}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* SUSUNAN KEPANITIAAN — Basecamp Guides & Organizing Crew */}
                {showCommittee && committeeList.length > 0 ? (
                  <section className="hpm-block">
                    <div className="hpm-section-head">
                      <span className="hpm-kicker">Basecamp Crew</span>
                      <h2 className="hpm-section-title">Susunan Kepanitiaan</h2>
                      <TopoDividerSvg className="hpm-topo-divider" />
                    </div>
                    <div className="hpm-committee-grid">
                      {committeeList.map((member, idx) => (
                        <div key={idx} className="hpm-committee-card">
                          <span className="hpm-committee-role">
                            {member.keterangan || "Panitia Pelaksana"}
                          </span>
                          <span className="hpm-committee-name">{member.nama}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}

                <div className="hpm-nav-row">
                  <button
                    type="button"
                    className="hpm-nav-btn"
                    onClick={() => handleSwitchSection("rsvp")}
                  >
                    <span>Lanjut ke Lodge Check-In &amp; RSVP</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: MOUNTAIN LODGE CHECK-IN LEDGER & RSVP
               ============================================================ */
            <article
              key="section-rsvp"
              className={`hpm-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Dark Forest-Green Embossed Lodge Ledger Header */}
              <header className="hpm-ledger-header">
                <div className="hpm-ledger-meta">
                  <span>LODGE CHECK-IN LEDGER</span>
                  <span>{regionLabel}</span>
                </div>
                <HighlandElevationCrestSvg className="hpm-ledger-crest" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/highland-pine-wax-seal.png"
                  alt="Segel Pinus Perunggu"
                  className="hpm-rsvp-seal"
                />
                <h2 className="hpm-ledger-title">Konfirmasi Kehadiran &amp; Buku Tamu</h2>
                <p className="hpm-ledger-sub">{venueShort}</p>
              </header>

              <div className="hpm-sheet-body">
                {/* Turut Mengundang (Top of Section 3 when enabled) */}
                {showTurut && turutList.length > 0 ? (
                  <section className="hpm-block" style={{ marginTop: 0 }}>
                    <div className="hpm-section-head">
                      <span className="hpm-kicker">Mitra &amp; Koordinator</span>
                      <h2 className="hpm-section-title">Turut Mengundang</h2>
                      <TopoDividerSvg className="hpm-topo-divider" />
                    </div>
                    <div className="hpm-turut-list">
                      {turutList.map((person, idx) => (
                        <div key={idx}>{person}</div>
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* Amplop Digital / Kontribusi (Optional, default OFF) */}
                {showAmplop ? (
                  <section
                    className="hpm-block"
                    style={{ marginTop: showTurut && turutList.length > 0 ? 18 : 0 }}
                  >
                    <div className="hpm-section-head">
                      <span className="hpm-kicker">Kontribusi &amp; Apresiasi</span>
                      <h2 className="hpm-section-title">Amplop Digital</h2>
                      <TopoDividerSvg className="hpm-topo-divider" />
                    </div>
                    <div className="hpm-account-grid">
                      {accounts.map((acc, idx) => {
                        const accKey = acc.id || `${acc.label}-${idx}`;
                        const isCopied = copiedId === accKey;
                        return (
                          <div key={accKey} className="hpm-account-card">
                            <div>
                              <div className="hpm-account-bank">{acc.label}</div>
                              <div className="hpm-account-no">{acc.no}</div>
                              <div className="hpm-account-name">a.n. {acc.name}</div>
                            </div>
                            <button
                              type="button"
                              className={`hpm-copy-btn${isCopied ? " is-copied" : ""}`}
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

                {/* Lodge Check-In RSVP Form */}
                <section
                  className="hpm-rsvp-section"
                  style={{
                    marginTop: (showTurut && turutList.length > 0) || showAmplop ? 20 : 0,
                  }}
                >
                  {rsvpSubmitted ? (
                    <div className="hpm-rsvp-done">
                      <span className="hpm-rsvp-stamp">CHECK-IN RECORDED</span>
                      <h4>Terima Kasih, {rsvpName || guestName}</h4>
                      <p>
                        Konfirmasi kehadiran dan pesan hangat Anda telah tercatat di buku tamu
                        basecamp. Sampai berjumpa di dataran tinggi!
                      </p>
                    </div>
                  ) : (
                    <form className="hpm-form" onSubmit={handleRsvpSubmit}>
                      <div className="hpm-field">
                        <label htmlFor="hpm-rsvp-name" className="hpm-field-label">
                          Nama Tamu / Divisi
                        </label>
                        <input
                          id="hpm-rsvp-name"
                          type="text"
                          className="hpm-input"
                          placeholder="Tuliskan nama Anda"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="hpm-field">
                        <span className="hpm-field-label">Status Check-In Basecamp</span>
                        <div className="hpm-attend-row">
                          <button
                            type="button"
                            className={`hpm-attend-btn${rsvpHadir ? " is-active" : ""}`}
                            onClick={() => setRsvpHadir(true)}
                          >
                            ✓ Hadir Bergabung
                          </button>
                          <button
                            type="button"
                            className={`hpm-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                            onClick={() => setRsvpHadir(false)}
                          >
                            Maaf Berhalangan
                          </button>
                        </div>
                      </div>

                      <div className="hpm-field">
                        <label htmlFor="hpm-rsvp-msg" className="hpm-field-label">
                          Catatan &amp; Sapaan di Buku Tamu
                        </label>
                        <textarea
                          id="hpm-rsvp-msg"
                          rows={3}
                          className="hpm-textarea"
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
                        className="hpm-submit-btn"
                        disabled={rsvpSubmitting}
                      >
                        {rsvpSubmitting ? "Mencatat..." : "Catat Kehadiran di Lodge"}
                      </button>
                    </form>
                  )}
                </section>

                <div className="hpm-nav-row">
                  <button
                    type="button"
                    className="hpm-nav-btn is-secondary"
                    onClick={() => handleSwitchSection("event")}
                  >
                    <span aria-hidden="true">←</span>
                    <span>Kembali ke Field Guide</span>
                  </button>
                </div>

                <footer className="hpm-closing">
                  <p className="hpm-closing-text">{footerText}</p>
                  <div className="hpm-closing-host">{organizerName}</div>
                </footer>
              </div>
            </article>
          )}

          {/* Sticky Bottom Navigation — Deep Pine & Antique Bronze Compass Bar (NO Back-to-Cover!) */}
          <nav className="hpm-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`hpm-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Field Guide
            </button>
            <button
              type="button"
              className={`hpm-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              Check-In RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
