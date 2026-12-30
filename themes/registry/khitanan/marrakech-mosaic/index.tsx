"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingMarrakechMosaic } from "@/themes/shared/FallingMarrakechMosaic";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { MarrakechMosaicGallery } from "./MarrakechMosaicGallery";
import { MarrakechMosaicOverlay } from "./MarrakechMosaicOverlay";
import {
  MarrakechDateIconSvg,
  MarrakechLocationIconSvg,
  MarrakechTimeIconSvg,
  MarrakechZelligeCornerSvg,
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
    keterangan: "Bin Bpk. H. Malik Ibrahim (Alm.) — Ibu Hj. Salma\n(Menteng, Jakarta Pusat)",
  },
  {
    nama: "Ibu Yasmin Putri",
    keterangan: "Binti Bpk. H. Ridwan Kamil — Ibu Hj. Nabilah\n(Kemang, Jakarta Selatan)",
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
  const [openingActive, setOpeningActive] = useState(false);
  const [activeSection, setActiveSection] = useState<1 | 2>(previewSection === 3 ? 2 : 1);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // RSVP state — strictly 2 options: "hadir" | "tidak"
  const [rsvpName, setRsvpName] = useState(guestName !== "Tamu Undangan" ? guestName : "");
  const [rsvpStatus, setRsvpStatus] = useState<"hadir" | "tidak">("hadir");
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const [countdown, setCountdown] = useState({
    days: "00",
    hours: "00",
    mins: "00",
    secs: "00",
  });

  const mainStageRef = useRef<HTMLDivElement | null>(null);
  const timerRefs = useRef<number[]>([]);

  // Sync admin previewMode section switcher cleanly
  useEffect(() => {
    if (!previewMode || !previewSection) return;
    const tid = window.setTimeout(() => {
      if (previewSection === 1) {
        setIsOpen(false);
        setActiveSection(1);
      } else {
        setIsOpen(true);
        setActiveSection(previewSection === 3 ? 2 : 1);
      }
    }, 0);
    return () => window.clearTimeout(tid);
  }, [previewMode, previewSection]);

  const effectiveIsOpen = previewMode && previewSection ? previewSection > 1 : isOpen;
  const effectiveSection: 1 | 2 =
    previewMode && previewSection ? (previewSection === 3 ? 2 : 1) : activeSection;

  // Khitanan Feature Flags
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "khitanan") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "editorial" || dj.layout_id === "galeri"
      ? dj.layout_id
      : "galeri";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  const showCountdown = isOn("countdown", true);
  const showGallery = gridSpec.galleryVariant !== "none" && isOn("galeri", true);
  const showRundown = isOn("rundown", true);
  const showDresscode = isOn("dresscode", true);
  const showHiburan = isOn("hiburan", true);
  const showTurutMengundang = isOn("turut_mengundang", true);
  const showAmplop = isOn("amplop", true);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;

  // Content fields (preserving Marrakech Mosaic defaults)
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
    Array.isArray(data?.orang_berbahagia) && data.orang_berbahagia.some((p) => p?.nama?.trim())
      ? data.orang_berbahagia.filter((p) => p?.nama?.trim())
      : DEFAULT_HOSTS;

  const turutList =
    Array.isArray(data?.turut_mengundang) && data.turut_mengundang.some((t) => Boolean(t && t.trim()))
      ? data.turut_mengundang.filter((t) => Boolean(t && t.trim()))
      : DEFAULT_TURUT_MENGUNDANG;

  const accounts: AccountItem[] =
    Array.isArray(data?.rekening) && data.rekening.length > 0 ? data.rekening : DEFAULT_ACCOUNTS;

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (
    dj.dresscode_note || "Busana Muslim Ceria & Rapi — Pirus Zellige, Aprikot, Safron, atau Krem Pasir"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const childPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "RIAD MARRAKECH");

  const musicSrc = typeof dj.musik_url === "string" ? dj.musik_url.trim() : "";
  const musicTitle =
    typeof dj.musik_judul === "string" && dj.musik_judul.trim()
      ? dj.musik_judul.trim()
      : "Gambus Marrakech & Shalawat";
  const musicStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musicEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  // Countdown tick keyed strictly on primitive eventTargetMs
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({
        days: String(days).padStart(2, "0"),
        hours: String(hours).padStart(2, "0"),
        mins: String(mins).padStart(2, "0"),
        secs: String(secs).padStart(2, "0"),
      });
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

  // Scroll-motion observer with 2-frame settle so both Section 1 & Section 2 reveal cleanly
  useEffect(() => {
    if (!effectiveIsOpen) return;
    const container = mainStageRef.current;
    if (!container) return;

    const targets = Array.from(container.querySelectorAll<HTMLElement>("[data-mrm-reveal]"));
    if (targets.length === 0) return;

    if (previewMode) {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    targets.forEach((el) => el.classList.remove("is-revealed"));

    let observer: IntersectionObserver | null = null;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-revealed");
                observer?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
        );
        targets.forEach((el) => observer?.observe(el));
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      observer?.disconnect();
    };
  }, [effectiveIsOpen, effectiveSection, previewMode]);

  const handleOpenPortal = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (openingActive || effectiveIsOpen) return;
    setOpeningActive(true);
  };

  const handleDoorsPeak = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    setIsOpen(true);
  };

  const handleDoorsComplete = () => {
    setOpeningActive(false);
  };

  const handleSwitchSection = (target: 1 | 2) => {
    if (previewMode) {
      onPreviewSectionChange?.(target === 2 ? 3 : 2);
      return;
    }
    if (target === effectiveSection) return;
    // Instant scroll reset BEFORE switching section so Section 2 reveals cleanly from top to bottom
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    setActiveSection(target);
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

  const buildGoogleCalendarUrl = () => {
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
          hadir: rsvpStatus === "hadir" ? "Hadir" : "Berhalangan",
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

  return (
    <div className={`mrm-root${previewMode ? " is-preview" : ""}`}>
      {/* Preserved Full-Bleed Sunlit Zellige & Moroccan Riad Desktop Backdrop */}
      <div className="mrm-backdrop" aria-hidden="true" />

      {/* Desktop Flanking Hanging Moroccan Stained-Glass Lanterns */}
      <div className="mrm-riad-flanks" aria-hidden="true">
        <div className="mrm-flank-lantern is-left">
          <div className="mrm-flank-halo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/marrakech-mosaic/mm-stained-lantern.png"
            alt=""
            className="mrm-flank-img"
          />
        </div>
        <div className="mrm-flank-lantern is-right">
          <div className="mrm-flank-halo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/marrakech-mosaic/mm-stained-lantern.png"
            alt=""
            className="mrm-flank-img"
          />
        </div>
      </div>

      {/* Preserved Ambient Falling Zellige Stars & Saffron Motes */}
      <FallingMarrakechMosaic />

      {/* Signature 7-Asset Opening Overlay: Stained-Glass Prism & Moorish Keyhole Glide */}
      <MarrakechMosaicOverlay
        active={openingActive}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {/* Conditional Audio Player */}
      {showMusik && musicSrc && !previewMode && (effectiveIsOpen || openingActive) ? (
        <MusicPlayer
          src={musicSrc}
          title={musicTitle}
          startTime={musicStart}
          endTime={musicEnd}
        />
      ) : null}

      {/* =====================================================================
          1-SCREEN LIVING BLESSING PORTAL COVER (Moorish Keyhole & Zellige Riad)
          ===================================================================== */}
      {!effectiveIsOpen ? (
        <section className="mrm-cover-shell" aria-label="Sampul Undangan Marrakech Mosaic">
          <div className="mrm-cover-stage">
            {/* Layer 1: Sunlit Marrakech Riad Courtyard & Zellige Reflecting Pool */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/marrakech-mosaic/mm-riad-world.jpg"
              alt="Pelataran Riad Marrakech & Kolam Mozaik Zellige"
              className="mrm-cover-world-bg"
            />
            <div className="mrm-cover-world-scrim" aria-hidden="true" />

            {/* Layer 2: Carved Tadelakt & Zellige Moorish Horseshoe Keyhole Portal */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/marrakech-mosaic/mm-keyhole-portal.png"
              alt=""
              aria-hidden="true"
              className="mrm-cover-portal-arch"
            />

            {/* Layer 3: Gently Swinging Stained-Glass Moroccan Lantern at Arch Apex */}
            <div className="mrm-cover-lantern-anchor" aria-hidden="true">
              <div className="mrm-cover-lantern-glow" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/marrakech-mosaic/mm-stained-lantern.png"
                alt=""
                className="mrm-cover-lantern-img"
              />
            </div>

            {/* Layer 4: Foreground Left (Kumquat Orange Tree) & Right (Moroccan Mint Tea Tray) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/marrakech-mosaic/mm-orange-tree-left.png"
              alt=""
              aria-hidden="true"
              className="mrm-cover-prop-left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/marrakech-mosaic/mm-tea-tray-right.png"
              alt=""
              aria-hidden="true"
              className="mrm-cover-prop-right"
            />

            {/* Layer 5: Central Sandy-Ivory & Zellige Keyhole Invitation Card */}
            <div className="mrm-cover-content">
              <div className="mrm-cover-card">
                <span className="mrm-cover-bismillah" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </span>
                <span className="mrm-cover-kicker">{judulSampul}</span>

                <h1 className="mrm-cover-child-name">{namaAnak}</h1>
                <p className="mrm-cover-parents">Putra dari {namaOrangTua}</p>

                <MarrakechZelligeDividerSvg className="mrm-cover-divider" />

                <div className="mrm-cover-schedule">
                  <span className="mrm-cover-date">{dateDisplay}</span>
                  <span className="mrm-cover-time">{timeDisplay}</span>
                </div>

                <div className="mrm-cover-guest-box">
                  <span className="mrm-cover-guest-label">Kepada Yth. Bapak/Ibu/Saudara/i</span>
                  <strong className="mrm-cover-guest-name">{guestName}</strong>
                </div>

                <button
                  type="button"
                  className="mrm-open-btn"
                  onClick={handleOpenPortal}
                  disabled={openingActive}
                >
                  <span className="mrm-open-btn-star" aria-hidden="true">
                    ✦
                  </span>
                  <span>Buka Undangan</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* ===================================================================
           OPENED INVITATION STAGE (2 CONSISTENT KHITANAN SECTIONS)
           =================================================================== */
        <main className="mrm-main-wrap" ref={mainStageRef}>
          {effectiveSection === 1 ? (
            /* ---------------------------------------------------------------
               SECTION 1: DETAIL KHITANAN
               --------------------------------------------------------------- */
            <article key="mrm-sec-1" className="mrm-sheet">
              {/* 1. Sunlit Moroccan Riad Hero Banner */}
              <header className="mrm-hero-vista" data-mrm-reveal="fade-up">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/marrakech-mosaic/mm-riad-world.jpg"
                  alt="Pelataran Riad Maroko & Kolam Mozaik Zellige"
                  className="mrm-hero-vista-bg"
                />
                <div className="mrm-hero-vista-overlay" />

                {/* Swinging Moroccan Stained-Glass Lantern suspended at top center */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/marrakech-mosaic/mm-stained-lantern.png"
                  alt=""
                  aria-hidden="true"
                  className="mrm-hero-lantern"
                />

                <div className="mrm-hero-vista-inner">
                  <span className="mrm-hero-region-pill">{locationBadge}</span>
                  <span className="mrm-hero-kicker">{judulSampul}</span>
                  <h1 className="mrm-hero-name">{namaAnak}</h1>
                  <p className="mrm-hero-date-line">
                    {dateDisplay} · {timeDisplay}
                  </p>
                </div>
              </header>

              {/* 2. Salam Pembuka, Profil Putra Khitan & Doa */}
              <section className="mrm-block mrm-profile-section" data-mrm-reveal="fade-up">
                <MarrakechZelligeCornerSvg className="mrm-corner is-tl" />
                <MarrakechZelligeCornerSvg className="mrm-corner is-tr" />

                <p className="mrm-bismillah-ar" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </p>
                <p className="mrm-salam">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                <p className="mrm-intro-copy">
                  Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i
                  untuk menghadiri acara {labelAcara} putra tercinta kami:
                </p>

                {/* Moorish Keyhole Portrait Medallion */}
                <div className="mrm-child-portrait-wrap">
                  <div className="mrm-child-arch-frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={childPhoto || "/images/marrakech-mosaic/mm-riad-world.jpg"}
                      alt={`Potret ${namaAnak}`}
                      className="mrm-child-photo"
                    />
                  </div>
                  <VellumMarrakechBarakallahuBandSvg className="mrm-barakallahu-band" />
                </div>

                <h2 className="mrm-child-full-name">{namaAnak}</h2>
                <p className="mrm-child-son-of">Putra tercinta dari</p>
                <p className="mrm-child-parents">{namaOrangTua}</p>

                <blockquote className="mrm-verse">&ldquo;{ayat}&rdquo;</blockquote>
              </section>

              {/* 3. Ceremonial Zellige Mosaic Tabletop Bridge Card (Asset 6) */}
              <section className="mrm-ledge-bridge" data-mrm-reveal="zoom-in">
                <div className="mrm-ledge-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/marrakech-mosaic/mm-zellige-ledge.jpg"
                    alt="Meja Mozaik Zellige, Tasbih Amber & Jeruk Kumquat"
                    className="mrm-ledge-img"
                  />
                  <div className="mrm-ledge-scrim" />
                  <div className="mrm-ledge-caption">
                    <span className="mrm-ledge-kicker">Doa &amp; Harapan Keluarga</span>
                    <h3 className="mrm-ledge-title">Barakallahu Fiikum</h3>
                    <p className="mrm-ledge-text">
                      Semoga ananda tumbuh menjadi anak yang sholeh, ceria, berbakti kepada kedua
                      orang tua, dan senantiasa dalam lindungan Allah SWT.
                    </p>
                  </div>
                </div>
              </section>

              {/* 4. Countdown, Detail Waktu/Tempat & Mini Calendar */}
              <section className="mrm-block" data-mrm-reveal="fade-up">
                <div className="mrm-section-head">
                  <span className="mrm-kicker">Waktu &amp; Tempat Pelaksanaan</span>
                  <h2 className="mrm-section-title">Rangkaian Walimatul Khitan</h2>
                  <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                </div>

                {showCountdown ? (
                  <div className="mrm-countdown-grid" aria-label="Hitung mundur acara">
                    <div className="mrm-count-card">
                      <strong>{countdown.days}</strong>
                      <span>Hari</span>
                    </div>
                    <div className="mrm-count-card">
                      <strong>{countdown.hours}</strong>
                      <span>Jam</span>
                    </div>
                    <div className="mrm-count-card">
                      <strong>{countdown.mins}</strong>
                      <span>Menit</span>
                    </div>
                    <div className="mrm-count-card">
                      <strong>{countdown.secs}</strong>
                      <span>Detik</span>
                    </div>
                  </div>
                ) : null}

                <div className="mrm-event-grid">
                  <div className="mrm-info-list">
                    <div className="mrm-info-row">
                      <span className="mrm-info-dot">
                        <MarrakechDateIconSvg className="mrm-info-svg" />
                      </span>
                      <div>
                        <span className="mrm-info-label">Hari &amp; Tanggal</span>
                        <span className="mrm-info-val">{dateDisplay}</span>
                      </div>
                    </div>

                    <div className="mrm-info-row">
                      <span className="mrm-info-dot">
                        <MarrakechTimeIconSvg className="mrm-info-svg" />
                      </span>
                      <div>
                        <span className="mrm-info-label">Waktu Pelaksanaan</span>
                        <span className="mrm-info-val">{timeDisplay}</span>
                      </div>
                    </div>

                    <div className="mrm-info-row">
                      <span className="mrm-info-dot">
                        <MarrakechLocationIconSvg className="mrm-info-svg" />
                      </span>
                      <div>
                        <span className="mrm-info-label">Lokasi Acara</span>
                        <span className="mrm-info-val">{lokasi}</span>
                      </div>
                    </div>
                  </div>

                  {/* Vibrant Zellige Teal & Tangerine Mini Calendar */}
                  <div className="mrm-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="mrm-cal-month">{calendarData.monthYear}</div>
                    <div className="mrm-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, idx) => (
                        <span key={idx} className="mrm-cal-dow">
                          {d}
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
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mrm-btn-primary"
                  >
                    <span>Petunjuk Lokasi</span>
                  </a>
                  <a
                    href={buildGoogleCalendarUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mrm-btn-secondary"
                  >
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {/* 5. Panggung Walimah Riad Showcase (Asset 7) & Hiburan */}
              <section className="mrm-banquet-showcase" data-mrm-reveal="zoom-in">
                <div className="mrm-banquet-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/marrakech-mosaic/mm-walimah-banquet.jpg"
                    alt="Panggung Perjamuan Walimatul Khitan Riad Maroko"
                    className="mrm-banquet-img"
                  />
                  <div className="mrm-banquet-gradient" />
                  <div className="mrm-banquet-overlay">
                    <span className="mrm-banquet-kicker">Panggung Walimah &amp; Ramah Tamah</span>
                    <h3 className="mrm-banquet-title">{tempatSingkat}</h3>
                    {showHiburan && hiburan ? (
                      <p className="mrm-banquet-hiburan">Hiburan: {hiburan}</p>
                    ) : null}
                  </div>
                </div>
              </section>

              {/* 6. Galeri Foto Keluarga (Optional) */}
              {showGallery ? (
                <div data-mrm-reveal="fade-up">
                  <MarrakechMosaicGallery
                    spec={gridSpec}
                    items={galleryItems}
                    previewMode={previewMode}
                  />
                </div>
              ) : null}

              {/* 7. Rundown Acara (Optional) */}
              {showRundown ? (
                <section className="mrm-block" data-mrm-reveal="fade-up">
                  <div className="mrm-section-head">
                    <span className="mrm-kicker">Rangkaian Acara Syukuran</span>
                    <h2 className="mrm-section-title">Susunan Acara</h2>
                    <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                  </div>
                  <div className="mrm-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="mrm-rundown-item">
                        {item.time ? (
                          <span className="mrm-rundown-time">{item.time} WIB</span>
                        ) : null}
                        <div className="mrm-rundown-title">{item.title}</div>
                        {item.desc ? <p className="mrm-rundown-desc">{item.desc}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* 8. Dresscode Tamu (Optional) */}
              {showDresscode ? (
                <section className="mrm-block mrm-dress-section" data-mrm-reveal="fade-up">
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

              {/* CTA Switch to Section 2 */}
              <div className="mrm-nav-row" data-mrm-reveal="fade-up">
                <button
                  type="button"
                  className="mrm-nav-btn"
                  onClick={() => handleSwitchSection(2)}
                >
                  <span>Tanda Kasih &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ---------------------------------------------------------------
               SECTION 2: TURUT MENGUNDANG (TOP) -> AMPLOP -> RSVP -> YANG BERBAHAGIA -> GRAND CLOSING
               --------------------------------------------------------------- */
            <article key="mrm-sec-2" className="mrm-sheet">
              {/* 1. Turut Mengundang — STRICTLY AT TOP OF SECTION 2 */}
              {showTurutMengundang ? (
                <section className="mrm-block mrm-turut-top" data-mrm-reveal="fade-up">
                  <MarrakechZelligeCornerSvg className="mrm-corner is-tl" />
                  <MarrakechZelligeCornerSvg className="mrm-corner is-tr" />
                  <div className="mrm-section-head">
                    <span className="mrm-kicker">Tamu Khusus &amp; Keluarga Besar</span>
                    <h2 className="mrm-section-title">Turut Mengundang</h2>
                    <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                  </div>
                  <div className="mrm-turut-card">
                    <ol className="mrm-turut-ol">
                      {turutList.map((item, idx) => (
                        <li key={idx}>
                          {item.startsWith(`${idx + 1}.`) ? item : `${idx + 1}. ${item}`}
                        </li>
                      ))}
                    </ol>
                  </div>
                </section>
              ) : null}

              {/* 2. Amplop Digital / Tanda Kasih */}
              {showAmplop ? (
                <section className="mrm-block" data-mrm-reveal="fade-up">
                  <div className="mrm-section-head">
                    <span className="mrm-kicker">Tanda Kasih &amp; Doa</span>
                    <h2 className="mrm-section-title">Amplop Digital</h2>
                    <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                  </div>
                  <p className="mrm-amplop-intro">
                    Doa restu Bapak/Ibu/Saudara/i merupakan karunia terindah bagi kami. Apabila
                    berkenan menyampaikan tanda kasih untuk ananda, dapat melalui rekening berikut:
                  </p>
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

              {/* 3. Doa Restu & Konfirmasi Kehadiran (Strictly 2 Options: Hadir / Tidak Hadir, NO Dummy Wishes) */}
              <section className="mrm-block mrm-rsvp-section" data-mrm-reveal="fade-up">
                <div className="mrm-section-head">
                  <span className="mrm-kicker">Konfirmasi Kehadiran &amp; Doa Restu</span>
                  <h2 className="mrm-section-title">Doa Restu &amp; RSVP</h2>
                  <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="mrm-rsvp-done">
                    <h4>Jazakumullahu Khairan, {rsvpName || guestName}</h4>
                    <p>
                      Terima kasih atas konfirmasi kehadiran serta untaian doa restu untuk{" "}
                      <strong>{namaAnak}</strong>. Semoga Allah SWT melimpahkan keberkahan bagi
                      Anda sekeluarga.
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
                          className={`mrm-attend-btn${rsvpStatus === "hadir" ? " is-active" : ""}`}
                          onClick={() => setRsvpStatus("hadir")}
                        >
                          Hadir
                        </button>
                        <button
                          type="button"
                          className={`mrm-attend-btn${rsvpStatus === "tidak" ? " is-active" : ""}`}
                          onClick={() => setRsvpStatus("tidak")}
                        >
                          Tidak Hadir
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

                    {rsvpError ? <p className="mrm-rsvp-error">{rsvpError}</p> : null}

                    <button type="submit" className="mrm-submit-btn" disabled={rsvpSubmitting}>
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Doa & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              {/* 4. Yang Berbahagia (Orang Tua & Keluarga) */}
              <section className="mrm-block mrm-berbahagia-section" data-mrm-reveal="fade-up">
                <div className="mrm-section-head">
                  <span className="mrm-kicker">Keluarga Tuan Rumah</span>
                  <h2 className="mrm-section-title">Yang Berbahagia</h2>
                  <MarrakechZelligeDividerSvg className="mrm-deco-divider" />
                </div>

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

                <div className="mrm-family-rule" />
                <p className="mrm-family-address">{alamatKeluarga}</p>
                <div className="mrm-sekeluarga">{sekeluarga}</div>
              </section>

              {/* 5. Grand Closing Vista with Moroccan Riad Courtyard & Foreground Props */}
              <footer className="mrm-grand-closing" data-mrm-reveal="zoom-in">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/marrakech-mosaic/mm-riad-world.jpg"
                  alt=""
                  aria-hidden="true"
                  className="mrm-closing-bg"
                />
                <div className="mrm-closing-scrim" aria-hidden="true" />

                {/* Foreground Orange Tree & Moroccan Mint Tea Accents */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/marrakech-mosaic/mm-orange-tree-left.png"
                  alt=""
                  aria-hidden="true"
                  className="mrm-closing-prop-left"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/marrakech-mosaic/mm-tea-tray-right.png"
                  alt=""
                  aria-hidden="true"
                  className="mrm-closing-prop-right"
                />

                <div className="mrm-closing-inner">
                  <VellumMarrakechBarakallahuBandSvg className="mrm-closing-band-svg" />
                  <p className="mrm-closing-lead">{footerText}</p>
                  <p className="mrm-closing-salam">Wassalamu&apos;alaikum Wr. Wb.</p>
                  <div className="mrm-closing-sign">{namaAnak}</div>
                  <div className="mrm-closing-host">
                    {namaOrangTua} · {sekeluarga}
                  </div>
                </div>
              </footer>

              <div className="mrm-nav-row" data-mrm-reveal="fade-up">
                <button
                  type="button"
                  className="mrm-nav-btn is-secondary"
                  onClick={() => handleSwitchSection(1)}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Detail Khitanan</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Section Pill Bar (NO Auto Scroll Badge, NO Back-to-Cover) */}
          <nav className="mrm-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              className={`mrm-nav-tab${effectiveSection === 1 ? " is-active" : ""}`}
              onClick={() => handleSwitchSection(1)}
            >
              Detail Khitanan
            </button>
            <button
              type="button"
              className={`mrm-nav-tab${effectiveSection === 2 ? " is-active" : ""}`}
              onClick={() => handleSwitchSection(2)}
            >
              Tanda Kasih &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
