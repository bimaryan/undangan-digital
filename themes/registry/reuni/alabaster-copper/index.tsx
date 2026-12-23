"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingAlabasterCopper } from "@/themes/shared/FallingAlabasterCopper";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../locationMeta";
import { AlabasterCopperGallery } from "./AlabasterCopperGallery";
import { AlabasterCopperOverlay } from "./AlabasterCopperOverlay";
import {
  CopperPortalDividerSvg,
  GalleryChapterIconSvg,
  GalleryDateIconSvg,
  GalleryExhibitionCrestSvg,
  GalleryHallIconSvg,
  GalleryTimeIconSvg,
  GalleryWallPinBulletSvg,
  VellumCopperCurvesBandSvg,
} from "./AlabasterOrnamentsSvg";
import "./alabaster-copper.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bendahara Panitia Gallery Soirée" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Bendahara Panitia Gallery Soirée" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#F6F3EE", "#A29E99", "#B45E3B", "#C99A5B", "#262523"];

const SWATCH_NAMES: Record<string, string> = {
  "#f6f3ee": "Warm Alabaster",
  "#a29e99": "Stone Grey",
  "#b45e3b": "Rust Terracotta",
  "#c99a5b": "Warm Ochre",
  "#262523": "Matte Carbon",
  "#b86e48": "Brushed Copper",
};

const RUNDOWN_ACTS: Array<{
  badge: string;
  icon: "preview" | "curatorial" | "soiree";
}> = [
  { badge: "ACT I · EXHIBITION PREVIEW", icon: "preview" },
  { badge: "ACT II · CURATORIAL SHOWCASE", icon: "curatorial" },
  { badge: "ACT III · CHAMBER SOIRÉE", icon: "soiree" },
];

const DEFAULT_RUNDOWN = [
  {
    time: "18.30",
    title: "Gallery Reception & Exhibition Walk",
    desc: "Registrasi tamu, jamuan pembuka, serta tur singkat ruang pameran kontemporer bersama rekan & alumni.",
  },
  {
    time: "19.30",
    title: "Curatorial Welcome, Toast & Nostalgia Showcase",
    desc: "Sambutan hangat di aula galeri utama, pemutaran dokumenter kilas balik, dan makan malam bersama.",
  },
  {
    time: "20.45",
    title: "Live Chamber Jazz, Mingle & Photo Installation",
    desc: "Alunan musik chamber jazz, sesi ramah tamah kreatif, apresiasi doorprize, dan foto bersama di portal lengkung.",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  { nama: "Arif Budiman, M.Sn.", keterangan: "Ketua Panitia" },
  { nama: "Clara Wijaya", keterangan: "Sekretaris & Kurasi" },
  { nama: "Raka Pratama", keterangan: "Bendahara" },
  { nama: "Sinta Permata", keterangan: "Koordinator Ruang & Acara" },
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
    year,
    highlightDay,
    cells,
  };
}

function getSwatchLabel(hex: string, idx: number): string {
  const hit = SWATCH_NAMES[hex.trim().toLowerCase()];
  if (hit) return hit;
  return `Pigment 0${idx + 1}`;
}

