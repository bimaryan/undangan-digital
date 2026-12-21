"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingMashasForest } from "@/themes/shared/FallingMashasForest";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  BotanicalWoodlandLinerSvg,
  extractForestGateIdentity,
  FolkloricBandSvg,
  MiniMagentaBowSvg,
} from "./WoodlandOrnamentsSvg";
import { MashasForestGateGallery } from "./MashasForestGateGallery";
import "./mashas-forest-gate.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Keluarga Amira" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Keluarga Amira" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Amira" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#C92A76", "#FAF3E6", "#8C5A34", "#F6C844", "#4D734E"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.00",
    title: "Sambutan Gerbang Hutan & VIP Pass",
    desc: "Penyambutan sahabat kecil di gerbang kayu hutan, pemasangan lanyard VIP Pass, dan sesi foto bersama.",
  },
  {
    time: "16.00",
    title: "Tiup Lilin & Potong Kue Ulang Tahun",
    desc: "Doa bersama, nyanyian selamat ulang tahun, dan momen tiup lilin penuh keceriaan.",
  },
  {
    time: "17.00",
    title: "Permainan Hutan, Santap Sore & Goodie Bag",
    desc: "Games petualangan seru, makan bersama, dan pembagian bingkisan kenangan.",
  },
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

const UNLOCK_BURST_SPARKS = [
  { tx: "-96px", ty: "-82px", s: "9px", c: "#F6C844", d: "0s" },
  { tx: "98px", ty: "-88px", s: "8px", c: "#DF428D", d: "0.03s" },
  { tx: "-124px", ty: "-8px", s: "10px", c: "#4D734E", d: "0.05s" },
  { tx: "126px", ty: "6px", s: "9px", c: "#F6C844", d: "0.04s" },
  { tx: "-74px", ty: "76px", s: "8px", c: "#C92A76", d: "0.07s" },
  { tx: "82px", ty: "72px", s: "9px", c: "#4D734E", d: "0.06s" },
  { tx: "0px", ty: "-126px", s: "10px", c: "#F6C844", d: "0.02s" },
  { tx: "-44px", ty: "-114px", s: "7px", c: "#E5544B", d: "0.05s" },
  { tx: "48px", ty: "-108px", s: "7px", c: "#E5544B", d: "0.04s" },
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

export default function MashasForestGateTheme({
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
    "Sahabat & Keluarga";

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [isOpening, setIsOpening] = useState(false);
  const [activeSection, setActiveSection] = useState<"event" | "rsvp">(
    previewSection === 3 ? "rsvp" : "event"
  );
  const [turnAnim, setTurnAnim] = useState<"idle" | "out-next" | "out-prev">("idle");
  const [veilKey, setVeilKey] = useState(0);
  const [veilActive, setVeilActive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // RSVP state
  const [rsvpName, setRsvpName] = useState(
    guestName !== "Sahabat & Keluarga" ? guestName : ""
  );
  const [rsvpHadir, setRsvpHadir] = useState(true);
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  // Countdown state
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const timerRefs = useRef<number[]>([]);

  const effectiveIsOpen = previewMode && previewSection ? previewSection > 1 : isOpen;
  const effectiveSection: "event" | "rsvp" =
    previewMode && previewSection
      ? previewSection >= 3
        ? "rsvp"
        : "event"
      : activeSection;

  // Feature flags compatible with ulangtahun personalization checklist
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);

  const showProfilUtama = isOn("profil_utama", true);
  const showCountdown = isOn("countdown", true);
  const showGallery = isOn("galeri", true);
  const showDresscode = isOn("dresscode", true);
  const showRundown = isOn("rundown", true);
  const showHiburan = isOn("hiburan", false);
  const showAmplop = isOn("amplop", false);
  const showTurut = isOn("turut_mengundang", false);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "ulangtahun") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "editorial" || dj.layout_id === "galeri"
      ? dj.layout_id
      : "galeri";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Content fields with warm Masha's Forest Gate defaults
  const judulSampul = (dj.judul_sampul || "YOU ARE INVITED TO").trim();
  const celebrantRaw = (data?.nama_anak || "AMIRA").trim();
  const labelAcara = (dj.label_acara || "5th Birthday Celebration").replace(/:$/, "").trim();
  const identity = extractForestGateIdentity(celebrantRaw, labelAcara);

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 15.00 WIB");
  const venueName = (dj.tempat_singkat || data?.lokasi || "Forest Playground, Jakarta").trim();
  const addressText = (data?.lokasi || "Jl. Taman Hutan Raya No. 18, Jakarta Selatan").trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (
    dj.dresscode_note ||
    "Ceria bernuansa Berry Magenta, Warm Cream, Sunny Yellow, atau Forest Moss Green."
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const hiburanRaw = (
    data?.hiburan || "Storytelling Hutan, Pinata Ceria, Face Painting, Photo Booth Masha"
  ).trim();
  const hiburanList = hiburanRaw
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const accounts: AccountItem[] =
    Array.isArray(data?.rekening) && data.rekening.length > 0 ? data.rekening : DEFAULT_ACCOUNTS;

  const turutList = Array.isArray(data?.turut_mengundang)
    ? data.turut_mengundang.filter((t) => Boolean(t && t.trim()))
    : [];

  const hostName = (data?.nama_orang_tua || `Keluarga Besar ${identity.displayName}`).trim();
  const greetingText = (
    data?.ayat?.trim() ||
    `Gerbang hutan ceria telah terbuka! Dengan penuh sukacita, kami mengundang kehadiran Bapak/Ibu/Sahabat tercinta untuk merayakan hari ulang tahun ke-${identity.ageNumber} ${identity.displayName} dalam suasana hangat penuh tawa dan petualangan.`
  ).trim();
  const footerText = (
    dj.footer_text ||
    `Kehadiran dan doa hangat Anda merupakan hadiah terindah bagi kebahagiaan ${identity.displayName}.`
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

  const handleUnlockGate = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    setIsOpening(true);
    const t = window.setTimeout(() => {
      setIsOpen(true);
      setIsOpening(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 860);
    timerRefs.current.push(t);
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
    }, 280);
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
    const endDate = new Date(eventDateObj.getTime() + 3 * 60 * 60 * 1000);
    const endIso = endDate.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${identity.displayName} ${identity.ageOrdinal} Birthday Celebration`,
      dates: `${startIso}/${endIso}`,
      location: addressText,
      details: greetingText,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const handleRsvpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) {
      setRsvpError("Mohon tulis nama tamu terlebih dahulu.");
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

  const gallerySectionBlock = showGallery ? (
    <MashasForestGateGallery
      spec={gridSpec}
      items={galleryItems}
      previewMode={previewMode}
    />
  ) : null;

  const musicSrc = typeof dj.musik_url === "string" ? dj.musik_url.trim() : "";
  const musicTitle = typeof dj.musik_judul === "string" && dj.musik_judul.trim()
    ? dj.musik_judul.trim()
    : "Forest Celebration";

  return (
    <div className={`mfg-root${previewMode ? " is-preview" : ""}`}>
      {/* Studio Flat-Lay Woodland Backdrop */}
      <div className="mfg-backdrop" aria-hidden="true" />

      {/* Gently Falling Woodland Leaves, Berries & Petals */}
      <FallingMashasForest density={effectiveIsOpen ? "calm" : "normal"} />

      {/* 60fps Ribbon Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`mfg-page-veil${veilActive ? " is-sweeping" : ""}`}
        aria-hidden="true"
      />

      {/* Optional Music Player */}
      {showMusik && musicSrc && effectiveIsOpen && !previewMode ? (
        <MusicPlayer
          src={musicSrc}
          title={musicTitle}
          startTime={dj.musik_start}
          endTime={dj.musik_end}
        />
      ) : null}

      {/* ================================================================
          SECTION 1: INTERACTIVE FOREST GATEFOLD COVER DIORAMA
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="mfg-cover-stage">
          <div className={`mfg-diorama${isOpening ? " is-opening" : ""}`}>
            {/* Prop 1: Top-Left "activities" Arch Card */}
            <aside className="mfg-arch-activities" aria-hidden="true">
              <div className="mfg-arch-activities-inner">
                <div className="mfg-arch-activities-title">activities</div>
                <div className="mfg-arch-activities-list">
                  <span>✿ Gerbang Hutan</span>
                  <span>✿ Tiup Lilin</span>
                  <span>✿ Forest Games</span>
                </div>
              </div>
            </aside>

            {/* Prop 2: Top-Right Open Magenta Envelope with Botanical Liner */}
            <div className="mfg-envelope-wrap" aria-hidden="true">
              <div className="mfg-envelope-body">
                <div className="mfg-envelope-liner">
                  <BotanicalWoodlandLinerSvg className="mfg-envelope-liner-svg" />
                </div>
              </div>
            </div>

            {/* Prop 3: Mid-Right "R.S.V.P. & Details" Arch Card + Bear Paw Wax Seal */}
            <aside className="mfg-arch-rsvp">
              <div className="mfg-arch-rsvp-inner">
                <div className="mfg-arch-rsvp-title">
                  R.S.V.P.
                  <br />
                  &amp; Details
                </div>
                <button
                  type="button"
                  className="mfg-paw-seal-btn"
                  onClick={handleUnlockGate}
                  aria-label="Ketuk segel jejak beruang untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/mashas-forest-gate-paw-seal.png"
                    alt="Segel Lilin Jejak Beruang"
                    className="mfg-paw-seal-img"
                  />
                </button>
                <div className="mfg-arch-rsvp-guest">
                  Kepada Yth.
                  <strong>{guestName}</strong>
                </div>
              </div>
            </aside>

            {/* Prop 4: Bottom-Left VIP PASS Lanyard Badge */}
            <aside className="mfg-vip-wrap" aria-hidden="true">
              <div className="mfg-vip-lanyard" />
              <div className="mfg-vip-clip" />
              <div className="mfg-vip-card">
                <div className="mfg-vip-top-band">
                  <MiniMagentaBowSvg className="mfg-vip-mini-bow" />
                </div>
                <FolkloricBandSvg className="mfg-vip-folk-strip" />
                <div className="mfg-vip-center">
                  <div className="mfg-vip-title">VIP</div>
                  <div className="mfg-vip-sub">PASS</div>
                </div>
                <FolkloricBandSvg className="mfg-vip-folk-strip" />
                <div className="mfg-vip-foot">
                  {identity.possessiveName} {identity.ageOrdinal}
                </div>
              </div>
            </aside>

            {/* CENTER INTERACTIVE FOREST GATEFOLD CARD */}
            <section
              className={`mfg-gatefold-card${isOpening ? " is-opening" : ""}`}
              aria-label="Sampul Gerbang Hutan Undangan"
            >
              {/* Deckle-Edge Ivory Top Flap */}
              <div className="mfg-top-flap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mashas-forest-gate-top-floral.png"
                  alt=""
                  className="mfg-top-floral"
                  aria-hidden="true"
                />
                <div className="mfg-invited-label">{judulSampul}</div>
                <h1 className="mfg-celebrant-possessive">{identity.possessiveName}</h1>
              </div>

              {/* Center Clickable Keyhole Ribbon Bow Clasp */}
              <div className="mfg-bow-anchor">
                <button
                  type="button"
                  className={`mfg-bow-clasp-btn${isOpening ? " is-unlocking" : ""}`}
                  onClick={handleUnlockGate}
                  aria-label="Buka kunci pita gerbang hutan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/mashas-forest-gate-bow-clasp.png"
                    alt="Pita Lubang Kunci Magenta"
                    className="mfg-bow-clasp-img"
                  />
                  {isOpening ? (
                    <span className="mfg-unlock-burst" aria-hidden="true">
                      {UNLOCK_BURST_SPARKS.map((sp, idx) => (
                        <span
                          key={idx}
                          className="mfg-burst-dot"
                          style={
                            {
                              "--tx": sp.tx,
                              "--ty": sp.ty,
                              "--s": sp.s,
                              "--c": sp.c,
                              "--d": sp.d,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </span>
                  ) : null}
                </button>
              </div>

              {/* Lower Carved Wooden Forest Gate Frame + Masha & The Bear */}
              <div className="mfg-lower-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mashas-forest-gate-wood-frame.jpg"
                  alt="Gerbang Kayu Hutan Masha dan Beruang"
                  className="mfg-wood-frame-img"
                />

                {/* Sunbeam behind swinging doors */}
                <div className="mfg-gate-sunbeam" aria-hidden="true" />

                {/* 3D Swinging Wooden Doors during Open */}
                <div className="mfg-swing-gates" aria-hidden="true">
                  <div className="mfg-swing-door is-left" />
                  <div className="mfg-swing-door is-right" />
                </div>

                {/* Live Dynamic Celebration Typography inside Ivory Recess */}
                <div className="mfg-recess-copy">
                  <div className="mfg-age-headline">
                    <span className="mfg-age-num">{identity.ageOrdinal}</span>
                    <span className="mfg-age-bday">BIRTHDAY</span>
                  </div>
                  <div className="mfg-age-sub">{identity.celebrationLabel}</div>
                  <div className="mfg-recess-datetime">
                    {dateDisplay} · {timeDisplay}
                  </div>
                  <div className="mfg-recess-venue">{venueName}</div>
                </div>
              </div>
            </section>

            {/* Primary Guest Bar & Open Gate CTA */}
            <div className="mfg-cover-cta-bar">
              <div className="mfg-guest-pill">
                <span className="mfg-guest-kicker">Kepada Yth. Tamu Spesial</span>
                <span className="mfg-guest-name">{guestName}</span>
              </div>
              <button
                type="button"
                className="mfg-open-btn"
                onClick={handleUnlockGate}
                disabled={isOpening}
              >
                <span>{isOpening ? "Membuka Gerbang Hutan..." : "Buka Undangan"}</span>
                <span aria-hidden="true">→</span>
              </button>
              <span className="mfg-open-hint">
                Ketuk pita lubang kunci atau tombol di atas untuk membuka gerbang
              </span>
            </div>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (DETAIL ACARA) & SECTION 3 (RSVP)
           ================================================================ */
        <main className="mfg-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`mfg-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Hero Welcome Banner */}
              <header className="mfg-hero-banner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mashas-forest-gate-top-floral.png"
                  alt=""
                  className="mfg-hero-top-floral"
                  aria-hidden="true"
                />
                <span className="mfg-kicker">Selamat Datang di Gerbang Hutan</span>
                <h1 className="mfg-hero-title">{identity.possessiveName}</h1>
                <div className="mfg-hero-sub">
                  {identity.ageOrdinal} {identity.celebrationLabel}
                </div>

                {showProfilUtama ? (
                  <div className="mfg-hero-diorama-stage">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/mashas-forest-gate-characters.png"
                      alt="Masha dan Beruang Menyambut di Gerbang Kayu"
                      className="mfg-hero-characters-img"
                    />
                  </div>
                ) : null}

                <p className="mfg-hero-story">{greetingText}</p>

                {/* Live Countdown */}
                {showCountdown ? (
                  <div className="mfg-countdown-grid" aria-label="Hitung mundur pesta">
                    <div className="mfg-countdown-box">
                      <span className="mfg-countdown-num">{countdown.days}</span>
                      <span className="mfg-countdown-lbl">Hari</span>
                    </div>
                    <div className="mfg-countdown-box">
                      <span className="mfg-countdown-num">{countdown.hours}</span>
                      <span className="mfg-countdown-lbl">Jam</span>
                    </div>
                    <div className="mfg-countdown-box">
                      <span className="mfg-countdown-num">{countdown.mins}</span>
                      <span className="mfg-countdown-lbl">Menit</span>
                    </div>
                    <div className="mfg-countdown-box">
                      <span className="mfg-countdown-num">{countdown.secs}</span>
                      <span className="mfg-countdown-lbl">Detik</span>
                    </div>
                  </div>
                ) : null}
              </header>

              {/* Event Schedule & Calendar Block */}
              <section className="mfg-block">
                <div className="mfg-section-head">
                  <span className="mfg-kicker">Waktu &amp; Lokasi Pesta</span>
                  <h2 className="mfg-section-title">Detail Perayaan</h2>
                  <div className="mfg-wood-rule" aria-hidden="true">
                    <span className="mfg-wood-rule-line" />
                    <span className="mfg-wood-rule-flower">✿</span>
                    <span className="mfg-wood-rule-line" />
                  </div>
                </div>

                <div className="mfg-event-grid">
                  <div className="mfg-info-list">
                    <div className="mfg-info-row">
                      <span className="mfg-info-icon" aria-hidden="true">
                        📅
                      </span>
                      <div>
                        <span className="mfg-info-label">Hari &amp; Tanggal</span>
                        <span className="mfg-info-val">{dateDisplay}</span>
                      </div>
                    </div>
                    <div className="mfg-info-row">
                      <span className="mfg-info-icon" aria-hidden="true">
                        🕒
                      </span>
                      <div>
                        <span className="mfg-info-label">Waktu Acara</span>
                        <span className="mfg-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="mfg-info-row">
                      <span className="mfg-info-icon" aria-hidden="true">
                        🏡
                      </span>
                      <div>
                        <span className="mfg-info-label">Tempat Perayaan</span>
                        <span className="mfg-info-val">{venueName}</span>
                        {addressText !== venueName ? (
                          <span className="mfg-info-sub">{addressText}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="mfg-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="mfg-cal-month">{calendarData.monthYear}</div>
                    <div className="mfg-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="mfg-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`mfg-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mfg-action-row">
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mfg-btn-primary"
                  >
                    <span>📍</span>
                    <span>Buka Google Maps</span>
                  </a>
                  <a
                    href={handleBuildGoogleCalendarUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="mfg-btn-secondary"
                  >
                    <span>🗓️</span>
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* Rundown Acara (Default ON & Toggleable) */}
              {showRundown ? (
                <section className="mfg-block">
                  <div className="mfg-section-head">
                    <span className="mfg-kicker">Agenda Seru di Hutan</span>
                    <h2 className="mfg-section-title">Rundown Acara</h2>
                    <div className="mfg-wood-rule" aria-hidden="true">
                      <span className="mfg-wood-rule-line" />
                      <span className="mfg-wood-rule-flower">✿</span>
                      <span className="mfg-wood-rule-line" />
                    </div>
                  </div>
                  <div className="mfg-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="mfg-rundown-item">
                        <div className="mfg-rundown-time">{item.time}</div>
                        <div>
                          <div className="mfg-rundown-title">{item.title}</div>
                          {item.desc ? <p className="mfg-rundown-desc">{item.desc}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* Dress Code */}
              {showDresscode ? (
                <section className="mfg-block">
                  <div className="mfg-section-head">
                    <span className="mfg-kicker">Palet Busana Pesta</span>
                    <h2 className="mfg-section-title">Dress Code</h2>
                  </div>
                  <div className="mfg-swatches" aria-label="Palet warna dress code">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="mfg-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="mfg-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* Optional Entertainment / Hiburan */}
              {showHiburan && hiburanList.length > 0 ? (
                <section className="mfg-block">
                  <div className="mfg-section-head">
                    <span className="mfg-kicker">Keseruan Tambahan</span>
                    <h2 className="mfg-section-title">Hiburan &amp; Permainan</h2>
                  </div>
                  <div className="mfg-chips">
                    {hiburanList.map((item, idx) => (
                      <span key={idx} className="mfg-chip">
                        ✿ {item}
                      </span>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Next Page Button -> Section 3 */}
              <div className="mfg-action-row" style={{ marginTop: 20 }}>
                <button
                  type="button"
                  className="mfg-btn-primary"
                  onClick={() => handleSwitchSection("rsvp")}
                >
                  <span>Konfirmasi Kehadiran &amp; Ucapan</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: TURUT MENGUNDANG (TOP) -> AMPLOP -> RSVP ARCH
               ============================================================ */
            <article
              key="section-rsvp"
              className={`mfg-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Turut Mengundang — Always at the VERY TOP of Section 3 when enabled */}
              {showTurut && turutList.length > 0 ? (
                <section className="mfg-block" style={{ marginTop: 0 }}>
                  <div className="mfg-section-head">
                    <span className="mfg-kicker">Keluarga &amp; Sahabat</span>
                    <h2 className="mfg-section-title">Turut Mengundang</h2>
                    <div className="mfg-wood-rule" aria-hidden="true">
                      <span className="mfg-wood-rule-line" />
                      <span className="mfg-wood-rule-flower">✿</span>
                      <span className="mfg-wood-rule-line" />
                    </div>
                  </div>
                  <div className="mfg-turut-list">
                    {turutList.map((person, idx) => (
                      <div key={idx}>{person}</div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Amplop Digital / Kado Ulang Tahun */}
              {showAmplop ? (
                <section
                  className="mfg-block"
                  style={{ marginTop: showTurut && turutList.length > 0 ? 20 : 0 }}
                >
                  <div className="mfg-section-head">
                    <span className="mfg-kicker">Tanda Kasih &amp; Kado</span>
                    <h2 className="mfg-section-title">Amplop Digital</h2>
                    <div className="mfg-wood-rule" aria-hidden="true">
                      <span className="mfg-wood-rule-line" />
                      <span className="mfg-wood-rule-flower">✿</span>
                      <span className="mfg-wood-rule-line" />
                    </div>
                  </div>
                  <div className="mfg-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="mfg-account-card">
                          <div>
                            <div className="mfg-account-bank">{acc.label}</div>
                            <div className="mfg-account-no">{acc.no}</div>
                            <div className="mfg-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`mfg-copy-btn${isCopied ? " is-copied" : ""}`}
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

              {/* Arch RSVP Card with Bear Paw Wax Seal (NO public guest wish list) */}
              <section
                className="mfg-rsvp-arch-card"
                style={{
                  marginTop: (showTurut && turutList.length > 0) || showAmplop ? 22 : 0,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mashas-forest-gate-paw-seal.png"
                  alt="Segel Jejak Beruang"
                  className="mfg-rsvp-seal-top"
                />
                <div className="mfg-section-head">
                  <span className="mfg-kicker">Konfirmasi Kehadiran</span>
                  <h2 className="mfg-section-title">RSVP &amp; Ucapan</h2>
                </div>

                {rsvpSubmitted ? (
                  <div className="mfg-rsvp-done">
                    <h4>Terima Kasih, {rsvpName || guestName}!</h4>
                    <p>
                      Konfirmasi kehadiran dan ucapan hangat Anda telah kami terima. Sampai jumpa di
                      gerbang hutan ceria!
                    </p>
                  </div>
                ) : (
                  <form className="mfg-form" onSubmit={handleRsvpSubmit}>
                    <div>
                      <label htmlFor="mfg-rsvp-name" className="mfg-field-label">
                        Nama Tamu
                      </label>
                      <input
                        id="mfg-rsvp-name"
                        type="text"
                        className="mfg-input"
                        placeholder="Tuliskan nama Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <span className="mfg-field-label">Konfirmasi Kehadiran</span>
                      <div className="mfg-status-row" style={{ gridTemplateColumns: "1fr 1fr" }}>
                        <button
                          type="button"
                          className={`mfg-status-pill${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✿ Hadir Merayakan
                        </button>
                        <button
                          type="button"
                          className={`mfg-status-pill${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="mfg-rsvp-msg" className="mfg-field-label">
                        Ucapan &amp; Doa
                      </label>
                      <textarea
                        id="mfg-rsvp-msg"
                        rows={3}
                        className="mfg-textarea"
                        placeholder={`Tuliskan doa dan ucapan manis untuk ${identity.displayName}...`}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                      />
                    </div>

                    {rsvpError ? (
                      <p style={{ color: "#b91c1c", fontSize: "0.78rem", fontWeight: 700 }}>
                        {rsvpError}
                      </p>
                    ) : null}

                    <button
                      type="submit"
                      className="mfg-btn-primary"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="mfg-action-row" style={{ marginTop: 18 }}>
                <button
                  type="button"
                  className="mfg-btn-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Detail Acara</span>
                </button>
              </div>

              {/* Closing Footer */}
              <footer className="mfg-closing">
                <p className="mfg-closing-text">{footerText}</p>
                <div className="mfg-closing-host">{hostName}</div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="mfg-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`mfg-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              ✿ Detail Acara
            </button>
            <button
              type="button"
              className={`mfg-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              🐾 RSVP &amp; Ucapan
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
