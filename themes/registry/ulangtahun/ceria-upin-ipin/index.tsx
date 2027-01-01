"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingCeriaUpinIpin } from "@/themes/shared/FallingCeriaUpinIpin";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  BambooStagePillarSvg,
  KampungBuntingBandSvg,
  KampungPartyIconSvg,
  TropicalDividerSvg,
  extractUpinIpinIdentity,
} from "./TropicalOrnamentsSvg";
import { TropicalSunburstOverlay } from "./TropicalSunburstOverlay";
import "./ceria-upin-ipin.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "Bank BCA", no: "1234 5678 90", name: "Keluarga Kenzo" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "0987 6543 21", name: "Keluarga Kenzo" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Kenzo" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#F7C927", "#4FA9E3", "#2E8B57", "#E85D4A", "#FAF4E8"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.00 WIB",
    title: "Open Gate & Kampung Durian VIP Pass",
    desc: "Registrasi sahabat kecil, pemasangan lanyard VIP Pass, dan foto ceria bersama Upin & Ipin.",
  },
  {
    time: "16.00 WIB",
    title: "Doa Bersama, Tiup Lilin & Potong Kue",
    desc: "Sambutan hangat keluarga, doa ulang tahun, dan momen tiup lilin kue bintang tropis.",
  },
  {
    time: "17.00 WIB",
    title: "Games Gasing, Ayam Goreng & Goodie Bag",
    desc: "Permainan tradisional seru, santap ayam goreng favorit, dan pembagian suvenir kenangan.",
  },
];

