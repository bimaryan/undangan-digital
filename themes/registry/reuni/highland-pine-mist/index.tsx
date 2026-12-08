"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingHighlandPine } from "@/themes/shared/FallingHighlandPine";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { HighlandMistOverlay } from "./HighlandMistOverlay";
import { TopoDividerSvg, VellumTopoBandSvg } from "./HighlandOrnamentsSvg";
import { HighlandPineGallery } from "./HighlandPineGallery";
import "./highland-pine-mist.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bendahara Panitia Reuni" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Bendahara Panitia Reuni" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1D3C30", "#FAF7F0", "#B7935B", "#7C7665", "#2E3338"];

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

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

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
          SECTION 1: HIGHLAND PINE & MIST FLAT-LAY DIORAMA
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="hpm-cover-stage">
          <div className={`hpm-diorama${isOpening ? " is-opening" : ""}`}>
            {/* Top-Right Open Matte Deep Forest Green Envelope + Photorealistic Misty Mountain Gold Liner */}
            <aside className="hpm-envelope-wrap" aria-hidden="true">
              <div className="hpm-envelope-shell">
                <div className="hpm-envelope-flap">
                  <div className="hpm-envelope-liner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/highland-pine-mountain-liner.jpg"
                      alt=""
                      className="hpm-envelope-liner-img"
                    />
                  </div>
                </div>
                <div className="hpm-envelope-pocket" />
                <div className="hpm-env-corner-badge">▲</div>
              </div>
            </aside>

            {/* Center Deckle-Edge Topographic Cotton Main Card + Living Highland Botanicals + Bronze Pine Seal */}
            <section className="hpm-main-card" aria-label="Kartu Utama Undangan Highland Pine & Mist">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/highland-pine-card-frame.png"
                alt=""
                className="hpm-main-card-bg"
                aria-hidden="true"
              />

              {/* Diagonal Highland Golden-Hour Sunlight Sheen */}
              <div className="hpm-sun-sheen" aria-hidden="true" />

              {/* Gently Swaying Pine, Cedar, Eucalyptus & Mini Pinecones */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/highland-pine-botanical-tr.png"
                alt=""
                className="hpm-cover-breeze-tr"
                aria-hidden="true"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/highland-pine-botanical-bl.png"
                alt=""
                className="hpm-cover-breeze-bl"
                aria-hidden="true"
              />

              <div className="hpm-main-card-copy">
                <span className="hpm-cover-eyebrow">{judulSampul}</span>
                <h1 className="hpm-cover-title">{mainTitle}</h1>
                <div className="hpm-cover-cohort">{cohortSubtitle}</div>
                <div className="hpm-cover-datetime">
                  {dateDisplay} | {timeDisplay}
                </div>
                <div className="hpm-cover-venue">{venueShort}</div>
                {showDresscode ? (
                  <div className="hpm-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>

              {/* Split Frosted Vellum Topographic Sash + Prominent Antique Bronze Pine Wax Seal */}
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
                  aria-label="Ketuk segel lilin pinus perunggu untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/highland-pine-wax-seal.png"
                    alt="Segel Lilin Pinus & Puncak Gunung Perunggu"
                    className="hpm-pine-seal-img"
                  />
                </button>
              </div>
            </section>

            {/* Guest Greeting & Open Invitation CTA */}
            <div className="hpm-cover-cta-bar">
              <div className="hpm-guest-pill">
                <span className="hpm-guest-kicker">Kepada Yth. Bapak / Ibu / Rekan</span>
                <span className="hpm-guest-name">{guestName}</span>
              </div>
              <button
                type="button"
                className="hpm-open-btn"
                onClick={handleOpenHighland}
                disabled={isOpening}
              >
                <span>{isOpening ? "Menyingkap Kabut Gunung..." : "Buka Undangan"}</span>
                <span aria-hidden="true">→</span>
              </button>
              <span className="hpm-open-hint">
                Ketuk segel pinus perunggu atau tombol di atas untuk membuka itinerary
              </span>
            </div>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (DETAIL & ITINERARY) & SECTION 3 (RSVP)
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
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/highland-pine-botanical-tr.png"
                alt=""
                className="hpm-sheet-botanical-tr"
                aria-hidden="true"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/highland-pine-botanical-bl.png"
                alt=""
                className="hpm-sheet-botanical-bl"
                aria-hidden="true"
              />

              {/* Hero Welcome Header */}
              <header className="hpm-hero-banner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/highland-pine-wax-seal.png"
                  alt=""
                  className="hpm-hero-seal"
                  aria-hidden="true"
                />
                <span className="hpm-kicker">{judulSampul}</span>
                <h1 className="hpm-hero-title">{mainTitle}</h1>
                <div className="hpm-hero-sub">{cohortSubtitle}</div>
                <TopoDividerSvg className="hpm-topo-divider" />

                {showProfilUtama ? <p className="hpm-hero-story">{greetingText}</p> : null}

                {showCountdown ? (
                  <div className="hpm-countdown-grid" aria-label="Hitung mundur acara">
                    <div className="hpm-countdown-box">
                      <span className="hpm-countdown-num">{countdown.days}</span>
                      <span className="hpm-countdown-lbl">Hari</span>
                    </div>
                    <div className="hpm-countdown-box">
                      <span className="hpm-countdown-num">{countdown.hours}</span>
                      <span className="hpm-countdown-lbl">Jam</span>
                    </div>
                    <div className="hpm-countdown-box">
                      <span className="hpm-countdown-num">{countdown.mins}</span>
                      <span className="hpm-countdown-lbl">Menit</span>
                    </div>
                    <div className="hpm-countdown-box">
                      <span className="hpm-countdown-num">{countdown.secs}</span>
                      <span className="hpm-countdown-lbl">Detik</span>
                    </div>
                  </div>
                ) : null}
              </header>

              {/* Detail Acara & Lokasi (Required) */}
              <section className="hpm-block">
                <div className="hpm-section-head">
                  <span className="hpm-kicker">Lodge &amp; Schedule</span>
                  <h2 className="hpm-section-title">Waktu &amp; Lokasi</h2>
                  <TopoDividerSvg className="hpm-topo-divider" />
                </div>

                <div className="hpm-event-grid">
                  <div className="hpm-info-list">
                    <div className="hpm-info-row">
                      <span className="hpm-info-dot" aria-hidden="true">
                        📅
                      </span>
                      <div>
                        <span className="hpm-info-label">Hari &amp; Tanggal</span>
                        <span className="hpm-info-val">{dateDisplay}</span>
                      </div>
                    </div>
                    <div className="hpm-info-row">
                      <span className="hpm-info-dot" aria-hidden="true">
                        🕒
                      </span>
                      <div>
                        <span className="hpm-info-label">Waktu Pelaksanaan</span>
                        <span className="hpm-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="hpm-info-row">
                      <span className="hpm-info-dot" aria-hidden="true">
                        🏔️
                      </span>
                      <div>
                        <span className="hpm-info-label">Lokasi Acara</span>
                        <span className="hpm-info-val">{venueShort}</span>
                        {addressText !== venueShort ? (
                          <span className="hpm-info-sub">{addressText}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="hpm-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="hpm-cal-month">{calendarData.monthYear}</div>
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
                    <span>Petunjuk Arah Maps</span>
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

              {/* RUNDOWN ACARA — MANDATORY FOR REUNI & KANTOR */}
              <section className="hpm-block">
                <div className="hpm-section-head">
                  <span className="hpm-kicker">Mountain Itinerary</span>
                  <h2 className="hpm-section-title">Rundown Acara</h2>
                  <TopoDividerSvg className="hpm-topo-divider" />
                </div>

                <div className="hpm-rundown-list">
                  {rundownItems.map((item, idx) => (
                    <div key={idx} className="hpm-rundown-item">
                      {item.time ? <span className="hpm-rundown-time">{item.time} WIB</span> : null}
                      <div className="hpm-rundown-title">{item.title}</div>
                      {item.desc ? <p className="hpm-rundown-desc">{item.desc}</p> : null}
                    </div>
                  ))}
                </div>
              </section>

              {/* DRESSCODE (Recommended) */}
              {showDresscode ? (
                <section className="hpm-block">
                  <div className="hpm-section-head">
                    <span className="hpm-kicker">Highland Attire</span>
                    <h2 className="hpm-section-title">Dresscode</h2>
                    <TopoDividerSvg className="hpm-topo-divider" />
                  </div>
                  <div className="hpm-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="hpm-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="hpm-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* GALERI 16:10 (After Rundown & Dresscode per Reuni preset) */}
              {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

              {/* INFO HIBURAN — MANDATORY FOR REUNI & KANTOR */}
              <section className="hpm-block">
                <div className="hpm-section-head">
                  <span className="hpm-kicker">Entertainment &amp; Bonfire</span>
                  <h2 className="hpm-section-title">Info Hiburan</h2>
                  <TopoDividerSvg className="hpm-topo-divider" />
                </div>
                <div className="hpm-hiburan-chips">
                  {hiburanList.map((item, idx) => (
                    <span key={idx} className="hpm-hiburan-chip">
                      ▲ {item}
                    </span>
                  ))}
                </div>
              </section>

              {/* SUSUNAN KEPANITIAAN (Recommended Optional for Reuni & Kantor) */}
              {showCommittee && committeeList.length > 0 ? (
                <section className="hpm-block">
                  <div className="hpm-section-head">
                    <span className="hpm-kicker">Organizing Committee</span>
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
              className={`hpm-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/highland-pine-botanical-tr.png"
                alt=""
                className="hpm-sheet-botanical-tr"
                aria-hidden="true"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/highland-pine-botanical-bl.png"
                alt=""
                className="hpm-sheet-botanical-bl"
                aria-hidden="true"
              />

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
                  style={{ marginTop: showTurut && turutList.length > 0 ? 20 : 0 }}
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

              {/* RSVP & Ucapan (Clean proportions matching Mauve Couture, NO public guest history) */}
              <section
                className="hpm-rsvp-section"
                style={{
                  marginTop: (showTurut && turutList.length > 0) || showAmplop ? 22 : 0,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/highland-pine-wax-seal.png"
                  alt="Segel Pinus Perunggu"
                  className="hpm-rsvp-seal"
                />
                <div className="hpm-section-head">
                  <span className="hpm-kicker">Attendance Reply</span>
                  <h2 className="hpm-section-title">RSVP &amp; Ucapan</h2>
                  <TopoDividerSvg className="hpm-topo-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="hpm-rsvp-done">
                    <h4>Terima Kasih, {rsvpName || guestName}</h4>
                    <p>
                      Konfirmasi kehadiran dan pesan hangat Anda telah tercatat oleh panitia. Sampai
                      berjumpa di dataran tinggi!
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
                      <span className="hpm-field-label">Konfirmasi Kehadiran</span>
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
                        Ucapan &amp; Sapaan Rekan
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
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Konfirmasi"}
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
                  <span>Kembali ke Detail &amp; Itinerary</span>
                </button>
              </div>

              <footer className="hpm-closing">
                <p className="hpm-closing-text">{footerText}</p>
                <div className="hpm-closing-host">{organizerName}</div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="hpm-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`hpm-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Detail &amp; Itinerary
            </button>
            <button
              type="button"
              className={`hpm-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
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