export default function AlabasterCopperTheme({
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
  const [doorsActive, setDoorsActive] = useState(false);
  const [doorsOrigin, setDoorsOrigin] = useState<{ x: number; y: number } | null>(null);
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

  // Content fields with curatorial art gallery soirée defaults
  const judulSampul = (dj.judul_sampul || "ALABASTER & COPPER").trim();
  const mainTitle = (data?.nama_anak || "ANNUAL GATHERING & REUNION").trim();
  const cohortSubtitle = (dj.label_acara || "ANGKATAN 2016 • ART GALLERY SOIRÉE")
    .replace(/:$/, "")
    .trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 18.30 WIB");
  const venueShort = (dj.tempat_singkat || "The Contemporary Art Museum, Jakarta").trim();
  const addressText = (
    data?.lokasi || "The Contemporary Art Museum, Jl. Kemang Raya, Jakarta Selatan"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;

  // 100% Dynamic location & coordinates derived strictly from admin data (ZERO hardcoded cities!)
  const regionLabel = extractLocationRegion(dj.tempat_singkat, data?.lokasi, "GALLERY PAVILION");
  const parsedCoords = extractCoordsFromMapsUrl(data?.maps_url);
  const catalogueEditionMeta = parsedCoords || calendarData.monthYear;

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
  const coverPhotoSrc = customCoverPhoto || "/images/alabaster-copper-editorial-cover.jpg";
  const mastheadPhotoSrc = customEventPhoto || coverPhotoSrc;
  const hasCustomMasthead = Boolean(customEventPhoto || customCoverPhoto);

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (dj.dresscode_note || "Creative Formal & Earth Tones").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const hiburanRaw = (
    data?.hiburan || "Chamber Jazz Ensemble, Curated Gallery Tour, Artisan Canapé Bar & Doorprize"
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

  const organizerName = (data?.nama_orang_tua || "Panitia Alabaster & Copper Soirée").trim();
  const greetingText = (
    data?.ayat?.trim() ||
    "Dalam balutan ruang galeri kontemporer yang tenang dan hangat, kami mengundang Bapak/Ibu serta seluruh rekan untuk bertemu kembali, merayakan karya serta perjalanan kebersamaan dalam malam penuh inspirasi."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan kehormatan bagi kami dapat menyambut kehadiran Bapak/Ibu dan seluruh rekan pada malam pameran & reuni galeri ini."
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

  const handleOpenGallery = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    if (sealBtnRef.current) {
      const rect = sealBtnRef.current.getBoundingClientRect();
      setDoorsOrigin({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    } else {
      setDoorsOrigin(null);
    }
    setIsOpening(true);
    setDoorsActive(true);
  };

  const handleDoorsPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleDoorsComplete = () => {
    setDoorsActive(false);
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
      : "Gallery Evening Chamber Jazz";

  const gallerySectionBlock = showGallery ? (
    <AlabasterCopperGallery
      spec={gridSpec}
      items={galleryItems}
      previewMode={previewMode}
    />
  ) : null;

  return (
    <div className={`aac-root${previewMode ? " is-preview" : ""}`}>
      {/* Stone Grey Gallery Floor, Warm Alabaster Linen & Art Studio Props Backdrop */}
      <div className="aac-backdrop" aria-hidden="true" />

      {/* Gently Drifting Brushed-Copper Glints, Portal Arcs & Dried Palm Fronds */}
      <FallingAlabasterCopper density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Cinema-Grade 3D Hinged Perspective Stone & Brushed-Copper Gallery Double Doors */}
      <AlabasterCopperOverlay
        active={doorsActive}
        origin={doorsOrigin}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {/* Warm Alabaster & Brushed-Copper Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`aac-gallery-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: CONTEMPORARY ART MUSEUM EXHIBITION MONOGRAPH COVER
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="aac-cover-stage">
          <div className={`aac-monograph-wrap${isOpening ? " is-opening" : ""}`}>
            <section
              className="aac-monograph-case"
              aria-label="Sampul Undangan Alabaster & Copper"
            >
              <div className="aac-monograph-book">
                {/* Left Vertical Brushed-Copper & Rust-Terracotta Curatorial Spine */}
                <aside className="aac-monograph-spine" aria-hidden="true">
                  <span className="aac-spine-dot" />
                  <span className="aac-spine-text">EXHIBITION · {calendarData.year}</span>
                  <span className="aac-spine-rule" />
                </aside>

                {/* Main Warm Alabaster Exhibition Catalogue Face */}
                <div className="aac-monograph-face">
                  {/* Top Curatorial Accession Bar */}
                  <div className="aac-monograph-topbar">
                    <span className="aac-accession-tag">{regionLabel}</span>
                    <span className="aac-accession-no">CURATED SOIRÉE</span>
                  </div>

                  {/* Museum Mounted Cover Artwork (Admin Group/Organization Photo or Default Gallery Portal) */}
                  <div className="aac-portal-mat">
                    <div className="aac-portal-window">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverPhotoSrc}
                        alt={
                          hasCustomCover
                            ? `Foto Sampul ${mainTitle}`
                            : "Portal Galeri Kontemporer Alabaster & Copper"
                        }
                        className="aac-portal-photo"
                        style={hasCustomCover ? { objectPosition: "center 28%" } : undefined}
                      />
                      <div className="aac-sun-sheen" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Split Frosted Vellum Contemporary Copper Curves Sash + Copper Monogram Wax Seal */}
                  <div className="aac-card-sash-wrap">
                    <div className="aac-vellum-half is-left" aria-hidden="true">
                      <VellumCopperCurvesBandSvg className="aac-card-vellum-svg" />
                    </div>
                    <div className="aac-vellum-half is-right" aria-hidden="true">
                      <VellumCopperCurvesBandSvg className="aac-card-vellum-svg" />
                    </div>
                    <button
                      ref={sealBtnRef}
                      type="button"
                      className={`aac-arch-seal-btn${isOpening ? " is-unsealing" : ""}`}
                      onClick={handleOpenGallery}
                      aria-label="Ketuk segel lilin monogram tembaga untuk membuka pintu ruang galeri"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/alabaster-copper-wax-seal.png"
                        alt="Segel Lilin Monogram Tembaga"
                        className="aac-arch-seal-img"
                      />
                    </button>
                  </div>

                  {/* Museum Wall-Label Typography Block */}
                  <div className="aac-monograph-copy">
                    <div className="aac-cover-kicker">{judulSampul}</div>
                    <h1 className="aac-cover-title">{mainTitle}</h1>
                    <div className="aac-cover-cohort">{cohortSubtitle}</div>
                    <CopperPortalDividerSvg className="aac-cover-divider" />
                    <div className="aac-cover-meta-row">
                      <span>{dateDisplay}</span>
                      <span className="aac-meta-sep" aria-hidden="true">
                        /
                      </span>
                      <span>{timeDisplay}</span>
                    </div>
                    <div className="aac-cover-venue">{venueShort}</div>
                    {showDresscode ? (
                      <div className="aac-cover-dress">Dress Code: {dresscodeNote}</div>
                    ) : null}
                  </div>

                  {/* Matte Carbon & Brushed-Copper Museum Wall-Label Guest Plaque & CTA */}
                  <div className="aac-cover-footer">
                    <div className="aac-guest-placard">
                      <span className="aac-guest-kicker">Kepada Yth. Bapak / Ibu / Rekan</span>
                      <span className="aac-guest-name">{guestName}</span>
                    </div>
                    <button
                      type="button"
                      className="aac-open-btn"
                      onClick={handleOpenGallery}
                      disabled={isOpening}
                    >
                      <span>{isOpening ? "Membuka Pintu Galeri..." : "Masuk Ruang Galeri"}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                    <span className="aac-open-hint">
                      Ketuk segel monogram tembaga atau tombol di atas untuk membuka ruang pameran
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (EXHIBITION GUIDE) & SECTION 3 (RSVP)
           ================================================================ */
        <main className="aac-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`aac-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Matte Carbon & Brushed-Copper Museum Exhibition Masthead */}
              <header className="aac-hero-masthead">
                <div className="aac-hero-masthead-top">
                  <span>{regionLabel}</span>
                  <span>{catalogueEditionMeta}</span>
                </div>

                <GalleryExhibitionCrestSvg className="aac-hero-crest" />

                <div className="aac-hero-portal-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mastheadPhotoSrc}
                    alt={
                      hasCustomMasthead
                        ? `Foto Acara ${mainTitle}`
                        : "Portal Galeri Kontemporer Alabaster & Copper"
                    }
                    className="aac-hero-portal-img"
                    style={hasCustomMasthead ? { objectPosition: "center 28%" } : undefined}
                  />
                </div>

                <span className="aac-hero-kicker">{judulSampul}</span>
                <h1 className="aac-hero-title">{mainTitle}</h1>
                <div className="aac-hero-sub">{cohortSubtitle}</div>
              </header>

              {/* Curatorial Statement & Wall-Label Countdown */}
              <div className="aac-hero-body">
                {showProfilUtama ? <p className="aac-hero-story">{greetingText}</p> : null}

                {showCountdown ? (
                  <div className="aac-countdown-grid" aria-label="Hitung mundur acara">
                    <div className="aac-countdown-box">
                      <span className="aac-countdown-num">{countdown.days}</span>
                      <span className="aac-countdown-lbl">Hari</span>
                    </div>
                    <div className="aac-countdown-box">
                      <span className="aac-countdown-num">{countdown.hours}</span>
                      <span className="aac-countdown-lbl">Jam</span>
                    </div>
                    <div className="aac-countdown-box">
                      <span className="aac-countdown-num">{countdown.mins}</span>
                      <span className="aac-countdown-lbl">Menit</span>
                    </div>
                    <div className="aac-countdown-box">
                      <span className="aac-countdown-num">{countdown.secs}</span>
                      <span className="aac-countdown-lbl">Detik</span>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Detail Acara & Lokasi (Required — Bespoke Curatorial SVG Badges, ZERO OS emojis) */}
              <section className="aac-block">
                <div className="aac-section-head">
                  <span className="aac-kicker">Exhibition &amp; Venue Details</span>
                  <h2 className="aac-section-title">Waktu &amp; Lokasi</h2>
                  <CopperPortalDividerSvg className="aac-deco-divider" />
                </div>

                <div className="aac-event-grid">
                  <div className="aac-info-list">
                    <div className="aac-info-row">
                      <span className="aac-info-badge" aria-hidden="true">
                        <GalleryDateIconSvg className="aac-info-svg" />
                      </span>
                      <div>
                        <span className="aac-info-label">Hari &amp; Tanggal</span>
                        <span className="aac-info-val">{dateDisplay}</span>
                      </div>
                    </div>
                    <div className="aac-info-row">
                      <span className="aac-info-badge" aria-hidden="true">
                        <GalleryTimeIconSvg className="aac-info-svg" />
                      </span>
                      <div>
                        <span className="aac-info-label">Waktu Pelaksanaan</span>
                        <span className="aac-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="aac-info-row">
                      <span className="aac-info-badge" aria-hidden="true">
                        <GalleryHallIconSvg className="aac-info-svg" />
                      </span>
                      <div>
                        <span className="aac-info-label">Ruang Galeri</span>
                        <span className="aac-info-val">{venueShort}</span>
                        {addressText !== venueShort ? (
                          <span className="aac-info-sub">{addressText}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Matte Carbon & Brushed-Copper Exhibition Calendar */}
                  <div className="aac-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="aac-cal-header">
                      <span className="aac-cal-month">{calendarData.monthYear}</span>
                    </div>
                    <div className="aac-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="aac-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`aac-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="aac-action-row">
                  <a href={mapsUrl} target="_blank" rel="noreferrer" className="aac-btn-primary">
                    <span>Petunjuk Arah Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={handleBuildGoogleCalendarUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="aac-btn-secondary"
                  >
                    <span>Simpan Kalender</span>
                  </a>
                </div>
              </section>

              {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* RUNDOWN ACARA — CURATORIAL EXHIBITION ACTS */}
              <section className="aac-block">
                <div className="aac-section-head">
                  <span className="aac-kicker">Curatorial Exhibition Programme</span>
                  <h2 className="aac-section-title">Rundown Acara</h2>
                  <CopperPortalDividerSvg className="aac-deco-divider" />
                </div>

                <div className="aac-rundown-list">
                  {rundownItems.map((item, idx) => {
                    const act = RUNDOWN_ACTS[idx % RUNDOWN_ACTS.length] || RUNDOWN_ACTS[0];
                    return (
                      <div key={idx} className="aac-rundown-item">
                        <div className="aac-rundown-medallion" aria-hidden="true">
                          <GalleryChapterIconSvg variant={act.icon} className="aac-rundown-svg" />
                        </div>
                        <div className="aac-rundown-body">
                          <div className="aac-rundown-top">
                            <span className="aac-rundown-act">{act.badge}</span>
                            {item.time ? (
                              <span className="aac-rundown-time">{item.time} WIB</span>
                            ) : null}
                          </div>
                          <div className="aac-rundown-title">{item.title}</div>
                          {item.desc ? <p className="aac-rundown-desc">{item.desc}</p> : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* DRESSCODE — GALLERY PIGMENT SAMPLE CARDS */}
              {showDresscode ? (
                <section className="aac-block">
                  <div className="aac-section-head">
                    <span className="aac-kicker">Curated Earth &amp; Stone Palette</span>
                    <h2 className="aac-section-title">Dresscode</h2>
                    <CopperPortalDividerSvg className="aac-deco-divider" />
                  </div>
                  <div className="aac-pigment-grid" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <div key={`${hex}-${idx}`} className="aac-pigment-card">
                        <span
                          className="aac-pigment-bar"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                        <span className="aac-pigment-label">{getSwatchLabel(hex, idx)}</span>
                      </div>
                    ))}
                  </div>
                  <p className="aac-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* GALERI 16:10 */}
              {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* INFO HIBURAN — MATTE CARBON & BRUSHED-COPPER GALLERY WALL BOARD */}
              <section className="aac-block">
                <div className="aac-section-head">
                  <span className="aac-kicker">Soirée &amp; Curated Experiences</span>
                  <h2 className="aac-section-title">Info Hiburan</h2>
                  <CopperPortalDividerSvg className="aac-deco-divider" />
                </div>
                <div className="aac-wallboard">
                  <div className="aac-wallboard-head">CURATORIAL PROGRAMME · EVENING SOIRÉE</div>
                  <div className="aac-wallboard-grid">
                    {hiburanList.map((item, idx) => (
                      <div key={idx} className="aac-wallboard-item">
                        <GalleryWallPinBulletSvg className="aac-wallboard-bullet" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* SUSUNAN KEPANITIAAN */}
              {showCommittee && committeeList.length > 0 ? (
                <section className="aac-block">
                  <div className="aac-section-head">
                    <span className="aac-kicker">Curatorial Committee</span>
                    <h2 className="aac-section-title">Susunan Kepanitiaan</h2>
                    <CopperPortalDividerSvg className="aac-deco-divider" />
                  </div>
                  <div className="aac-committee-grid">
                    {committeeList.map((member, idx) => (
                      <div key={idx} className="aac-committee-card">
                        <span className="aac-committee-role">
                          {member.keterangan || "Panitia Acara"}
                        </span>
                        <span className="aac-committee-name">{member.nama}</span>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              <div className="aac-nav-row">
                <button
                  type="button"
                  className="aac-nav-btn"
                  onClick={() => handleSwitchSection("rsvp")}
                >
                  <span>Guestbook &amp; Konfirmasi RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: EXHIBITION GUESTBOOK HEADER -> TURUT -> AMPLOP -> RSVP
               ============================================================ */
            <article
              key="section-rsvp"
              className={`aac-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Matte Carbon & Brushed-Copper Guestbook Masthead */}
              <header className="aac-rsvp-masthead">
                <div className="aac-hero-masthead-top">
                  <span>{regionLabel}</span>
                  <span>EXHIBITION GUESTBOOK</span>
                </div>
                <GalleryExhibitionCrestSvg className="aac-hero-crest" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/alabaster-copper-wax-seal.png"
                  alt="Segel Lilin Monogram Tembaga"
                  className="aac-rsvp-seal"
                />
                <h2 className="aac-rsvp-masthead-title">Buku Tamu Galeri</h2>
                <p className="aac-rsvp-masthead-sub">
                  Konfirmasi kehadiran dan tuliskan catatan hangat Anda untuk malam pameran &amp; reuni
                </p>
              </header>

              {/* Turut Mengundang (When enabled) */}
              {showTurut && turutList.length > 0 ? (
                <section className="aac-block">
                  <div className="aac-section-head">
                    <span className="aac-kicker">Mitra &amp; Koordinator</span>
                    <h2 className="aac-section-title">Turut Mengundang</h2>
                    <CopperPortalDividerSvg className="aac-deco-divider" />
                  </div>
                  <div className="aac-turut-list">
                    {turutList.map((person, idx) => (
                      <div key={idx}>{person}</div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Amplop Digital / Kontribusi (Optional, default OFF) */}
              {showAmplop ? (
                <section className="aac-block">
                  <div className="aac-section-head">
                    <span className="aac-kicker">Kontribusi &amp; Apresiasi</span>
                    <h2 className="aac-section-title">Amplop Digital</h2>
                    <CopperPortalDividerSvg className="aac-deco-divider" />
                  </div>
                  <div className="aac-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="aac-account-card">
                          <div>
                            <div className="aac-account-bank">{acc.label}</div>
                            <div className="aac-account-no">{acc.no}</div>
                            <div className="aac-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`aac-copy-btn${isCopied ? " is-copied" : ""}`}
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
              <section className="aac-rsvp-section">
                <div className="aac-section-head">
                  <span className="aac-kicker">Guest Confirmation</span>
                  <h2 className="aac-section-title">RSVP &amp; Ucapan</h2>
                  <CopperPortalDividerSvg className="aac-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="aac-rsvp-done">
                    <h4>Terima Kasih, {rsvpName || guestName}</h4>
                    <p>
                      Konfirmasi kehadiran dan pesan hangat Anda telah tercatat oleh panitia. Kami
                      nantikan kehadiran Anda di malam pameran &amp; reuni galeri!
                    </p>
                  </div>
                ) : (
                  <form className="aac-form" onSubmit={handleRsvpSubmit}>
                    <div className="aac-field">
                      <label htmlFor="aac-rsvp-name" className="aac-field-label">
                        Nama Tamu / Divisi
                      </label>
                      <input
                        id="aac-rsvp-name"
                        type="text"
                        className="aac-input"
                        placeholder="Tuliskan nama Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="aac-field">
                      <span className="aac-field-label">Konfirmasi Kehadiran</span>
                      <div className="aac-attend-row">
                        <button
                          type="button"
                          className={`aac-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Hadir di Galeri
                        </button>
                        <button
                          type="button"
                          className={`aac-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="aac-field">
                      <label htmlFor="aac-rsvp-msg" className="aac-field-label">
                        Ucapan &amp; Sapaan Rekan
                      </label>
                      <textarea
                        id="aac-rsvp-msg"
                        rows={3}
                        className="aac-textarea"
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
                      className="aac-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="aac-nav-row">
                <button
                  type="button"
                  className="aac-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Exhibition Guide</span>
                </button>
              </div>

              <footer className="aac-closing">
                <p className="aac-closing-text">{footerText}</p>
                <div className="aac-closing-host">{organizerName}</div>
              </footer>
            </article>
          )}

          {/* Sticky Matte Carbon & Brushed-Copper Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="aac-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`aac-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Exhibition Guide
            </button>
            <button
              type="button"
              className={`aac-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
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