const DEFAULT_GALLERY = [
  {
    url: "/images/ceria-upin-ipin/cui-kampung-world.jpg",
    caption: "Halaman Rumah Kampung Tropis Ceria",
  },
  {
    url: "/images/ceria-upin-ipin/cui-fiesta-party-hall.jpg",
    caption: "Meja Kue Bintang & Balon Tropis",
  },
  {
    url: "/images/ceria-upin-ipin/cui-bamboo-ledge.jpg",
    caption: "Dekorasi Pita Kuning-Biru & Kembang Sepatu",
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

export default function CeriaUpinIpinTheme({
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
    "6th Tropical Birthday Fiesta";
  const identity = extractUpinIpinIdentity(rawName, rawLabel);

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
    "Taman Bermain Kampung Ceria";
  const venueAddress =
    (typeof dj.alamat_keluarga === "string" && dj.alamat_keluarga.trim()) ||
    (typeof dj.tempat_singkat === "string" && dj.tempat_singkat.trim()) ||
    "Jl. Taman Tropis No. 18, Kemang, Jakarta Selatan";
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
    `Betul! Betul! Betul! Dengan penuh syukur dan keceriaan, kami mengundang sahabat kecil beserta ayah dan bunda untuk hadir merayakan ulang tahun ${identity.displayName} yang ke-${identity.ageNumber} di pesta kebun penuh tawa!`;

  const dresscodeNote =
    (typeof dj.dresscode_note === "string" && dj.dresscode_note.trim()) ||
    "Sunny Yellow, Sky Blue, Tropical Green & Coral";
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
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Ceria Kampung Tropis";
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

  // RSVP State (strictly 2 options: "hadir" | "tidak")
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

  // Countdown ticker (uses primitive eventTargetMs!)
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

    const nodes = Array.from(container.querySelectorAll<HTMLElement>(".cui-reveal"));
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
    <div className="cui-root">
      {/* Preserved Desktop Woven Rattan & Tropical Flat-Lay Backdrop */}
      <div className="cui-desktop-bg" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ceria-upin-ipin-bg-wide.jpg"
          alt=""
          className="cui-desktop-bg-wide"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ceria-upin-ipin-bg-portrait.jpg"
          alt=""
          className="cui-desktop-bg-portrait"
        />
        <div className="cui-desktop-bg-vignette" />
      </div>

      {/* GPU-Composited Falling Tropical Stars, Kamboja & Leaves */}
      <FallingCeriaUpinIpin
        count={isOpen ? 12 : 18}
        contained={previewMode}
        burstKey={burstKey}
      />

      {/* Playful ~2.65s Tropical Sunshine Burst & Kampung Gate Zoom Overlay */}
      <TropicalSunburstOverlay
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
          COVER — 1-SCREEN (100dvh) LIVING KAMPUNG DURIAN TROPICAL STAGE
      ================================================================= */}
      {!isOpen && (
        <main className={`cui-cover-screen ${isOpening ? "is-launching" : ""}`}>
          <div className="cui-cover-column">
            <div className="cui-stage-shell">
              {/* Top Carved Bamboo & Hibiscus Arch Crown (100% width, auto height — ZERO distortion) */}
              <div className="cui-arch-crown-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ceria-upin-ipin/cui-tropical-arch.png"
                  alt="Gerbang Bambu Tropis Ceria"
                  className="cui-arch-crown-img"
                />
              </div>

              {/* Flush Stage Body aligned EXACTLY 95.6% directly under 95.75% bamboo sill */}
              <div className="cui-stage-body">
                {/* Living Sunlit Kampung Stilt House World */}
                <div className="cui-stage-world">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/ceria-upin-ipin/cui-kampung-world.jpg"
                    alt="Halaman Rumah Panggung Kampung Tropis"
                    className="cui-stage-world-img"
                  />
                  <div className="cui-stage-sunbeam" aria-hidden="true" />
                  <div className="cui-stage-sky-scrim" aria-hidden="true" />
                </div>

                {/* Natural Bamboo Side Pillars */}
                <BambooStagePillarSvg className="cui-stage-pillar is-left" />
                <BambooStagePillarSvg className="cui-stage-pillar is-right" />

                {/* Upper Sunny Storybook Plaque (positioned cleanly above Upin & Ipin's heads!) */}
                <div className="cui-cover-plaque">
                  <span className="cui-cover-kicker">UNDANGAN ULANG TAHUN</span>
                  <h1 className="cui-cover-title">{identity.displayName}</h1>
                  <p className="cui-cover-age-pill">
                    <span>★ {identity.ageOrdinal}</span> BIRTHDAY FIESTA ★
                  </p>
                  <div className="cui-cover-schedule">
                    <span>{dateDisplay}</span>
                    <span className="cui-cover-dot" aria-hidden="true">•</span>
                    <span>{partyStart}</span>
                  </div>
                </div>

                {/* Twin Tropical Rattan Balloon Stools (Tucked cleanly behind outer left/right edges) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ceria-upin-ipin/cui-party-prop-left.png"
                  alt=""
                  aria-hidden="true"
                  className="cui-stage-prop is-left"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ceria-upin-ipin/cui-party-prop-right.png"
                  alt=""
                  aria-hidden="true"
                  className="cui-stage-prop is-right"
                />

                {/* Preserved Upin & Ipin 3D Waving Joyfully IN FRONT (z-index: 7 — 100% unobstructed!) */}
                <div className="cui-cover-characters">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/ceria-upin-ipin-hero.png"
                    alt="Upin dan Ipin melambai ceria"
                    className="cui-cover-characters-img"
                  />
                </div>
              </div>

              {/* Woven Rattan & Hibiscus Veranda Ledge Base */}
              <div className="cui-stage-ledge-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ceria-upin-ipin/cui-bamboo-ledge.jpg"
                  alt=""
                  aria-hidden="true"
                  className="cui-stage-ledge-img"
                />
              </div>
            </div>

            {/* Guest Name Plate & Sunny CTA Button */}
            <div className="cui-cover-footer">
              <div className="cui-guest-plate">
                <span className="cui-guest-label">Kepada Yth. Sahabat &amp; Keluarga</span>
                <strong className="cui-guest-name">{guestName}</strong>
              </div>

              <button
                type="button"
                className="cui-open-btn"
                onClick={handleOpenInvitation}
                disabled={isOpening}
              >
                <span className="cui-open-btn-star" aria-hidden="true">★</span>
                <span>Buka Undangan Pesta</span>
                <span className="cui-open-btn-star" aria-hidden="true">★</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* =================================================================
          OPENED INVITATION — 1 SEAMLESS WARM CREAM FOLIO (2 SECTIONS)
      ================================================================= */}
      {isOpen && (
        <main className="cui-folio-shell" ref={folioRef}>
          <article className="cui-folio-canvas">
            {/* ===========================================================
                SECTION 1: DETAIL PESTA
            =========================================================== */}
            {activeSection === "event" && (
              <div className="cui-section-flow" key={`event-${sectionKey}`}>
                {/* 1. Living Hero Kampung Durian Stage */}
                <header className="cui-hero-block cui-reveal" data-reveal="scale">
                  <div className="cui-stage-shell is-hero">
                    <div className="cui-arch-crown-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/ceria-upin-ipin/cui-tropical-arch.png"
                        alt="Gerbang Bambu Tropis"
                        className="cui-arch-crown-img"
                      />
                    </div>

                    <div className="cui-stage-body is-hero">
                      <div className="cui-stage-world">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/ceria-upin-ipin/cui-kampung-world.jpg"
                          alt="Halaman Kampung Tropis"
                          className="cui-stage-world-img"
                        />
                        <div className="cui-stage-sunbeam" aria-hidden="true" />
                        <div className="cui-stage-sky-scrim" aria-hidden="true" />
                      </div>

                      <BambooStagePillarSvg className="cui-stage-pillar is-left" />
                      <BambooStagePillarSvg className="cui-stage-pillar is-right" />

                      <div className="cui-cover-plaque is-hero">
                        <span className="cui-cover-kicker">BETUL! BETUL! BETUL!</span>
                        <h1 className="cui-cover-title">{identity.displayName}</h1>
                        <p className="cui-cover-age-pill">
                          <span>★ {identity.ageOrdinal}</span> BIRTHDAY FIESTA ★
                        </p>
                      </div>

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/ceria-upin-ipin/cui-party-prop-left.png"
                        alt=""
                        aria-hidden="true"
                        className="cui-stage-prop is-left"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/ceria-upin-ipin/cui-party-prop-right.png"
                        alt=""
                        aria-hidden="true"
                        className="cui-stage-prop is-right"
                      />

                      <div className="cui-cover-characters is-hero">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/ceria-upin-ipin-hero.png"
                          alt="Upin dan Ipin"
                          className="cui-cover-characters-img"
                        />
                      </div>
                    </div>

                    <div className="cui-stage-ledge-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/ceria-upin-ipin/cui-bamboo-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="cui-stage-ledge-img"
                      />
                    </div>
                  </div>
                </header>

                {/* 2. Sambutan & Profil Bintang Ulang Tahun */}
                <section className="cui-band cui-reveal" data-reveal="up">
                  <div className="cui-portrait-wrap">
                    {childPhoto ? (
                      <div className="cui-child-portrait-ring">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={childPhoto}
                          alt={identity.displayName}
                          className="cui-child-portrait-img"
                        />
                      </div>
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src="/images/ceria-upin-ipin-wax-seal.png"
                        alt="Segel Emas U&I"
                        className="cui-wax-seal-crest"
                      />
                    )}
                  </div>

                  <p className="cui-kicker">BINTANG ULANG TAHUN</p>
                  <h2 className="cui-heading">{identity.displayName}</h2>
                  <p className="cui-subheading">
                    Merayakan Ulang Tahun ke-{identity.ageNumber} · {rawLabel}
                  </p>
                  <p className="cui-body-copy">{welcomeMessage}</p>
                  <p className="cui-host-line">
                    Salam Ceria, <strong>{parentHosts}</strong>
                  </p>
                </section>

                <TropicalDividerSvg className="cui-divider" />

                {/* 3. Hitung Mundur Pesta */}
                <section className="cui-band cui-reveal" data-reveal="scale">
                  <p className="cui-kicker">MENUJU HARI CERIA</p>
                  <h2 className="cui-heading-sm">Hitung Mundur Pesta</h2>
                  <div className="cui-countdown-grid">
                    <div className="cui-countdown-cell">
                      <strong>{String(countdown.days).padStart(2, "0")}</strong>
                      <span>Hari</span>
                    </div>
                    <div className="cui-countdown-cell">
                      <strong>{String(countdown.hours).padStart(2, "0")}</strong>
                      <span>Jam</span>
                    </div>
                    <div className="cui-countdown-cell">
                      <strong>{String(countdown.mins).padStart(2, "0")}</strong>
                      <span>Menit</span>
                    </div>
                    <div className="cui-countdown-cell">
                      <strong>{String(countdown.secs).padStart(2, "0")}</strong>
                      <span>Detik</span>
                    </div>
                  </div>
                </section>

                <TropicalDividerSvg className="cui-divider" />

                {/* 4. Aula Pesta, Jadwal & Kalender Mini */}
                <section className="cui-band cui-reveal" data-reveal="up">
                  <p className="cui-kicker">WAKTU &amp; LOKASI PESTA</p>
                  <h2 className="cui-heading-sm">Pesta Kebun Kampung Tropis</h2>

                  <figure className="cui-hall-card cui-reveal" data-reveal="scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/ceria-upin-ipin/cui-fiesta-party-hall.jpg"
                      alt="Meja Kue Bintang & Balon Pesta Tropis"
                      className="cui-hall-img"
                    />
                    <figcaption className="cui-hall-caption">
                      <KampungPartyIconSvg name="cake" className="cui-icon-sm" />
                      <span>Kue Bintang · Ayam Goreng · Games Gasing Ceria</span>
                    </figcaption>
                  </figure>

                  <div className="cui-info-stack">
                    <div className="cui-info-row cui-reveal" data-reveal="left">
                      <span className="cui-info-icon is-yellow">
                        <KampungPartyIconSvg name="calendar" className="cui-icon-md" />
                      </span>
                      <div>
                        <span className="cui-info-label">Hari &amp; Tanggal</span>
                        <strong className="cui-info-value">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="cui-info-row cui-reveal" data-reveal="right">
                      <span className="cui-info-icon is-sky">
                        <KampungPartyIconSvg name="clock" className="cui-icon-md" />
                      </span>
                      <div>
                        <span className="cui-info-label">Waktu Pesta</span>
                        <strong className="cui-info-value">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="cui-info-row cui-reveal" data-reveal="left">
                      <span className="cui-info-icon is-coral">
                        <KampungPartyIconSvg name="pin" className="cui-icon-md" />
                      </span>
                      <div>
                        <span className="cui-info-label">Lokasi Acara</span>
                        <strong className="cui-info-value">{venueName}</strong>
                        <p className="cui-info-sub">{venueAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Mini Tropical Calendar */}
                  <div className="cui-calendar-card cui-reveal" data-reveal="scale">
                    <div className="cui-calendar-head">
                      <span>★ {calendar.monthYear} ★</span>
                    </div>
                    <div className="cui-calendar-days">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i} className="cui-cal-dow">
                          {d}
                        </span>
                      ))}
                      {calendar.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`cui-cal-cell ${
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
                    className="cui-primary-btn"
                  >
                    <KampungPartyIconSvg name="pin" className="cui-icon-sm" />
                    <span>Petunjuk Arah Google Maps</span>
                  </a>
                </section>

                <TropicalDividerSvg className="cui-divider" />

                {/* 5. Rundown Keseruan Pesta */}
                <section className="cui-band cui-reveal" data-reveal="up">
                  <p className="cui-kicker">RANGKAIAN ACARA</p>
                  <h2 className="cui-heading-sm">Jadwal Keseruan Pesta</h2>
                  <div className="cui-timeline">
                    {rundownItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="cui-timeline-item cui-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <span className="cui-timeline-badge">{item.time}</span>
                        <div className="cui-timeline-body">
                          <h3>{item.title}</h3>
                          {item.desc && <p>{item.desc}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <TropicalDividerSvg className="cui-divider" />

                {/* 6. Galeri Momen Ceria */}
                <section className="cui-band cui-reveal" data-reveal="up">
                  <p className="cui-kicker">GALERI KENANGAN</p>
                  <h2 className="cui-heading-sm">Potret Kampung Ceria</h2>
                  <div className="cui-gallery-grid">
                    {galleryItems.map((img, i) => (
                      <figure
                        key={i}
                        className={`cui-gallery-card cui-reveal ${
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

                <TropicalDividerSvg className="cui-divider" />

                {/* 7. Dresscode & Kampung Durian VIP Pass */}
                <section className="cui-band cui-reveal" data-reveal="up">
                  <p className="cui-kicker">NUANSA BUSANA &amp; TIKET TAMU</p>
                  <h2 className="cui-heading-sm">Dresscode &amp; Kampung Durian VIP Pass</h2>

                  <div className="cui-dresscode-box">
                    <div className="cui-swatches">
                      {dresscodeSwatches.map((hex, i) => (
                        <span
                          key={i}
                          className="cui-swatch"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="cui-dresscode-note">{dresscodeNote}</p>
                  </div>

                  {/* Iconic Kampung Durian VIP Lanyard Pass */}
                  <div className="cui-vip-pass cui-reveal" data-reveal="scale">
                    <div className="cui-vip-lanyard" aria-hidden="true">
                      <span className="cui-vip-clip" />
                    </div>
                    <div className="cui-vip-card">
                      <KampungBuntingBandSvg className="cui-vip-band" />
                      <div className="cui-vip-inner">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/ceria-upin-ipin-wax-seal.png"
                          alt=""
                          aria-hidden="true"
                          className="cui-vip-seal"
                        />
                        <span className="cui-vip-tag">
                          <KampungPartyIconSvg name="ticket" className="cui-icon-xs" />
                          KAMPUNG DURIAN VIP PASS
                        </span>
                        <strong className="cui-vip-guest">{guestName}</strong>
                        <p className="cui-vip-meta">
                          {identity.displayName.toUpperCase()} · {identity.ageOrdinal} FIESTA
                        </p>
                        <p className="cui-vip-date">
                          {dateDisplay} · {partyStart}
                        </p>
                      </div>
                      <KampungBuntingBandSvg className="cui-vip-band" />
                    </div>
                  </div>

                  <button
                    type="button"
                    className="cui-next-section-btn"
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
              <div className="cui-section-flow" key={`rsvp-${sectionKey}`}>
                {/* 1. Turut Mengundang — Top of Section 2 */}
                {turutMengundangList.length > 0 && (
                  <>
                    <section className="cui-band cui-reveal" data-reveal="up">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/ceria-upin-ipin-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="cui-mini-seal"
                      />
                      <p className="cui-kicker">TAMU KEHORMATAN</p>
                      <h2 className="cui-heading-sm">Turut Mengundang</h2>
                      <div className="cui-turut-list">
                        {turutMengundangList.map((person, idx) => (
                          <div
                            key={idx}
                            className="cui-turut-item cui-reveal"
                            data-reveal={idx % 2 === 0 ? "left" : "right"}
                          >
                            <span className="cui-turut-dot" aria-hidden="true">★</span>
                            <span>{person}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                    <TropicalDividerSvg className="cui-divider" />
                  </>
                )}

                {/* 2. RSVP & Ucapan Selamat (Strictly 2 options: Hadir / Tidak Hadir) */}
                <section className="cui-band cui-reveal" data-reveal="up">
                  {turutMengundangList.length === 0 && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src="/images/ceria-upin-ipin-wax-seal.png"
                      alt=""
                      aria-hidden="true"
                      className="cui-mini-seal"
                    />
                  )}
                  <p className="cui-kicker">KONFIRMASI KEHADIRAN</p>
                  <h2 className="cui-heading-sm">Doa &amp; RSVP Sahabat</h2>
                  <p className="cui-body-copy">
                    Kehadiran sahabat kecil serta doa tulus ayah dan bunda adalah kado terindah bagi{" "}
                    <strong>{identity.displayName}</strong>!
                  </p>

                  {rsvpDone ? (
                    <div className="cui-rsvp-done cui-reveal is-visible" data-reveal="scale">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/ceria-upin-ipin-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="cui-done-seal"
                      />
                      <h3>Terima Kasih, {rsvpName}!</h3>
                      <p>
                        Konfirmasi kehadiran Anda (
                        <strong>{rsvpStatus === "hadir" ? "Hadir" : "Tidak Hadir"}</strong>) telah
                        kami terima. Sampai jumpa di pesta!
                      </p>
                      <button
                        type="button"
                        className="cui-secondary-btn"
                        onClick={() => setRsvpDone(false)}
                      >
                        Ubah Konfirmasi
                      </button>
                    </div>
                  ) : (
                    <form className="cui-rsvp-form" onSubmit={handleSubmitRsvp}>
                      <div className="cui-field">
                        <label htmlFor="cui-rsvp-name">Nama Tamu / Keluarga</label>
                        <input
                          id="cui-rsvp-name"
                          type="text"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Contoh: Keluarga Bunda Dewi"
                          required
                        />
                      </div>

                      <div className="cui-field">
                        <span className="cui-field-label">Konfirmasi Kehadiran</span>
                        <div className="cui-status-row">
                          <button
                            type="button"
                            className={`cui-status-btn ${rsvpStatus === "hadir" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("hadir")}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            className={`cui-status-btn ${rsvpStatus === "tidak" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("tidak")}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="cui-field">
                        <label htmlFor="cui-rsvp-msg">Ucapan &amp; Doa untuk {identity.displayName}</label>
                        <textarea
                          id="cui-rsvp-msg"
                          rows={3}
                          value={rsvpMessage}
                          onChange={(e) => setRsvpMessage(e.target.value)}
                          placeholder={`Tuliskan ucapan selamat ulang tahun untuk ${identity.displayName}...`}
                        />
                      </div>

                      {rsvpError && <p className="cui-form-error">{rsvpError}</p>}

                      <button
                        type="submit"
                        className="cui-primary-btn is-full"
                        disabled={rsvpSending}
                      >
                        <KampungPartyIconSvg name="heart" className="cui-icon-sm" />
                        <span>{rsvpSending ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi RSVP"}</span>
                      </button>
                    </form>
                  )}
                </section>

                <TropicalDividerSvg className="cui-divider" />

                {/* 3. Kado Digital / Amplop Pesta */}
                <section className="cui-band cui-reveal" data-reveal="up">
                  <p className="cui-kicker">TANDA KASIH</p>
                  <h2 className="cui-heading-sm">Kado Digital</h2>
                  <p className="cui-body-copy">
                    Tanpa mengurangi rasa hormat, bagi kerabat yang ingin mengirimkan tanda kasih secara
                    digital dapat melalui rekening berikut:
                  </p>

                  <div className="cui-gift-list">
                    {accounts.map((acc, idx) => (
                      <div
                        key={acc.id || idx}
                        className="cui-gift-card cui-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <div className="cui-gift-top">
                          <span className="cui-gift-bank">
                            <KampungPartyIconSvg name="gift" className="cui-icon-xs" />
                            {acc.label}
                          </span>
                          <span className="cui-gift-type">
                            {acc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                          </span>
                        </div>
                        <strong className="cui-gift-no">{acc.no}</strong>
                        <p className="cui-gift-name">a.n. {acc.name}</p>
                        <button
                          type="button"
                          className={`cui-copy-btn ${copiedId === (acc.id || String(idx)) ? "is-copied" : ""}`}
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

                <TropicalDividerSvg className="cui-divider" />

                {/* 4. Grand Closing Kampung Durian Fiesta Theater (featuring Upin & Ipin Beckon!) */}
                <footer className="cui-closing-block cui-reveal" data-reveal="scale">
                  <div className="cui-stage-shell is-closing">
                    <div className="cui-arch-crown-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/ceria-upin-ipin/cui-tropical-arch.png"
                        alt=""
                        aria-hidden="true"
                        className="cui-arch-crown-img"
                      />
                    </div>
                    <div className="cui-stage-body is-closing">
                      <div className="cui-stage-world">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/ceria-upin-ipin/cui-kampung-world.jpg"
                          alt="Halaman Kampung Tropis"
                          className="cui-stage-world-img"
                        />
                        <div className="cui-stage-sunbeam" aria-hidden="true" />
                        <div className="cui-stage-sky-scrim" aria-hidden="true" />
                      </div>

                      <BambooStagePillarSvg className="cui-stage-pillar is-left" />
                      <BambooStagePillarSvg className="cui-stage-pillar is-right" />

                      <div className="cui-closing-copy">
                        <span className="cui-closing-kicker">SAMPAI JUMPA DI PESTA!</span>
                        <h3 className="cui-closing-name">
                          {identity.displayName} · {identity.ageOrdinal}
                        </h3>
                        <p className="cui-closing-host">{parentHosts}</p>
                      </div>

                      <div className="cui-cover-characters is-closing">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/ceria-upin-ipin-beckon.png"
                          alt="Upin dan Ipin mengajak bermain"
                          className="cui-cover-characters-img"
                        />
                      </div>
                    </div>
                    <div className="cui-stage-ledge-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/ceria-upin-ipin/cui-bamboo-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="cui-stage-ledge-img"
                      />
                    </div>
                  </div>
                </footer>
              </div>
            )}
          </article>

          {/* Bottom 2-Section Dock (Detail Pesta | Kado & RSVP — NO Auto Scroll badge) */}
          <nav className="cui-bottom-dock" aria-label="Navigasi Undangan">
            <button
              type="button"
              className={`cui-dock-btn ${activeSection === "event" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              <KampungPartyIconSvg name="cake" className="cui-dock-icon" />
              <span>Detail Pesta</span>
            </button>
            <button
              type="button"
              className={`cui-dock-btn ${activeSection === "rsvp" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              <KampungPartyIconSvg name="gift" className="cui-dock-icon" />
              <span>Kado &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
