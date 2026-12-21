"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingMarrakechMosaic } from "@/themes/shared/FallingMarrakechMosaic";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { MarrakechMosaicGallery } from "./MarrakechMosaicGallery";
import { MarrakechMosaicOverlay } from "./MarrakechMosaicOverlay";
import {
  MarrakechDateIconSvg,
  MarrakechLocationIconSvg,
  MarrakechTimeIconSvg,
  MarrakechZelligeDividerSvg,
  VellumMarrakechBarakallahuBandSvg,
} from "./MarrakechOrnamentsSvg";
import "./marrakech-mosaic.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7185 6042 19", name: "Bpk. Rafi Pratama" },
  { id: "bca", type: "bank", label: "BCA", no: "5210 9183 47", name: "Ibu Yasmin Putri" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#188C9A", "#DF7A3B", "#E6B640", "#5D9A7C", "#F8F3E8"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.00",
    title: "Penyambutan Tamu, Pembacaan Ayat Suci & Shalawat",
    desc: "Penyambutan sanak saudara di halaman Riad disertai lantunan doa keselamatan dan shalawat meriah.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Doa Barakallahu Fiikum",
    desc: "Memohon keberkahan agar ananda tumbuh menjadi putra yang sholeh, ceria, dan berakhlak mulia.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Gambus Maroko & Foto Bersama",
    desc: "Santap siang bersama keluarga besar serta sesi dokumentasi kenangan bersama ananda.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. Rafi Pratama",
    keterangan: "Bin Bpk. H. Malik Ibrahim, Alm. - Ibu Hj. Salma\n(Menteng, Jakarta Pusat)",
  },
  {
    nama: "Ibu Yasmin Putri",
    keterangan: "Binti Bpk. H. Ridwan Kamil - Ibu Hj. Nabilah\n(Kemang, Jakarta Selatan)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Malik Ibrahim (Alm.) — Jakarta",
  "Keluarga Besar Bpk. H. Ridwan Kamil — Bandung",
  "Ust. H. Fauzan Hakim, Lc. — Pimpinan Majelis Syukur Al-Ghifari",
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

export default function MarrakechMosaicTheme({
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

  // Content fields matching Khitanan standard (default persona from Marrakech Mosaic reference)
  const judulSampul = (dj.judul_sampul || "WALIMATUL KHITAN").trim();
  const labelAcara = (dj.label_acara || "Walimatul Khitan").replace(/:$/, "").trim();
  const namaAnak = (data?.nama_anak || "Malik Zaydan Al-Ghifari").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. Rafi Pratama & Ibu Yasmin Putri").trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "The Marrakech Courtyard Pavilion, Jakarta").trim();
  const lokasi = (
    data?.lokasi ||
    "The Marrakech Courtyard Pavilion, Jl. Kemang Timur No. 22, Jakarta Selatan"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Gambus Marrakech & Hadroh Syukuran").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Kemang Timur No. 22, Kemang\nJakarta Selatan"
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

  const dresscodeNote = (dj.dresscode_note || "Turquoise, Apricot & Festive Smart Attire").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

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

  const handleOpenMarrakech = () => {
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
      : "Gambus Marrakech & Shalawat";

  return (
    <div className={`mrm-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Tadelakt Plaster, Glazed Zellige Border & Turquoise Moroccan Rug Backdrop (Zero VIP Pass) */}
      <div className="mrm-backdrop" aria-hidden="true" />

      {/* Gently Drifting Colorful Zellige Stars & Golden Lantern Motes */}
      <FallingMarrakechMosaic density={effectiveIsOpen ? "calm" : "normal"} />

      {/* 60–120fps Vibrant Turquoise Teal & Zellige Riad Doors Opening Engine */}
      <MarrakechMosaicOverlay
        active={doorsActive}
        origin={doorsOrigin}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {/* 60fps Vibrant Turquoise & Saffron Gold Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`mrm-zellige-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: MARRAKECH MOSAIC ROYAL FLAT-LAY DIORAMA COVER
          (Follows Celestial Prince & Gold Centered-Card & Sash Layout Model — ZERO VIP Pass!)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="mrm-cover-stage">
          <div className={`mrm-diorama${isOpening ? " is-opening" : ""}`}>
            {/* Top-Right Matte Vibrant Turquoise Teal Envelope + Colorful Zellige Mosaic Liner */}
            <aside className="mrm-envelope-wrap" aria-hidden="true">
              <div className="mrm-envelope-shell">
                <div className="mrm-envelope-flap">
                  <div className="mrm-envelope-liner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/marrakech-mosaic-envelope-liner.jpg"
                      alt=""
                      className="mrm-envelope-liner-img"
                    />
                  </div>
                </div>
                <div className="mrm-envelope-pocket" />
                <div className="mrm-env-corner-badge">✦</div>
              </div>
            </aside>

            {/* Center Sandy Ivory Deckle-Edge Card + 3D Riad Courtyard & Stained-Glass Lanterns Diorama */}
            <section className="mrm-main-card" aria-label="Kartu Utama Undangan Khitanan Marrakech Mosaic">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/marrakech-mosaic-card-frame.png"
                alt=""
                className="mrm-main-card-bg"
                aria-hidden="true"
              />

              {/* Curved WALIMATUL KHITAN Arching Above the Moorish Arch */}
              <svg
                viewBox="0 0 260 54"
                className="mrm-curved-kicker-svg"
                aria-hidden="true"
              >
                <defs>
                  <path id="mrmHeroArchPath" d="M 22 48 Q 130 2 238 48" />
                </defs>
                <text
                  fill="#B08127"
                  fontSize="12.4"
                  fontWeight="700"
                  letterSpacing="2.6"
                  fontFamily='"Cinzel", "Cormorant Garamond", Georgia, serif'
                >
                  <textPath href="#mrmHeroArchPath" startOffset="50%" textAnchor="middle">
                    {judulSampul.toUpperCase()}
                  </textPath>
                </text>
              </svg>

              {/* Soft Stained-Glass Lantern Sunlight Shimmer Sweep Across Riad Arch Diorama */}
              <div className="mrm-lantern-sheen" aria-hidden="true" />

              {/* Turquoise & Polished Gold Khitanan Copy Below Diorama */}
              <div className="mrm-main-card-copy">
                <h1 className="mrm-cover-title">{namaAnak}</h1>
                <div className="mrm-cover-parents">Putra dari {namaOrangTua}</div>
                <div className="mrm-cover-datetime">
                  {dateDisplay} | {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="mrm-cover-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="mrm-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>

              {/* Split Frosted Vellum Barakallahu Fiikum Sash + Polished Gold Moroccan Lantern Wax Seal */}
              <div className="mrm-card-sash-wrap">
                <div className="mrm-vellum-half is-left" aria-hidden="true">
                  <VellumMarrakechBarakallahuBandSvg className="mrm-card-vellum-svg" />
                </div>
                <div className="mrm-vellum-half is-right" aria-hidden="true">
                  <VellumMarrakechBarakallahuBandSvg className="mrm-card-vellum-svg" />
                </div>
                <button
                  ref={sealBtnRef}
                  type="button"
                  className={`mrm-arch-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenMarrakech}
                  aria-label="Ketuk segel lilin lentera Maroko emas untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/marrakech-mosaic-wax-seal.png"
                    alt="Segel Lilin Lentera Maroko Emas"
                    className="mrm-arch-seal-img"
                  />
                </button>
              </div>
            </section>

            {/* Guest Greeting & Open Invitation CTA (Celestial Prince & Gold Layout Model) */}
            <div className="mrm-cover-cta-bar">
              <div className="mrm-guest-pill">
                <span className="mrm-guest-kicker">Kepada Yth. Bapak / Ibu / Saudara/i</span>
                <span className="mrm-guest-name">{guestName}</span>
                <span className="mrm-guest-note">
                  Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                </span>
              </div>
              <button
                type="button"
                className="mrm-open-btn"
                onClick={handleOpenMarrakech}
                disabled={isOpening}
              >
                <span>{isOpening ? "Membuka Gerbang Riad..." : "Buka Undangan"}</span>
                <span aria-hidden="true">→</span>
              </button>
              <span className="mrm-open-hint">
                Ketuk segel lentera emas atau tombol di atas untuk membuka undangan khitanan
              </span>
            </div>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & PROFIL) & SECTION 3 (KELUARGA, AMPLOP & RSVP)
           ================================================================ */
        <main className="mrm-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`mrm-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Hero Welcome Header — Profil Ananda & Doa Pembuka (Required) */}
              <header className="mrm-hero-banner">
                <div className="mrm-hero-arch-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={childPhoto || "/images/marrakech-mosaic-medallion.jpg"}
                    alt={childPhoto ? `Potret ${namaAnak}` : "Diorama 3D Halaman Riad & Lentera Maroko"}
                    className="mrm-hero-arch-img"
                  />
                </div>
                <span className="mrm-kicker">{judulSampul}</span>
                <p className="mrm-arabic-blessing" lang="ar" dir="rtl">
                  بَارَكَ اللَّهُ فِيكُمْ
                </p>
                <p className="mrm-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="mrm-opening-copy">
                  Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan{" "}
                  <strong>{labelAcara.toLowerCase()}</strong> putra kami tercinta:
                </p>

                <h1 className="mrm-hero-title">{namaAnak}</h1>
                <div className="mrm-hero-parents">Putra dari {namaOrangTua}</div>
                <MarrakechZelligeDividerSvg className="mrm-deco-divider" />

                {/* Hitung Mundur Menuju Hari Acara (Required) */}
                <div className="mrm-countdown-grid" aria-label="Hitung mundur hari acara">
                  <div className="mrm-countdown-box">
                    <span className="mrm-countdown-num">{countdown.days}</span>
                    <span className="mrm-countdown-lbl">Hari</span>
                  </div>
                  <div className="mrm-countdown-box">
                    <span className="mrm-countdown-num">{countdown.hours}</span>
                    <span className="mrm-countdown-lbl">Jam</span>
                  </div>
                  <div className="mrm-countdown-box">
                    <span className="mrm-countdown-num">{countdown.mins}</span>
                    <span className="mrm-countdown-lbl">Menit</span>
                  </div>
                  <div className="mrm-countdown-box">
                    <span className="mrm-countdown-num">{countdown.secs}</span>
                    <span className="mrm-countdown-lbl">Detik</span>
                  </div>
                </div>
              </header>

              {/* Detail Acara & Lokasi (Required — format lengkap Khitanan + Custom Zellige Medallion Icons!) */}
              <section className="mrm-block">
                <div className="mrm-section-head">
                  <span className="mrm-kicker">{tempatSingkat}</span>
                  <h2 className="mrm-section-title">Waktu &amp; Lokasi Acara</h2>
                  <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                </div>

                <div className="mrm-event-grid">
                  <div className="mrm-info-list">
                    <div className="mrm-info-row">
                      <span className="mrm-info-dot" aria-hidden="true">
                        <MarrakechDateIconSvg className="mrm-info-svg" />
                      </span>
                      <div>
                        <span className="mrm-info-label">Hari &amp; Tanggal</span>
                        <span className="mrm-info-val">
                          {hariAcara}, {tanggalAcara}
                        </span>
                      </div>
                    </div>
                    <div className="mrm-info-row">
                      <span className="mrm-info-dot" aria-hidden="true">
                        <MarrakechTimeIconSvg className="mrm-info-svg" />
                      </span>
                      <div>
                        <span className="mrm-info-label">Waktu Pelaksanaan</span>
                        <span className="mrm-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="mrm-info-row">
                      <span className="mrm-info-dot" aria-hidden="true">
                        <MarrakechLocationIconSvg className="mrm-info-svg" />
                      </span>
                      <div>
                        <span className="mrm-info-label">Tempat Acara</span>
                        <span className="mrm-info-val">{lokasi}</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="mrm-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="mrm-cal-month">{calendarData.monthYear}</div>
                    <div className="mrm-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="mrm-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`mrm-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mrm-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="mrm-btn-primary"
                  >
                    <span>Lihat Lokasi di Google Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="mrm-btn-secondary"
                  >
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {/* INFO HIBURAN (Recommended Default ON) */}
              {showHiburan && hiburan ? (
                <section className="mrm-block mrm-hiburan-box">
                  <span className="mrm-kicker">Hiburan Acara</span>
                  <div className="mrm-hiburan-name">&ldquo; {hiburan} &rdquo;</div>
                </section>
              ) : null}

              {/* GALERI FOTO ANANDA & KELUARGA (Optional — tampil otomatis bila aktif) */}
              {showGallery ? (
                <MarrakechMosaicGallery
                  spec={gridSpec}
                  items={galleryItems}
                  previewMode={previewMode}
                />
              ) : null}

              {/* RUNDOWN ACARA (Optional — tampil otomatis bila aktif) */}
              {showRundown ? (
                <section className="mrm-block">
                  <div className="mrm-section-head">
                    <span className="mrm-kicker">Rangkaian Acara Syukuran</span>
                    <h2 className="mrm-section-title">Susunan Acara</h2>
                    <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                  </div>
                  <div className="mrm-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="mrm-rundown-item">
                        {item.time ? <span className="mrm-rundown-time">{item.time} WIB</span> : null}
                        <div className="mrm-rundown-title">{item.title}</div>
                        {item.desc ? <p className="mrm-rundown-desc">{item.desc}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* DRESSCODE TAMU (Optional — tampil otomatis bila aktif) */}
              {showDresscode ? (
                <section className="mrm-block">
                  <div className="mrm-section-head">
                    <span className="mrm-kicker">Nuansa Busana Tamu</span>
                    <h2 className="mrm-section-title">Dresscode</h2>
                    <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                  </div>
                  <div className="mrm-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="mrm-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="mrm-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* Penutup Salam & Kami yang Berbahagia (Required) */}
              <section className="mrm-block mrm-hosts-closing">
                <p className="mrm-honor-copy">{footerText}</p>
                <p className="mrm-salam" style={{ marginTop: 10 }}>
                  Wassalamu&apos;alaikum Wr. Wb.
                </p>
                <div className="mrm-hosts-grid">
                  {hostList.map((host, idx) => (
                    <div key={idx} className="mrm-host-card">
                      <strong className="mrm-host-name">{host.nama}</strong>
                      {host.keterangan ? (
                        <span className="mrm-host-desc">{host.keterangan}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="mrm-sekeluarga">{sekeluarga}</div>
              </section>

              <div className="mrm-nav-row">
                <button
                  type="button"
                  className="mrm-nav-btn"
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
              className={`mrm-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Keluarga & Turut Mengundang + Kutipan Ayat / Doa */}
              <section className="mrm-block" style={{ marginTop: 0 }}>
                <div className="mrm-section-head">
                  <span className="mrm-kicker">Keluarga Besar &amp; Doa Restu</span>
                  <h2 className="mrm-section-title">
                    {showTurutMengundang ? "Turut Mengundang & Keluarga" : "Kami yang Berbahagia"}
                  </h2>
                  <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                </div>

                <div className={`mrm-family-cols${showTurutMengundang ? "" : " is-single"}`}>
                  {showTurutMengundang ? (
                    <div className="mrm-turut-card">
                      <h3 className="mrm-sub-heading">Turut Mengundang</h3>
                      <ol className="mrm-turut-ol">
                        {turutList.map((item, idx) => (
                          <li key={idx}>
                            {item.startsWith(`${idx + 1}.`) ? item : `${idx + 1}. ${item}`}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}

                  <div className="mrm-berbahagia-card">
                    <h3 className="mrm-sub-heading">Kami yang Berbahagia</h3>
                    <div className="mrm-berbahagia-list">
                      {hostList.map((host, idx) => (
                        <div key={idx} className="mrm-berbahagia-item">
                          <strong>{host.nama}</strong>
                          {host.keterangan ? <p>{host.keterangan}</p> : null}
                        </div>
                      ))}
                    </div>
                    <div className="mrm-family-rule" />
                    <p className="mrm-family-address">{alamatKeluarga}</p>
                  </div>
                </div>

                <blockquote className="mrm-verse">&ldquo; {ayat} &rdquo;</blockquote>
              </section>

              {/* Amplop Digital (Recommended Default ON, toggleable) */}
              {showAmplop ? (
                <section className="mrm-block">
                  <div className="mrm-section-head">
                    <span className="mrm-kicker">Tanda Kasih &amp; Doa</span>
                    <h2 className="mrm-section-title">Amplop Digital</h2>
                    <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                  </div>
                  <div className="mrm-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="mrm-account-card">
                          <div>
                            <div className="mrm-account-bank">{acc.label}</div>
                            <div className="mrm-account-no">{acc.no}</div>
                            <div className="mrm-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`mrm-copy-btn${isCopied ? " is-copied" : ""}`}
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
              <section className="mrm-rsvp-section">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/marrakech-mosaic-wax-seal.png"
                  alt="Segel Lilin Lentera Maroko Emas"
                  className="mrm-rsvp-seal"
                />
                <div className="mrm-section-head">
                  <span className="mrm-kicker">Barakallahu Fiikum · Konfirmasi Kehadiran</span>
                  <h2 className="mrm-section-title">Doa &amp; RSVP</h2>
                  <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="mrm-rsvp-done">
                    <h4>Jazakumullahu Khairan, {rsvpName || guestName}</h4>
                    <p>
                      Terima kasih atas konfirmasi kehadiran serta untaian doa restu yang tulus untuk{" "}
                      <strong>{namaAnak}</strong>. Semoga Allah SWT melimpahkan keberkahan bagi Anda sekeluarga.
                    </p>
                  </div>
                ) : (
                  <form className="mrm-form" onSubmit={handleRsvpSubmit}>
                    <div className="mrm-field">
                      <label htmlFor="mrm-rsvp-name" className="mrm-field-label">
                        Nama Lengkap
                      </label>
                      <input
                        id="mrm-rsvp-name"
                        type="text"
                        className="mrm-input"
                        placeholder="Tuliskan nama lengkap Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mrm-field">
                      <span className="mrm-field-label">Konfirmasi Kehadiran</span>
                      <div className="mrm-attend-row">
                        <button
                          type="button"
                          className={`mrm-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          className={`mrm-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="mrm-field">
                      <label htmlFor="mrm-rsvp-msg" className="mrm-field-label">
                        Ucapan &amp; Doa untuk {namaAnak.split(" ")[0] || "Ananda"}
                      </label>
                      <textarea
                        id="mrm-rsvp-msg"
                        rows={3}
                        className="mrm-textarea"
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
                      className="mrm-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Doa & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="mrm-nav-row">
                <button
                  type="button"
                  className="mrm-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Acara &amp; Profil</span>
                </button>
              </div>

              <footer className="mrm-closing">
                <p className="mrm-closing-text">
                  Terima kasih atas do&apos;a restu Bapak/Ibu/Saudara/i
                </p>
                <div className="mrm-closing-host">
                  {namaOrangTua} · {sekeluarga}
                </div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="mrm-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`mrm-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Acara &amp; Profil
            </button>
            <button
              type="button"
              className={`mrm-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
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
