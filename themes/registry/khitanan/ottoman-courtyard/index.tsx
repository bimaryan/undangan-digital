"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingOttomanTulips } from "@/themes/shared/FallingOttomanTulips";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { OttomanCourtyardGallery } from "./OttomanCourtyardGallery";
import { OttomanCourtyardOverlay } from "./OttomanCourtyardOverlay";
import {
  OttomanDateIconSvg,
  OttomanIznikDividerSvg,
  OttomanLocationIconSvg,
  OttomanTimeIconSvg,
  VellumOttomanDomeBandSvg,
} from "./OttomanOrnamentsSvg";
import "./ottoman-courtyard.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7192 5508 31", name: "Bpk. Farhan Hakim" },
  { id: "bca", type: "bank", label: "BCA", no: "5210 7491 20", name: "Ibu Aisyah Putri" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#22436B", "#3F7F94", "#D25B47", "#C2973E", "#F8F5EE"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.00",
    title: "Penyambutan Tamu, Tilawah Al-Qur'an & Qasidah",
    desc: "Penyambutan keluarga dan kerabat di halaman pavilion disertai lantunan doa dan shalawat.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Doa Restu Keluarga",
    desc: "Memohon keberkahan agar ananda tumbuh menjadi putra yang sholeh, cerdas, dan berakhlak mulia.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Oud Syukuran & Foto Keluarga",
    desc: "Santap siang bersama keluarga besar serta sesi dokumentasi kenangan bersama ananda.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. Farhan Hakim",
    keterangan: "Bin Bpk. H. Sulaiman Hakim, Alm. - Ibu Hj. Maryam\n(Kebayoran Baru, Jakarta Selatan)",
  },
  {
    nama: "Ibu Aisyah Putri",
    keterangan: "Binti Bpk. H. Yusuf Pratama - Ibu Hj. Rahmawati\n(Pondok Indah, Jakarta Selatan)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Sulaiman Hakim (Alm.) — Jakarta",
  "Keluarga Besar Bpk. H. Yusuf Pratama — Bogor",
  "Ust. H. Ahmad Zaki, Lc. — Pimpinan Majelis Syukur Al-Faruq",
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

export default function OttomanCourtyardTheme({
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

  // Content fields matching Khitanan standard (default persona from Ottoman Courtyard reference)
  const judulSampul = (dj.judul_sampul || "WALIMATUL KHITAN").trim();
  const labelAcara = (dj.label_acara || "Walimatul Khitan").replace(/:$/, "").trim();
  const namaAnak = (data?.nama_anak || "Zayn Al-Faruq Hakim").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. Farhan Hakim & Ibu Aisyah Putri").trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "The Bosphorus Courtyard Pavilion, Jakarta").trim();
  const lokasi = (
    data?.lokasi ||
    "The Bosphorus Courtyard Pavilion, Jl. Sriwijaya Raya No. 28, Kebayoran Baru, Jakarta Selatan"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Qasidah & Oud Anatolia Syukuran").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Sriwijaya Raya No. 28, Kebayoran Baru\nJakarta Selatan"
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

  const dresscodeNote = (dj.dresscode_note || "Cobalt, Porcelain White & Modest Smart Attire").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const childPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/ottoman-courtyard-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "IZNIK PALACE");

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
      : "Oud Anatolia & Shalawat";

  return (
    <div className={`otc-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Imperial Iznik Ceramic Tile Palace Wall & Bosphorus Colonnade Backdrop */}
      <div className="otc-backdrop" aria-hidden="true" />

      {/* Desktop Flanking Hanging Iznik Turquoise-Gold Porcelain Medallion Tassels */}
      <div className="otc-palace-flanks" aria-hidden="true">
        <div className="otc-flank-tassel is-left">
          <svg viewBox="0 0 88 260" fill="none" className="otc-tassel-svg">
            <line x1="44" y1="0" x2="44" y2="74" stroke="#E8CA7E" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx="44" cy="78" r="5" fill="#D25B47" stroke="#F2D488" strokeWidth="1.2" />
            <g transform="translate(44, 122)">
              <rect x="-24" y="-24" width="48" height="48" rx="4" fill="rgba(26,56,88,0.86)" stroke="#E8CA7E" strokeWidth="1.5" />
              <rect x="-24" y="-24" width="48" height="48" rx="4" transform="rotate(45)" fill="rgba(63,127,148,0.72)" stroke="#F2D488" strokeWidth="1.3" />
              <circle cx="0" cy="0" r="14" fill="#FCFBF7" stroke="#C2973E" strokeWidth="1.2" />
              <path d="M0 7 C-7 3 -8 -5 -3 -11 C-1 -7 0 -4 0 -2 C0 -4 1 -7 3 -11 C8 -5 7 3 0 7 Z" fill="#D25B47" />
            </g>
            <line x1="44" y1="158" x2="44" y2="184" stroke="#E8CA7E" strokeWidth="1.4" />
            <path d="M36 184 L52 184 L48 238 L44 252 L40 238 Z" fill="url(#otcTasselGradL)" stroke="#E8CA7E" strokeWidth="0.9" />
            <defs>
              <linearGradient id="otcTasselGradL" x1="44" y1="184" x2="44" y2="252" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E8CA7E" />
                <stop offset="55%" stopColor="#3F7F94" />
                <stop offset="100%" stopColor="#1B395C" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="otc-flank-tassel is-right">
          <svg viewBox="0 0 88 260" fill="none" className="otc-tassel-svg">
            <line x1="44" y1="0" x2="44" y2="88" stroke="#E8CA7E" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx="44" cy="92" r="5" fill="#D25B47" stroke="#F2D488" strokeWidth="1.2" />
            <g transform="translate(44, 136)">
              <rect x="-24" y="-24" width="48" height="48" rx="4" fill="rgba(26,56,88,0.86)" stroke="#E8CA7E" strokeWidth="1.5" />
              <rect x="-24" y="-24" width="48" height="48" rx="4" transform="rotate(45)" fill="rgba(63,127,148,0.72)" stroke="#F2D488" strokeWidth="1.3" />
              <circle cx="0" cy="0" r="14" fill="#FCFBF7" stroke="#C2973E" strokeWidth="1.2" />
              <path d="M0 7 C-7 3 -8 -5 -3 -11 C-1 -7 0 -4 0 -2 C0 -4 1 -7 3 -11 C8 -5 7 3 0 7 Z" fill="#D25B47" />
            </g>
            <line x1="44" y1="172" x2="44" y2="196" stroke="#E8CA7E" strokeWidth="1.4" />
            <path d="M36 196 L52 196 L48 244 L44 256 L40 244 Z" fill="url(#otcTasselGradR)" stroke="#E8CA7E" strokeWidth="0.9" />
            <defs>
              <linearGradient id="otcTasselGradR" x1="44" y1="196" x2="44" y2="256" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E8CA7E" />
                <stop offset="55%" stopColor="#3F7F94" />
                <stop offset="100%" stopColor="#1B395C" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* Gently Drifting Coral Tulip Petals, Iznik 8-Point Stars & Golden Dawn Motes */}
      <FallingOttomanTulips />

      {/* Living 3D Bosphorus Blue Mosque Dome & Blooming Coral Tulip Opening Sequence */}
      <OttomanCourtyardOverlay
        active={doorsActive}
        origin={doorsOrigin}
        heroImage={heroDisplayPhoto}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {/* 60fps Iznik Cobalt & Gold Bosphorus Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`otc-iznik-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: IMPERIAL IZNIK CERAMIC MOSAIC & BLUE MOSQUE PAVILION COVER
          Outer Hand-Painted Iznik Ceramic Tile Border framing a crisp Porcelain-White
          Imperial Pavilion Card with Pointed Ottoman Arch, Mosque Dome Vellum Sash,
          Gold Dome Wax Seal, High-Contrast Guest Plaque & Living 3D Entrance CTA.
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="otc-cover-stage">
          <section
            className={`otc-mosaic-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Khitanan Ottoman Courtyard"
          >
            <div className="otc-pavilion-card">
              {/* Top Dynamic Location & Year Header Strip (Zero Hardcoded Cities) */}
              <div className="otc-pavilion-topbar">
                <span className="otc-loc-pill">
                  <span className="otc-loc-star" aria-hidden="true">✦</span>
                  <span>{locationBadge}</span>
                </span>
                <span className="otc-year-pill">{eventYear}</span>
              </div>

              {/* Full-Width Symmetric Pointed Ottoman Arch Window */}
              <div className="otc-arch-viewport">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroDisplayPhoto}
                  alt={coverPhoto ? `Potret ${namaAnak}` : "Halaman & Kubah Blue Mosque Ottoman Courtyard"}
                  className="otc-arch-photo"
                  style={{ objectPosition: coverPhoto ? "center 22%" : "center 48%" }}
                />
                <div className="otc-arch-dawn-sheen" aria-hidden="true" />
                <div className="otc-arch-kicker-badge">{judulSampul}</div>
              </div>

              {/* Frosted Vellum Mosque Dome & Tulip Sash + Interactive 56px Gold Dome Wax Seal */}
              <div className="otc-pavilion-sash">
                <div className="otc-pavilion-sash-art" aria-hidden="true">
                  <VellumOttomanDomeBandSvg className="otc-pavilion-sash-svg" />
                </div>
                <button
                  ref={sealBtnRef}
                  type="button"
                  className={`otc-sash-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenCourtyard}
                  aria-label="Ketuk segel lilin kubah emas untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/ottoman-courtyard-wax-seal.png"
                    alt="Segel Lilin Kubah Masjid & Tulip Emas"
                    className="otc-sash-seal-img"
                  />
                </button>
              </div>

              {/* Crisp Imperial Porcelain Content Area */}
              <div className="otc-pavilion-body">
                <h1 className="otc-cover-title">{namaAnak}</h1>
                <div className="otc-cover-parents">Putra dari {namaOrangTua}</div>

                <div className="otc-cover-ornament" aria-hidden="true">
                  <span className="otc-orn-line" />
                  <span className="otc-orn-diamond" />
                  <span className="otc-orn-line" />
                </div>

                <div className="otc-cover-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="otc-cover-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="otc-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* High-Contrast Iznik Turquoise-Bordered Porcelain Guest Plaque */}
                <div className="otc-guest-plaque" aria-label="Penerima Undangan">
                  <span className="otc-guest-kicker">KEPADA YTH. BAPAK / IBU / SAUDARA/I</span>
                  <strong className="otc-guest-name">{guestName}</strong>
                  <span className="otc-guest-hint">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                {/* Imperial Cobalt & Gold CTA Button */}
                <button
                  type="button"
                  className="otc-open-btn"
                  onClick={handleOpenCourtyard}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Halaman Istana..." : "Masuki Halaman Istana"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="otc-cta-caption">
                  Ketuk segel kubah emas atau tombol di atas untuk membuka undangan
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & PROFIL) & SECTION 3 (KELUARGA, AMPLOP & RSVP)
           ================================================================ */
        <main className="otc-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`otc-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Hero Welcome Header — Profil Ananda & Doa Pembuka (Required) */}
              <header className="otc-hero-banner">
                <div className="otc-hero-arch-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={childPhoto || "/images/ottoman-courtyard-editorial-cover.jpg"}
                    alt={childPhoto ? `Potret ${namaAnak}` : "Diorama 3D Halaman & Kubah Blue Mosque"}
                    className="otc-hero-arch-img"
                  />
                </div>
                <span className="otc-kicker">{judulSampul}</span>
                <p className="otc-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="otc-opening-copy">
                  Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan{" "}
                  <strong>{labelAcara.toLowerCase()}</strong> putra kami tercinta:
                </p>

                <h1 className="otc-hero-title">{namaAnak}</h1>
                <div className="otc-hero-parents">Putra dari {namaOrangTua}</div>
                <OttomanIznikDividerSvg className="otc-deco-divider" />

                {/* Hitung Mundur Menuju Hari Acara (Required) */}
                <div className="otc-countdown-grid" aria-label="Hitung mundur hari acara">
                  <div className="otc-countdown-box">
                    <span className="otc-countdown-num">{countdown.days}</span>
                    <span className="otc-countdown-lbl">Hari</span>
                  </div>
                  <div className="otc-countdown-box">
                    <span className="otc-countdown-num">{countdown.hours}</span>
                    <span className="otc-countdown-lbl">Jam</span>
                  </div>
                  <div className="otc-countdown-box">
                    <span className="otc-countdown-num">{countdown.mins}</span>
                    <span className="otc-countdown-lbl">Menit</span>
                  </div>
                  <div className="otc-countdown-box">
                    <span className="otc-countdown-num">{countdown.secs}</span>
                    <span className="otc-countdown-lbl">Detik</span>
                  </div>
                </div>
              </header>

              {/* Detail Acara & Lokasi (Required — format lengkap Khitanan + Custom Iznik Medallion Icons!) */}
              <section className="otc-block">
                <div className="otc-section-head">
                  <span className="otc-kicker">{tempatSingkat}</span>
                  <h2 className="otc-section-title">Waktu &amp; Lokasi Acara</h2>
                  <OttomanIznikDividerSvg className="otc-deco-divider" />
                </div>

                <div className="otc-event-grid">
                  <div className="otc-info-list">
                    <div className="otc-info-row">
                      <span className="otc-info-dot" aria-hidden="true">
                        <OttomanDateIconSvg className="otc-info-svg" />
                      </span>
                      <div>
                        <span className="otc-info-label">Hari &amp; Tanggal</span>
                        <span className="otc-info-val">
                          {hariAcara}, {tanggalAcara}
                        </span>
                      </div>
                    </div>
                    <div className="otc-info-row">
                      <span className="otc-info-dot" aria-hidden="true">
                        <OttomanTimeIconSvg className="otc-info-svg" />
                      </span>
                      <div>
                        <span className="otc-info-label">Waktu Pelaksanaan</span>
                        <span className="otc-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="otc-info-row">
                      <span className="otc-info-dot" aria-hidden="true">
                        <OttomanLocationIconSvg className="otc-info-svg" />
                      </span>
                      <div>
                        <span className="otc-info-label">Tempat Acara</span>
                        <span className="otc-info-val">{lokasi}</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="otc-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="otc-cal-month">{calendarData.monthYear}</div>
                    <div className="otc-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="otc-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`otc-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="otc-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="otc-btn-primary"
                  >
                    <span>Lihat Lokasi di Google Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="otc-btn-secondary"
                  >
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {/* INFO HIBURAN (Recommended Default ON) */}
              {showHiburan && hiburan ? (
                <section className="otc-block otc-hiburan-box">
                  <span className="otc-kicker">Hiburan Acara</span>
                  <div className="otc-hiburan-name">&ldquo; {hiburan} &rdquo;</div>
                </section>
              ) : null}

              {/* GALERI FOTO ANANDA & KELUARGA (Optional — tampil otomatis bila aktif) */}
              {showGallery ? (
                <OttomanCourtyardGallery
                  spec={gridSpec}
                  items={galleryItems}
                  previewMode={previewMode}
                />
              ) : null}

              {/* RUNDOWN ACARA (Optional — tampil otomatis bila aktif) */}
              {showRundown ? (
                <section className="otc-block">
                  <div className="otc-section-head">
                    <span className="otc-kicker">Rangkaian Acara Syukuran</span>
                    <h2 className="otc-section-title">Susunan Acara</h2>
                    <OttomanIznikDividerSvg className="otc-deco-divider" />
                  </div>
                  <div className="otc-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="otc-rundown-item">
                        {item.time ? <span className="otc-rundown-time">{item.time} WIB</span> : null}
                        <div className="otc-rundown-title">{item.title}</div>
                        {item.desc ? <p className="otc-rundown-desc">{item.desc}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* DRESSCODE TAMU (Optional — tampil otomatis bila aktif) */}
              {showDresscode ? (
                <section className="otc-block">
                  <div className="otc-section-head">
                    <span className="otc-kicker">Nuansa Busana Tamu</span>
                    <h2 className="otc-section-title">Dresscode</h2>
                    <OttomanIznikDividerSvg className="otc-deco-divider" />
                  </div>
                  <div className="otc-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="otc-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="otc-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* Penutup Salam & Kami yang Berbahagia (Required) */}
              <section className="otc-block otc-hosts-closing">
                <p className="otc-honor-copy">{footerText}</p>
                <p className="otc-salam" style={{ marginTop: 10 }}>
                  Wassalamu&apos;alaikum Wr. Wb.
                </p>
                <div className="otc-hosts-grid">
                  {hostList.map((host, idx) => (
                    <div key={idx} className="otc-host-card">
                      <strong className="otc-host-name">{host.nama}</strong>
                      {host.keterangan ? (
                        <span className="otc-host-desc">{host.keterangan}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="otc-sekeluarga">{sekeluarga}</div>
              </section>

              <div className="otc-nav-row">
                <button
                  type="button"
                  className="otc-nav-btn"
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
              className={`otc-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Keluarga & Turut Mengundang + Kutipan Ayat / Doa */}
              <section className="otc-block" style={{ marginTop: 0 }}>
                <div className="otc-section-head">
                  <span className="otc-kicker">Keluarga Besar &amp; Doa Restu</span>
                  <h2 className="otc-section-title">
                    {showTurutMengundang ? "Turut Mengundang & Keluarga" : "Kami yang Berbahagia"}
                  </h2>
                  <OttomanIznikDividerSvg className="otc-deco-divider" />
                </div>

                <div className={`otc-family-cols${showTurutMengundang ? "" : " is-single"}`}>
                  {showTurutMengundang ? (
                    <div className="otc-turut-card">
                      <h3 className="otc-sub-heading">Turut Mengundang</h3>
                      <ol className="otc-turut-ol">
                        {turutList.map((item, idx) => (
                          <li key={idx}>
                            {item.startsWith(`${idx + 1}.`) ? item : `${idx + 1}. ${item}`}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}

                  <div className="otc-berbahagia-card">
                    <h3 className="otc-sub-heading">Kami yang Berbahagia</h3>
                    <div className="otc-berbahagia-list">
                      {hostList.map((host, idx) => (
                        <div key={idx} className="otc-berbahagia-item">
                          <strong>{host.nama}</strong>
                          {host.keterangan ? <p>{host.keterangan}</p> : null}
                        </div>
                      ))}
                    </div>
                    <div className="otc-family-rule" />
                    <p className="otc-family-address">{alamatKeluarga}</p>
                  </div>
                </div>

                <blockquote className="otc-verse">&ldquo; {ayat} &rdquo;</blockquote>
              </section>

              {/* Amplop Digital (Recommended Default ON, toggleable) */}
              {showAmplop ? (
                <section className="otc-block">
                  <div className="otc-section-head">
                    <span className="otc-kicker">Tanda Kasih &amp; Doa</span>
                    <h2 className="otc-section-title">Amplop Digital</h2>
                    <OttomanIznikDividerSvg className="otc-deco-divider" />
                  </div>
                  <div className="otc-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="otc-account-card">
                          <div>
                            <div className="otc-account-bank">{acc.label}</div>
                            <div className="otc-account-no">{acc.no}</div>
                            <div className="otc-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`otc-copy-btn${isCopied ? " is-copied" : ""}`}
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
              <section className="otc-rsvp-section">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ottoman-courtyard-wax-seal.png"
                  alt="Segel Lilin Kubah Masjid & Tulip Emas"
                  className="otc-rsvp-seal"
                />
                <div className="otc-section-head">
                  <span className="otc-kicker">Konfirmasi Kehadiran &amp; Doa Restu</span>
                  <h2 className="otc-section-title">Doa &amp; RSVP</h2>
                  <OttomanIznikDividerSvg className="otc-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="otc-rsvp-done">
                    <h4>Jazakumullahu Khairan, {rsvpName || guestName}</h4>
                    <p>
                      Terima kasih atas konfirmasi kehadiran serta untaian doa restu yang tulus untuk{" "}
                      <strong>{namaAnak}</strong>. Semoga Allah SWT melimpahkan keberkahan bagi Anda sekeluarga.
                    </p>
                  </div>
                ) : (
                  <form className="otc-form" onSubmit={handleRsvpSubmit}>
                    <div className="otc-field">
                      <label htmlFor="otc-rsvp-name" className="otc-field-label">
                        Nama Lengkap
                      </label>
                      <input
                        id="otc-rsvp-name"
                        type="text"
                        className="otc-input"
                        placeholder="Tuliskan nama lengkap Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="otc-field">
                      <span className="otc-field-label">Konfirmasi Kehadiran</span>
                      <div className="otc-attend-row">
                        <button
                          type="button"
                          className={`otc-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          className={`otc-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="otc-field">
                      <label htmlFor="otc-rsvp-msg" className="otc-field-label">
                        Ucapan &amp; Doa untuk {namaAnak.split(" ")[0] || "Ananda"}
                      </label>
                      <textarea
                        id="otc-rsvp-msg"
                        rows={3}
                        className="otc-textarea"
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
                      className="otc-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Doa & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="otc-nav-row">
                <button
                  type="button"
                  className="otc-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Acara &amp; Profil</span>
                </button>
              </div>

              <footer className="otc-closing">
                <p className="otc-closing-text">
                  Terima kasih atas do&apos;a restu Bapak/Ibu/Saudara/i
                </p>
                <div className="otc-closing-host">
                  {namaOrangTua} · {sekeluarga}
                </div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="otc-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`otc-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Acara &amp; Profil
            </button>
            <button
              type="button"
              className={`otc-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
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
