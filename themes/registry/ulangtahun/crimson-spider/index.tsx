"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingCrimsonSpider } from "@/themes/shared/FallingCrimsonSpider";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  CrimsonWebDividerSvg,
  GunmetalStagePillarSvg,
  SilverWebBandSvg,
  SpiderPartyIconSvg,
  extractSpiderIdentity,
} from "./SpiderOrnamentsSvg";
import { WebSnapOverlay } from "./WebSnapOverlay";
import "./crimson-spider.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "Bank BCA", no: "1234 5678 90", name: "Keluarga Kenzo" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "0987 6543 21", name: "Keluarga Kenzo" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Kenzo" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#C81E2B", "#202D48", "#D5DCE6", "#3B82F6", "#FAFBFD"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.00 WIB",
    title: "Open Gate & Web Hero Photo Booth",
    desc: "Registrasi tamu, pemakaian Spider VIP Pass, dan sesi foto keren di spot Midtown Rooftop.",
  },
  {
    time: "16.00 WIB",
    title: "Sambutan, Doa & Tiup Lilin",
    desc: "Doa ulang tahun bersama, nyanyian selamat ulang tahun, dan potong kue jaring merah-navy.",
  },
  {
    time: "17.00 WIB",
    title: "Web-Shooter Games, Makan & Goodie Bag",
    desc: "Permainan ketangkasan pahlawan seru, santap bersama sahabat, dan pembagian suvenir.",
  },
];

