"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingManOfSteel } from "@/themes/shared/FallingManOfSteel";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  HeroComicBandSvg,
  HeroPartyIconSvg,
  MetropolisDividerSvg,
  SteelStagePillarSvg,
  extractHeroIdentity,
} from "./HeroOrnamentsSvg";
import { SonicBoomOverlay } from "./SonicBoomOverlay";
import "./man-of-steel-junior.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "Bank BCA", no: "1234 5678 90", name: "Keluarga Kenzo" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "0987 6543 21", name: "Keluarga Kenzo" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Kenzo" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1459B6", "#6FD3F7", "#D9202B", "#FFD13B", "#FFFFFF"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.00 WIB",
    title: "Open Gate & Superhero Cape Station",
    desc: "Registrasi pahlawan cilik, pemakaian Mission Pass berjubah merah, dan sesi foto Metropolis.",
  },
  {
    time: "16.00 WIB",
    title: "Sambutan & Tiup Lilin Super",
    desc: "Doa ulang tahun bersama, tiup lilin kue bertingkat Metropolis, dan potong kue spesial.",
  },
  {
    time: "17.00 WIB",
    title: "Hero Games, Santap Sore & Goodie Bag",
    desc: "Permainan misi pahlawan seru, makan bersama sahabat, dan pembagian suvenir keren.",
  },
];

