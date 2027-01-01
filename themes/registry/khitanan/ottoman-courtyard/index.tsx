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
  OttomanCornerFiligreeSvg,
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
    desc: "Penyambutan keluarga dan kerabat di pelataran marmer disertai lantunan doa dan shalawat.",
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
    keterangan: "Bin Bpk. H. Sulaiman Hakim (Alm.) — Ibu Hj. Maryam\n(Kebayoran Baru, Jakarta Selatan)",
  },
  {
    nama: "Ibu Aisyah Putri",
    keterangan: "Binti Bpk. H. Yusuf Pratama — Ibu Hj. Rahmawati\n(Pondok Indah, Jakarta Selatan)",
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

  // Content fields (preserving Ottoman Courtyard defaults)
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
    dj.dresscode_note || "Busana Muslim Rapi & Elegan — Biru Kobalt, Pirus Iznik, Emas, atau Putih Gading"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const childPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "IZNIK PALACE");

  const musicSrc = typeof dj.musik_url === "string" ? dj.musik_url.trim() : "";
  const musicTitle =
    typeof dj.musik_judul === "string" && dj.musik_judul.trim()
      ? dj.musik_judul.trim()
      : "Oud Anatolia & Shalawat";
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

  // Scroll-motion IntersectionObserver with 2-frame settle so both Section 1 & Section 2 reveal cleanly
  useEffect(() => {
    if (!effectiveIsOpen) return;
    const container = mainStageRef.current;
    if (!container) return;

    const targets = Array.from(container.querySelectorAll<HTMLElement>("[data-otc-reveal]"));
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
    <div className={`otc-root${previewMode ? " is-preview" : ""}`}>
      {/* Preserved Full-Bleed Imperial Iznik Ceramic Tile Palace Desktop Backdrop */}
      <div className="otc-backdrop" aria-hidden="true" />

      {/* Desktop Flanking Hanging Iznik Turquoise-Gold Porcelain Medallion Tassels */}
      <div className="otc-palace-flanks" aria-hidden="true">
        <div className="otc-flank-tassel is-left">
          <svg viewBox="0 0 88 240" fill="none" className="otc-tassel-svg">
            <line x1="44" y1="0" x2="44" y2="68" stroke="#E8CA7E" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx="44" cy="72" r="5" fill="#D25B47" stroke="#F2D488" strokeWidth="1.2" />
            <g transform="translate(44, 114)">
              <rect x="-22" y="-22" width="44" height="44" rx="4" fill="rgba(26,56,88,0.86)" stroke="#E8CA7E" strokeWidth="1.4" />
              <rect x="-22" y="-22" width="44" height="44" rx="4" transform="rotate(45)" fill="rgba(63,127,148,0.72)" stroke="#F2D488" strokeWidth="1.2" />
              <circle cx="0" cy="0" r="12" fill="#FCFBF7" stroke="#C2973E" strokeWidth="1.2" />
              <circle cx="0" cy="0" r="4.5" fill="#D25B47" />
            </g>
            <path d="M44 146V198M38 150V190M50 150V190" stroke="#E8CA7E" strokeWidth="1.1" strokeOpacity="0.82" />
          </svg>
        </div>
        <div className="otc-flank-tassel is-right">
          <svg viewBox="0 0 88 240" fill="none" className="otc-tassel-svg">
            <line x1="44" y1="0" x2="44" y2="68" stroke="#E8CA7E" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx="44" cy="72" r="5" fill="#D25B47" stroke="#F2D488" strokeWidth="1.2" />
            <g transform="translate(44, 114)">
              <rect x="-22" y="-22" width="44" height="44" rx="4" fill="rgba(26,56,88,0.86)" stroke="#E8CA7E" strokeWidth="1.4" />
              <rect x="-22" y="-22" width="44" height="44" rx="4" transform="rotate(45)" fill="rgba(63,127,148,0.72)" stroke="#F2D488" strokeWidth="1.2" />
              <circle cx="0" cy="0" r="12" fill="#FCFBF7" stroke="#C2973E" strokeWidth="1.2" />
              <circle cx="0" cy="0" r="4.5" fill="#D25B47" />
            </g>
            <path d="M44 146V198M38 150V190M50 150V190" stroke="#E8CA7E" strokeWidth="1.1" strokeOpacity="0.82" />
          </svg>
        </div>
      </div>

      {/* Preserved Ambient Falling Coral Tulip Petals & Iznik Stars */}
      <FallingOttomanTulips />

      {/* Signature 7-Asset Opening Overlay: Mosaic Lantern Glow & Iznik Courtyard Glide */}
      <OttomanCourtyardOverlay
        active={openingActive}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {/* Conditional Audio Player (starts immediately on opening/open) */}
      {showMusik && musicSrc && !previewMode && (effectiveIsOpen || openingActive) ? (
        <MusicPlayer
          src={musicSrc}
          title={musicTitle}
          startTime={musicStart}
          endTime={musicEnd}
        />
      ) : null}

      {/* =====================================================================
          1-SCREEN LIVING BLESSING PORTAL COVER (Iznik Ceramic Arch & Bosphorus)
          ===================================================================== */}
      {!effectiveIsOpen ? (
        <section className="otc-cover-shell" aria-label="Sampul Undangan Ottoman Courtyard">
          <div className="otc-cover-stage">
            {/* Layer 1: Sunlit Ottoman Palace Courtyard & Blue Mosque World */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/ottoman-courtyard/oc-courtyard-world.jpg"
              alt="Pelataran Marmer Istana Utsmaniyah & Kubah Bosphorus"
              className="otc-cover-world-bg"
            />
            <div className="otc-cover-world-scrim" aria-hidden="true" />

            {/* Layer 2: Hand-Painted Iznik Ceramic Pointed Arch Portal */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/ottoman-courtyard/oc-iznik-portal.png"
              alt=""
              aria-hidden="true"
              className="otc-cover-portal-arch"
            />

            {/* Layer 3: Gently Swinging Turkish Mosaic Chandelier Lantern at Arch Apex */}
            <div className="otc-cover-lantern-anchor" aria-hidden="true">
              <div className="otc-cover-lantern-glow" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ottoman-courtyard/oc-mosaic-lantern.png"
                alt=""
                className="otc-cover-lantern-img"
              />
            </div>

            {/* Layer 4: Foreground Left (Iznik Vase & Coral Tulips) & Right (Brass Ibrik & Mosaic Lantern) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/ottoman-courtyard/oc-iznik-vase-left.png"
              alt=""
              aria-hidden="true"
              className="otc-cover-prop-left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/ottoman-courtyard/oc-ibrik-lantern-right.png"
              alt=""
              aria-hidden="true"
              className="otc-cover-prop-right"
            />

            {/* Layer 5: Central Porcelain-Ivory & Gold Invitation Card Inside Arch */}
            <div className="otc-cover-content">
              <div className="otc-cover-card">
                <span className="otc-cover-bismillah" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </span>
                <span className="otc-cover-kicker">{judulSampul}</span>

                <h1 className="otc-cover-child-name">{namaAnak}</h1>
                <p className="otc-cover-parents">Putra dari {namaOrangTua}</p>

                <OttomanIznikDividerSvg className="otc-cover-divider" />

                <div className="otc-cover-schedule">
                  <span className="otc-cover-date">{dateDisplay}</span>
                  <span className="otc-cover-time">{timeDisplay}</span>
                </div>

                <div className="otc-cover-guest-box">
                  <span className="otc-cover-guest-label">Kepada Yth. Bapak/Ibu/Saudara/i</span>
                  <strong className="otc-cover-guest-name">{guestName}</strong>
                </div>

                <button
                  type="button"
                  className="otc-open-btn"
                  onClick={handleOpenPortal}
                  disabled={openingActive}
                >
                  <span className="otc-open-btn-star" aria-hidden="true">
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
        <main className="otc-main-wrap" ref={mainStageRef}>
          {effectiveSection === 1 ? (
            /* ---------------------------------------------------------------
               SECTION 1: DETAIL KHITANAN
               --------------------------------------------------------------- */
            <article key="otc-sec-1" className="otc-sheet">
              {/* 1. Living Ottoman Palace Hero Banner */}
              <header className="otc-hero-vista" data-otc-reveal="fade-up">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ottoman-courtyard/oc-courtyard-world.jpg"
                  alt="Pelataran Istana Utsmaniyah & Kubah Bosphorus"
                  className="otc-hero-vista-bg"
                />
                <div className="otc-hero-vista-overlay" />

                {/* Swinging Mosaic Lantern suspended inside top arch */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ottoman-courtyard/oc-mosaic-lantern.png"
                  alt=""
                  aria-hidden="true"
                  className="otc-hero-lantern"
                />

                <div className="otc-hero-vista-inner">
                  <span className="otc-hero-region-pill">{locationBadge}</span>
                  <span className="otc-hero-kicker">{judulSampul}</span>
                  <h1 className="otc-hero-name">{namaAnak}</h1>
                  <p className="otc-hero-date-line">
                    {dateDisplay} · {timeDisplay}
                  </p>
                </div>
              </header>

              {/* 2. Salam Pembuka, Profil Putra Khitan & Doa */}
              <section className="otc-block otc-profile-section" data-otc-reveal="fade-up">
                <OttomanCornerFiligreeSvg className="otc-corner is-tl" />
                <OttomanCornerFiligreeSvg className="otc-corner is-tr" />

                <p className="otc-bismillah-ar" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </p>
                <p className="otc-salam">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                <p className="otc-intro-copy">
                  Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i
                  untuk menghadiri acara {labelAcara} putra tercinta kami:
                </p>

                {/* Pointed Ottoman Arch Portrait Frame for Putra Khitan */}
                <div className="otc-child-portrait-wrap">
                  <div className="otc-child-arch-frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={childPhoto || "/images/ottoman-courtyard/oc-courtyard-world.jpg"}
                      alt={`Potret ${namaAnak}`}
                      className="otc-child-photo"
                    />
                  </div>
                  <VellumOttomanDomeBandSvg className="otc-dome-band" />
                </div>

                <h2 className="otc-child-full-name">{namaAnak}</h2>
                <p className="otc-child-son-of">Putra tercinta dari</p>
                <p className="otc-child-parents">{namaOrangTua}</p>

                <blockquote className="otc-verse">&ldquo;{ayat}&rdquo;</blockquote>
              </section>

              {/* 3. Ceremonial Marble Ledge Bridge Card (Asset 6) */}
              <section className="otc-ledge-bridge" data-otc-reveal="zoom-in">
                <div className="otc-ledge-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/ottoman-courtyard/oc-marble-ledge.jpg"
                    alt="Meja Marmer Iznik, Tasbih Pirus & Tulip Koral"
                    className="otc-ledge-img"
                  />
                  <div className="otc-ledge-scrim" />
                  <div className="otc-ledge-caption">
                    <span className="otc-ledge-kicker">Doa &amp; Harapan Orang Tua</span>
                    <h3 className="otc-ledge-title">Barakallahu Fiikum</h3>
                    <p className="otc-ledge-text">
                      Semoga ananda tumbuh menjadi generasi Qur&apos;ani yang berbakti kepada orang
                      tua, berilmu luas, dan membawa keberkahan bagi sesama.
                    </p>
                  </div>
                </div>
              </section>

              {/* 4. Countdown, Detail Waktu/Tempat & Mini Calendar */}
              <section className="otc-block" data-otc-reveal="fade-up">
                <div className="otc-section-head">
                  <span className="otc-kicker">Waktu &amp; Tempat Pelaksanaan</span>
                  <h2 className="otc-section-title">Rangkaian Walimatul Khitan</h2>
                  <OttomanIznikDividerSvg className="otc-deco-divider" />
                </div>

                {showCountdown ? (
                  <div className="otc-countdown-grid" aria-label="Hitung mundur acara">
                    <div className="otc-count-card">
                      <strong>{countdown.days}</strong>
                      <span>Hari</span>
                    </div>
                    <div className="otc-count-card">
                      <strong>{countdown.hours}</strong>
                      <span>Jam</span>
                    </div>
                    <div className="otc-count-card">
                      <strong>{countdown.mins}</strong>
                      <span>Menit</span>
                    </div>
                    <div className="otc-count-card">
                      <strong>{countdown.secs}</strong>
                      <span>Detik</span>
                    </div>
                  </div>
                ) : null}

                <div className="otc-event-grid">
                  <div className="otc-info-list">
                    <div className="otc-info-row">
                      <span className="otc-info-dot">
                        <OttomanDateIconSvg className="otc-info-svg" />
                      </span>
                      <div>
                        <span className="otc-info-label">Hari &amp; Tanggal</span>
                        <span className="otc-info-val">{dateDisplay}</span>
                      </div>
                    </div>

                    <div className="otc-info-row">
                      <span className="otc-info-dot">
                        <OttomanTimeIconSvg className="otc-info-svg" />
                      </span>
                      <div>
                        <span className="otc-info-label">Waktu Pelaksanaan</span>
                        <span className="otc-info-val">{timeDisplay}</span>
                      </div>
                    </div>

                    <div className="otc-info-row">
                      <span className="otc-info-dot">
                        <OttomanLocationIconSvg className="otc-info-svg" />
                      </span>
                      <div>
                        <span className="otc-info-label">Lokasi Acara</span>
                        <span className="otc-info-val">{lokasi}</span>
                      </div>
                    </div>
                  </div>

                  {/* Imperial Cobalt & Gold Mini Calendar */}
                  <div className="otc-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="otc-cal-month">{calendarData.monthYear}</div>
                    <div className="otc-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, idx) => (
                        <span key={idx} className="otc-cal-dow">
                          {d}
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
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="otc-btn-primary"
                  >
                    <span>Petunjuk Lokasi</span>
                  </a>
                  <a
                    href={buildGoogleCalendarUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="otc-btn-secondary"
                  >
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {/* 5. Panggung Walimah Showcase (Asset 7) & Hiburan */}
              <section className="otc-banquet-showcase" data-otc-reveal="zoom-in">
                <div className="otc-banquet-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/ottoman-courtyard/oc-walimah-banquet.jpg"
                    alt="Panggung Perjamuan Walimatul Khitan Istana Marmer Utsmaniyah"
                    className="otc-banquet-img"
                  />
                  <div className="otc-banquet-gradient" />
                  <div className="otc-banquet-overlay">
                    <span className="otc-banquet-kicker">Panggung Walimah &amp; Ramah Tamah</span>
                    <h3 className="otc-banquet-title">{tempatSingkat}</h3>
                    {showHiburan && hiburan ? (
                      <p className="otc-banquet-hiburan">Hiburan: {hiburan}</p>
                    ) : null}
                  </div>
                </div>
              </section>

              {/* 6. Galeri Foto Keluarga (Optional) */}
              {showGallery ? (
                <div data-otc-reveal="fade-up">
                  <OttomanCourtyardGallery
                    spec={gridSpec}
                    items={galleryItems}
                    previewMode={previewMode}
                  />
                </div>
              ) : null}

              {/* 7. Rundown Acara (Optional) */}
              {showRundown ? (
                <section className="otc-block" data-otc-reveal="fade-up">
                  <div className="otc-section-head">
                    <span className="otc-kicker">Rangkaian Acara Syukuran</span>
                    <h2 className="otc-section-title">Susunan Acara</h2>
                    <OttomanIznikDividerSvg className="otc-deco-divider" />
                  </div>
                  <div className="otc-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="otc-rundown-item">
                        {item.time ? (
                          <span className="otc-rundown-time">{item.time} WIB</span>
                        ) : null}
                        <div className="otc-rundown-title">{item.title}</div>
                        {item.desc ? <p className="otc-rundown-desc">{item.desc}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* 8. Dresscode Tamu (Optional) */}
              {showDresscode ? (
                <section className="otc-block otc-dress-section" data-otc-reveal="fade-up">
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

              {/* CTA Switch to Section 2 */}
              <div className="otc-nav-row" data-otc-reveal="fade-up">
                <button
                  type="button"
                  className="otc-nav-btn"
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
            <article key="otc-sec-2" className="otc-sheet">
              {/* 1. Turut Mengundang — STRICTLY AT TOP OF SECTION 2 */}
              {showTurutMengundang ? (
                <section className="otc-block otc-turut-top" data-otc-reveal="fade-up">
                  <OttomanCornerFiligreeSvg className="otc-corner is-tl" />
                  <OttomanCornerFiligreeSvg className="otc-corner is-tr" />
                  <div className="otc-section-head">
                    <span className="otc-kicker">Tamu Khusus &amp; Keluarga Besar</span>
                    <h2 className="otc-section-title">Turut Mengundang</h2>
                    <OttomanIznikDividerSvg className="otc-deco-divider" />
                  </div>
                  <div className="otc-turut-card">
                    <ol className="otc-turut-ol">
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
                <section className="otc-block" data-otc-reveal="fade-up">
                  <div className="otc-section-head">
                    <span className="otc-kicker">Tanda Kasih &amp; Doa</span>
                    <h2 className="otc-section-title">Amplop Digital</h2>
                    <OttomanIznikDividerSvg className="otc-deco-divider" />
                  </div>
                  <p className="otc-amplop-intro">
                    Doa restu Bapak/Ibu/Saudara/i merupakan karunia yang sangat berarti bagi kami.
                    Bila berkenan menyampaikan tanda kasih untuk ananda, dapat melalui rekening
                    berikut:
                  </p>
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

              {/* 3. Doa Restu & Konfirmasi Kehadiran (Strictly 2 Options: Hadir / Tidak Hadir, NO Dummy Wishes) */}
              <section className="otc-block otc-rsvp-section" data-otc-reveal="fade-up">
                <div className="otc-section-head">
                  <span className="otc-kicker">Konfirmasi Kehadiran &amp; Doa Restu</span>
                  <h2 className="otc-section-title">Doa Restu &amp; RSVP</h2>
                  <OttomanIznikDividerSvg className="otc-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="otc-rsvp-done">
                    <h4>Jazakumullahu Khairan, {rsvpName || guestName}</h4>
                    <p>
                      Terima kasih atas konfirmasi kehadiran serta untaian doa restu untuk{" "}
                      <strong>{namaAnak}</strong>. Semoga Allah SWT melimpahkan keberkahan bagi
                      Anda sekeluarga.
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
                          className={`otc-attend-btn${rsvpStatus === "hadir" ? " is-active" : ""}`}
                          onClick={() => setRsvpStatus("hadir")}
                        >
                          Hadir
                        </button>
                        <button
                          type="button"
                          className={`otc-attend-btn${rsvpStatus === "tidak" ? " is-active" : ""}`}
                          onClick={() => setRsvpStatus("tidak")}
                        >
                          Tidak Hadir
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

                    {rsvpError ? <p className="otc-rsvp-error">{rsvpError}</p> : null}

                    <button type="submit" className="otc-submit-btn" disabled={rsvpSubmitting}>
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Doa & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              {/* 4. Yang Berbahagia (Orang Tua & Keluarga) */}
              <section className="otc-block otc-berbahagia-section" data-otc-reveal="fade-up">
                <div className="otc-section-head">
                  <span className="otc-kicker">Keluarga Tuan Rumah</span>
                  <h2 className="otc-section-title">Yang Berbahagia</h2>
                  <OttomanIznikDividerSvg className="otc-deco-divider" />
                </div>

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

                <div className="otc-family-rule" />
                <p className="otc-family-address">{alamatKeluarga}</p>
                <div className="otc-sekeluarga">{sekeluarga}</div>
              </section>

              {/* 5. Grand Closing Vista with Ottoman Courtyard World & Foreground Props */}
              <footer className="otc-grand-closing" data-otc-reveal="zoom-in">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ottoman-courtyard/oc-courtyard-world.jpg"
                  alt=""
                  aria-hidden="true"
                  className="otc-closing-bg"
                />
                <div className="otc-closing-scrim" aria-hidden="true" />

                {/* Subtle foreground Ottoman accents flanking the grand closing */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ottoman-courtyard/oc-iznik-vase-left.png"
                  alt=""
                  aria-hidden="true"
                  className="otc-closing-prop-left"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ottoman-courtyard/oc-ibrik-lantern-right.png"
                  alt=""
                  aria-hidden="true"
                  className="otc-closing-prop-right"
                />

                <div className="otc-closing-inner">
                  <VellumOttomanDomeBandSvg className="otc-closing-dome-svg" />
                  <p className="otc-closing-lead">{footerText}</p>
                  <p className="otc-closing-salam">Wassalamu&apos;alaikum Wr. Wb.</p>
                  <div className="otc-closing-sign">{namaAnak}</div>
                  <div className="otc-closing-host">
                    {namaOrangTua} · {sekeluarga}
                  </div>
                </div>
              </footer>

              <div className="otc-nav-row" data-otc-reveal="fade-up">
                <button
                  type="button"
                  className="otc-nav-btn is-secondary"
                  onClick={() => handleSwitchSection(1)}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Detail Khitanan</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Section Pill Bar (NO Auto Scroll Badge, NO Back-to-Cover) */}
          <nav className="otc-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              className={`otc-nav-tab${effectiveSection === 1 ? " is-active" : ""}`}
              onClick={() => handleSwitchSection(1)}
            >
              Detail Khitanan
            </button>
            <button
              type="button"
              className={`otc-nav-tab${effectiveSection === 2 ? " is-active" : ""}`}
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
