"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { FallingSisingaanPetals } from "./FallingSisingaanPetals";
import { SisingaanGallery } from "./SisingaanGallery";
import {
  SisingaanDateIconSvg,
  SisingaanDividerSvg,
  SisingaanLocationIconSvg,
  SisingaanTimeIconSvg,
  VellumSisingaanBarakallahuBandSvg,
} from "./SisingaanOrnamentsSvg";
import { SisingaanPayungOverlay } from "./SisingaanPayungOverlay";
import "./sisingaan-payung-mas.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7194 2281 05", name: "Bpk. H. Dedi Kusuma" },
  { id: "bca", type: "bank", label: "BCA", no: "5210 8842 19", name: "Ibu Hj. Rina Kartika" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#E09F1F", "#D65C3B", "#266945", "#FCF8EE", "#B58220"];

const DEFAULT_RUNDOWN = [
  {
    time: "08.30",
    title: "Arak-Arakan Sisingaan & Penyambutan Tamu",
    desc: "Prosesi Sisingaan Subang diiringi tabuhan kendang, rebana, dan payung kebesaran mas menyambut kehadiran keluarga & kerabat.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Doa Barakallahu Fiikum",
    desc: "Memohon keberkahan agar ananda tumbuh menjadi putra yang sholeh, berani, cerdas, dan berbakti kepada orang tua.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Kacapi Suling & Foto Keluarga",
    desc: "Santap siang kuliner khas Sunda bersama keluarga besar serta dokumentasi kenangan bersama ananda.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. H. Dedi Kusuma",
    keterangan: "Bin Bpk. H. Surya Atmaja, Alm. - Ibu Hj. Siti Fatimah\n(Subang, Jawa Barat)",
  },
  {
    nama: "Ibu Hj. Rina Kartika",
    keterangan: "Binti Bpk. H. Hendra Gunawan - Ibu Hj. Nani Suryani\n(Bandung, Jawa Barat)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Surya Atmaja (Alm.) — Subang",
  "Keluarga Besar Bpk. H. Hendra Gunawan — Bandung",
  "KH. Ahmad Hidayat — Pimpinan Majelis Ta'lim Al-Farizy",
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

export default function SisingaanPayungMasTheme({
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
  const [payungActive, setPayungActive] = useState(false);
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

  // Khitanan Feature Flags (mandatory + recommended defaults + optional features)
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

  // Content fields matching Khitanan standard
  const judulSampul = (dj.judul_sampul || "WALIMATUL KHITAN").trim();
  const labelAcara = (dj.label_acara || "Walimatul Khitan").replace(/:$/, "").trim();
  const namaAnak = (data?.nama_anak || "Prabu Rayyan Al-Farizy").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. H. Dedi Kusuma & Ibu Hj. Rina Kartika").trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Pendopo Sisingaan Mas, Subang, Jawa Barat").trim();
  const lokasi = (
    data?.lokasi ||
    "Pendopo Sisingaan Mas, Jl. Otto Iskandardinata No. 45, Subang, Jawa Barat"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Arak-Arakan Sisingaan Subang & Kacapi Suling").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Otto Iskandardinata No. 45, Karanganyar\nSubang, Jawa Barat"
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

  const dresscodeNote = (dj.dresscode_note || "Royal Marigold, Emerald Leaf & Warm Ivory").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const childPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/sisingaan-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "SUNDA HERITAGE");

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

  const handleOpenPayung = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    setIsOpening(true);
    setPayungActive(true);
  };

  const handlePayungPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handlePayungComplete = () => {
    setPayungActive(false);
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
      : "Kacapi Suling Sunda & Shalawat";

  return (
    <div className={`spm-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Royal Marigold & Turmeric Woven Tenun Songket Backdrop */}
      <div className="spm-backdrop" aria-hidden="true" />

      {/* Desktop Flanking Hanging Fresh White Melati (Jasmine) & Marigold Ronce Garlands */}
      <div className="spm-ronce-flanks" aria-hidden="true">
        <div className="spm-ronce-unit is-left">
          <svg viewBox="0 0 84 310" fill="none" className="spm-ronce-svg">
            <path d="M42 0 V272" stroke="#E9C86E" strokeWidth="1.5" strokeDasharray="3 3" />
            {[36, 72, 108, 144, 180, 216].map((y, idx) => (
              <g key={idx} transform={`translate(42, ${y})`}>
                <ellipse cx="-12" cy="4" rx="9" ry="4" transform="rotate(-24 -12 4)" fill="#266945" />
                <ellipse cx="12" cy="4" rx="9" ry="4" transform="rotate(24 12 4)" fill="#266945" />
                <circle cx="0" cy="-6" r="5" fill="#FFFDF7" />
                <circle cx="6" cy="0" r="5" fill="#FFFDF7" />
                <circle cx="0" cy="6" r="5" fill="#FFFDF7" />
                <circle cx="-6" cy="0" r="5" fill="#FFFDF7" />
                <circle cx="0" cy="0" r="3" fill={idx % 2 === 0 ? "#E8A21C" : "#D65C3B"} />
              </g>
            ))}
            {/* Marigold-Terracotta Festive Tassel Drop */}
            <circle cx="42" cy="250" r="8" fill="#D65C3B" stroke="#FFE28C" strokeWidth="1.4" />
            <path d="M35 258 H49 L46 296 L42 306 L38 296 Z" fill="#F2AE26" stroke="#FFE696" strokeWidth="1" />
          </svg>
        </div>

        <div className="spm-ronce-unit is-right">
          <svg viewBox="0 0 84 310" fill="none" className="spm-ronce-svg">
            <path d="M42 0 V272" stroke="#E9C86E" strokeWidth="1.5" strokeDasharray="3 3" />
            {[50, 86, 122, 158, 194, 230].map((y, idx) => (
              <g key={idx} transform={`translate(42, ${y})`}>
                <ellipse cx="-12" cy="4" rx="9" ry="4" transform="rotate(-24 -12 4)" fill="#266945" />
                <ellipse cx="12" cy="4" rx="9" ry="4" transform="rotate(24 12 4)" fill="#266945" />
                <circle cx="0" cy="-6" r="5" fill="#FFFDF7" />
                <circle cx="6" cy="0" r="5" fill="#FFFDF7" />
                <circle cx="0" cy="6" r="5" fill="#FFFDF7" />
                <circle cx="-6" cy="0" r="5" fill="#FFFDF7" />
                <circle cx="0" cy="0" r="3" fill={idx % 2 === 0 ? "#D65C3B" : "#E8A21C"} />
              </g>
            ))}
            <circle cx="42" cy="260" r="8" fill="#266945" stroke="#FFE28C" strokeWidth="1.4" />
            <path d="M35 268 H49 L46 298 L42 308 L38 298 Z" fill="#D65C3B" stroke="#FFE696" strokeWidth="1" />
          </svg>
        </div>
      </div>

      {/* Gently Drifting White Melati Blossoms, Marigold Petals & Gold Sparkles */}
      <FallingSisingaanPetals density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Unfurling Royal Golden Ceremonial Umbrella (Payung Mas) & Bunting */}
      <SisingaanPayungOverlay
        active={payungActive}
        onDoorsPeak={handlePayungPeak}
        onComplete={handlePayungComplete}
      />

      {/* Golden Marigold Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`spm-songket-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: FESTIVE SUNDANESE SISINGAAN & PAYUNG MAS PAVILION COVER
          Top Scalloped Golden Payung Kebesaran Fringe Valance + Songket Border,
          Dynamic Location & Year Header, Full-Width Arched Ceremonial Window,
          Frosted Vellum Barakallahu Sash + 56px Gold Gunungan-Payung Wax Seal,
          High-Contrast Ivory-Emerald Guest Plaque & Opening CTA. (Zero VIP Pass!)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="spm-cover-stage">
          <section
            className={`spm-canopy-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Khitanan Sisingaan & Payung Mas"
          >
            {/* Top Scalloped Royal Golden Payung Mas Valance Fringe */}
            <div className="spm-payung-valance" aria-hidden="true">
              <div className="spm-payung-valance-band" />
              <div className="spm-payung-valance-scallops" />
            </div>

            <div className="spm-canopy-card">
              {/* Top Dynamic Location & Year Strip (Zero Hardcoded Cities) */}
              <div className="spm-canopy-topbar">
                <span className="spm-loc-pill">
                  <span className="spm-loc-star" aria-hidden="true">✦</span>
                  <span>{locationBadge}</span>
                </span>
                <span className="spm-year-pill">{eventYear}</span>
              </div>

              {/* Full-Width Symmetric Sundanese Ceremonial Arch Viewport */}
              <div className="spm-arch-viewport">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroDisplayPhoto}
                  alt={coverPhoto ? `Potret ${namaAnak}` : "Arak-Arakan Sisingaan & Payung Kebesaran Mas"}
                  className="spm-arch-photo"
                  style={{ objectPosition: coverPhoto ? "center 22%" : "center 44%" }}
                />
                <div className="spm-arch-sun-sheen" aria-hidden="true" />
                <div className="spm-arch-kicker-badge">{judulSampul}</div>
              </div>

              {/* Frosted Vellum Barakallahu Fiikum Sash + Centered Interactive 56px Gold Wax Seal */}
              <div className="spm-canopy-sash">
                <div className="spm-canopy-sash-art" aria-hidden="true">
                  <VellumSisingaanBarakallahuBandSvg className="spm-canopy-sash-svg" />
                </div>
                <button
                  type="button"
                  className={`spm-sash-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenPayung}
                  aria-label="Ketuk segel lilin gunungan dan payung mas untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/sisingaan-wax-seal.png"
                    alt="Segel Lilin Gunungan & Payung Mas"
                    className="spm-sash-seal-img"
                  />
                </button>
              </div>

              {/* Crisp Warm Ivory Cotton Folio Content */}
              <div className="spm-canopy-body">
                <h1 className="spm-cover-title">{namaAnak}</h1>
                <div className="spm-cover-parents">Putra dari {namaOrangTua}</div>

                <div className="spm-cover-ornament" aria-hidden="true">
                  <span className="spm-orn-line" />
                  <span className="spm-orn-gem" />
                  <span className="spm-orn-line" />
                </div>

                <div className="spm-cover-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="spm-cover-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="spm-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* High-Contrast Emerald-Gold Bordered Warm Ivory Guest Plaque */}
                <div className="spm-guest-plaque" aria-label="Penerima Undangan">
                  <span className="spm-guest-kicker">KEPADA YTH. BAPAK / IBU / SAUDARA/I</span>
                  <strong className="spm-guest-name">{guestName}</strong>
                  <span className="spm-guest-note">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                {/* Emerald Leaf & Polished Gold Entrance CTA Button */}
                <button
                  type="button"
                  className="spm-open-btn"
                  onClick={handleOpenPayung}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Payung Kebesaran..." : "Buka Payung & Masuk"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="spm-cta-caption">
                  Ketuk segel gunungan emas atau tombol di atas untuk membuka undangan
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & PROFIL) & SECTION 3 (KELUARGA, AMPLOP & RSVP)
           ================================================================ */
        <main className="spm-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`spm-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Hero Welcome Header — Profil Ananda & Doa Pembuka (Required) */}
              <header className="spm-hero-banner">
                <div className="spm-hero-arch-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={childPhoto || "/images/sisingaan-editorial-cover.jpg"}
                    alt={childPhoto ? `Potret ${namaAnak}` : "Sisingaan & Payung Mas Sunda"}
                    className="spm-hero-arch-img"
                  />
                </div>
                <span className="spm-kicker">{judulSampul}</span>
                <p className="spm-arabic-blessing" lang="ar" dir="rtl">
                  بَارَكَ اللَّهُ فِيكُمْ
                </p>
                <p className="spm-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="spm-opening-copy">
                  Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan{" "}
                  <strong>{labelAcara.toLowerCase()}</strong> putra kami tercinta:
                </p>

                <h1 className="spm-hero-title">{namaAnak}</h1>
                <div className="spm-hero-parents">Putra dari {namaOrangTua}</div>
                <SisingaanDividerSvg className="spm-deco-divider" />

                {/* Hitung Mundur Menuju Hari Acara (Required) */}
                <div className="spm-countdown-grid" aria-label="Hitung mundur hari acara">
                  <div className="spm-countdown-box">
                    <span className="spm-countdown-num">{countdown.days}</span>
                    <span className="spm-countdown-lbl">Hari</span>
                  </div>
                  <div className="spm-countdown-box">
                    <span className="spm-countdown-num">{countdown.hours}</span>
                    <span className="spm-countdown-lbl">Jam</span>
                  </div>
                  <div className="spm-countdown-box">
                    <span className="spm-countdown-num">{countdown.mins}</span>
                    <span className="spm-countdown-lbl">Menit</span>
                  </div>
                  <div className="spm-countdown-box">
                    <span className="spm-countdown-num">{countdown.secs}</span>
                    <span className="spm-countdown-lbl">Detik</span>
                  </div>
                </div>
              </header>

              {/* Detail Acara & Lokasi (Required — Custom Sisingaan & Payung Mas Medallion Icons!) */}
              <section className="spm-block">
                <div className="spm-section-head">
                  <span className="spm-kicker">{tempatSingkat}</span>
                  <h2 className="spm-section-title">Waktu &amp; Lokasi Acara</h2>
                  <SisingaanDividerSvg className="spm-deco-divider" />
                </div>

                <div className="spm-event-grid">
                  <div className="spm-info-list">
                    <div className="spm-info-row">
                      <span className="spm-info-dot" aria-hidden="true">
                        <SisingaanDateIconSvg className="spm-info-svg" />
                      </span>
                      <div>
                        <span className="spm-info-label">Hari &amp; Tanggal</span>
                        <span className="spm-info-val">
                          {hariAcara}, {tanggalAcara}
                        </span>
                      </div>
                    </div>
                    <div className="spm-info-row">
                      <span className="spm-info-dot" aria-hidden="true">
                        <SisingaanTimeIconSvg className="spm-info-svg" />
                      </span>
                      <div>
                        <span className="spm-info-label">Waktu Pelaksanaan</span>
                        <span className="spm-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="spm-info-row">
                      <span className="spm-info-dot" aria-hidden="true">
                        <SisingaanLocationIconSvg className="spm-info-svg" />
                      </span>
                      <div>
                        <span className="spm-info-label">Tempat Acara</span>
                        <span className="spm-info-val">{lokasi}</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="spm-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="spm-cal-month">{calendarData.monthYear}</div>
                    <div className="spm-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="spm-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`spm-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="spm-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="spm-btn-primary"
                  >
                    <span>Lihat Lokasi di Google Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="spm-btn-secondary"
                  >
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {/* INFO HIBURAN (Recommended Default ON) */}
              {showHiburan && hiburan ? (
                <section className="spm-block spm-hiburan-box">
                  <span className="spm-kicker">Hiburan Acara</span>
                  <div className="spm-hiburan-name">&ldquo; {hiburan} &rdquo;</div>
                </section>
              ) : null}

              {/* GALERI FOTO ANANDA & KELUARGA (Optional) */}
              {showGallery ? (
                <SisingaanGallery
                  spec={gridSpec}
                  items={galleryItems}
                  previewMode={previewMode}
                />
              ) : null}

              {/* RUNDOWN ACARA (Optional) */}
              {showRundown ? (
                <section className="spm-block">
                  <div className="spm-section-head">
                    <span className="spm-kicker">Rangkaian Prosesi Khitanan</span>
                    <h2 className="spm-section-title">Susunan Acara</h2>
                    <SisingaanDividerSvg className="spm-deco-divider" />
                  </div>
                  <div className="spm-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="spm-rundown-item">
                        {item.time ? <span className="spm-rundown-time">{item.time} WIB</span> : null}
                        <div className="spm-rundown-title">{item.title}</div>
                        {item.desc ? <p className="spm-rundown-desc">{item.desc}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* DRESSCODE TAMU (Optional) */}
              {showDresscode ? (
                <section className="spm-block">
                  <div className="spm-section-head">
                    <span className="spm-kicker">Nuansa Busana Tamu</span>
                    <h2 className="spm-section-title">Dresscode</h2>
                    <SisingaanDividerSvg className="spm-deco-divider" />
                  </div>
                  <div className="spm-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="spm-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="spm-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* Penutup Salam & Kami yang Berbahagia (Required) */}
              <section className="spm-block spm-hosts-closing">
                <p className="spm-honor-copy">{footerText}</p>
                <p className="spm-salam" style={{ marginTop: 10 }}>
                  Wassalamu&apos;alaikum Wr. Wb.
                </p>
                <div className="spm-hosts-grid">
                  {hostList.map((host, idx) => (
                    <div key={idx} className="spm-host-card">
                      <strong className="spm-host-name">{host.nama}</strong>
                      {host.keterangan ? (
                        <span className="spm-host-desc">{host.keterangan}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="spm-sekeluarga">{sekeluarga}</div>
              </section>

              <div className="spm-nav-row">
                <button
                  type="button"
                  className="spm-nav-btn"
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
              className={`spm-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              <section className="spm-block" style={{ marginTop: 0 }}>
                <div className="spm-section-head">
                  <span className="spm-kicker">Keluarga Besar &amp; Doa Restu</span>
                  <h2 className="spm-section-title">
                    {showTurutMengundang ? "Turut Mengundang & Keluarga" : "Kami yang Berbahagia"}
                  </h2>
                  <SisingaanDividerSvg className="spm-deco-divider" />
                </div>

                <div className={`spm-family-cols${showTurutMengundang ? "" : " is-single"}`}>
                  {showTurutMengundang ? (
                    <div className="spm-turut-card">
                      <h3 className="spm-sub-heading">Turut Mengundang</h3>
                      <ol className="spm-turut-ol">
                        {turutList.map((item, idx) => (
                          <li key={idx}>
                            {item.startsWith(`${idx + 1}.`) ? item : `${idx + 1}. ${item}`}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}

                  <div className="spm-berbahagia-card">
                    <h3 className="spm-sub-heading">Kami yang Berbahagia</h3>
                    <div className="spm-berbahagia-list">
                      {hostList.map((host, idx) => (
                        <div key={idx} className="spm-berbahagia-item">
                          <strong>{host.nama}</strong>
                          {host.keterangan ? <p>{host.keterangan}</p> : null}
                        </div>
                      ))}
                    </div>
                    <div className="spm-family-rule" />
                    <p className="spm-family-address">{alamatKeluarga}</p>
                  </div>
                </div>

                <blockquote className="spm-verse">&ldquo; {ayat} &rdquo;</blockquote>
              </section>

              {showAmplop ? (
                <section className="spm-block">
                  <div className="spm-section-head">
                    <span className="spm-kicker">Tanda Kasih &amp; Doa</span>
                    <h2 className="spm-section-title">Amplop Digital</h2>
                    <SisingaanDividerSvg className="spm-deco-divider" />
                  </div>
                  <div className="spm-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="spm-account-card">
                          <div>
                            <div className="spm-account-bank">{acc.label}</div>
                            <div className="spm-account-no">{acc.no}</div>
                            <div className="spm-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`spm-copy-btn${isCopied ? " is-copied" : ""}`}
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
              <section className="spm-rsvp-section">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/sisingaan-wax-seal.png"
                  alt="Segel Lilin Gunungan & Payung Mas"
                  className="spm-rsvp-seal"
                />
                <div className="spm-section-head">
                  <span className="spm-kicker">Barakallahu Fiikum · Konfirmasi Kehadiran</span>
                  <h2 className="spm-section-title">Doa &amp; RSVP</h2>
                  <SisingaanDividerSvg className="spm-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="spm-rsvp-done">
                    <h4>Jazakumullahu Khairan, {rsvpName || guestName}</h4>
                    <p>
                      Terima kasih atas konfirmasi kehadiran serta untaian doa restu yang tulus untuk{" "}
                      <strong>{namaAnak}</strong>. Semoga Allah SWT melimpahkan keberkahan bagi Anda sekeluarga.
                    </p>
                  </div>
                ) : (
                  <form className="spm-form" onSubmit={handleRsvpSubmit}>
                    <div className="spm-field">
                      <label htmlFor="spm-rsvp-name" className="spm-field-label">
                        Nama Lengkap
                      </label>
                      <input
                        id="spm-rsvp-name"
                        type="text"
                        className="spm-input"
                        placeholder="Tuliskan nama lengkap Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="spm-field">
                      <span className="spm-field-label">Konfirmasi Kehadiran</span>
                      <div className="spm-attend-row">
                        <button
                          type="button"
                          className={`spm-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          className={`spm-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="spm-field">
                      <label htmlFor="spm-rsvp-msg" className="spm-field-label">
                        Ucapan &amp; Doa untuk {namaAnak.split(" ")[0] || "Ananda"}
                      </label>
                      <textarea
                        id="spm-rsvp-msg"
                        rows={3}
                        className="spm-textarea"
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
                      className="spm-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Doa & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="spm-nav-row">
                <button
                  type="button"
                  className="spm-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Acara &amp; Profil</span>
                </button>
              </div>

              <footer className="spm-closing">
                <p className="spm-closing-text">
                  Terima kasih atas do&apos;a restu Bapak/Ibu/Saudara/i
                </p>
                <div className="spm-closing-host">
                  {namaOrangTua} · {sekeluarga}
                </div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="spm-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`spm-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Acara &amp; Profil
            </button>
            <button
              type="button"
              className={`spm-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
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
