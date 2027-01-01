"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingSkywardBrass } from "@/themes/shared/FallingSkywardBrass";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { SkywardBrassGallery } from "./SkywardBrassGallery";
import { SkywardCompassOverlay } from "./SkywardCompassOverlay";
import {
  SkywardCompassDividerSvg,
  SkywardCornerRivetSvg,
  SkywardDateIconSvg,
  SkywardLocationIconSvg,
  SkywardTimeIconSvg,
  VellumBiplaneCompassBandSvg,
} from "./SkywardOrnamentsSvg";
import "./skyward-brass.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "5210 8842 19", name: "Bpk. Dimas Pratama" },
  { id: "bsi", type: "bank", label: "BSI", no: "7194 3305 62", name: "Ibu Clara Wijaya" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#547189", "#8A5A3B", "#B0853B", "#F7F3EA", "#C9B99B"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.00",
    title: "Boarding Tamu, Pembacaan Ayat Suci & Doa Syukur",
    desc: "Penyambutan sanak saudara dan kerabat di pavilion disertai lantunan doa keselamatan.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Doa Restu Keluarga",
    desc: "Memohon keberkahan agar ananda tumbuh menjadi putra yang sholeh, tangguh, dan berakhlak mulia.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Hiburan & Dokumentasi Keluarga",
    desc: "Santap siang bersama keluarga besar serta sesi foto kenangan bersama ananda.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. Dimas Pratama",
    keterangan: "Bin Bpk. H. Santoso Pradipta (Alm.) — Ibu Hj. Kartini\n(Kemang, Jakarta Selatan)",
  },
  {
    nama: "Ibu Clara Wijaya",
    keterangan: "Binti Bpk. Ir. Hendro Wijaya — Ibu Melati Kusuma\n(Pondok Indah, Jakarta Selatan)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Santoso Pradipta (Alm.) — Jakarta",
  "Keluarga Besar Bpk. Ir. Hendro Wijaya — Surabaya",
  "Ust. H. Luthfi Hakim, Lc. — Pimpinan Majelis Syukur",
  "Segenap Sahabat & Rekan Kerja Keluarga",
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

export default function SkywardBrassTheme({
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

  // Content fields (preserving Skyward & Brass defaults)
  const judulSampul = (dj.judul_sampul || "WALIMATUL KHITAN").trim();
  const labelAcara = (dj.label_acara || "Walimatul Khitan").replace(/:$/, "").trim();
  const namaAnak = (data?.nama_anak || "Kaisar Alvaro Pradipta").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. Dimas Pratama & Ibu Clara Wijaya").trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const eventYear = eventDateObj.getFullYear();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "The Hangar Garden Pavilion, Jakarta").trim();
  const lokasi = (
    data?.lokasi || "The Hangar Garden Pavilion, Jl. Kemang Raya No. 45, Jakarta Selatan"
  ).trim();
  const dynamicRegion = extractLocationRegion(dj.tempat_singkat, data?.lokasi, "SKYWARD");
  const mapsCoords = extractCoordsFromMapsUrl(data?.maps_url);
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Acoustic Classic & Hadroh Syukuran").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Kemang Raya No. 45, Kemang\nJakarta Selatan"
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
    dj.dresscode_note || "Busana Rapi & Klasik — Biru Langit Slate, Cokelat Cognac, Kuningan, atau Krem"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const childPhoto = (data?.foto_acara || coverPhoto || "").trim();

  const musicSrc = typeof dj.musik_url === "string" ? dj.musik_url.trim() : "";
  const musicTitle =
    typeof dj.musik_judul === "string" && dj.musik_judul.trim()
      ? dj.musik_judul.trim()
      : "Skyward Acoustic & Shalawat";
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

    const targets = Array.from(container.querySelectorAll<HTMLElement>("[data-swb-reveal]"));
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
    <div className={`swb-root${previewMode ? " is-preview" : ""}`}>
      {/* Preserved Full-Bleed Vintage Cognac Leather & Slate Sky Desktop Backdrop */}
      <div className="swb-backdrop" aria-hidden="true" />

      {/* Preserved Ambient Drifting Brass Compass Stars & Cloud Wisps */}
      <FallingSkywardBrass />

      {/* Signature 7-Asset Opening Overlay: Compass Lock & Biplane Skyward Takeoff */}
      <SkywardCompassOverlay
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
          1-SCREEN LIVING BLESSING PORTAL COVER (Riveted Brass Hangar & Biplane)
          ===================================================================== */}
      {!effectiveIsOpen ? (
        <section className="swb-cover-shell" aria-label="Sampul Undangan Skyward & Brass">
          <div className="swb-cover-stage">
            {/* Layer 1: Sunlit Mountain Clouds & Aviation Terrace World */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/skyward-brass/sb-skyward-world.jpg"
              alt="Cakrawala Awan Pagi & Teras Hanggar Klasik"
              className="swb-cover-world-bg"
            />
            <div className="swb-cover-world-scrim" aria-hidden="true" />

            {/* Layer 2: Riveted Antique Brass Truss & Cognac Leather Hangar Portal */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/skyward-brass/sb-hangar-portal.png"
              alt=""
              aria-hidden="true"
              className="swb-cover-portal-arch"
            />

            {/* Layer 3: Hero Soaring Classic Vintage Biplane inside Upper Arch */}
            <div className="swb-cover-biplane-anchor" aria-hidden="true">
              <div className="swb-cover-biplane-glow" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/skyward-brass/sb-vintage-biplane.png"
                alt=""
                className="swb-cover-biplane-img"
              />
            </div>

            {/* Layer 4: Foreground Left (Cognac Leather Trunks) & Right (Brass Globe & Compass) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/skyward-brass/sb-leather-trunk-left.png"
              alt=""
              aria-hidden="true"
              className="swb-cover-prop-left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/skyward-brass/sb-brass-globe-right.png"
              alt=""
              aria-hidden="true"
              className="swb-cover-prop-right"
            />

            {/* Layer 5: Vintage Parchment & Brass Flight Boarding Pass Invitation Card */}
            <div className="swb-cover-content">
              <div className="swb-cover-card">
                <div className="swb-cover-flight-meta">
                  <span>{dynamicRegion}</span>
                  <span aria-hidden="true">✈</span>
                  <span>EXPEDITION {eventYear}</span>
                </div>

                <span className="swb-cover-bismillah" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </span>
                <span className="swb-cover-kicker">{judulSampul}</span>

                <h1 className="swb-cover-child-name">{namaAnak}</h1>
                <p className="swb-cover-parents">Putra dari {namaOrangTua}</p>

                <SkywardCompassDividerSvg className="swb-cover-divider" />

                <div className="swb-cover-schedule">
                  <span className="swb-cover-date">{dateDisplay}</span>
                  <span className="swb-cover-time">{timeDisplay}</span>
                </div>

                <div className="swb-cover-guest-box">
                  <span className="swb-cover-guest-label">Kepada Yth. Bapak/Ibu/Saudara/i</span>
                  <strong className="swb-cover-guest-name">{guestName}</strong>
                </div>

                <button
                  type="button"
                  className="swb-open-btn"
                  onClick={handleOpenPortal}
                  disabled={openingActive}
                >
                  <span className="swb-open-btn-icon" aria-hidden="true">
                    ✈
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
        <main className="swb-main-wrap" ref={mainStageRef}>
          {effectiveSection === 1 ? (
            /* ---------------------------------------------------------------
               SECTION 1: DETAIL KHITANAN
               --------------------------------------------------------------- */
            <article key="swb-sec-1" className="swb-sheet">
              {/* 1. Sunlit Skyward Horizon Hero Banner with Soaring Vintage Biplane */}
              <header className="swb-hero-vista" data-swb-reveal="fade-up">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/skyward-brass/sb-skyward-world.jpg"
                  alt="Cakrawala Awan Pagi & Teras Hanggar Klasik"
                  className="swb-hero-vista-bg"
                />
                <div className="swb-hero-vista-overlay" />

                {/* Hero Biplane soaring above the clouds */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/skyward-brass/sb-vintage-biplane.png"
                  alt=""
                  aria-hidden="true"
                  className="swb-hero-biplane"
                />

                <div className="swb-hero-vista-inner">
                  <span className="swb-hero-region-pill">
                    {dynamicRegion}
                    {mapsCoords ? ` · ${mapsCoords}` : ` · ${eventYear}`}
                  </span>
                  <span className="swb-hero-kicker">{judulSampul}</span>
                  <h1 className="swb-hero-name">{namaAnak}</h1>
                  <p className="swb-hero-date-line">
                    {dateDisplay} · {timeDisplay}
                  </p>
                </div>
              </header>

              {/* 2. Salam Pembuka, Profil Putra Khitan & Doa */}
              <section className="swb-block swb-profile-section" data-swb-reveal="fade-up">
                <SkywardCornerRivetSvg className="swb-corner is-tl" />
                <SkywardCornerRivetSvg className="swb-corner is-tr" />

                <p className="swb-bismillah-ar" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </p>
                <p className="swb-salam">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                <p className="swb-intro-copy">
                  Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i
                  untuk menghadiri acara {labelAcara} putra tercinta kami:
                </p>

                {/* Aviation Arch Portrait Frame */}
                <div className="swb-child-portrait-wrap">
                  <div className="swb-child-arch-frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={childPhoto || "/images/skyward-brass/sb-skyward-world.jpg"}
                      alt={`Potret ${namaAnak}`}
                      className="swb-child-photo"
                    />
                  </div>
                  <VellumBiplaneCompassBandSvg className="swb-compass-band" />
                </div>

                <h2 className="swb-child-full-name">{namaAnak}</h2>
                <p className="swb-child-son-of">Putra tercinta dari</p>
                <p className="swb-child-parents">{namaOrangTua}</p>

                <blockquote className="swb-verse">&ldquo;{ayat}&rdquo;</blockquote>
              </section>

              {/* 3. Ceremonial Navigator's Leather Desk Bridge Card (Asset 6) */}
              <section className="swb-ledge-bridge" data-swb-reveal="zoom-in">
                <div className="swb-ledge-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/skyward-brass/sb-navigator-ledge.jpg"
                    alt="Meja Kulit Navigator, Kompas Kuningan & Tasbih Kayu"
                    className="swb-ledge-img"
                  />
                  <div className="swb-ledge-scrim" />
                  <div className="swb-ledge-caption">
                    <span className="swb-ledge-kicker">Doa &amp; Harapan Orang Tua</span>
                    <h3 className="swb-ledge-title">Barakallahu Fiikum</h3>
                    <p className="swb-ledge-text">
                      Semoga ananda tumbuh menjadi anak yang sholeh, berani bermimpi setinggi
                      langit, berilmu luas, dan senantiasa berada dalam lindungan Allah SWT.
                    </p>
                  </div>
                </div>
              </section>

              {/* 4. Countdown, Detail Waktu/Tempat & Mini Calendar */}
              <section className="swb-block" data-swb-reveal="fade-up">
                <div className="swb-section-head">
                  <span className="swb-kicker">Jadwal Penerbangan &amp; Koordinat</span>
                  <h2 className="swb-section-title">Rangkaian Walimatul Khitan</h2>
                  <SkywardCompassDividerSvg className="swb-deco-divider" />
                </div>

                {showCountdown ? (
                  <div className="swb-countdown-grid" aria-label="Hitung mundur acara">
                    <div className="swb-count-card">
                      <strong>{countdown.days}</strong>
                      <span>Hari</span>
                    </div>
                    <div className="swb-count-card">
                      <strong>{countdown.hours}</strong>
                      <span>Jam</span>
                    </div>
                    <div className="swb-count-card">
                      <strong>{countdown.mins}</strong>
                      <span>Menit</span>
                    </div>
                    <div className="swb-count-card">
                      <strong>{countdown.secs}</strong>
                      <span>Detik</span>
                    </div>
                  </div>
                ) : null}

                <div className="swb-event-grid">
                  <div className="swb-info-list">
                    <div className="swb-info-row">
                      <span className="swb-info-dot">
                        <SkywardDateIconSvg className="swb-info-svg" />
                      </span>
                      <div>
                        <span className="swb-info-label">Hari &amp; Tanggal</span>
                        <span className="swb-info-val">{dateDisplay}</span>
                      </div>
                    </div>

                    <div className="swb-info-row">
                      <span className="swb-info-dot">
                        <SkywardTimeIconSvg className="swb-info-svg" />
                      </span>
                      <div>
                        <span className="swb-info-label">Waktu Pelaksanaan</span>
                        <span className="swb-info-val">{timeDisplay}</span>
                      </div>
                    </div>

                    <div className="swb-info-row">
                      <span className="swb-info-dot">
                        <SkywardLocationIconSvg className="swb-info-svg" />
                      </span>
                      <div>
                        <span className="swb-info-label">Lokasi Acara</span>
                        <span className="swb-info-val">{lokasi}</span>
                      </div>
                    </div>
                  </div>

                  {/* Slate-Blue & Burnished Brass Mini Calendar */}
                  <div className="swb-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="swb-cal-month">{calendarData.monthYear}</div>
                    <div className="swb-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, idx) => (
                        <span key={idx} className="swb-cal-dow">
                          {d}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`swb-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="swb-action-row">
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swb-btn-primary"
                  >
                    <span>Petunjuk Lokasi</span>
                  </a>
                  <a
                    href={buildGoogleCalendarUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swb-btn-secondary"
                  >
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {/* 5. Panggung Walimah Sky Conservatory Showcase (Asset 7) & Hiburan */}
              <section className="swb-banquet-showcase" data-swb-reveal="zoom-in">
                <div className="swb-banquet-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/skyward-brass/sb-walimah-banquet.jpg"
                    alt="Paviliun Hanggar Aviasi & Perjamuan Keluarga Langit Pagi"
                    className="swb-banquet-img"
                  />
                  <div className="swb-banquet-gradient" />
                  <div className="swb-banquet-overlay">
                    <span className="swb-banquet-kicker">Panggung Walimah &amp; Ramah Tamah</span>
                    <h3 className="swb-banquet-title">{tempatSingkat}</h3>
                    {showHiburan && hiburan ? (
                      <p className="swb-banquet-hiburan">Hiburan: {hiburan}</p>
                    ) : null}
                  </div>
                </div>
              </section>

              {/* 6. Galeri Foto Keluarga (Optional) */}
              {showGallery ? (
                <div data-swb-reveal="fade-up">
                  <SkywardBrassGallery
                    spec={gridSpec}
                    items={galleryItems}
                    previewMode={previewMode}
                  />
                </div>
              ) : null}

              {/* 7. Rundown Acara (Optional) */}
              {showRundown ? (
                <section className="swb-block" data-swb-reveal="fade-up">
                  <div className="swb-section-head">
                    <span className="swb-kicker">Flight Itinerary Syukuran</span>
                    <h2 className="swb-section-title">Susunan Acara</h2>
                    <SkywardCompassDividerSvg className="swb-deco-divider" />
                  </div>
                  <div className="swb-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="swb-rundown-item">
                        {item.time ? (
                          <span className="swb-rundown-time">{item.time} WIB</span>
                        ) : null}
                        <div className="swb-rundown-title">{item.title}</div>
                        {item.desc ? <p className="swb-rundown-desc">{item.desc}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* 8. Dresscode Tamu (Optional) */}
              {showDresscode ? (
                <section className="swb-block swb-dress-section" data-swb-reveal="fade-up">
                  <div className="swb-section-head">
                    <span className="swb-kicker">Nuansa Busana Tamu</span>
                    <h2 className="swb-section-title">Dresscode</h2>
                    <SkywardCompassDividerSvg className="swb-deco-divider" />
                  </div>
                  <div className="swb-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="swb-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="swb-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* CTA Switch to Section 2 */}
              <div className="swb-nav-row" data-swb-reveal="fade-up">
                <button
                  type="button"
                  className="swb-nav-btn"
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
            <article key="swb-sec-2" className="swb-sheet">
              {/* 1. Turut Mengundang — STRICTLY AT TOP OF SECTION 2 */}
              {showTurutMengundang ? (
                <section className="swb-block swb-turut-top" data-swb-reveal="fade-up">
                  <SkywardCornerRivetSvg className="swb-corner is-tl" />
                  <SkywardCornerRivetSvg className="swb-corner is-tr" />
                  <div className="swb-section-head">
                    <span className="swb-kicker">Tamu Khusus &amp; Keluarga Besar</span>
                    <h2 className="swb-section-title">Turut Mengundang</h2>
                    <SkywardCompassDividerSvg className="swb-deco-divider" />
                  </div>
                  <div className="swb-turut-card">
                    <ol className="swb-turut-ol">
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
                <section className="swb-block" data-swb-reveal="fade-up">
                  <div className="swb-section-head">
                    <span className="swb-kicker">Tanda Kasih &amp; Doa</span>
                    <h2 className="swb-section-title">Amplop Digital</h2>
                    <SkywardCompassDividerSvg className="swb-deco-divider" />
                  </div>
                  <p className="swb-amplop-intro">
                    Doa restu Bapak/Ibu/Saudara/i merupakan hadiah terindah bagi kami. Apabila
                    berkenan menyampaikan tanda kasih untuk ananda, dapat melalui rekening berikut:
                  </p>
                  <div className="swb-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="swb-account-card">
                          <div>
                            <div className="swb-account-bank">{acc.label}</div>
                            <div className="swb-account-no">{acc.no}</div>
                            <div className="swb-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`swb-copy-btn${isCopied ? " is-copied" : ""}`}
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
              <section className="swb-block swb-rsvp-section" data-swb-reveal="fade-up">
                <div className="swb-section-head">
                  <span className="swb-kicker">Konfirmasi Boarding &amp; Doa Restu</span>
                  <h2 className="swb-section-title">Doa Restu &amp; RSVP</h2>
                  <SkywardCompassDividerSvg className="swb-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="swb-rsvp-done">
                    <h4>Jazakumullahu Khairan, {rsvpName || guestName}</h4>
                    <p>
                      Terima kasih atas konfirmasi kehadiran serta untaian doa restu untuk{" "}
                      <strong>{namaAnak}</strong>. Semoga Allah SWT melimpahkan keberkahan bagi
                      Anda sekeluarga.
                    </p>
                  </div>
                ) : (
                  <form className="swb-form" onSubmit={handleRsvpSubmit}>
                    <div className="swb-field">
                      <label htmlFor="swb-rsvp-name" className="swb-field-label">
                        Nama Lengkap
                      </label>
                      <input
                        id="swb-rsvp-name"
                        type="text"
                        className="swb-input"
                        placeholder="Tuliskan nama lengkap Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="swb-field">
                      <span className="swb-field-label">Konfirmasi Kehadiran</span>
                      <div className="swb-attend-row">
                        <button
                          type="button"
                          className={`swb-attend-btn${rsvpStatus === "hadir" ? " is-active" : ""}`}
                          onClick={() => setRsvpStatus("hadir")}
                        >
                          Hadir
                        </button>
                        <button
                          type="button"
                          className={`swb-attend-btn${rsvpStatus === "tidak" ? " is-active" : ""}`}
                          onClick={() => setRsvpStatus("tidak")}
                        >
                          Tidak Hadir
                        </button>
                      </div>
                    </div>

                    <div className="swb-field">
                      <label htmlFor="swb-rsvp-msg" className="swb-field-label">
                        Ucapan &amp; Doa untuk {namaAnak.split(" ")[0] || "Ananda"}
                      </label>
                      <textarea
                        id="swb-rsvp-msg"
                        rows={3}
                        className="swb-textarea"
                        placeholder={`Tuliskan ucapan dan doa terbaik untuk ${namaAnak}...`}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                      />
                    </div>

                    {rsvpError ? <p className="swb-rsvp-error">{rsvpError}</p> : null}

                    <button type="submit" className="swb-submit-btn" disabled={rsvpSubmitting}>
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Doa & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              {/* 4. Yang Berbahagia (Orang Tua & Keluarga) */}
              <section className="swb-block swb-berbahagia-section" data-swb-reveal="fade-up">
                <div className="swb-section-head">
                  <span className="swb-kicker">Keluarga Tuan Rumah</span>
                  <h2 className="swb-section-title">Yang Berbahagia</h2>
                  <SkywardCompassDividerSvg className="swb-deco-divider" />
                </div>

                <div className="swb-hosts-grid">
                  {hostList.map((host, idx) => (
                    <div key={idx} className="swb-host-card">
                      <strong className="swb-host-name">{host.nama}</strong>
                      {host.keterangan ? (
                        <span className="swb-host-desc">{host.keterangan}</span>
                      ) : null}
                    </div>
                  ))}
                </div>

                <div className="swb-family-rule" />
                <p className="swb-family-address">{alamatKeluarga}</p>
                <div className="swb-sekeluarga">{sekeluarga}</div>
              </section>

              {/* 5. Grand Closing Vista with Skyward Terrace & Aviator Props */}
              <footer className="swb-grand-closing" data-swb-reveal="zoom-in">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/skyward-brass/sb-skyward-world.jpg"
                  alt=""
                  aria-hidden="true"
                  className="swb-closing-bg"
                />
                <div className="swb-closing-scrim" aria-hidden="true" />

                {/* Foreground Cognac Trunks & Brass Globe Accents */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/skyward-brass/sb-leather-trunk-left.png"
                  alt=""
                  aria-hidden="true"
                  className="swb-closing-prop-left"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/skyward-brass/sb-brass-globe-right.png"
                  alt=""
                  aria-hidden="true"
                  className="swb-closing-prop-right"
                />

                <div className="swb-closing-inner">
                  <VellumBiplaneCompassBandSvg className="swb-closing-band-svg" />
                  <p className="swb-closing-lead">{footerText}</p>
                  <p className="swb-closing-salam">Wassalamu&apos;alaikum Wr. Wb.</p>
                  <div className="swb-closing-sign">{namaAnak}</div>
                  <div className="swb-closing-host">
                    {namaOrangTua} · {sekeluarga}
                  </div>
                </div>
              </footer>

              <div className="swb-nav-row" data-swb-reveal="fade-up">
                <button
                  type="button"
                  className="swb-nav-btn is-secondary"
                  onClick={() => handleSwitchSection(1)}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Detail Khitanan</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Section Pill Bar (NO Auto Scroll Badge, NO Back-to-Cover) */}
          <nav className="swb-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              className={`swb-nav-tab${effectiveSection === 1 ? " is-active" : ""}`}
              onClick={() => handleSwitchSection(1)}
            >
              Detail Khitanan
            </button>
            <button
              type="button"
              className={`swb-nav-tab${effectiveSection === 2 ? " is-active" : ""}`}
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