const DEFAULT_GALLERY = [
  {
    url: "/images/crimson-spider/cs-midtown-world.jpg",
    caption: "Dek Rooftop Senja Kota Midtown",
  },
  {
    url: "/images/crimson-spider/cs-spider-party-hall.jpg",
    caption: "Meja Kue Jaring & Balon Crimson-Navy",
  },
  {
    url: "/images/crimson-spider/cs-rooftop-ledge.jpg",
    caption: "Detail Pita Crimson & Bintang Perak",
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

export default function CrimsonSpiderTheme({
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
    "6th Crimson Web Birthday";
  const identity = extractSpiderIdentity(rawName, rawLabel);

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
    "Midtown Rooftop Loft Hall";
  const venueAddress =
    (typeof dj.alamat_keluarga === "string" && dj.alamat_keluarga.trim()) ||
    (typeof dj.tempat_singkat === "string" && dj.tempat_singkat.trim()) ||
    "Jl. Senopati Raya No. 45, Jakarta Selatan";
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
    `Panggilan aksi untuk seluruh pahlawan cilik! Ayo ayunkan jaringmu dan bergabung merayakan ulang tahun ke-${identity.ageNumber} ${identity.displayName} dalam pesta rooftop penuh keseruan dan tawa!`;

  const dresscodeNote =
    (typeof dj.dresscode_note === "string" && dj.dresscode_note.trim()) ||
    "Crimson Red, Deep Royal Navy, Silver & Crisp White";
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
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Midtown Spider Theme";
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

    const nodes = Array.from(container.querySelectorAll<HTMLElement>(".cs-reveal"));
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
    <div className="cs-root">
      {/* Preserved Desktop Crimson Spider Studio Backdrop */}
      <div className="cs-desktop-bg" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/crimson-spider-bg-wide.jpg"
          alt=""
          className="cs-desktop-bg-wide"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/crimson-spider-bg-portrait.jpg"
          alt=""
          className="cs-desktop-bg-portrait"
        />
        <div className="cs-desktop-bg-vignette" />
      </div>

      {/* Smooth Canvas Falling Silver Foil Shards & Crimson Glints */}
      <FallingCrimsonSpider
        count={isOpen ? 14 : 20}
        contained={previewMode}
        burstKey={burstKey}
      />

      {/* Dynamic ~2.55s Silver Web-Snap & Rooftop Swing Zoom Overlay */}
      <WebSnapOverlay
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
          COVER — 1-SCREEN (100dvh) LIVING MIDTOWN ROOFTOP SPIDER STAGE
      ================================================================= */}
      {!isOpen && (
        <main className={`cs-cover-screen ${isOpening ? "is-launching" : ""}`}>
          <div className="cs-cover-column">
            <div className="cs-stage-shell">
              {/* Top Gunmetal-Navy & Spider Shield Arch Crown (100% width, auto height — exact flush joinery) */}
              <div className="cs-arch-crown-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/crimson-spider/cs-web-arch.png"
                  alt="Gerbang Baja Midtown Crimson Spider"
                  className="cs-arch-crown-img"
                />
              </div>

              {/* Flush Stage Body aligned EXACTLY 96.4% directly under 96.50% gunmetal sill */}
              <div className="cs-stage-body">
                {/* Living Twilight Midtown Rooftop Skyline World */}
                <div className="cs-stage-world">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/crimson-spider/cs-midtown-world.jpg"
                    alt="Cakrawala Kota Midtown Senja"
                    className="cs-stage-world-img"
                  />
                  <div className="cs-stage-city-glow" aria-hidden="true" />
                  <div className="cs-stage-sky-scrim" aria-hidden="true" />
                </div>

                {/* Brushed Gunmetal & Crimson Side Pillars */}
                <GunmetalStagePillarSvg className="cs-stage-pillar is-left" />
                <GunmetalStagePillarSvg className="cs-stage-pillar is-right" />

                {/* Upper Heroic Title Plaque (positioned cleanly above full-body Spider-Man!) */}
                <div className="cs-cover-plaque">
                  <span className="cs-cover-kicker">UNDANGAN PESTA ULANG TAHUN</span>
                  <h1 className="cs-cover-title">{identity.possessiveName}</h1>
                  <p className="cs-cover-age-pill">
                    <span>★ {identity.ageOrdinal}</span> SPIDER BIRTHDAY ★
                  </p>
                  <div className="cs-cover-schedule">
                    <span>{dateDisplay}</span>
                    <span className="cs-cover-dot" aria-hidden="true">•</span>
                    <span>{partyStart}</span>
                  </div>
                </div>

                {/* Twin Gunmetal-Navy Balloon Pedestals (Tucked cleanly behind outer edges) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/crimson-spider/cs-spider-prop-left.png"
                  alt=""
                  aria-hidden="true"
                  className="cs-stage-prop is-left"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/crimson-spider/cs-spider-prop-right.png"
                  alt=""
                  aria-hidden="true"
                  className="cs-stage-prop is-right"
                />

                {/* Full-Body Spider-Man Hero Shield Cameo IN FRONT (z-index: 7 — 100% unobstructed!) */}
                <div className="cs-cover-hero">
                  <div className="cs-hero-cameo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/crimson-spider/cs-spider-hero.jpg"
                      alt="Spider-Man beraksi di atap gedung Midtown"
                      className="cs-cover-hero-img"
                    />
                  </div>
                </div>
              </div>

              {/* Gunmetal Rooftop Parapet & Crimson Ribbon Ledge Base */}
              <div className="cs-stage-ledge-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/crimson-spider/cs-rooftop-ledge.jpg"
                  alt=""
                  aria-hidden="true"
                  className="cs-stage-ledge-img"
                />
              </div>
            </div>

            {/* Guest Name Plate & Web-Snap CTA */}
            <div className="cs-cover-footer">
              <div className="cs-guest-plate">
                <span className="cs-guest-label">Undangan Misi Khusus Untuk</span>
                <strong className="cs-guest-name">{guestName}</strong>
              </div>

              <button
                type="button"
                className="cs-open-btn"
                onClick={handleOpenInvitation}
                disabled={isOpening}
              >
                <span className="cs-open-btn-icon" aria-hidden="true">✦</span>
                <span>Buka Undangan Pesta</span>
                <span className="cs-open-btn-icon" aria-hidden="true">✦</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* =================================================================
          OPENED INVITATION — 1 SEAMLESS SILVER-PEARL FOLIO (2 SECTIONS)
      ================================================================= */}
      {isOpen && (
        <main className="cs-folio-shell" ref={folioRef}>
          <article className="cs-folio-canvas">
            {/* ===========================================================
                SECTION 1: DETAIL PESTA
            =========================================================== */}
            {activeSection === "event" && (
              <div className="cs-section-flow" key={`event-${sectionKey}`}>
                {/* 1. Living Hero Midtown Rooftop Stage */}
                <header className="cs-hero-block cs-reveal" data-reveal="scale">
                  <div className="cs-stage-shell is-hero">
                    <div className="cs-arch-crown-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/crimson-spider/cs-web-arch.png"
                        alt="Gerbang Baja Crimson Spider"
                        className="cs-arch-crown-img"
                      />
                    </div>

                    <div className="cs-stage-body is-hero">
                      <div className="cs-stage-world">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/crimson-spider/cs-midtown-world.jpg"
                          alt="Atap Gedung Kota Midtown"
                          className="cs-stage-world-img"
                        />
                        <div className="cs-stage-city-glow" aria-hidden="true" />
                        <div className="cs-stage-sky-scrim" aria-hidden="true" />
                      </div>

                      <GunmetalStagePillarSvg className="cs-stage-pillar is-left" />
                      <GunmetalStagePillarSvg className="cs-stage-pillar is-right" />

                      <div className="cs-cover-plaque is-hero">
                        <span className="cs-cover-kicker">WEB-SLINGING CELEBRATION</span>
                        <h1 className="cs-cover-title">{identity.possessiveName}</h1>
                        <p className="cs-cover-age-pill">
                          <span>★ {identity.ageOrdinal}</span> SPIDER BIRTHDAY ★
                        </p>
                      </div>

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/crimson-spider/cs-spider-prop-left.png"
                        alt=""
                        aria-hidden="true"
                        className="cs-stage-prop is-left"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/crimson-spider/cs-spider-prop-right.png"
                        alt=""
                        aria-hidden="true"
                        className="cs-stage-prop is-right"
                      />

                      <div className="cs-cover-hero is-hero">
                        <div className="cs-hero-cameo">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/images/crimson-spider/cs-spider-hero.jpg"
                            alt="Spider-Man"
                            className="cs-cover-hero-img"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="cs-stage-ledge-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/crimson-spider/cs-rooftop-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="cs-stage-ledge-img"
                      />
                    </div>
                  </div>
                </header>

                {/* 2. Sambutan & Profil Pahlawan Ulang Tahun */}
                <section className="cs-band cs-reveal" data-reveal="up">
                  <div className="cs-portrait-wrap">
                    {childPhoto ? (
                      <div className="cs-child-portrait-ring">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={childPhoto}
                          alt={identity.displayName}
                          className="cs-child-portrait-img"
                        />
                      </div>
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src="/images/crimson-spider-wax-seal.png"
                        alt="Segel Crimson Spider"
                        className="cs-wax-seal-crest"
                      />
                    )}
                  </div>

                  <p className="cs-kicker">PAHLAWAN ULANG TAHUN</p>
                  <h2 className="cs-heading">{identity.displayName}</h2>
                  <p className="cs-subheading">
                    Merayakan Ulang Tahun ke-{identity.ageNumber} · {rawLabel}
                  </p>
                  <p className="cs-body-copy">{welcomeMessage}</p>
                  <p className="cs-host-line">
                    Salam Hangat, <strong>{parentHosts}</strong>
                  </p>
                </section>

                <CrimsonWebDividerSvg className="cs-divider" />

                {/* 3. Hitung Mundur Pesta */}
                <section className="cs-band cs-reveal" data-reveal="scale">
                  <p className="cs-kicker">COUNTDOWN MISI PESTA</p>
                  <h2 className="cs-heading-sm">Hitung Mundur Aksi Pesta</h2>
                  <div className="cs-countdown-grid">
                    <div className="cs-countdown-cell">
                      <strong>{String(countdown.days).padStart(2, "0")}</strong>
                      <span>Hari</span>
                    </div>
                    <div className="cs-countdown-cell">
                      <strong>{String(countdown.hours).padStart(2, "0")}</strong>
                      <span>Jam</span>
                    </div>
                    <div className="cs-countdown-cell">
                      <strong>{String(countdown.mins).padStart(2, "0")}</strong>
                      <span>Menit</span>
                    </div>
                    <div className="cs-countdown-cell">
                      <strong>{String(countdown.secs).padStart(2, "0")}</strong>
                      <span>Detik</span>
                    </div>
                  </div>
                </section>

                <CrimsonWebDividerSvg className="cs-divider" />

                {/* 4. Aula Pesta Rooftop, Jadwal & Kalender Mini */}
                <section className="cs-band cs-reveal" data-reveal="up">
                  <p className="cs-kicker">WAKTU &amp; LOKASI PESTA</p>
                  <h2 className="cs-heading-sm">Midtown Rooftop Party Hall</h2>

                  <figure className="cs-hall-card cs-reveal" data-reveal="scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/crimson-spider/cs-spider-party-hall.jpg"
                      alt="Meja Kue Jaring Merah-Navy & Balon Rooftop"
                      className="cs-hall-img"
                    />
                    <figcaption className="cs-hall-caption">
                      <SpiderPartyIconSvg name="cake" className="cs-icon-sm" />
                      <span>Kue Jaring Perak · Photo Booth · Web-Shooter Games</span>
                    </figcaption>
                  </figure>

                  <div className="cs-info-stack">
                    <div className="cs-info-row cs-reveal" data-reveal="left">
                      <span className="cs-info-icon is-crimson">
                        <SpiderPartyIconSvg name="calendar" className="cs-icon-md" />
                      </span>
                      <div>
                        <span className="cs-info-label">Hari &amp; Tanggal</span>
                        <strong className="cs-info-value">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="cs-info-row cs-reveal" data-reveal="right">
                      <span className="cs-info-icon is-navy">
                        <SpiderPartyIconSvg name="clock" className="cs-icon-md" />
                      </span>
                      <div>
                        <span className="cs-info-label">Waktu Pesta</span>
                        <strong className="cs-info-value">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="cs-info-row cs-reveal" data-reveal="left">
                      <span className="cs-info-icon is-crimson">
                        <SpiderPartyIconSvg name="pin" className="cs-icon-md" />
                      </span>
                      <div>
                        <span className="cs-info-label">Lokasi Markas</span>
                        <strong className="cs-info-value">{venueName}</strong>
                        <p className="cs-info-sub">{venueAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Mini Midtown Calendar */}
                  <div className="cs-calendar-card cs-reveal" data-reveal="scale">
                    <div className="cs-calendar-head">
                      <span>✦ {calendar.monthYear} ✦</span>
                    </div>
                    <div className="cs-calendar-days">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i} className="cs-cal-dow">
                          {d}
                        </span>
                      ))}
                      {calendar.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`cs-cal-cell ${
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
                    className="cs-primary-btn"
                  >
                    <SpiderPartyIconSvg name="pin" className="cs-icon-sm" />
                    <span>Petunjuk Arah Google Maps</span>
                  </a>
                </section>

                <CrimsonWebDividerSvg className="cs-divider" />

                {/* 5. Rundown Aksi Pesta */}
                <section className="cs-band cs-reveal" data-reveal="up">
                  <p className="cs-kicker">RANGKAIAN ACARA</p>
                  <h2 className="cs-heading-sm">Jadwal Keseruan Pesta</h2>
                  <div className="cs-timeline">
                    {rundownItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="cs-timeline-item cs-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <span className="cs-timeline-badge">{item.time}</span>
                        <div className="cs-timeline-body">
                          <h3>{item.title}</h3>
                          {item.desc && <p>{item.desc}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <CrimsonWebDividerSvg className="cs-divider" />

                {/* 6. Galeri Momen Pahlawan */}
                <section className="cs-band cs-reveal" data-reveal="up">
                  <p className="cs-kicker">GALERI KENANGAN</p>
                  <h2 className="cs-heading-sm">Potret Midtown HQ</h2>
                  <div className="cs-gallery-grid">
                    {galleryItems.map((img, i) => (
                      <figure
                        key={i}
                        className={`cs-gallery-card cs-reveal ${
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

                <CrimsonWebDividerSvg className="cs-divider" />

                {/* 7. Dresscode & Spider Hero VIP Pass */}
                <section className="cs-band cs-reveal" data-reveal="up">
                  <p className="cs-kicker">NUANSA BUSANA &amp; TIKET TAMU</p>
                  <h2 className="cs-heading-sm">Dresscode &amp; Spider Hero VIP Pass</h2>

                  <div className="cs-dresscode-box">
                    <div className="cs-swatches">
                      {dresscodeSwatches.map((hex, i) => (
                        <span
                          key={i}
                          className="cs-swatch"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="cs-dresscode-note">{dresscodeNote}</p>
                  </div>

                  {/* Spider Hero VIP Lanyard Pass */}
                  <div className="cs-vip-pass cs-reveal" data-reveal="scale">
                    <div className="cs-vip-lanyard" aria-hidden="true">
                      <span className="cs-vip-clip" />
                    </div>
                    <div className="cs-vip-card">
                      <SilverWebBandSvg className="cs-vip-band" />
                      <div className="cs-vip-inner">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/crimson-spider-wax-seal.png"
                          alt=""
                          aria-hidden="true"
                          className="cs-vip-seal"
                        />
                        <span className="cs-vip-tag">
                          <SpiderPartyIconSvg name="spider" className="cs-icon-xs" />
                          MIDTOWN SPIDER VIP PASS
                        </span>
                        <strong className="cs-vip-guest">{guestName}</strong>
                        <p className="cs-vip-meta">
                          {identity.possessiveName} {identity.ageOrdinal} MISSION
                        </p>
                        <p className="cs-vip-date">
                          {dateDisplay} · {partyStart}
                        </p>
                      </div>
                      <SilverWebBandSvg className="cs-vip-band" />
                    </div>
                  </div>

                  <button
                    type="button"
                    className="cs-next-section-btn"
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
              <div className="cs-section-flow" key={`rsvp-${sectionKey}`}>
                {/* 1. Turut Mengundang — Top of Section 2 */}
                {turutMengundangList.length > 0 && (
                  <>
                    <section className="cs-band cs-reveal" data-reveal="up">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/crimson-spider-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="cs-mini-seal"
                      />
                      <p className="cs-kicker">TAMU KEHORMATAN</p>
                      <h2 className="cs-heading-sm">Turut Mengundang</h2>
                      <div className="cs-turut-list">
                        {turutMengundangList.map((person, idx) => (
                          <div
                            key={idx}
                            className="cs-turut-item cs-reveal"
                            data-reveal={idx % 2 === 0 ? "left" : "right"}
                          >
                            <span className="cs-turut-dot" aria-hidden="true">✦</span>
                            <span>{person}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                    <CrimsonWebDividerSvg className="cs-divider" />
                  </>
                )}

                {/* 2. RSVP & Ucapan Selamat (Strictly 2 options: Hadir / Tidak Hadir) */}
                <section className="cs-band cs-reveal" data-reveal="up">
                  {turutMengundangList.length === 0 && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src="/images/crimson-spider-wax-seal.png"
                      alt=""
                      aria-hidden="true"
                      className="cs-mini-seal"
                    />
                  )}
                  <p className="cs-kicker">KONFIRMASI KEHADIRAN</p>
                  <h2 className="cs-heading-sm">RSVP &amp; Doa Pahlawan</h2>
                  <p className="cs-body-copy">
                    Konfirmasikan kehadiran sahabat kecil serta tuliskan ucapan dan doa terbaik untuk{" "}
                    <strong>{identity.displayName}</strong>!
                  </p>

                  {rsvpDone ? (
                    <div className="cs-rsvp-done cs-reveal is-visible" data-reveal="scale">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/crimson-spider-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="cs-done-seal"
                      />
                      <h3>Terima Kasih, {rsvpName}!</h3>
                      <p>
                        Konfirmasi kehadiran Anda (
                        <strong>{rsvpStatus === "hadir" ? "Hadir" : "Tidak Hadir"}</strong>) telah
                        kami terima di Midtown HQ!
                      </p>
                      <button
                        type="button"
                        className="cs-secondary-btn"
                        onClick={() => setRsvpDone(false)}
                      >
                        Ubah Konfirmasi
                      </button>
                    </div>
                  ) : (
                    <form className="cs-rsvp-form" onSubmit={handleSubmitRsvp}>
                      <div className="cs-field">
                        <label htmlFor="cs-rsvp-name">Nama Tamu / Keluarga</label>
                        <input
                          id="cs-rsvp-name"
                          type="text"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Contoh: Keluarga Papa Budi"
                          required
                        />
                      </div>

                      <div className="cs-field">
                        <span className="cs-field-label">Konfirmasi Kehadiran</span>
                        <div className="cs-status-row">
                          <button
                            type="button"
                            className={`cs-status-btn ${rsvpStatus === "hadir" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("hadir")}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            className={`cs-status-btn ${rsvpStatus === "tidak" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("tidak")}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="cs-field">
                        <label htmlFor="cs-rsvp-msg">Ucapan &amp; Doa untuk {identity.displayName}</label>
                        <textarea
                          id="cs-rsvp-msg"
                          rows={3}
                          value={rsvpMessage}
                          onChange={(e) => setRsvpMessage(e.target.value)}
                          placeholder={`Tuliskan ucapan selamat ulang tahun untuk ${identity.displayName}...`}
                        />
                      </div>

                      {rsvpError && <p className="cs-form-error">{rsvpError}</p>}

                      <button
                        type="submit"
                        className="cs-primary-btn is-full"
                        disabled={rsvpSending}
                      >
                        <SpiderPartyIconSvg name="heart" className="cs-icon-sm" />
                        <span>{rsvpSending ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi RSVP"}</span>
                      </button>
                    </form>
                  )}
                </section>

                <CrimsonWebDividerSvg className="cs-divider" />

                {/* 3. Kado Digital */}
                <section className="cs-band cs-reveal" data-reveal="up">
                  <p className="cs-kicker">TANDA KASIH</p>
                  <h2 className="cs-heading-sm">Kado Digital</h2>
                  <p className="cs-body-copy">
                    Tanpa mengurangi rasa hormat, bagi kerabat yang ingin mengirimkan tanda kasih secara
                    digital dapat melalui rekening berikut:
                  </p>

                  <div className="cs-gift-list">
                    {accounts.map((acc, idx) => (
                      <div
                        key={acc.id || idx}
                        className="cs-gift-card cs-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <div className="cs-gift-top">
                          <span className="cs-gift-bank">
                            <SpiderPartyIconSvg name="gift" className="cs-icon-xs" />
                            {acc.label}
                          </span>
                          <span className="cs-gift-type">
                            {acc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                          </span>
                        </div>
                        <strong className="cs-gift-no">{acc.no}</strong>
                        <p className="cs-gift-name">a.n. {acc.name}</p>
                        <button
                          type="button"
                          className={`cs-copy-btn ${copiedId === (acc.id || String(idx)) ? "is-copied" : ""}`}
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

                <CrimsonWebDividerSvg className="cs-divider" />

                {/* 4. Grand Closing Midtown Rooftop Theater */}
                <footer className="cs-closing-block cs-reveal" data-reveal="scale">
                  <div className="cs-stage-shell is-closing">
                    <div className="cs-arch-crown-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/crimson-spider/cs-web-arch.png"
                        alt=""
                        aria-hidden="true"
                        className="cs-arch-crown-img"
                      />
                    </div>
                    <div className="cs-stage-body is-closing">
                      <div className="cs-stage-world">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/crimson-spider/cs-midtown-world.jpg"
                          alt="Atap Kota Midtown"
                          className="cs-stage-world-img"
                        />
                        <div className="cs-stage-city-glow" aria-hidden="true" />
                        <div className="cs-stage-sky-scrim" aria-hidden="true" />
                      </div>

                      <GunmetalStagePillarSvg className="cs-stage-pillar is-left" />
                      <GunmetalStagePillarSvg className="cs-stage-pillar is-right" />

                      <div className="cs-closing-copy">
                        <span className="cs-closing-kicker">SAMPAI JUMPA DI MIDTOWN!</span>
                        <h3 className="cs-closing-name">
                          {identity.possessiveName} {identity.ageOrdinal}
                        </h3>
                        <p className="cs-closing-host">{parentHosts}</p>
                      </div>

                      <div className="cs-cover-hero is-closing">
                        <div className="cs-hero-cameo is-closing">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/images/crimson-spider/cs-spider-hero.jpg"
                            alt="Spider-Man"
                            className="cs-cover-hero-img"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="cs-stage-ledge-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/crimson-spider/cs-rooftop-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="cs-stage-ledge-img"
                      />
                    </div>
                  </div>
                </footer>
              </div>
            )}
          </article>

          {/* Bottom 2-Section Dock (Detail Pesta | Kado & RSVP — NO Auto Scroll badge) */}
          <nav className="cs-bottom-dock" aria-label="Navigasi Undangan">
            <button
              type="button"
              className={`cs-dock-btn ${activeSection === "event" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              <SpiderPartyIconSvg name="cake" className="cs-dock-icon" />
              <span>Detail Pesta</span>
            </button>
            <button
              type="button"
              className={`cs-dock-btn ${activeSection === "rsvp" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              <SpiderPartyIconSvg name="gift" className="cs-dock-icon" />
              <span>Kado &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
