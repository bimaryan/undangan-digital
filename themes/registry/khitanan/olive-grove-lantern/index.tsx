"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingOliveLantern } from "@/themes/shared/FallingOliveLantern";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { OliveGroveGallery } from "./OliveGroveGallery";
import {
  OliveDateIconSvg,
  OliveLanternDividerSvg,
  OliveLocationIconSvg,
  OliveTimeIconSvg,
  VellumBarakallahuBandSvg,
} from "./OliveOrnamentsSvg";
import { OliveSanctuaryOverlay } from "./OliveSanctuaryOverlay";
import "./olive-grove-lantern.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7189 4412 08", name: "Bpk. Ahmad Fauzan" },
  { id: "bca", type: "bank", label: "BCA", no: "5210 6639 41", name: "Ibu Fatimah Az-Zahra" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#6E7F5E", "#8B9C79", "#B38A42", "#F6F1E6", "#314434"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.00",
    title: "Penyambutan Tamu, Pembacaan Ayat Suci & Shalawat",
    desc: "Penyambutan sanak saudara dan kerabat di pelataran taman disertai lantunan ayat suci Al-Qur'an.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Doa Barakallahu Fiikum",
    desc: "Memohon keberkahan agar ananda tumbuh menjadi putra yang sholeh, taat beribadah, dan membawa manfaat.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Gambus Syukuran & Foto Keluarga",
    desc: "Santap siang bersama keluarga besar serta sesi dokumentasi kenangan bersama ananda.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. Ahmad Fauzan",
    keterangan: "Bin Bpk. H. Abdullah Al-Ghifari, Alm. - Ibu Hj. Aminah\n(Menteng, Jakarta Pusat)",
  },
  {
    nama: "Ibu Fatimah Az-Zahra",
    keterangan: "Binti Bpk. H. Hasan Basri - Ibu Hj. Khadijah\n(Kebayoran Baru, Jakarta Selatan)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Abdullah Al-Ghifari (Alm.) — Jakarta",
  "Keluarga Besar Bpk. H. Hasan Basri — Bandung",
  "KH. Muhammad Ridwan, Lc. — Pimpinan Majelis Ta'lim Al-Hidayah",
  "Segenap Kerabat, Tetangga & Sahabat Keluarga",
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
    return `Pukul ${sqlTime[1].padStart(2, "0")}.${sqlTime[2]} WIB s/d Selesai`;
  }
  return trimmed;
}

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T10:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T10:00:00+07:00");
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

