"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingMashasForest } from "@/themes/shared/FallingMashasForest";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  BearPawWaxSealSvg,
  FolkloricBandSvg,
  MiniMagentaBowSvg,
  OakTimberPillarSvg,
  WoodlandDividerSvg,
  WoodlandKeyholeMedallionSvg,
  WoodlandPartyIconSvg,
  extractForestGateIdentity,
} from "./WoodlandOrnamentsSvg";
import { WoodlandKeyholeOverlay } from "./WoodlandKeyholeOverlay";
import "./mashas-forest-gate.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "Bank BCA", no: "1234 5678 90", name: "Keluarga Amira" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "0987 6543 21", name: "Keluarga Amira" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Amira" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#C92A76", "#FAF3E6", "#8C5A34", "#F6C844", "#4D734E"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.00 WIB",
    title: "Sambutan Gerbang Hutan & VIP Pass",
    desc: "Penyambutan sahabat kecil di gerbang kayu hutan, pemasangan lanyard VIP Pass, dan foto bersama.",
  },
  {
    time: "16.00 WIB",
    title: "Tiup Lilin & Potong Kue Berry",
    desc: "Doa bersama, nyanyian selamat ulang tahun, dan momen tiup lilin kue ulang tahun taman hutan.",
  },
  {
    time: "17.00 WIB",
    title: "Permainan Hutan & Goodie Bag",
    desc: "Games petualangan ceria, santap sore bersama, dan pembagian bingkisan kenangan.",
  },
];

