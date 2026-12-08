"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingNocturneCafe } from "@/themes/shared/FallingNocturneCafe";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { NocturneCafeGallery } from "./NocturneCafeGallery";
import { BistroDividerSvg, VellumBistroBandSvg } from "./NocturneOrnamentsSvg";
import { NocturnePatioOverlay } from "./NocturnePatioOverlay";
import "./nocturne-cafe-patio.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bendahara Panitia Reuni" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Bendahara Panitia Reuni" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#231A16", "#E5BE78", "#A87C46", "#6E7A5B", "#7A6F66"];

const DEFAULT_RUNDOWN = [
  {
    time: "19.00",
    title: "Patio Arrival & Artisanal Coffee Welcome",
    desc: "Registrasi tamu, sesi foto di depan bistro patio, dan sajian kopi artisan hangat.",
  },
  {
    time: "20.00",
    title: "Evening Bistro Dinner & Reunion Stories",
    desc: "Sambutan panitia, santap malam di bawah untaian fairy lights, dan sesi berbagi cerita nostalgia.",
  },
  {
    time: "21.30",
    title: "Live Acoustic Quartet, Coffee Toast & Doorprize",
    desc: "Musik akustik santai di teras bistro, pembagian doorprize hangat, dan foto bersama angkatan.",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  { nama: "Budi Santoso, S.T.", keterangan: "Ketua Panitia" },
  { nama: "Rina Kartika", keterangan: "Sekretaris" },
  { nama: "Dwi Prasetyo", keterangan: "Bendahara" },
  { nama: "Hendra Wijaya", keterangan: "Koordinator Bistro & Acara" },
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

export default function NocturneCafePatioTheme({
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
  const [patioActive, setPatioActive] = useState(false);
  const [patioOrigin, setPatioOrigin] = useState<{ x: number; y: number } | null>(null);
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

  // Content fields with warm nocturnal bistro cafe defaults
  const judulSampul = (dj.judul_sampul || "NOCTURNE CAFE PATIO").trim();
  const mainTitle = (data?.nama_anak || "ANNUAL GATHERING & REUNION").trim();
  const cohortSubtitle = (dj.label_acara || "ANGKATAN 2016 • EVENING BISTRO NIGHT")
    .replace(/:$/, "")
    .trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 19.00 WIB");
  const venueShort = (dj.tempat_singkat || "Le Jardin Bistro & Coffee, Jakarta").trim();
  const addressText = (data?.lokasi || "Le Jardin Bistro & Coffee Patio, Kemang, Jakarta Selatan").trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (dj.dresscode_note || "Smart Casual & Warm Earth Tone").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const hiburanRaw = (
    data?.hiburan || "Live Acoustic Bistro, Coffee Brewing Bar, Patio Photo Corner & Doorprize"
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

  const organizerName = (data?.nama_orang_tua || "Panitia Pelaksana Evening Bistro Reunion").trim();
  const greetingText = (
    data?.ayat?.trim() ||
    "Dalam kehangatan aroma kopi sangrai dan pendar lampu fairy lights di teras bistro malam, kami mengundang Bapak/Ibu serta seluruh rekan untuk duduk bersama, bertukar cerita, dan merayakan kebersamaan."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan kebahagiaan bagi kami dapat menyambut kehadiran Bapak/Ibu & seluruh rekan di teras malam penuh kehangatan ini."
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

  const handleOpenPatio = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    if (sealBtnRef.current) {
      const rect = sealBtnRef.current.getBoundingClientRect();
      setPatioOrigin({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    } else {
      setPatioOrigin(null);
    }
    setIsOpening(true);
    setPatioActive(true);
  };

  const handleDoorsPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handlePatioComplete = () => {
    setPatioActive(false);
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
      : "Nocturne Cafe Acoustic";

  const gallerySectionBlock = showGallery ? (
    <NocturneCafeGallery
      spec={gridSpec}
      items={galleryItems}
      previewMode={previewMode}
    />
  ) : null;

  return (
    <div className={`ncp-root${previewMode ? " is-preview" : ""}`}>
      {/* Espresso-Walnut Wood, Charcoal-Taupe Linen, Coffee Beans, Olive Sprigs & Brass Pen Backdrop */}
      <div className="ncp-backdrop" aria-hidden="true" />

      {/* Gently Drifting Warm Patio Fairy-Light Bokeh & Olive Leaves */}
      <FallingNocturneCafe density={effectiveIsOpen ? "calm" : "normal"} />

      {/* 60–120fps Nocturne Bistro French-Door & Warm Patio Opening Engine */}
      <NocturnePatioOverlay
        active={patioActive}
        origin={patioOrigin}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handlePatioComplete}
      />

      {/* 60fps Warm Amber Espresso Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`ncp-patio-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: NOCTURNE CAFE PATIO 3D BISTRO FLAT-LAY DIORAMA
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="ncp-cover-stage">
          <div className={`ncp-diorama${isOpening ? " is-opening" : ""}`}>
            {/* Top-Right Open Velvet-Matte Espresso Envelope + Gold Striped Bistro Awning Liner */}
            <aside className="ncp-envelope-wrap" aria-hidden="true">
              <div className="ncp-envelope-shell">
                <div className="ncp-envelope-flap">
                  <div className="ncp-envelope-liner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/nocturne-cafe-envelope-liner.jpg"
                      alt=""
                      className="ncp-envelope-liner-img"
                    />
                  </div>
                </div>
                <div className="ncp-envelope-pocket" />
                <div className="ncp-env-corner-badge">☕</div>
              </div>
            </aside>

            {/* Center Deep Espresso Deckle-Edge Card with 3D Paper-Cut Bistro Window Diorama */}
            <section className="ncp-main-card" aria-label="Kartu Utama Undangan Nocturne Cafe Patio">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/nocturne-cafe-card-frame.png"
                alt=""
                className="ncp-main-card-bg"
                aria-hidden="true"
              />

              {/* Subtle Breathing Warm Amber Bistro Window Glow Overlay */}
              <div className="ncp-window-breath" aria-hidden="true" />

              {/* Champagne Gold Typography Cleanly Below the 3D Bistro Window */}
              <div className="ncp-main-card-copy">
                <h1 className="ncp-cover-title">{mainTitle}</h1>
                <div className="ncp-cover-cohort">{cohortSubtitle}</div>
                <div className="ncp-cover-datetime">
                  {dateDisplay} | {timeDisplay}
                </div>
                <div className="ncp-cover-venue">{venueShort}</div>
                {showDresscode ? (
                  <div className="ncp-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>

              {/* Split Frosted Vellum Bistro Sketch Sash + Antique Bronze Steaming Coffee Wax Seal */}
              <div className="ncp-card-sash-wrap">
                <div className="ncp-vellum-half is-left" aria-hidden="true">
                  <VellumBistroBandSvg className="ncp-card-vellum-svg" />
                </div>
                <div className="ncp-vellum-half is-right" aria-hidden="true">
                  <VellumBistroBandSvg className="ncp-card-vellum-svg" />
                </div>
                <button
                  ref={sealBtnRef}
                  type="button"
                  className={`ncp-arch-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenPatio}
                  aria-label="Ketuk segel cangkir kopi perunggu untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/nocturne-cafe-wax-seal.png"
                    alt="Segel Lilin Cangkir Kopi & Zaitun Perunggu"
                    className="ncp-arch-seal-img"
                  />
                </button>
              </div>
            </section>

            {/* Guest Greeting & Open Invitation CTA */}
            <div className="ncp-cover-cta-bar">
              <div className="ncp-guest-pill">
                <span className="ncp-guest-kicker">Kepada Yth. Bapak / Ibu / Rekan</span>
                <span className="ncp-guest-name">{guestName}</span>
              </div>
              <button
                type="button"
                className="ncp-open-btn"
                onClick={handleOpenPatio}
                disabled={isOpening}
              >
                <span>{isOpening ? "Membuka Teras Bistro..." : "Buka Undangan"}</span>
                <span aria-hidden="true">→</span>
              </button>
              <span className="ncp-open-hint">
                Ketuk segel cangkir kopi perunggu atau tombol di atas untuk masuk ke patio kafe
              </span>
            </div>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (BISTRO ITINERARY) & SECTION 3 (RSVP)
           ================================================================ */
        <main className="ncp-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`ncp-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Hero Welcome Header with Glowing 3D Bistro Window Medallion */}
              <header className="ncp-hero-banner">
                <div className="ncp-hero-bistro-medallion">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/nocturne-cafe-window-glow.jpg"
                    alt="Diorama Teras Bistro Malam"
                    className="ncp-hero-bistro-img"
                  />
                </div>
                <span className="ncp-kicker">{judulSampul}</span>
                <h1 className="ncp-hero-title">{mainTitle}</h1>
                <div className="ncp-hero-sub">{cohortSubtitle}</div>
                <BistroDividerSvg className="ncp-deco-divider" />

                {showProfilUtama ? <p className="ncp-hero-story">{greetingText}</p> : null}

                {showCountdown ? (
                  <div className="ncp-countdown-grid" aria-label="Hitung mundur acara">
                    <div className="ncp-countdown-box">
                      <span className="ncp-countdown-num">{countdown.days}</span>
                      <span className="ncp-countdown-lbl">Hari</span>
                    </div>
                    <div className="ncp-countdown-box">
                      <span className="ncp-countdown-num">{countdown.hours}</span>
                      <span className="ncp-countdown-lbl">Jam</span>
                    </div>
                    <div className="ncp-countdown-box">
                      <span className="ncp-countdown-num">{countdown.mins}</span>
                      <span className="ncp-countdown-lbl">Menit</span>
                    </div>
                    <div className="ncp-countdown-box">
                      <span className="ncp-countdown-num">{countdown.secs}</span>
                      <span className="ncp-countdown-lbl">Detik</span>
                    </div>
                  </div>
                ) : null}
              </header>

              {/* Detail Acara & Lokasi (Required) */}
              <section className="ncp-block">
                <div className="ncp-section-head">
                  <span className="ncp-kicker">Bistro Patio Details</span>
                  <h2 className="ncp-section-title">Waktu &amp; Lokasi</h2>
                  <BistroDividerSvg className="ncp-deco-divider" />
                </div>

                <div className="ncp-event-grid">
                  <div className="ncp-info-list">
                    <div className="ncp-info-row">
                      <span className="ncp-info-dot" aria-hidden="true">
                        📅
                      </span>
                      <div>
                        <span className="ncp-info-label">Hari &amp; Tanggal</span>
                        <span className="ncp-info-val">{dateDisplay}</span>
                      </div>
                    </div>
                    <div className="ncp-info-row">
                      <span className="ncp-info-dot" aria-hidden="true">
                        ☕
                      </span>
                      <div>
                        <span className="ncp-info-label">Waktu Pelaksanaan</span>
                        <span className="ncp-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="ncp-info-row">
                      <span className="ncp-info-dot" aria-hidden="true">
                        🏡
                      </span>
                      <div>
                        <span className="ncp-info-label">Bistro &amp; Patio</span>
                        <span className="ncp-info-val">{venueShort}</span>
                        {addressText !== venueShort ? (
                          <span className="ncp-info-sub">{addressText}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="ncp-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="ncp-cal-month">{calendarData.monthYear}</div>
                    <div className="ncp-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="ncp-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`ncp-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="ncp-action-row">
                  <a href={mapsUrl} target="_blank" rel="noreferrer" className="ncp-btn-primary">
                    <span>Petunjuk Arah Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={handleBuildGoogleCalendarUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="ncp-btn-secondary"
                  >
                    <span>Simpan Kalender</span>
                  </a>
                </div>
              </section>

              {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* RUNDOWN ACARA — MANDATORY FOR REUNI & KANTOR */}
              <section className="ncp-block">
                <div className="ncp-section-head">
                  <span className="ncp-kicker">Evening Bistro Schedule</span>
                  <h2 className="ncp-section-title">Rundown Acara</h2>
                  <BistroDividerSvg className="ncp-deco-divider" />
                </div>

                <div className="ncp-rundown-list">
                  {rundownItems.map((item, idx) => (
                    <div key={idx} className="ncp-rundown-item">
                      {item.time ? <span className="ncp-rundown-time">{item.time} WIB</span> : null}
                      <div className="ncp-rundown-title">{item.title}</div>
                      {item.desc ? <p className="ncp-rundown-desc">{item.desc}</p> : null}
                    </div>
                  ))}
                </div>
              </section>

              {/* DRESSCODE (Recommended) */}
              {showDresscode ? (
                <section className="ncp-block">
                  <div className="ncp-section-head">
                    <span className="ncp-kicker">Warm Earth &amp; Espresso</span>
                    <h2 className="ncp-section-title">Dresscode</h2>
                    <BistroDividerSvg className="ncp-deco-divider" />
                  </div>
                  <div className="ncp-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="ncp-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="ncp-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* GALERI 16:10 (After Rundown & Dresscode per Reuni preset) */}
              {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* INFO HIBURAN — MANDATORY FOR REUNI & KANTOR */}
              <section className="ncp-block">
                <div className="ncp-section-head">
                  <span className="ncp-kicker">Acoustic &amp; Patio Lounge</span>
                  <h2 className="ncp-section-title">Info Hiburan</h2>
                  <BistroDividerSvg className="ncp-deco-divider" />
                </div>
                <div className="ncp-hiburan-chips">
                  {hiburanList.map((item, idx) => (
                    <span key={idx} className="ncp-hiburan-chip">
                      ☕ {item}
                    </span>
                  ))}
                </div>
              </section>

              {/* SUSUNAN KEPANITIAAN (Recommended Optional for Reuni & Kantor) */}
              {showCommittee && committeeList.length > 0 ? (
                <section className="ncp-block">
                  <div className="ncp-section-head">
                    <span className="ncp-kicker">Organizing Committee</span>
                    <h2 className="ncp-section-title">Susunan Kepanitiaan</h2>
                    <BistroDividerSvg className="ncp-deco-divider" />
                  </div>
                  <div className="ncp-committee-grid">
                    {committeeList.map((member, idx) => (
                      <div key={idx} className="ncp-committee-card">
                        <span className="ncp-committee-role">
                          {member.keterangan || "Panitia Acara"}
                        </span>
                        <span className="ncp-committee-name">{member.nama}</span>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              <div className="ncp-nav-row">
                <button
                  type="button"
                  className="ncp-nav-btn"
                  onClick={() => handleSwitchSection("rsvp")}
                >
                  <span>Konfirmasi Kehadiran &amp; Ucapan</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: TURUT MENGUNDANG -> AMPLOP (OPT) -> RSVP
               ============================================================ */
            <article
              key="section-rsvp"
              className={`ncp-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Turut Mengundang (Top of Section 3 when enabled) */}
              {showTurut && turutList.length > 0 ? (
                <section className="ncp-block" style={{ marginTop: 0 }}>
                  <div className="ncp-section-head">
                    <span className="ncp-kicker">Mitra &amp; Koordinator</span>
                    <h2 className="ncp-section-title">Turut Mengundang</h2>
                    <BistroDividerSvg className="ncp-deco-divider" />
                  </div>
                  <div className="ncp-turut-list">
                    {turutList.map((person, idx) => (
                      <div key={idx}>{person}</div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Amplop Digital / Kontribusi (Optional, default OFF) */}
              {showAmplop ? (
                <section
                  className="ncp-block"
                  style={{ marginTop: showTurut && turutList.length > 0 ? 20 : 0 }}
                >
                  <div className="ncp-section-head">
                    <span className="ncp-kicker">Kontribusi &amp; Apresiasi</span>
                    <h2 className="ncp-section-title">Amplop Digital</h2>
                    <BistroDividerSvg className="ncp-deco-divider" />
                  </div>
                  <div className="ncp-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="ncp-account-card">
                          <div>
                            <div className="ncp-account-bank">{acc.label}</div>
                            <div className="ncp-account-no">{acc.no}</div>
                            <div className="ncp-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`ncp-copy-btn${isCopied ? " is-copied" : ""}`}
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

              {/* RSVP & Ucapan (Clean proportions, NO public guest history) */}
              <section
                className="ncp-rsvp-section"
                style={{
                  marginTop: (showTurut && turutList.length > 0) || showAmplop ? 22 : 0,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/nocturne-cafe-wax-seal.png"
                  alt="Segel Cangkir Kopi Perunggu"
                  className="ncp-rsvp-seal"
                />
                <div className="ncp-section-head">
                  <span className="ncp-kicker">Bistro Table Reservation</span>
                  <h2 className="ncp-section-title">RSVP &amp; Ucapan</h2>
                  <BistroDividerSvg className="ncp-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="ncp-rsvp-done">
                    <h4>Terima Kasih, {rsvpName || guestName}</h4>
                    <p>
                      Konfirmasi kehadiran dan pesan hangat Anda telah tercatat oleh panitia. Kami
                      nantikan kehadiran Anda di teras bistro malam!
                    </p>
                  </div>
                ) : (
                  <form className="ncp-form" onSubmit={handleRsvpSubmit}>
                    <div className="ncp-field">
                      <label htmlFor="ncp-rsvp-name" className="ncp-field-label">
                        Nama Tamu / Divisi
                      </label>
                      <input
                        id="ncp-rsvp-name"
                        type="text"
                        className="ncp-input"
                        placeholder="Tuliskan nama Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="ncp-field">
                      <span className="ncp-field-label">Konfirmasi Kehadiran</span>
                      <div className="ncp-attend-row">
                        <button
                          type="button"
                          className={`ncp-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Hadir di Bistro Patio
                        </button>
                        <button
                          type="button"
                          className={`ncp-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="ncp-field">
                      <label htmlFor="ncp-rsvp-msg" className="ncp-field-label">
                        Ucapan &amp; Sapaan Rekan
                      </label>
                      <textarea
                        id="ncp-rsvp-msg"
                        rows={3}
                        className="ncp-textarea"
                        placeholder="Tuliskan salam hangat atau pesan terbaik untuk rekan-rekan..."
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                      />
                    </div>

                    {rsvpError ? (
                      <p style={{ color: "#fca5a5", fontSize: "0.78rem", fontWeight: 600 }}>
                        {rsvpError}
                      </p>
                    ) : null}

                    <button
                      type="submit"
                      className="ncp-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="ncp-nav-row">
                <button
                  type="button"
                  className="ncp-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Bistro Itinerary</span>
                </button>
              </div>

              <footer className="ncp-closing">
                <p className="ncp-closing-text">{footerText}</p>
                <div className="ncp-closing-host">{organizerName}</div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="ncp-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`ncp-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Bistro Itinerary
            </button>
            <button
              type="button"
              className={`ncp-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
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