export default function OliveGroveLanternTheme({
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
  const [activeSection, setActiveSection] = useState<"event" | "family">(
    previewSection === 3 ? "family" : "event"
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
  const effectiveSection: "event" | "family" =
    previewMode && previewSection
      ? previewSection >= 3
        ? "family"
        : "event"
      : activeSection;

  // Khitanan Feature Flags (matches Biru Lavender mandatory + recommended defaults, plus optional features)
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);

  const showTurutMengundang = isOn("turut_mengundang", true);
  const showHiburan = isOn("hiburan", true);
  const showAmplop = isOn("amplop", true);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;
  const showGallery = isOn("galeri", false);
  const showRundown = isOn("rundown", false);
  const showDresscode = isOn("dresscode", false);

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "khitanan") as CategoryId;
  const layoutId =
    dj.layout_id === "galeri" || dj.layout_id === "editorial" ? dj.layout_id : "ringkas";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Content fields matching Khitanan standard (default persona from Olive Grove & Lantern reference)
  const judulSampul = (dj.judul_sampul || "WALIMATUL KHITAN").trim();
  const labelAcara = (dj.label_acara || "Walimatul Khitan").replace(/:$/, "").trim();
  const namaAnak = (data?.nama_anak || "Ibrahim Zayn Al-Ghifari").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. Ahmad Fauzan & Ibu Fatimah Az-Zahra").trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "The Olive Courtyard Pavilion, Jakarta").trim();
  const lokasi = (
    data?.lokasi || "The Olive Courtyard Pavilion, Jl. Teuku Umar No. 18, Menteng, Jakarta Pusat"
  ).trim();
  const dynamicRegion = extractLocationRegion(dj.tempat_singkat, data?.lokasi, "OLIVE SANCTUARY");
  const eventYear = eventDateObj.getFullYear();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Gambus & Hadroh Syukuran").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Teuku Umar No. 18, Menteng\nJakarta Pusat"
  ).trim();
  const ayat = (
    data?.ayat?.trim() ||
    "Ya Tuhanku, anugerahkanlah kepadaku dari sisi-Mu seorang anak yang baik (sholeh). Sesungguhnya Engkau Maha Pendengar do'a. (QS. Ali Imran: 38)"
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan do'a restu kepada putra kami."
  ).trim();

  const hostList: HostPerson[] =
    Array.isArray(data?.orang_berbahagia) &&
    data.orang_berbahagia.some((p) => p?.nama?.trim())
      ? data.orang_berbahagia.filter((p) => p?.nama?.trim())
      : DEFAULT_HOSTS;

  const turutList =
    Array.isArray(data?.turut_mengundang) &&
    data.turut_mengundang.some((t) => Boolean(t && t.trim()))
      ? data.turut_mengundang.filter((t) => Boolean(t && t.trim()))
      : DEFAULT_TURUT_MENGUNDANG;

  const accounts: AccountItem[] =
    Array.isArray(data?.rekening) && data.rekening.length > 0 ? data.rekening : DEFAULT_ACCOUNTS;

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (dj.dresscode_note || "Sage Olive, Cream & Modest Smart Attire").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverChildPhoto = (data?.foto_cover || "").trim();
  const coverPhotoSrc = coverChildPhoto || "/images/olive-grove-editorial-cover.jpg";
  const hasCustomCover = Boolean(coverChildPhoto);
  const childPhoto = (data?.foto_acara || data?.foto_cover || "").trim();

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

  const handleOpenSanctuary = () => {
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

  const handleSwitchSection = (target: "event" | "family") => {
    if (previewMode) {
      onPreviewSectionChange?.(target === "family" ? 3 : 2);
      return;
    }
    if (target === effectiveSection || turnAnim !== "idle") return;
    setTurnAnim(target === "family" ? "out-next" : "out-prev");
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
      text: `${labelAcara} ${namaAnak}`,
      dates: `${startIso}/${endIso}`,
      location: lokasi,
      details: `${labelAcara} ${namaAnak}, Putra dari ${namaOrangTua}`,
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
      : "Gambus & Shalawat Taman Zaitun";

  return (
    <div className={`ogl-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Atmospheric Twilight Olive Grove & Hanging Lantern Sanctuary Backdrop */}
      <div className="ogl-backdrop" aria-hidden="true">
        {/* Left Swaying Antique-Brass Fanoos Lantern Suspended Inside Left Sanctuary Arch */}
        <div className="ogl-bg-lantern is-left">
          <span className="ogl-bg-lantern-chain" />
          <div className="ogl-bg-lantern-halo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/olive-grove-fanoos-fly.png"
            alt=""
            className="ogl-bg-lantern-img"
          />
        </div>

        {/* Right Swaying Antique-Brass Fanoos Lantern Suspended Inside Right Sanctuary Arch */}
        <div className="ogl-bg-lantern is-right">
          <span className="ogl-bg-lantern-chain" />
          <div className="ogl-bg-lantern-halo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/olive-grove-fanoos-fly.png"
            alt=""
            className="ogl-bg-lantern-img"
          />
        </div>

        {/* Upper-Left & Upper-Right Framing Olive Tree Canopies With Green Olives */}
        <svg viewBox="0 0 280 220" className="ogl-bg-canopy is-tl" aria-hidden="true">
          <path
            d="M-10 18 C 58 26, 126 54, 198 106 C 228 128, 250 148, 266 168"
            fill="none"
            stroke="#596E4D"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {[
            [42, 34, 18],
            [86, 48, -28],
            [118, 66, 26],
            [156, 86, -24],
            [192, 110, 22],
            [224, 134, -22],
          ].map(([cx, cy, rot], idx) => (
            <ellipse
              key={idx}
              cx={cx}
              cy={cy}
              rx="22"
              ry="8.5"
              transform={`rotate(${rot} ${cx} ${cy})`}
              fill={idx % 2 === 0 ? "#6C825D" : "#4E6344"}
              stroke="#C9A55A"
              strokeWidth="0.9"
              opacity="0.88"
            />
          ))}
          <circle cx="98" cy="64" r="6.8" fill="#92A670" stroke="#36482F" strokeWidth="1.2" />
          <circle cx="174" cy="108" r="6.2" fill="#92A670" stroke="#36482F" strokeWidth="1.2" />
        </svg>

        <svg viewBox="0 0 280 220" className="ogl-bg-canopy is-tr" aria-hidden="true">
          <path
            d="M290 18 C 222 26, 154 54, 82 106 C 52 128, 30 148, 14 168"
            fill="none"
            stroke="#596E4D"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {[
            [238, 34, -18],
            [194, 48, 28],
            [162, 66, -26],
            [124, 86, 24],
            [88, 110, -22],
            [56, 134, 22],
          ].map(([cx, cy, rot], idx) => (
            <ellipse
              key={idx}
              cx={cx}
              cy={cy}
              rx="22"
              ry="8.5"
              transform={`rotate(${rot} ${cx} ${cy})`}
              fill={idx % 2 === 0 ? "#6C825D" : "#4E6344"}
              stroke="#C9A55A"
              strokeWidth="0.9"
              opacity="0.88"
            />
          ))}
          <circle cx="182" cy="64" r="6.8" fill="#92A670" stroke="#36482F" strokeWidth="1.2" />
          <circle cx="106" cy="108" r="6.2" fill="#92A670" stroke="#36482F" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Gently Drifting Olive Leaves, Glowing Lantern Embers & 8-Point Islamic Stars */}
      <FallingOliveLantern />

      {/* 60–120fps Sage Olive Sanctuary Doors & Glowing Brass Fanoos Opening Engine */}
      <OliveSanctuaryOverlay
        active={doorsActive}
        origin={doorsOrigin}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {/* 60fps Warm Lantern & Sage Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`ogl-lantern-veil${veilActive ? " is-sweeping" : ""}`}
        aria-hidden="true"
      />

      {/* Music Player (Default ON for Khitanan when audio URL is set, toggleable) */}
      {showMusik && musicSrc && effectiveIsOpen && !previewMode ? (
        <MusicPlayer
          src={musicSrc}
          title={musicTitle}
          startTime={dj.musik_start}
          endTime={dj.musik_end}
        />
      ) : null}

      {/* ================================================================
          SECTION 1: SCULPTED DEEP-OLIVE DOME PAVILION & LIVE HANGING FANOOS COVER
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="ogl-cover-stage">
          <div className={`ogl-dome-pavilion-wrap${isOpening ? " is-opening" : ""}`}>
            <article
              className="ogl-dome-pavilion"
              aria-label="Sampul Undangan Khitanan Olive Grove & Lantern"
            >
              {/* Sculpted Deep Forest-Olive Pointed-Arch Sanctuary Dome Window */}
              <div
                className="ogl-dome-viewport"
                onClick={handleOpenSanctuary}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenSanctuary();
                  }
                }}
                aria-label="Ketuk lentera Fanoos taman zaitun untuk menyalakan cahaya dan membuka undangan"
              >
                {/* Admin Child Cover Photo or Crisp Twilight Olive Courtyard & Fanoos Lantern */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverPhotoSrc}
                  alt={
                    hasCustomCover
                      ? `Potret ${namaAnak}`
                      : "Taman Zaitun & Lentera Fanoos Olive Grove & Lantern"
                  }
                  className={`ogl-dome-photo${hasCustomCover ? " is-custom" : ""}`}
                  style={hasCustomCover ? { objectPosition: "center 22%" } : undefined}
                />

                {/* Living Warm Candlelight Flicker Over the Hanging Brass Fanoos */}
                {!hasCustomCover ? (
                  <div
                    className={`ogl-dome-lantern-halo${isOpening ? " is-kindling" : ""}`}
                    aria-hidden="true"
                  />
                ) : null}

                {/* Top Dynamic Sanctuary Location & Year Crown Pill */}
                <div className="ogl-dome-crown-bar">
                  <span className="ogl-dome-pill">☪ {dynamicRegion}</span>
                  <span className="ogl-dome-pill is-gold">{eventYear}</span>
                </div>

                <div className="ogl-dome-arch-rim" aria-hidden="true" />
              </div>

              {/* Frosted Vellum Arabic "Barakallahu Fiikum" Ribbon + Interactive Brass Fanoos Wax Seal */}
              <div className="ogl-dome-sash-wrap">
                <div className="ogl-sash-vellum" aria-hidden="true">
                  <VellumBarakallahuBandSvg className="ogl-sash-vellum-svg" />
                </div>
                <button
                  ref={sealBtnRef}
                  type="button"
                  className={`ogl-folio-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenSanctuary}
                  aria-label="Ketuk segel lilin lentera kuningan untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/olive-grove-wax-seal.png"
                    alt="Segel Lilin Lentera Kuningan Antik"
                    className="ogl-folio-seal-img"
                  />
                </button>
              </div>

              {/* Deep Forest-Olive & Antique-Gold Sanctuary Pedestal Base */}
              <section
                className="ogl-dome-pedestal"
                aria-label="Informasi Utama Walimatul Khitan Olive Grove & Lantern"
              >
                <div className="ogl-dome-kicker">{labelAcara}</div>
                <h1 className="ogl-dome-title">{namaAnak}</h1>
                <div className="ogl-dome-parents">Putra dari {namaOrangTua}</div>
                <OliveLanternDividerSvg className="ogl-dome-divider" />
                <div className="ogl-dome-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="ogl-dome-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="ogl-dome-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* Warm Cream Parchment High-Contrast Guest Plaque */}
                <div className="ogl-dome-guest">
                  <span className="ogl-dome-guest-kicker">Kepada Yth. Bapak / Ibu / Saudara/i</span>
                  <strong className="ogl-dome-guest-name">{guestName}</strong>
                  <span className="ogl-dome-guest-note">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                <button
                  type="button"
                  className="ogl-dome-open-btn"
                  onClick={handleOpenSanctuary}
                  disabled={isOpening}
                >
                  <span>
                    {isOpening ? "Menyalakan Lentera Fanoos..." : "Nyalakan Lentera & Buka"}
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="ogl-dome-hint">
                  Ketuk lentera Fanoos, segel lilin, atau tombol di atas untuk membuka undangan
                </span>
              </section>
            </article>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & PROFIL) & SECTION 3 (KELUARGA, AMPLOP & RSVP)
           ================================================================ */
        <main className="ogl-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`ogl-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Hero Welcome Header — Profil Ananda & Doa Pembuka (Required) */}
              <header className="ogl-hero-banner">
                <div className="ogl-hero-arch-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={childPhoto || "/images/olive-grove-editorial-cover.jpg"}
                    alt={childPhoto ? `Potret ${namaAnak}` : "Lentera Fanoos & Taman Zaitun"}
                    className="ogl-hero-arch-img"
                    style={childPhoto ? { objectPosition: "center 22%" } : undefined}
                  />
                </div>
                <span className="ogl-kicker">{judulSampul}</span>
                <p className="ogl-arabic-blessing" lang="ar" dir="rtl">
                  بَارَكَ اللَّهُ فِيكُمْ
                </p>
                <p className="ogl-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="ogl-opening-copy">
                  Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan{" "}
                  <strong>{labelAcara.toLowerCase()}</strong> putra kami tercinta:
                </p>

                <h1 className="ogl-hero-title">{namaAnak}</h1>
                <div className="ogl-hero-parents">Putra dari {namaOrangTua}</div>
                <OliveLanternDividerSvg className="ogl-deco-divider" />

                {/* Hitung Mundur Menuju Hari Acara (Required) */}
                <div className="ogl-countdown-grid" aria-label="Hitung mundur hari acara">
                  <div className="ogl-countdown-box">
                    <span className="ogl-countdown-num">{countdown.days}</span>
                    <span className="ogl-countdown-lbl">Hari</span>
                  </div>
                  <div className="ogl-countdown-box">
                    <span className="ogl-countdown-num">{countdown.hours}</span>
                    <span className="ogl-countdown-lbl">Jam</span>
                  </div>
                  <div className="ogl-countdown-box">
                    <span className="ogl-countdown-num">{countdown.mins}</span>
                    <span className="ogl-countdown-lbl">Menit</span>
                  </div>
                  <div className="ogl-countdown-box">
                    <span className="ogl-countdown-num">{countdown.secs}</span>
                    <span className="ogl-countdown-lbl">Detik</span>
                  </div>
                </div>
              </header>

              {/* Detail Acara & Lokasi (Required — format lengkap Khitanan + Custom Pointed-Arch Icons!) */}
              <section className="ogl-block">
                <div className="ogl-section-head">
                  <span className="ogl-kicker">{tempatSingkat}</span>
                  <h2 className="ogl-section-title">Waktu &amp; Lokasi Acara</h2>
                  <OliveLanternDividerSvg className="ogl-deco-divider" />
                </div>

                <div className="ogl-event-grid">
                  <div className="ogl-info-list">
                    <div className="ogl-info-row">
                      <span className="ogl-info-dot" aria-hidden="true">
                        <OliveDateIconSvg className="ogl-info-svg" />
                      </span>
                      <div>
                        <span className="ogl-info-label">Hari &amp; Tanggal</span>
                        <span className="ogl-info-val">
                          {hariAcara}, {tanggalAcara}
                        </span>
                      </div>
                    </div>
                    <div className="ogl-info-row">
                      <span className="ogl-info-dot" aria-hidden="true">
                        <OliveTimeIconSvg className="ogl-info-svg" />
                      </span>
                      <div>
                        <span className="ogl-info-label">Waktu Pelaksanaan</span>
                        <span className="ogl-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="ogl-info-row">
                      <span className="ogl-info-dot" aria-hidden="true">
                        <OliveLocationIconSvg className="ogl-info-svg" />
                      </span>
                      <div>
                        <span className="ogl-info-label">Tempat Acara</span>
                        <span className="ogl-info-val">{lokasi}</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="ogl-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="ogl-cal-month">{calendarData.monthYear}</div>
                    <div className="ogl-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="ogl-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`ogl-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="ogl-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="ogl-btn-primary"
                  >
                    <span>Lihat Lokasi di Google Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="ogl-btn-secondary"
                  >
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {/* INFO HIBURAN (Recommended Default ON) */}
              {showHiburan && hiburan ? (
                <section className="ogl-block ogl-hiburan-box">
                  <span className="ogl-kicker">Hiburan Acara</span>
                  <div className="ogl-hiburan-name">&ldquo; {hiburan} &rdquo;</div>
                </section>
              ) : null}

              {/* GALERI FOTO ANANDA & KELUARGA (Optional — tampil otomatis bila aktif) */}
              {showGallery ? (
                <OliveGroveGallery
                  spec={gridSpec}
                  items={galleryItems}
                  previewMode={previewMode}
                />
              ) : null}

              {/* RUNDOWN ACARA (Optional — tampil otomatis bila aktif) */}
              {showRundown ? (
                <section className="ogl-block">
                  <div className="ogl-section-head">
                    <span className="ogl-kicker">Rangkaian Acara Syukuran</span>
                    <h2 className="ogl-section-title">Susunan Acara</h2>
                    <OliveLanternDividerSvg className="ogl-deco-divider" />
                  </div>
                  <div className="ogl-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="ogl-rundown-item">
                        {item.time ? <span className="ogl-rundown-time">{item.time} WIB</span> : null}
                        <div className="ogl-rundown-title">{item.title}</div>
                        {item.desc ? <p className="ogl-rundown-desc">{item.desc}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* DRESSCODE TAMU (Optional — tampil otomatis bila aktif) */}
              {showDresscode ? (
                <section className="ogl-block">
                  <div className="ogl-section-head">
                    <span className="ogl-kicker">Nuansa Busana Tamu</span>
                    <h2 className="ogl-section-title">Dresscode</h2>
                    <OliveLanternDividerSvg className="ogl-deco-divider" />
                  </div>
                  <div className="ogl-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="ogl-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="ogl-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* Penutup Salam & Kami yang Berbahagia (Required) */}
              <section className="ogl-block ogl-hosts-closing">
                <p className="ogl-honor-copy">{footerText}</p>
                <p className="ogl-salam" style={{ marginTop: 10 }}>
                  Wassalamu&apos;alaikum Wr. Wb.
                </p>
                <div className="ogl-hosts-grid">
                  {hostList.map((host, idx) => (
                    <div key={idx} className="ogl-host-card">
                      <strong className="ogl-host-name">{host.nama}</strong>
                      {host.keterangan ? (
                        <span className="ogl-host-desc">{host.keterangan}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="ogl-sekeluarga">{sekeluarga}</div>
              </section>

              <div className="ogl-nav-row">
                <button
                  type="button"
                  className="ogl-nav-btn"
                  onClick={() => handleSwitchSection("family")}
                >
                  <span>Keluarga, Doa &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: KELUARGA, TURUT MENGUNDANG, AYAT, AMPLOP & RSVP
               ============================================================ */
            <article
              key="section-family"
              className={`ogl-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Keluarga & Turut Mengundang + Kutipan Ayat / Doa */}
              <section className="ogl-block" style={{ marginTop: 0 }}>
                <div className="ogl-section-head">
                  <span className="ogl-kicker">Keluarga Besar &amp; Doa Restu</span>
                  <h2 className="ogl-section-title">
                    {showTurutMengundang ? "Turut Mengundang & Keluarga" : "Kami yang Berbahagia"}
                  </h2>
                  <OliveLanternDividerSvg className="ogl-deco-divider" />
                </div>

                <div className={`ogl-family-cols${showTurutMengundang ? "" : " is-single"}`}>
                  {showTurutMengundang ? (
                    <div className="ogl-turut-card">
                      <h3 className="ogl-sub-heading">Turut Mengundang</h3>
                      <ol className="ogl-turut-ol">
                        {turutList.map((item, idx) => (
                          <li key={idx}>
                            {item.startsWith(`${idx + 1}.`) ? item : `${idx + 1}. ${item}`}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}

                  <div className="ogl-berbahagia-card">
                    <h3 className="ogl-sub-heading">Kami yang Berbahagia</h3>
                    <div className="ogl-berbahagia-list">
                      {hostList.map((host, idx) => (
                        <div key={idx} className="ogl-berbahagia-item">
                          <strong>{host.nama}</strong>
                          {host.keterangan ? <p>{host.keterangan}</p> : null}
                        </div>
                      ))}
                    </div>
                    <div className="ogl-family-rule" />
                    <p className="ogl-family-address">{alamatKeluarga}</p>
                  </div>
                </div>

                <blockquote className="ogl-verse">&ldquo; {ayat} &rdquo;</blockquote>
              </section>

              {/* Amplop Digital (Recommended Default ON, toggleable) */}
              {showAmplop ? (
                <section className="ogl-block">
                  <div className="ogl-section-head">
                    <span className="ogl-kicker">Tanda Kasih &amp; Doa</span>
                    <h2 className="ogl-section-title">Amplop Digital</h2>
                    <OliveLanternDividerSvg className="ogl-deco-divider" />
                  </div>
                  <div className="ogl-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="ogl-account-card">
                          <div>
                            <div className="ogl-account-bank">{acc.label}</div>
                            <div className="ogl-account-no">{acc.no}</div>
                            <div className="ogl-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`ogl-copy-btn${isCopied ? " is-copied" : ""}`}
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

              {/* RSVP & Ucapan Doa (Required) */}
              <section className="ogl-rsvp-section">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/olive-grove-wax-seal.png"
                  alt="Segel Lilin Lentera Kuningan Antik"
                  className="ogl-rsvp-seal"
                />
                <div className="ogl-section-head">
                  <span className="ogl-kicker">Barakallahu Fiikum · Konfirmasi Kehadiran</span>
                  <h2 className="ogl-section-title">Doa &amp; RSVP</h2>
                  <OliveLanternDividerSvg className="ogl-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="ogl-rsvp-done">
                    <h4>Jazakumullahu Khairan, {rsvpName || guestName}</h4>
                    <p>
                      Terima kasih atas konfirmasi kehadiran serta untaian doa restu yang tulus untuk{" "}
                      <strong>{namaAnak}</strong>. Semoga Allah SWT melimpahkan keberkahan bagi Anda sekeluarga.
                    </p>
                  </div>
                ) : (
                  <form className="ogl-form" onSubmit={handleRsvpSubmit}>
                    <div className="ogl-field">
                      <label htmlFor="ogl-rsvp-name" className="ogl-field-label">
                        Nama Lengkap
                      </label>
                      <input
                        id="ogl-rsvp-name"
                        type="text"
                        className="ogl-input"
                        placeholder="Tuliskan nama lengkap Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="ogl-field">
                      <span className="ogl-field-label">Konfirmasi Kehadiran</span>
                      <div className="ogl-attend-row">
                        <button
                          type="button"
                          className={`ogl-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          className={`ogl-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="ogl-field">
                      <label htmlFor="ogl-rsvp-msg" className="ogl-field-label">
                        Ucapan &amp; Doa untuk {namaAnak.split(" ")[0] || "Ananda"}
                      </label>
                      <textarea
                        id="ogl-rsvp-msg"
                        rows={3}
                        className="ogl-textarea"
                        placeholder={`Tuliskan ucapan dan doa terbaik untuk ${namaAnak}...`}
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
                      className="ogl-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Doa & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="ogl-nav-row">
                <button
                  type="button"
                  className="ogl-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Acara &amp; Profil</span>
                </button>
              </div>

              <footer className="ogl-closing">
                <p className="ogl-closing-text">
                  Terima kasih atas do&apos;a restu Bapak/Ibu/Saudara/i
                </p>
                <div className="ogl-closing-host">
                  {namaOrangTua} · {sekeluarga}
                </div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="ogl-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`ogl-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Acara &amp; Profil
            </button>
            <button
              type="button"
              className={`ogl-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("family")}
            >
              Keluarga &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