const DEFAULT_GALLERY = [
  {
    url: "/images/mashas-forest-gate/mfg-cottage-world.jpg",
    caption: "Pondok Kayu Hutan Dongeng",
  },
  {
    url: "/images/mashas-forest-gate/mfg-picnic-party-hall.jpg",
    caption: "Meja Kue Berry & Pesta Taman",
  },
  {
    url: "/images/mashas-forest-gate/mfg-moss-stage-ledge.jpg",
    caption: "Detail Pita Magenta & Berry Hutan",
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

export default function MashasForestGateTheme({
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
    "Sahabat & Keluarga";

  // Feature flags compatible with ulangtahun personalization checklist
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;

  // Celebrant & event details (matching InvitationData schema)
  const rawTitle =
    (typeof data?.nama_anak === "string" && data.nama_anak.trim()) || "Amira";
  const rawSubtitle =
    (typeof dj.label_acara === "string" && dj.label_acara.trim()) ||
    "5th Woodland Birthday Party";
  const identity = extractForestGateIdentity(rawTitle, rawSubtitle);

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
    "Taman Pondok Hutan Ceria";
  const venueAddress =
    (typeof dj.alamat_keluarga === "string" && dj.alamat_keluarga.trim()) ||
    (typeof dj.tempat_singkat === "string" && dj.tempat_singkat.trim()) ||
    "Jl. Kebun Raya No. 28, Menteng, Jakarta Pusat";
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
    `Dengan penuh syukur dan keceriaan, kami mengundang sahabat kecil beserta ayah dan bunda untuk hadir merayakan hari ulang tahun ${identity.displayName} yang ke-${identity.ageNumber} di pesta taman hutan penuh tawa.`;

  const dresscodeNote =
    (typeof dj.dresscode_note === "string" && dj.dresscode_note.trim()) ||
    "Raspberry Magenta, Warm Cream, Honey Gold & Forest Sage";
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
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Woodland Birthday Melody";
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

  // RSVP State (2 options only: "hadir" | "tidak")
  const [rsvpName, setRsvpName] = useState(
    guestName !== "Sahabat & Keluarga" ? guestName : ""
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

  // Countdown ticker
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

    const nodes = Array.from(container.querySelectorAll<HTMLElement>(".mfg-reveal"));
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
    <div className="mfg-root">
      {/* Preserved Desktop Woodland Flat-Lay Backdrop */}
      <div className="mfg-desktop-bg" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/mashas-forest-gate-bg-wide.jpg"
          alt=""
          className="mfg-desktop-bg-wide"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/mashas-forest-gate-bg-portrait.jpg"
          alt=""
          className="mfg-desktop-bg-portrait"
        />
        <div className="mfg-desktop-bg-vignette" />
      </div>

      {/* GPU-Composited Falling Woodland Leaves, Berries & Petals */}
      <FallingMashasForest
        burstKey={burstKey}
        density={isOpen ? "calm" : "normal"}
      />

      {/* Snappy ~2.75s Woodland Keyhole Unlock & Cottage Zoom Overlay */}
      <WoodlandKeyholeOverlay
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
          COVER — 1-SCREEN (100dvh) LIVING WOODLAND COTTAGE & MASHA STAGE
      ================================================================= */}
      {!isOpen && (
        <main className={`mfg-cover-screen ${isOpening ? "is-launching" : ""}`}>
          <div className="mfg-cover-column">
            {/* Architectural Carved Honey-Oak Arch + Living Stage */}
            <div className="mfg-stage-shell">
              {/* Top Carved Wooden Arch Crown (100% width, auto height — ZERO distortion) */}
              <div className="mfg-arch-crown-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mashas-forest-gate/mfg-forest-arch.png"
                  alt="Gerbang Kayu Hutan Dongeng"
                  className="mfg-arch-crown-img"
                />
              </div>

              {/* Flush Stage Body aligned exactly 95.2% under wooden arch sill */}
              <div className="mfg-cover-stage-body">
                {/* Living Sunlit Cottage World Background */}
                <div className="mfg-stage-world">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/mashas-forest-gate/mfg-cottage-world.jpg"
                    alt="Pondok Hutan Dongeng"
                    className="mfg-stage-world-img"
                  />
                  <div className="mfg-stage-sunbeam" aria-hidden="true" />
                  <div className="mfg-stage-sky-scrim" aria-hidden="true" />
                </div>

                {/* Left & Right Carved Honey-Oak Timber Edges */}
                <OakTimberPillarSvg className="mfg-stage-pillar is-left" />
                <OakTimberPillarSvg className="mfg-stage-pillar is-right" />

                {/* Upper Storybook Title Plaque (above Masha & The Bear's heads!) */}
                <div className="mfg-cover-plaque">
                  <span className="mfg-cover-kicker">UNDANGAN ULANG TAHUN</span>
                  <h1 className="mfg-cover-title">{identity.possessiveName}</h1>
                  <p className="mfg-cover-age-pill">
                    <span>{identity.ageOrdinal}</span> {identity.celebrationLabel}
                  </p>
                  <div className="mfg-cover-schedule">
                    <span>{dateDisplay}</span>
                    <span className="mfg-cover-dot" aria-hidden="true">•</span>
                    <span>{partyStart}</span>
                  </div>
                </div>

                {/* Masha & The Bear Welcoming at the Wooden Gate (Preserved per request!) */}
                <div className="mfg-cover-characters">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/mashas-forest-gate/mfg-characters.png"
                    alt="Masha dan Beruang menyambut di gerbang hutan"
                    className="mfg-cover-characters-img"
                  />
                </div>

                {/* Twin Woodland Balloon & Tree Stump Floor Props */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mashas-forest-gate/mfg-woodland-prop-left.png"
                  alt=""
                  aria-hidden="true"
                  className="mfg-stage-prop is-left"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mashas-forest-gate/mfg-woodland-prop-right.png"
                  alt=""
                  aria-hidden="true"
                  className="mfg-stage-prop is-right"
                />
              </div>

              {/* Mossy Wooden Porch Ledge Base */}
              <div className="mfg-stage-ledge-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mashas-forest-gate/mfg-moss-stage-ledge.jpg"
                  alt=""
                  aria-hidden="true"
                  className="mfg-stage-ledge-img"
                />
              </div>
            </div>

            {/* Guest Name & Open Keyhole CTA Bar */}
            <div className="mfg-cover-footer">
              <div className="mfg-guest-plate">
                <span className="mfg-guest-label">Kepada Yth. Sahabat &amp; Keluarga</span>
                <strong className="mfg-guest-name">{guestName}</strong>
              </div>

              <button
                type="button"
                className="mfg-open-btn"
                onClick={handleOpenInvitation}
                disabled={isOpening}
              >
                <span className="mfg-open-btn-icon" aria-hidden="true">✦</span>
                <span>Buka Gerbang Undangan</span>
                <span className="mfg-open-btn-icon" aria-hidden="true">✦</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* =================================================================
          OPENED INVITATION — SEAMLESS WARM PARCHMENT FOLIO (2 SECTIONS)
      ================================================================= */}
      {isOpen && (
        <main className="mfg-folio-shell" ref={folioRef}>
          <article className="mfg-folio-canvas">
            {/* ===========================================================
                SECTION 1: DETAIL PESTA
            =========================================================== */}
            {activeSection === "event" && (
              <div className="mfg-section-flow" key={`event-${sectionKey}`}>
                {/* 1. Living Hero Woodland Theater */}
                <header className="mfg-hero-block mfg-reveal" data-reveal="scale">
                  <div className="mfg-stage-shell is-hero">
                    <div className="mfg-arch-crown-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mashas-forest-gate/mfg-forest-arch.png"
                        alt="Gerbang Hutan Masha"
                        className="mfg-arch-crown-img"
                      />
                    </div>

                    <div className="mfg-cover-stage-body is-hero">
                      <div className="mfg-stage-world">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/mashas-forest-gate/mfg-cottage-world.jpg"
                          alt="Pondok Hutan Dongeng"
                          className="mfg-stage-world-img"
                        />
                        <div className="mfg-stage-sunbeam" aria-hidden="true" />
                        <div className="mfg-stage-sky-scrim" aria-hidden="true" />
                      </div>

                      <OakTimberPillarSvg className="mfg-stage-pillar is-left" />
                      <OakTimberPillarSvg className="mfg-stage-pillar is-right" />

                      <div className="mfg-cover-plaque is-hero">
                        <span className="mfg-cover-kicker">SELAMAT DATANG DI PESTA</span>
                        <h1 className="mfg-cover-title">{identity.possessiveName}</h1>
                        <p className="mfg-cover-age-pill">
                          <span>{identity.ageOrdinal}</span> {identity.celebrationLabel}
                        </p>
                      </div>

                      <div className="mfg-cover-characters is-hero">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/mashas-forest-gate/mfg-characters.png"
                          alt="Masha dan Beruang"
                          className="mfg-cover-characters-img"
                        />
                      </div>

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mashas-forest-gate/mfg-woodland-prop-left.png"
                        alt=""
                        aria-hidden="true"
                        className="mfg-stage-prop is-left"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mashas-forest-gate/mfg-woodland-prop-right.png"
                        alt=""
                        aria-hidden="true"
                        className="mfg-stage-prop is-right"
                      />
                    </div>

                    <div className="mfg-stage-ledge-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mashas-forest-gate/mfg-moss-stage-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="mfg-stage-ledge-img"
                      />
                    </div>
                  </div>
                </header>

                {/* 2. Sambutan & Profil Bintang Ulang Tahun */}
                <section className="mfg-band mfg-reveal" data-reveal="up">
                  <div className="mfg-portrait-wrap">
                    {childPhoto ? (
                      <div className="mfg-child-portrait-ring">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={childPhoto}
                          alt={identity.displayName}
                          className="mfg-child-portrait-img"
                        />
                      </div>
                    ) : (
                      <WoodlandKeyholeMedallionSvg className="mfg-crest-medallion" />
                    )}
                  </div>

                  <p className="mfg-kicker">BINTANG ULANG TAHUN</p>
                  <h2 className="mfg-heading">{identity.displayName}</h2>
                  <p className="mfg-subheading">
                    Merayakan Ulang Tahun ke-{identity.ageNumber} · {rawSubtitle}
                  </p>
                  <p className="mfg-body-copy">{welcomeMessage}</p>
                  <p className="mfg-host-line">
                    Salam Hangat, <strong>{parentHosts}</strong>
                  </p>
                </section>

                <WoodlandDividerSvg className="mfg-divider" />

                {/* 3. Hitung Mundur Pesta */}
                <section className="mfg-band mfg-reveal" data-reveal="scale">
                  <p className="mfg-kicker">MENUJU HARI BAHAGIA</p>
                  <h2 className="mfg-heading-sm">Hitung Mundur Petualangan</h2>
                  <div className="mfg-countdown-grid">
                    <div className="mfg-countdown-cell">
                      <strong>{String(countdown.days).padStart(2, "0")}</strong>
                      <span>Hari</span>
                    </div>
                    <div className="mfg-countdown-cell">
                      <strong>{String(countdown.hours).padStart(2, "0")}</strong>
                      <span>Jam</span>
                    </div>
                    <div className="mfg-countdown-cell">
                      <strong>{String(countdown.mins).padStart(2, "0")}</strong>
                      <span>Menit</span>
                    </div>
                    <div className="mfg-countdown-cell">
                      <strong>{String(countdown.secs).padStart(2, "0")}</strong>
                      <span>Detik</span>
                    </div>
                  </div>
                </section>

                <WoodlandDividerSvg className="mfg-divider" />

                {/* 4. Aula Pesta, Jadwal & Kalender Mini */}
                <section className="mfg-band mfg-reveal" data-reveal="up">
                  <p className="mfg-kicker">WAKTU &amp; LOKASI PESTA</p>
                  <h2 className="mfg-heading-sm">Pesta Taman Hutan Dongeng</h2>

                  {/* Scenic Picnic Party Hall Showcase */}
                  <figure className="mfg-hall-card mfg-reveal" data-reveal="scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/mashas-forest-gate/mfg-picnic-party-hall.jpg"
                      alt="Meja Kue Berry & Dekorasi Pesta Hutan"
                      className="mfg-hall-img"
                    />
                    <figcaption className="mfg-hall-caption">
                      <WoodlandPartyIconSvg name="cake" className="mfg-icon-sm" />
                      <span>Kue Berry · Balon Taman Hutan · Permainan Seru</span>
                    </figcaption>
                  </figure>

                  {/* Event Details Card */}
                  <div className="mfg-info-stack">
                    <div className="mfg-info-row mfg-reveal" data-reveal="left">
                      <span className="mfg-info-icon">
                        <WoodlandPartyIconSvg name="calendar" className="mfg-icon-md" />
                      </span>
                      <div>
                        <span className="mfg-info-label">Hari &amp; Tanggal</span>
                        <strong className="mfg-info-value">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="mfg-info-row mfg-reveal" data-reveal="right">
                      <span className="mfg-info-icon">
                        <WoodlandPartyIconSvg name="clock" className="mfg-icon-md" />
                      </span>
                      <div>
                        <span className="mfg-info-label">Waktu Pesta</span>
                        <strong className="mfg-info-value">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="mfg-info-row mfg-reveal" data-reveal="left">
                      <span className="mfg-info-icon">
                        <WoodlandPartyIconSvg name="pin" className="mfg-icon-md" />
                      </span>
                      <div>
                        <span className="mfg-info-label">Lokasi Acara</span>
                        <strong className="mfg-info-value">{venueName}</strong>
                        <p className="mfg-info-sub">{venueAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Mini Woodland Calendar */}
                  <div className="mfg-calendar-card mfg-reveal" data-reveal="scale">
                    <div className="mfg-calendar-head">
                      <MiniMagentaBowSvg className="mfg-cal-bow" />
                      <span>{calendar.monthYear}</span>
                    </div>
                    <div className="mfg-calendar-days">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i} className="mfg-cal-dow">
                          {d}
                        </span>
                      ))}
                      {calendar.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`mfg-cal-cell ${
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
                    className="mfg-primary-btn"
                  >
                    <WoodlandPartyIconSvg name="pin" className="mfg-icon-sm" />
                    <span>Petunjuk Arah Google Maps</span>
                  </a>
                </section>

                <WoodlandDividerSvg className="mfg-divider" />

                {/* 5. Rundown Keseruan Pesta */}
                <section className="mfg-band mfg-reveal" data-reveal="up">
                  <p className="mfg-kicker">RANGKAIAN ACARA</p>
                  <h2 className="mfg-heading-sm">Jadwal Keseruan Hutan</h2>
                  <div className="mfg-timeline">
                    {rundownItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="mfg-timeline-item mfg-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <span className="mfg-timeline-badge">{item.time}</span>
                        <div className="mfg-timeline-body">
                          <h3>{item.title}</h3>
                          {item.desc && <p>{item.desc}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <WoodlandDividerSvg className="mfg-divider" />

                {/* 6. Galeri Momen Ceria */}
                <section className="mfg-band mfg-reveal" data-reveal="up">
                  <p className="mfg-kicker">GALERI KENANGAN</p>
                  <h2 className="mfg-heading-sm">Potret Taman Dongeng</h2>
                  <div className="mfg-gallery-grid">
                    {galleryItems.map((img, i) => (
                      <figure
                        key={i}
                        className={`mfg-gallery-card mfg-reveal ${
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

                <WoodlandDividerSvg className="mfg-divider" />

                {/* 7. Dresscode & VIP Woodland Pass */}
                <section className="mfg-band mfg-reveal" data-reveal="up">
                  <p className="mfg-kicker">NUANSA BUSANA &amp; TIKET TAMU</p>
                  <h2 className="mfg-heading-sm">Dresscode &amp; VIP Woodland Pass</h2>

                  <div className="mfg-dresscode-box">
                    <div className="mfg-swatches">
                      {dresscodeSwatches.map((hex, i) => (
                        <span
                          key={i}
                          className="mfg-swatch"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="mfg-dresscode-note">{dresscodeNote}</p>
                  </div>

                  {/* Iconic Masha VIP Lanyard Pass */}
                  <div className="mfg-vip-pass mfg-reveal" data-reveal="scale">
                    <div className="mfg-vip-lanyard" aria-hidden="true">
                      <span className="mfg-vip-clip" />
                    </div>
                    <div className="mfg-vip-card">
                      <FolkloricBandSvg className="mfg-vip-band" />
                      <div className="mfg-vip-inner">
                        <MiniMagentaBowSvg className="mfg-vip-bow" />
                        <span className="mfg-vip-tag">
                          <WoodlandPartyIconSvg name="ticket" className="mfg-icon-xs" />
                          VIP WOODLAND PASS
                        </span>
                        <strong className="mfg-vip-guest">{guestName}</strong>
                        <p className="mfg-vip-meta">
                          {identity.possessiveName} {identity.ageOrdinal} PARTY
                        </p>
                        <p className="mfg-vip-date">
                          {dateDisplay} · {partyStart}
                        </p>
                      </div>
                      <FolkloricBandSvg className="mfg-vip-band" />
                    </div>
                  </div>

                  <button
                    type="button"
                    className="mfg-next-section-btn"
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
              <div className="mfg-section-flow" key={`rsvp-${sectionKey}`}>
                {/* 1. Turut Mengundang — Always at the top of Section 2 */}
                {turutMengundangList.length > 0 && (
                  <>
                    <section className="mfg-band mfg-reveal" data-reveal="up">
                      <BearPawWaxSealSvg className="mfg-mini-seal" />
                      <p className="mfg-kicker">TAMU KEHORMATAN</p>
                      <h2 className="mfg-heading-sm">Turut Mengundang</h2>
                      <div className="mfg-turut-list">
                        {turutMengundangList.map((person, idx) => (
                          <div
                            key={idx}
                            className="mfg-turut-item mfg-reveal"
                            data-reveal={idx % 2 === 0 ? "left" : "right"}
                          >
                            <span className="mfg-turut-dot" aria-hidden="true">✦</span>
                            <span>{person}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                    <WoodlandDividerSvg className="mfg-divider" />
                  </>
                )}

                {/* 2. RSVP & Ucapan Selamat (Strictly 2 options: Hadir / Tidak Hadir) */}
                <section className="mfg-band mfg-reveal" data-reveal="up">
                  {turutMengundangList.length === 0 && (
                    <BearPawWaxSealSvg className="mfg-mini-seal" />
                  )}
                  <p className="mfg-kicker">KONFIRMASI KEHADIRAN</p>
                  <h2 className="mfg-heading-sm">Doa &amp; RSVP Sahabat</h2>
                  <p className="mfg-body-copy">
                    Kehadiran sahabat kecil serta doa tulus ayah dan bunda adalah hadiah terindah bagi{" "}
                    <strong>{identity.displayName}</strong>.
                  </p>

                  {rsvpDone ? (
                    <div className="mfg-rsvp-done mfg-reveal is-visible" data-reveal="scale">
                      <BearPawWaxSealSvg className="mfg-done-seal" />
                      <h3>Terima Kasih, {rsvpName}!</h3>
                      <p>
                        Konfirmasi kehadiran Anda (
                        <strong>{rsvpStatus === "hadir" ? "Hadir" : "Tidak Hadir"}</strong>) telah
                        kami terima dengan penuh sukacita.
                      </p>
                      <button
                        type="button"
                        className="mfg-secondary-btn"
                        onClick={() => setRsvpDone(false)}
                      >
                        Ubah Konfirmasi
                      </button>
                    </div>
                  ) : (
                    <form className="mfg-rsvp-form" onSubmit={handleSubmitRsvp}>
                      <div className="mfg-field">
                        <label htmlFor="mfg-rsvp-name">Nama Tamu / Keluarga</label>
                        <input
                          id="mfg-rsvp-name"
                          type="text"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Contoh: Keluarga Bunda Rina"
                          required
                        />
                      </div>

                      <div className="mfg-field">
                        <span className="mfg-field-label">Konfirmasi Kehadiran</span>
                        <div className="mfg-status-row">
                          <button
                            type="button"
                            className={`mfg-status-btn ${rsvpStatus === "hadir" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("hadir")}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            className={`mfg-status-btn ${rsvpStatus === "tidak" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("tidak")}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="mfg-field">
                        <label htmlFor="mfg-rsvp-msg">Ucapan &amp; Doa untuk {identity.displayName}</label>
                        <textarea
                          id="mfg-rsvp-msg"
                          rows={3}
                          value={rsvpMessage}
                          onChange={(e) => setRsvpMessage(e.target.value)}
                          placeholder={`Tuliskan ucapan selamat ulang tahun untuk ${identity.displayName}...`}
                        />
                      </div>

                      {rsvpError && <p className="mfg-form-error">{rsvpError}</p>}

                      <button
                        type="submit"
                        className="mfg-primary-btn is-full"
                        disabled={rsvpSending}
                      >
                        <WoodlandPartyIconSvg name="heart" className="mfg-icon-sm" />
                        <span>{rsvpSending ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi RSVP"}</span>
                      </button>
                    </form>
                  )}
                </section>

                <WoodlandDividerSvg className="mfg-divider" />

                {/* 3. Kado Digital / Amplop Pesta */}
                <section className="mfg-band mfg-reveal" data-reveal="up">
                  <p className="mfg-kicker">TANDA KASIH</p>
                  <h2 className="mfg-heading-sm">Kado Digital</h2>
                  <p className="mfg-body-copy">
                    Tanpa mengurangi rasa hormat, bagi kerabat yang ingin mengirimkan tanda kasih secara
                    digital dapat melalui rekening berikut:
                  </p>

                  <div className="mfg-gift-list">
                    {accounts.map((acc, idx) => (
                      <div
                        key={acc.id || idx}
                        className="mfg-gift-card mfg-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <div className="mfg-gift-top">
                          <span className="mfg-gift-bank">
                            <WoodlandPartyIconSvg name="gift" className="mfg-icon-xs" />
                            {acc.label}
                          </span>
                          <span className="mfg-gift-type">
                            {acc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                          </span>
                        </div>
                        <strong className="mfg-gift-no">{acc.no}</strong>
                        <p className="mfg-gift-name">a.n. {acc.name}</p>
                        <button
                          type="button"
                          className={`mfg-copy-btn ${copiedId === (acc.id || String(idx)) ? "is-copied" : ""}`}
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

                <WoodlandDividerSvg className="mfg-divider" />

                {/* 4. Grand Closing Woodland Cottage Theater */}
                <footer className="mfg-closing-block mfg-reveal" data-reveal="scale">
                  <div className="mfg-stage-shell is-closing">
                    <div className="mfg-arch-crown-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mashas-forest-gate/mfg-forest-arch.png"
                        alt=""
                        aria-hidden="true"
                        className="mfg-arch-crown-img"
                      />
                    </div>
                    <div className="mfg-cover-stage-body is-closing">
                      <div className="mfg-stage-world">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/mashas-forest-gate/mfg-cottage-world.jpg"
                          alt="Pondok Hutan Dongeng"
                          className="mfg-stage-world-img"
                        />
                        <div className="mfg-stage-sunbeam" aria-hidden="true" />
                        <div className="mfg-stage-sky-scrim" aria-hidden="true" />
                      </div>

                      <OakTimberPillarSvg className="mfg-stage-pillar is-left" />
                      <OakTimberPillarSvg className="mfg-stage-pillar is-right" />

                      <div className="mfg-closing-copy">
                        <BearPawWaxSealSvg className="mfg-closing-seal" />
                        <span className="mfg-closing-kicker">SAMPAI JUMPA DI PESTA</span>
                        <h3 className="mfg-closing-name">{identity.possessiveName} {identity.ageOrdinal}</h3>
                        <p className="mfg-closing-host">{parentHosts}</p>
                      </div>

                      <div className="mfg-cover-characters is-closing">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/mashas-forest-gate/mfg-characters.png"
                          alt="Masha dan Beruang"
                          className="mfg-cover-characters-img"
                        />
                      </div>
                    </div>
                    <div className="mfg-stage-ledge-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mashas-forest-gate/mfg-moss-stage-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="mfg-stage-ledge-img"
                      />
                    </div>
                  </div>
                </footer>
              </div>
            )}
          </article>

          {/* Bottom 2-Section Dock (Detail Pesta | Kado & RSVP — NO Auto Scroll badge) */}
          <nav className="mfg-bottom-dock" aria-label="Navigasi Undangan">
            <button
              type="button"
              className={`mfg-dock-btn ${activeSection === "event" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              <WoodlandPartyIconSvg name="cake" className="mfg-dock-icon" />
              <span>Detail Pesta</span>
            </button>
            <button
              type="button"
              className={`mfg-dock-btn ${activeSection === "rsvp" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              <WoodlandPartyIconSvg name="gift" className="mfg-dock-icon" />
              <span>Kado &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