const DEFAULT_GALLERY = [
  {
    url: "/images/man-of-steel-junior/mos-metropolis-world.jpg",
    caption: "Menara Langit Kota Metropolis",
  },
  {
    url: "/images/man-of-steel-junior/mos-hero-party-hall.jpg",
    caption: "Meja Kue Metropolis & Balon Bintang Emas",
  },
  {
    url: "/images/man-of-steel-junior/mos-steel-ledge.jpg",
    caption: "Detail Pita Jubah Merah & Kristal Langit",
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

const DAY_NAMES_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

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

function formatDateLongId(dateObj: Date): string {
  const dayName = DAY_NAMES_ID[dateObj.getDay()] || "Sabtu";
  const day = dateObj.getDate();
  const monthRaw = MONTH_NAMES_ID[dateObj.getMonth()] || "SEPTEMBER";
  const month = monthRaw.charAt(0) + monthRaw.slice(1).toLowerCase();
  const year = dateObj.getFullYear();
  return `${dayName}, ${day} ${month} ${year}`;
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

export default function ManOfSteelJuniorTheme({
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
    "Sahabat Super";

  // Feature flags
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;

  // Celebrant & event details
  const rawName = (typeof data?.nama_anak === "string" && data.nama_anak.trim()) || "Kenzo";
  const rawLabel =
    (typeof dj.label_acara === "string" && dj.label_acara.trim()) ||
    "6th Super Birthday Mission";
  const identity = extractHeroIdentity(rawName, rawLabel);

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const hariAcara = (dj.hari_acara || DAY_NAMES_ID[eventDateObj.getDay()]).trim();
  const tanggalAcara = (
    dj.tanggal_acara ||
    formatDateLongId(eventDateObj).replace(/^[^,]+,\s*/, "")
  ).trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const calendar = buildCalendarMonth(eventDateObj);

  const partyStart = formatEventTime(dj.jam_acara || data?.jam, "Pukul 15.00 WIB");
  const partyEnd = formatEventTime(dj.jam_selesai ?? dj.waktu_selesai, "18.00 WIB");
  const timeDisplay =
    partyStart.includes("–") || partyStart.includes("-")
      ? partyStart
      : `${partyStart} – ${partyEnd.replace(/^Pukul\s*/i, "")}`;

  const venueName =
    (typeof data?.lokasi === "string" && data.lokasi.trim()) ||
    "Metropolis Sky-Lounge Ballroom";
  const venueAddress =
    (typeof dj.alamat_keluarga === "string" && dj.alamat_keluarga.trim()) ||
    (typeof dj.tempat_singkat === "string" && dj.tempat_singkat.trim()) ||
    "Jl. Sudirman Kav. 52, Jakarta Selatan";
  const mapsUrl =
    (typeof data?.maps_url === "string" && data.maps_url.trim()) ||
    `https://maps.google.com/?q=${encodeURIComponent(`${venueName} ${venueAddress}`)}`;

  const parentHosts =
    (typeof data?.nama_orang_tua === "string" && data.nama_orang_tua.trim()) ||
    (typeof dj.sekeluarga === "string" && dj.sekeluarga.trim()) ||
    `Keluarga Besar ${identity.displayName}`;

  const welcomeMessage =
    (typeof data?.ayat === "string" && data.ayat.trim()) ||
    (typeof dj.kata_pembuka === "string" && dj.kata_pembuka.trim()) ||
    `Up, Up and Away! Panggilan misi spesial untuk semua pahlawan cilik! Ayo bergabung merayakan ulang tahun ke-${identity.ageNumber} ${identity.displayName} di Markas Langit Metropolis penuh kejutan dan keceriaan!`;

  const dresscodeNote =
    (typeof dj.dresscode_note === "string" && dj.dresscode_note.trim()) ||
    "Royal Blue, Sky Blue, Crimson Red & Hero Gold";
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const childPhoto =
    (typeof data?.foto_cover === "string" && data.foto_cover.trim()) ||
    (typeof data?.foto_acara === "string" && data.foto_acara.trim()) ||
    "";

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "ulangtahun") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "editorial" || dj.layout_id === "galeri"
      ? dj.layout_id
      : "galeri";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  const turutMengundangList = Array.isArray(data?.turut_mengundang)
    ? data.turut_mengundang.filter(Boolean)
    : [];

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0
      ? dj.timeline.map((t, idx) => ({
          time: t.time || `Sesi ${idx + 1}`,
          title: t.title || `Acara ${idx + 1}`,
          desc: t.desc || "",
        }))
      : DEFAULT_RUNDOWN;

  const rawGallery = Array.isArray(dj.gallery)
    ? dj.gallery
        .filter((g) => g && typeof g.url === "string" && g.url.trim())
        .map((g) => ({ url: g.url!.trim(), caption: (g.caption || "").trim() }))
    : [];
  const galleryBase = rawGallery.length > 0 ? rawGallery : DEFAULT_GALLERY;
  const galleryCap = layoutId === "ringkas" ? Math.min(3, gridSpec.gallerySlotCount || 3) : 6;
  const galleryItems = galleryBase.slice(0, Math.max(2, galleryCap));

  const accounts =
    Array.isArray(data?.rekening) && data.rekening.length > 0
      ? data.rekening
      : DEFAULT_ACCOUNTS;

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul =
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Hero of Metropolis";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  // Interactive Stage & Section State
  const [isOpen, setIsOpen] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [isOpening, setIsOpening] = useState(false);
  const [openingActive, setOpeningActive] = useState(false);
  const [activeSection, setActiveSection] = useState<"event" | "rsvp">(
    previewSection === 3 ? "rsvp" : "event"
  );
  const [sectionKey, setSectionKey] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  // RSVP State (Strictly 2 options: "hadir" | "tidak")
  const [rsvpName, setRsvpName] = useState(
    guestName !== "Sahabat Super" ? guestName : ""
  );
  const [rsvpStatus, setRsvpStatus] = useState<"hadir" | "tidak">("hadir");
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpSending, setRsvpSending] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const folioRef = useRef<HTMLDivElement | null>(null);

  // Sync previewSection from Admin Editor / Live Preview
  useEffect(() => {
    if (!previewMode || !previewSection) return;
    const t = window.setTimeout(() => {
      if (previewSection === 1) {
        setIsOpen(false);
        setOpeningActive(false);
        setIsOpening(false);
      } else {
        setIsOpen(true);
        setActiveSection(previewSection === 3 ? "rsvp" : "event");
        setSectionKey((k) => k + 1);
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [previewMode, previewSection]);

  // Countdown ticker (uses primitive eventTargetMs)
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setCountdown({ days, hours, mins, secs });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [eventTargetMs]);

  // 2-Frame Settled Scroll-motion IntersectionObserver (guarantees y=0 before observing!)
  useEffect(() => {
    if (!isOpen) return;
    const container = folioRef.current;
    if (!container) return;

    if (!previewMode && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      document.documentElement.scrollTop = 0;
    }

    const nodes = Array.from(container.querySelectorAll<HTMLElement>(".mos-reveal"));
    nodes.forEach((n) => n.classList.remove("is-visible"));

    let observer: IntersectionObserver | null = null;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
        );
        nodes.forEach((node) => observer?.observe(node));
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      observer?.disconnect();
    };
  }, [isOpen, activeSection, sectionKey, previewMode]);

  const handleOpenInvitation = () => {
    if (isOpening || isOpen) return;
    setIsOpening(true);
    setOpeningActive(true);
    setBurstKey((k) => k + 1);
  };

  const handleOpeningReveal = useCallback(() => {
    setIsOpen(true);
    setActiveSection("event");
    setSectionKey((k) => k + 1);
    onPreviewSectionChange?.(2);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [onPreviewSectionChange]);

  const handleOpeningComplete = useCallback(() => {
    setOpeningActive(false);
    setIsOpening(false);
  }, []);

  const handleSwitchSection = (target: "event" | "rsvp") => {
    if (target === activeSection) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      document.documentElement.scrollTop = 0;
    }
    setActiveSection(target);
    setSectionKey((k) => k + 1);
    onPreviewSectionChange?.(target === "event" ? 2 : 3);
  };

  const handleCopyAccount = async (id: string, no: string) => {
    try {
      await navigator.clipboard.writeText(no.replace(/\s+/g, ""));
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2200);
    }
  };

  const handleSubmitRsvp = async (e: FormEvent) => {
    e.preventDefault();
    setRsvpError(null);
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError("Mohon tuliskan nama tamu terlebih dahulu.");
      return;
    }

    if (previewMode || !data?.slug) {
      setRsvpDone(true);
      return;
    }

    setRsvpSending(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          nama: cleanName,
          hadir: rsvpStatus === "hadir" ? "Hadir" : "Berhalangan",
          ucapan: rsvpMessage.trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Gagal mengirim konfirmasi.");
      }
      setRsvpDone(true);
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : "Terjadi kendala saat mengirim.");
    } finally {
      setRsvpSending(false);
    }
  };

  return (
    <div className="mos-root">
      {/* Preserved Desktop Metropolis Superhero Studio Backdrop */}
      <div className="mos-desktop-bg" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/man-of-steel-bg-wide.jpg"
          alt=""
          className="mos-desktop-bg-wide"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/man-of-steel-bg-portrait.jpg"
          alt=""
          className="mos-desktop-bg-portrait"
        />
        <div className="mos-desktop-bg-vignette" />
      </div>

      {/* Smooth Canvas Falling Gold & Crimson Hero Stars */}
      <FallingManOfSteel
        count={isOpen ? 14 : 20}
        contained={previewMode}
        burstKey={burstKey}
      />

      {/* Energetic ~2.55s Sonic Boom Sky-Launch & Metropolis Zoom Overlay */}
      <SonicBoomOverlay
        active={openingActive}
        celebrantName={identity.displayName}
        ageOrdinal={identity.ageOrdinal}
        onReveal={handleOpeningReveal}
        onComplete={handleOpeningComplete}
      />

      {/* Background Music Player */}
      {musikUrl && showMusik && !previewMode && (isOpen || openingActive) ? (
        <MusicPlayer
          src={musikUrl}
          title={musikJudul}
          startTime={musikStart}
          endTime={musikEnd}
        />
      ) : null}

      {/* =================================================================
          COVER — 1-SCREEN (100dvh) LIVING METROPOLIS SUPERHERO STAGE
      ================================================================= */}
      {!isOpen && (
        <main className={`mos-cover-screen ${isOpening ? "is-launching" : ""}`}>
          <div className="mos-cover-column">
            <div className="mos-stage-shell">
              {/* Top Brushed-Steel & Gold Arch Crown (100% width, auto height — exact flush joinery) */}
              <div className="mos-arch-crown-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/man-of-steel-junior/mos-hero-arch.png"
                  alt="Gerbang Baja Metropolis"
                  className="mos-arch-crown-img"
                />
              </div>

              {/* Flush Stage Body aligned EXACTLY 98.0% directly under 98.17% steel sill */}
              <div className="mos-stage-body">
                {/* Living Sunlit Metropolis Skyline Above Clouds */}
                <div className="mos-stage-world">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/man-of-steel-junior/mos-metropolis-world.jpg"
                    alt="Langit Kota Metropolis"
                    className="mos-stage-world-img"
                  />
                  <div className="mos-stage-sunflare" aria-hidden="true" />
                  <div className="mos-stage-sky-scrim" aria-hidden="true" />
                </div>

                {/* Brushed-Steel & Crystal Energy Side Pillars */}
                <SteelStagePillarSvg className="mos-stage-pillar is-left" />
                <SteelStagePillarSvg className="mos-stage-pillar is-right" />

                {/* Upper Heroic Title Plaque (positioned cleanly above Superman!) */}
                <div className="mos-cover-plaque">
                  <span className="mos-cover-kicker">UNDANGAN MISI ULANG TAHUN</span>
                  <h1 className="mos-cover-title">{identity.possessiveName}</h1>
                  <p className="mos-cover-age-pill">
                    <span>★ {identity.ageOrdinal}</span> SUPER BIRTHDAY ★
                  </p>
                  <div className="mos-cover-schedule">
                    <span>{dateDisplay}</span>
                    <span className="mos-cover-dot" aria-hidden="true">•</span>
                    <span>{partyStart}</span>
                  </div>
                </div>

                {/* Twin Brushed-Steel Balloon Pedestals (Tucked cleanly behind outer edges) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/man-of-steel-junior/mos-hero-prop-left.png"
                  alt=""
                  aria-hidden="true"
                  className="mos-stage-prop is-left"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/man-of-steel-junior/mos-hero-prop-right.png"
                  alt=""
                  aria-hidden="true"
                  className="mos-stage-prop is-right"
                />

                {/* Preserved Superman Metropolis Emblem IN FRONT (z-index: 7 — 100% unobstructed!) */}
                <div className="mos-cover-hero">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/man-of-steel-junior/mos-superman-emblem.png"
                    alt="Superman terbang di atas Metropolis"
                    className="mos-cover-hero-img"
                  />
                </div>
              </div>

              {/* Brushed-Steel & Crimson Cape Ribbon Ledge Base */}
              <div className="mos-stage-ledge-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/man-of-steel-junior/mos-steel-ledge.jpg"
                  alt=""
                  aria-hidden="true"
                  className="mos-stage-ledge-img"
                />
              </div>
            </div>

            {/* Guest Name Plate & Sonic Launch CTA */}
            <div className="mos-cover-footer">
              <div className="mos-guest-plate">
                <span className="mos-guest-label">Panggilan Misi Khusus Untuk</span>
                <strong className="mos-guest-name">{guestName}</strong>
              </div>

              <button
                type="button"
                className="mos-open-btn"
                onClick={handleOpenInvitation}
                disabled={isOpening}
              >
                <span className="mos-open-btn-star" aria-hidden="true">★</span>
                <span>Buka Undangan Misi</span>
                <span className="mos-open-btn-star" aria-hidden="true">★</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* =================================================================
          OPENED INVITATION — 1 SEAMLESS SKY-STEEL FOLIO (2 SECTIONS)
      ================================================================= */}
      {isOpen && (
        <main className="mos-folio-shell" ref={folioRef}>
          <article className="mos-folio-canvas">
            {/* ===========================================================
                SECTION 1: DETAIL PESTA
            =========================================================== */}
            {activeSection === "event" && (
              <div className="mos-section-flow" key={`event-${sectionKey}`}>
                {/* 1. Living Hero Metropolis Stage */}
                <header className="mos-hero-block mos-reveal" data-reveal="scale">
                  <div className="mos-stage-shell is-hero">
                    <div className="mos-arch-crown-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/man-of-steel-junior/mos-hero-arch.png"
                        alt="Gerbang Baja Metropolis"
                        className="mos-arch-crown-img"
                      />
                    </div>

                    <div className="mos-stage-body is-hero">
                      <div className="mos-stage-world">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/man-of-steel-junior/mos-metropolis-world.jpg"
                          alt="Langit Kota Metropolis"
                          className="mos-stage-world-img"
                        />
                        <div className="mos-stage-sunflare" aria-hidden="true" />
                        <div className="mos-stage-sky-scrim" aria-hidden="true" />
                      </div>

                      <SteelStagePillarSvg className="mos-stage-pillar is-left" />
                      <SteelStagePillarSvg className="mos-stage-pillar is-right" />

                      <div className="mos-cover-plaque is-hero">
                        <span className="mos-cover-kicker">UP, UP AND AWAY!</span>
                        <h1 className="mos-cover-title">{identity.possessiveName}</h1>
                        <p className="mos-cover-age-pill">
                          <span>★ {identity.ageOrdinal}</span> SUPER BIRTHDAY ★
                        </p>
                      </div>

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/man-of-steel-junior/mos-hero-prop-left.png"
                        alt=""
                        aria-hidden="true"
                        className="mos-stage-prop is-left"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/man-of-steel-junior/mos-hero-prop-right.png"
                        alt=""
                        aria-hidden="true"
                        className="mos-stage-prop is-right"
                      />

                      <div className="mos-cover-hero is-hero">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/man-of-steel-junior/mos-superman-emblem.png"
                          alt="Superman Metropolis"
                          className="mos-cover-hero-img"
                        />
                      </div>
                    </div>

                    <div className="mos-stage-ledge-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/man-of-steel-junior/mos-steel-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="mos-stage-ledge-img"
                      />
                    </div>
                  </div>
                </header>

                {/* 2. Sambutan & Profil Pahlawan Ulang Tahun */}
                <section className="mos-band mos-reveal" data-reveal="up">
                  <div className="mos-portrait-wrap">
                    {childPhoto ? (
                      <div className="mos-child-portrait-ring">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={childPhoto}
                          alt={identity.displayName}
                          className="mos-child-portrait-img"
                        />
                      </div>
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src="/images/man-of-steel-wax-seal.png"
                        alt="Segel Pahlawan Super"
                        className="mos-wax-seal-crest"
                      />
                    )}
                  </div>

                  <p className="mos-kicker">PAHLAWAN ULANG TAHUN</p>
                  <h2 className="mos-heading">{identity.displayName}</h2>
                  <p className="mos-subheading">
                    Merayakan Ulang Tahun ke-{identity.ageNumber} · {rawLabel}
                  </p>
                  <p className="mos-body-copy">{welcomeMessage}</p>
                  <p className="mos-host-line">
                    Salam Super, <strong>{parentHosts}</strong>
                  </p>
                </section>

                <MetropolisDividerSvg className="mos-divider" />

                {/* 3. Hitung Mundur Misi */}
                <section className="mos-band mos-reveal" data-reveal="scale">
                  <p className="mos-kicker">COUNTDOWN MISI PESTA</p>
                  <h2 className="mos-heading-sm">Hitung Mundur Peluncuran</h2>
                  <div className="mos-countdown-grid">
                    <div className="mos-countdown-cell">
                      <strong>{String(countdown.days).padStart(2, "0")}</strong>
                      <span>Hari</span>
                    </div>
                    <div className="mos-countdown-cell">
                      <strong>{String(countdown.hours).padStart(2, "0")}</strong>
                      <span>Jam</span>
                    </div>
                    <div className="mos-countdown-cell">
                      <strong>{String(countdown.mins).padStart(2, "0")}</strong>
                      <span>Menit</span>
                    </div>
                    <div className="mos-countdown-cell">
                      <strong>{String(countdown.secs).padStart(2, "0")}</strong>
                      <span>Detik</span>
                    </div>
                  </div>
                </section>

                <MetropolisDividerSvg className="mos-divider" />

                {/* 4. Aula Pesta, Jadwal & Kalender Mini */}
                <section className="mos-band mos-reveal" data-reveal="up">
                  <p className="mos-kicker">WAKTU &amp; MARKAS PESTA</p>
                  <h2 className="mos-heading-sm">Markas Langit Metropolis</h2>

                  <figure className="mos-hall-card mos-reveal" data-reveal="scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/man-of-steel-junior/mos-hero-party-hall.jpg"
                      alt="Meja Kue Metropolis & Dekorasi Pesta Superhero"
                      className="mos-hall-img"
                    />
                    <figcaption className="mos-hall-caption">
                      <HeroPartyIconSvg name="cake" className="mos-icon-sm" />
                      <span>Kue Metropolis · Jubah Pahlawan · Games Misi Super</span>
                    </figcaption>
                  </figure>

                  <div className="mos-info-stack">
                    <div className="mos-info-row mos-reveal" data-reveal="left">
                      <span className="mos-info-icon is-blue">
                        <HeroPartyIconSvg name="calendar" className="mos-icon-md" />
                      </span>
                      <div>
                        <span className="mos-info-label">Hari &amp; Tanggal</span>
                        <strong className="mos-info-value">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="mos-info-row mos-reveal" data-reveal="right">
                      <span className="mos-info-icon is-gold">
                        <HeroPartyIconSvg name="clock" className="mos-icon-md" />
                      </span>
                      <div>
                        <span className="mos-info-label">Waktu Misi</span>
                        <strong className="mos-info-value">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="mos-info-row mos-reveal" data-reveal="left">
                      <span className="mos-info-icon is-red">
                        <HeroPartyIconSvg name="pin" className="mos-icon-md" />
                      </span>
                      <div>
                        <span className="mos-info-label">Lokasi Markas</span>
                        <strong className="mos-info-value">{venueName}</strong>
                        <p className="mos-info-sub">{venueAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Mini Metropolis Calendar */}
                  <div className="mos-calendar-card mos-reveal" data-reveal="scale">
                    <div className="mos-calendar-head">
                      <span>★ {calendar.monthYear} ★</span>
                    </div>
                    <div className="mos-calendar-days">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i} className="mos-cal-dow">
                          {d}
                        </span>
                      ))}
                      {calendar.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`mos-cal-cell ${
                            day === calendar.highlightDay ? "is-today" : ""
                          } ${day === null ? "is-empty" : ""}`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>

                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mos-primary-btn"
                  >
                    <HeroPartyIconSvg name="pin" className="mos-icon-sm" />
                    <span>Koordinat Google Maps</span>
                  </a>
                </section>

                <MetropolisDividerSvg className="mos-divider" />

                {/* 5. Rundown Misi Pahlawan */}
                <section className="mos-band mos-reveal" data-reveal="up">
                  <p className="mos-kicker">RANGKAIAN MISI</p>
                  <h2 className="mos-heading-sm">Jadwal Petualangan Super</h2>
                  <div className="mos-timeline">
                    {rundownItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="mos-timeline-item mos-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <span className="mos-timeline-badge">{item.time}</span>
                        <div className="mos-timeline-body">
                          <h3>{item.title}</h3>
                          {item.desc && <p>{item.desc}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <MetropolisDividerSvg className="mos-divider" />

                {/* 6. Galeri Momen Pahlawan */}
                <section className="mos-band mos-reveal" data-reveal="up">
                  <p className="mos-kicker">GALERI KENANGAN</p>
                  <h2 className="mos-heading-sm">Potret Metropolis HQ</h2>
                  <div className="mos-gallery-grid">
                    {galleryItems.map((img, i) => (
                      <figure
                        key={i}
                        className={`mos-gallery-card mos-reveal ${
                          i === 0 ? "is-featured" : ""
                        }`}
                        data-reveal="scale"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img.url} alt={img.caption || `Foto ${i + 1}`} />
                        {img.caption && <figcaption>{img.caption}</figcaption>}
                      </figure>
                    ))}
                  </div>
                </section>

                <MetropolisDividerSvg className="mos-divider" />

                {/* 7. Dresscode & Iconic Hero Mission Pass */}
                <section className="mos-band mos-reveal" data-reveal="up">
                  <p className="mos-kicker">SERAGAM PAHLAWAN &amp; TIKET MISI</p>
                  <h2 className="mos-heading-sm">Dresscode &amp; Hero Mission Pass</h2>

                  <div className="mos-dresscode-box">
                    <div className="mos-swatches">
                      {dresscodeSwatches.map((hex, i) => (
                        <span
                          key={i}
                          className="mos-swatch"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="mos-dresscode-note">{dresscodeNote}</p>
                  </div>

                  {/* Iconic Hero Mission Pass Lanyard */}
                  <div className="mos-vip-pass mos-reveal" data-reveal="scale">
                    <div className="mos-vip-lanyard" aria-hidden="true">
                      <span className="mos-vip-clip" />
                    </div>
                    <div className="mos-vip-card">
                      <HeroComicBandSvg className="mos-vip-band" />
                      <div className="mos-vip-inner">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/man-of-steel-wax-seal.png"
                          alt=""
                          aria-hidden="true"
                          className="mos-vip-seal"
                        />
                        <span className="mos-vip-tag">
                          <HeroPartyIconSvg name="shield" className="mos-icon-xs" />
                          METROPOLIS MISSION PASS
                        </span>
                        <strong className="mos-vip-guest">{guestName}</strong>
                        <p className="mos-vip-meta">
                          {identity.possessiveName} {identity.ageOrdinal} MISSION
                        </p>
                        <p className="mos-vip-date">
                          {dateDisplay} · {partyStart}
                        </p>
                      </div>
                      <HeroComicBandSvg className="mos-vip-band" />
                    </div>
                  </div>

                  <button
                    type="button"
                    className="mos-next-section-btn"
                    onClick={() => handleSwitchSection("rsvp")}
                  >
                    <span>Lanjut ke Kado &amp; RSVP</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </section>
              </div>
            )}

            {/* ===========================================================
                SECTION 2: KADO & RSVP
                (Turut Mengundang placed at the VERY TOP of Section 2!)
            =========================================================== */}
            {activeSection === "rsvp" && (
              <div className="mos-section-flow" key={`rsvp-${sectionKey}`}>
                {/* 1. Turut Mengundang — Top of Section 2 */}
                {turutMengundangList.length > 0 && (
                  <>
                    <section className="mos-band mos-reveal" data-reveal="up">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/man-of-steel-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="mos-mini-seal"
                      />
                      <p className="mos-kicker">TAMU KEHORMATAN</p>
                      <h2 className="mos-heading-sm">Turut Mengundang</h2>
                      <div className="mos-turut-list">
                        {turutMengundangList.map((person, idx) => (
                          <div
                            key={idx}
                            className="mos-turut-item mos-reveal"
                            data-reveal={idx % 2 === 0 ? "left" : "right"}
                          >
                            <span className="mos-turut-dot" aria-hidden="true">★</span>
                            <span>{person}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                    <MetropolisDividerSvg className="mos-divider" />
                  </>
                )}

                {/* 2. RSVP & Ucapan Selamat (Strictly 2 options: Hadir / Tidak Hadir) */}
                <section className="mos-band mos-reveal" data-reveal="up">
                  {turutMengundangList.length === 0 && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src="/images/man-of-steel-wax-seal.png"
                      alt=""
                      aria-hidden="true"
                      className="mos-mini-seal"
                    />
                  )}
                  <p className="mos-kicker">KONFIRMASI KEHADIRAN</p>
                  <h2 className="mos-heading-sm">Count Me In! RSVP &amp; Doa</h2>
                  <p className="mos-body-copy">
                    Konfirmasikan kehadiran pahlawan cilik dan tuliskan doa terbaik untuk{" "}
                    <strong>{identity.displayName}</strong>!
                  </p>

                  {rsvpDone ? (
                    <div className="mos-rsvp-done mos-reveal is-visible" data-reveal="scale">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/man-of-steel-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="mos-done-seal"
                      />
                      <h3>Misi Diterima, {rsvpName}!</h3>
                      <p>
                        Konfirmasi kehadiran Anda (
                        <strong>{rsvpStatus === "hadir" ? "Hadir" : "Tidak Hadir"}</strong>) telah
                        tercatat di Markas Metropolis!
                      </p>
                      <button
                        type="button"
                        className="mos-secondary-btn"
                        onClick={() => setRsvpDone(false)}
                      >
                        Ubah Konfirmasi
                      </button>
                    </div>
                  ) : (
                    <form className="mos-rsvp-form" onSubmit={handleSubmitRsvp}>
                      <div className="mos-field">
                        <label htmlFor="mos-rsvp-name">Nama Tamu / Keluarga</label>
                        <input
                          id="mos-rsvp-name"
                          type="text"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Contoh: Keluarga Papa Andi"
                          required
                        />
                      </div>

                      <div className="mos-field">
                        <span className="mos-field-label">Konfirmasi Kehadiran</span>
                        <div className="mos-status-row">
                          <button
                            type="button"
                            className={`mos-status-btn ${rsvpStatus === "hadir" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("hadir")}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            className={`mos-status-btn ${rsvpStatus === "tidak" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("tidak")}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="mos-field">
                        <label htmlFor="mos-rsvp-msg">Ucapan &amp; Doa untuk {identity.displayName}</label>
                        <textarea
                          id="mos-rsvp-msg"
                          rows={3}
                          value={rsvpMessage}
                          onChange={(e) => setRsvpMessage(e.target.value)}
                          placeholder={`Tuliskan ucapan selamat ulang tahun untuk ${identity.displayName}...`}
                        />
                      </div>

                      {rsvpError && <p className="mos-form-error">{rsvpError}</p>}

                      <button
                        type="submit"
                        className="mos-primary-btn is-full"
                        disabled={rsvpSending}
                      >
                        <HeroPartyIconSvg name="heart" className="mos-icon-sm" />
                        <span>{rsvpSending ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi RSVP"}</span>
                      </button>
                    </form>
                  )}
                </section>

                <MetropolisDividerSvg className="mos-divider" />

                {/* 3. Kado Digital / Amplop Super */}
                <section className="mos-band mos-reveal" data-reveal="up">
                  <p className="mos-kicker">TANDA KASIH</p>
                  <h2 className="mos-heading-sm">Kado Digital</h2>
                  <p className="mos-body-copy">
                    Tanpa mengurangi rasa hormat, bagi kerabat yang ingin mengirimkan tanda kasih secara
                    digital dapat melalui rekening berikut:
                  </p>

                  <div className="mos-gift-list">
                    {accounts.map((acc, idx) => (
                      <div
                        key={acc.id || idx}
                        className="mos-gift-card mos-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <div className="mos-gift-top">
                          <span className="mos-gift-bank">
                            <HeroPartyIconSvg name="gift" className="mos-icon-xs" />
                            {acc.label}
                          </span>
                          <span className="mos-gift-type">
                            {acc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                          </span>
                        </div>
                        <strong className="mos-gift-no">{acc.no}</strong>
                        <p className="mos-gift-name">a.n. {acc.name}</p>
                        <button
                          type="button"
                          className={`mos-copy-btn ${copiedId === (acc.id || String(idx)) ? "is-copied" : ""}`}
                          onClick={() => handleCopyAccount(acc.id || String(idx), acc.no)}
                        >
                          {copiedId === (acc.id || String(idx))
                            ? "✓ Nomor Berhasil Disalin"
                            : "Salin Nomor Rekening"}
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                <MetropolisDividerSvg className="mos-divider" />

                {/* 4. Grand Closing Metropolis Sky-Bridge Theater */}
                <footer className="mos-closing-block mos-reveal" data-reveal="scale">
                  <div className="mos-stage-shell is-closing">
                    <div className="mos-arch-crown-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/man-of-steel-junior/mos-hero-arch.png"
                        alt=""
                        aria-hidden="true"
                        className="mos-arch-crown-img"
                      />
                    </div>
                    <div className="mos-stage-body is-closing">
                      <div className="mos-stage-world">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/man-of-steel-junior/mos-metropolis-world.jpg"
                          alt="Langit Kota Metropolis"
                          className="mos-stage-world-img"
                        />
                        <div className="mos-stage-sunflare" aria-hidden="true" />
                        <div className="mos-stage-sky-scrim" aria-hidden="true" />
                      </div>

                      <SteelStagePillarSvg className="mos-stage-pillar is-left" />
                      <SteelStagePillarSvg className="mos-stage-pillar is-right" />

                      <div className="mos-closing-copy">
                        <span className="mos-closing-kicker">SAMPAI JUMPA DI METROPOLIS!</span>
                        <h3 className="mos-closing-name">
                          {identity.possessiveName} {identity.ageOrdinal}
                        </h3>
                        <p className="mos-closing-host">{parentHosts}</p>
                      </div>

                      <div className="mos-cover-hero is-closing">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/man-of-steel-junior/mos-superman-emblem.png"
                          alt="Superman"
                          className="mos-cover-hero-img"
                        />
                      </div>
                    </div>
                    <div className="mos-stage-ledge-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/man-of-steel-junior/mos-steel-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="mos-stage-ledge-img"
                      />
                    </div>
                  </div>
                </footer>
              </div>
            )}
          </article>

          {/* Bottom 2-Section Dock (Detail Pesta | Kado & RSVP — NO Auto Scroll badge) */}
          <nav className="mos-bottom-dock" aria-label="Navigasi Undangan">
            <button
              type="button"
              className={`mos-dock-btn ${activeSection === "event" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              <HeroPartyIconSvg name="cake" className="mos-dock-icon" />
              <span>Detail Pesta</span>
            </button>
            <button
              type="button"
              className={`mos-dock-btn ${activeSection === "rsvp" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              <HeroPartyIconSvg name="gift" className="mos-dock-icon" />
              <span>Kado &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
