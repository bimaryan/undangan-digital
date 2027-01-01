"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingMauveCouture } from "@/themes/shared/FallingMauveCouture";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  AtelierMonogramCrestSvg,
  CoutureDividerSvg,
  CoutureIconSvg,
  extractCoutureIdentity,
} from "./CoutureOrnamentsSvg";
import { ButterflyVeilOverlay } from "./ButterflyVeilOverlay";
import "./mauve-couture.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "Bank BCA", no: "1234 5678 90", name: "Keluarga Clara" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "0987 6543 21", name: "Keluarga Clara" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Clara" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#F6F1EA", "#9E4A6E", "#E6BEC5", "#C69E5B", "#5A4E48"];

const DEFAULT_RUNDOWN = [
  {
    time: "17.30 WIB",
    title: "Welcome Tea & Conservatory Photo Session",
    desc: "Penyambutan sahabat di konservatori kaca, sajian rose tea, dan sesi foto editorial bersama.",
  },
  {
    time: "18.30 WIB",
    title: "Sweet Seventeen Toast & Tiup Lilin",
    desc: "Sambutan hangat keluarga, doa syukur, pemotongan kue haute couture, dan momen tiup lilin.",
  },
  {
    time: "19.30 WIB",
    title: "Gala Dinner, Games & Sweet Memories",
    desc: "Santap malam elegan, permainan seru bersama sahabat, dan berbagi kenangan indah.",
  },
];

const DEFAULT_GALLERY = [
  {
    url: "/images/mauve-couture/mc-atelier-world.jpg",
    caption: "Konservatori Kaca & Chandelier Senja",
  },
  {
    url: "/images/mauve-couture/mc-soiree-hall.jpg",
    caption: "Meja Gala Dinner & Kue Sweet Seventeen",
  },
  {
    url: "/images/mauve-couture/mc-satin-ledge.jpg",
    caption: "Detail Pita Sutra Mauve & Mutiara",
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
    const parsed = new Date(`${clean}T17:30:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-07-15T17:30:00+07:00");
}

function formatDateLongId(dateObj: Date): string {
  const dayName = DAY_NAMES_ID[dateObj.getDay()] || "Rabu";
  const day = dateObj.getDate();
  const monthRaw = MONTH_NAMES_ID[dateObj.getMonth()] || "JULI";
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

export default function MauveCoutureTheme({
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
    "Sahabat Terkasih";

  // Feature flags
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;

  // Celebrant & event details
  const rawName = (typeof data?.nama_anak === "string" && data.nama_anak.trim()) || "Clara";
  const rawLabel =
    (typeof dj.label_acara === "string" && dj.label_acara.trim()) ||
    "Sweet Seventeen Soirée";
  const identity = extractCoutureIdentity(rawName, rawLabel);

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const hariAcara = (dj.hari_acara || DAY_NAMES_ID[eventDateObj.getDay()]).trim();
  const tanggalAcara = (
    dj.tanggal_acara ||
    formatDateLongId(eventDateObj).replace(/^[^,]+,\s*/, "")
  ).trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const calendar = buildCalendarMonth(eventDateObj);

  const partyStart = formatEventTime(dj.jam_acara || data?.jam, "Pukul 17.30 WIB");
  const partyEnd = formatEventTime(dj.jam_selesai ?? dj.waktu_selesai, "21.00 WIB");
  const timeDisplay =
    partyStart.includes("–") || partyStart.includes("-")
      ? partyStart
      : `${partyStart} – ${partyEnd.replace(/^Pukul\s*/i, "")}`;

  const venueName =
    (typeof data?.lokasi === "string" && data.lokasi.trim()) ||
    "The Glass Conservatory Pavilion";
  const venueAddress =
    (typeof dj.alamat_keluarga === "string" && dj.alamat_keluarga.trim()) ||
    (typeof dj.tempat_singkat === "string" && dj.tempat_singkat.trim()) ||
    "Jl. Dharmawangsa Raya No. 17, Jakarta Selatan";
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
    `Sebuah babak baru yang indah segera dimulai. Dengan penuh syukur dan kehangatan, kami mengundang sahabat terkasih untuk berbagi tawa, cahaya lilin, dan kenangan tak terlupakan di malam perayaan ulang tahun ke-${identity.ageNumber} ${identity.displayName}.`;

  const dresscodeNote =
    (typeof dj.dresscode_note === "string" && dj.dresscode_note.trim()) ||
    "Ivory Silk, Dusty Mauve, Soft Blush & Champagne Gold";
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
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Mauve Silk Waltz";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  // Interactive State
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
    guestName !== "Sahabat Terkasih" ? guestName : ""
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

    const nodes = Array.from(container.querySelectorAll<HTMLElement>(".mc-reveal"));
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
    <div className="mc-root">
      {/* Preserved Desktop Couture Lace & Pearl Flat-Lay Backdrop */}
      <div className="mc-desktop-bg" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/mauve-couture-bg-wide.jpg"
          alt=""
          className="mc-desktop-bg-wide"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/mauve-couture-bg-portrait.jpg"
          alt=""
          className="mc-desktop-bg-portrait"
        />
        <div className="mc-desktop-bg-vignette" />
      </div>

      {/* GPU-Composited Falling Rose-Gold Butterflies, Pearls & Blush Petals */}
      <FallingMauveCouture
        count={isOpen ? 14 : 20}
        contained={previewMode}
        burstKey={burstKey}
      />

      {/* Graceful ~2.70s Gilded Butterfly Unfurl & Silk Ribbon Veil Zoom */}
      <ButterflyVeilOverlay
        active={openingActive}
        celebrantName={identity.displayName}
        occasionLabel={identity.occasionLabel}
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
          COVER — 1-SCREEN (100dvh) EDITORIAL HAUTE COUTURE ATELIER FRAME
          (Distinct teen/Sweet 17 magazine aesthetic — NO kids arch/balloons!)
      ================================================================= */}
      {!isOpen && (
        <main className={`mc-cover-screen ${isOpening ? "is-launching" : ""}`}>
          <div className="mc-cover-column">
            {/* Tall Arched Parisian Glass-Vellum Couture Card */}
            <div className="mc-atelier-frame">
              {/* Living Candlelit Conservatory World Behind the Silk Pane */}
              <div className="mc-atelier-arch-window">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mauve-couture/mc-atelier-world.jpg"
                  alt="Konservatori Kaca Paris"
                  className="mc-atelier-world-img"
                />
                <div className="mc-atelier-glow" aria-hidden="true" />

                {/* Floating Translucent Silk-Vellum Editorial Typography Pane */}
                <div className="mc-vellum-pane">
                  <span className="mc-vellum-kicker">YOU ARE INVITED TO</span>

                  {childPhoto ? (
                    <div className="mc-cover-portrait-oval">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={childPhoto}
                        alt={identity.displayName}
                        className="mc-cover-portrait-img"
                      />
                    </div>
                  ) : (
                    <AtelierMonogramCrestSvg
                      age={identity.ageNumber}
                      initial={identity.initial}
                      className="mc-cover-monogram"
                    />
                  )}

                  <h1 className="mc-cover-name">{identity.displayName}</h1>
                  <p className="mc-cover-occasion">{identity.occasionLabel}</p>

                  <span className="mc-vellum-rule" aria-hidden="true" />

                  <div className="mc-cover-meta">
                    <span>{dateDisplay}</span>
                    <span className="mc-meta-sep" aria-hidden="true">·</span>
                    <span>{partyStart}</span>
                  </div>
                  <p className="mc-cover-venue">{venueName}</p>
                </div>
              </div>

              {/* Asymmetric Haute Couture Florals Draping Outside the Arch Frame */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mauve-couture/mc-floral-crown-tr.png"
                alt=""
                aria-hidden="true"
                className="mc-cover-floral is-tr"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mauve-couture/mc-floral-corner-bl.png"
                alt=""
                aria-hidden="true"
                className="mc-cover-floral is-bl"
              />

              {/* Living 3D Rose-Gold Filigree Butterfly Perched on Upper-Left Arch */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mauve-couture/mc-gilded-butterfly.png"
                alt=""
                aria-hidden="true"
                className="mc-cover-butterfly"
              />
            </div>

            {/* Chic Ivory Silk Guest Plate & Couture Open Button */}
            <div className="mc-cover-footer">
              <div className="mc-guest-plate">
                <span className="mc-guest-label">Kepada Yth. Sahabat Terkasih</span>
                <strong className="mc-guest-name">{guestName}</strong>
              </div>

              <button
                type="button"
                className="mc-open-btn"
                onClick={handleOpenInvitation}
                disabled={isOpening}
              >
                <span className="mc-open-btn-dot" aria-hidden="true">✦</span>
                <span>Buka Undangan</span>
                <span className="mc-open-btn-dot" aria-hidden="true">✦</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* =================================================================
          OPENED INVITATION — 1 SEAMLESS HAUTE COUTURE IVORY FOLIO (2 SECTIONS)
      ================================================================= */}
      {isOpen && (
        <main className="mc-folio-shell" ref={folioRef}>
          <article className="mc-folio-canvas">
            {/* ===========================================================
                SECTION 1: DETAIL PESTA
            =========================================================== */}
            {activeSection === "event" && (
              <div className="mc-section-flow" key={`event-${sectionKey}`}>
                {/* 1. Editorial Hero Conservatory Salon Showcase */}
                <header className="mc-hero-block mc-reveal" data-reveal="scale">
                  <div className="mc-atelier-frame is-hero">
                    <div className="mc-atelier-arch-window is-hero">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mauve-couture/mc-atelier-world.jpg"
                        alt="Konservatori Kaca Paris"
                        className="mc-atelier-world-img"
                      />
                      <div className="mc-atelier-glow" aria-hidden="true" />
                      <div className="mc-vellum-pane is-hero">
                        <span className="mc-vellum-kicker">THE EVENING SOIRÉE</span>
                        <h1 className="mc-cover-name">{identity.displayName}</h1>
                        <p className="mc-cover-occasion">{identity.occasionLabel}</p>
                        <span className="mc-vellum-rule" aria-hidden="true" />
                        <div className="mc-cover-meta">
                          <span>{dateDisplay}</span>
                        </div>
                      </div>
                    </div>

                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/mauve-couture/mc-floral-crown-tr.png"
                      alt=""
                      aria-hidden="true"
                      className="mc-cover-floral is-tr"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/mauve-couture/mc-floral-corner-bl.png"
                      alt=""
                      aria-hidden="true"
                      className="mc-cover-floral is-bl"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/mauve-couture/mc-gilded-butterfly.png"
                      alt=""
                      aria-hidden="true"
                      className="mc-cover-butterfly"
                    />
                  </div>
                </header>

                {/* 2. Sambutan & Profil Celebrant */}
                <section className="mc-band mc-reveal" data-reveal="up">
                  <div className="mc-portrait-wrap">
                    {childPhoto ? (
                      <div className="mc-editorial-portrait">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={childPhoto}
                          alt={identity.displayName}
                          className="mc-editorial-portrait-img"
                        />
                      </div>
                    ) : (
                      <AtelierMonogramCrestSvg
                        age={identity.ageNumber}
                        initial={identity.initial}
                        className="mc-crest-svg"
                      />
                    )}
                  </div>

                  <p className="mc-kicker">CELEBRATING</p>
                  <h2 className="mc-heading">{identity.displayName}</h2>
                  <p className="mc-subheading">{identity.occasionLabel}</p>
                  <p className="mc-body-copy">{welcomeMessage}</p>
                  <p className="mc-host-line">
                    Dengan penuh kasih, <strong>{parentHosts}</strong>
                  </p>
                </section>

                <CoutureDividerSvg className="mc-divider" />

                {/* 3. Countdown Soirée */}
                <section className="mc-band mc-reveal" data-reveal="scale">
                  <p className="mc-kicker">SAVE THE EVENING</p>
                  <h2 className="mc-heading-sm">Menuju Malam Perayaan</h2>
                  <div className="mc-countdown-grid">
                    <div className="mc-countdown-cell">
                      <strong>{String(countdown.days).padStart(2, "0")}</strong>
                      <span>Hari</span>
                    </div>
                    <div className="mc-countdown-cell">
                      <strong>{String(countdown.hours).padStart(2, "0")}</strong>
                      <span>Jam</span>
                    </div>
                    <div className="mc-countdown-cell">
                      <strong>{String(countdown.mins).padStart(2, "0")}</strong>
                      <span>Menit</span>
                    </div>
                    <div className="mc-countdown-cell">
                      <strong>{String(countdown.secs).padStart(2, "0")}</strong>
                      <span>Detik</span>
                    </div>
                  </div>
                </section>

                <CoutureDividerSvg className="mc-divider" />

                {/* 4. Gala Dinner Salon, Jadwal & Kalender Mini */}
                <section className="mc-band mc-reveal" data-reveal="up">
                  <p className="mc-kicker">DATE &amp; VENUE</p>
                  <h2 className="mc-heading-sm">Evening Conservatory Soirée</h2>

                  <figure className="mc-hall-card mc-reveal" data-reveal="scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/mauve-couture/mc-soiree-hall.jpg"
                      alt="Meja Gala Dinner & Kue Sweet Seventeen Mauve Couture"
                      className="mc-hall-img"
                    />
                    <figcaption className="mc-hall-caption">
                      <CoutureIconSvg name="sparkles" className="mc-icon-sm" />
                      <span>Candlelit Dinner · Couture Cake · Photo Atelier</span>
                    </figcaption>
                  </figure>

                  <div className="mc-info-stack">
                    <div className="mc-info-row mc-reveal" data-reveal="left">
                      <span className="mc-info-icon">
                        <CoutureIconSvg name="calendar" className="mc-icon-md" />
                      </span>
                      <div>
                        <span className="mc-info-label">Hari &amp; Tanggal</span>
                        <strong className="mc-info-value">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="mc-info-row mc-reveal" data-reveal="right">
                      <span className="mc-info-icon">
                        <CoutureIconSvg name="clock" className="mc-icon-md" />
                      </span>
                      <div>
                        <span className="mc-info-label">Waktu Acara</span>
                        <strong className="mc-info-value">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="mc-info-row mc-reveal" data-reveal="left">
                      <span className="mc-info-icon">
                        <CoutureIconSvg name="pin" className="mc-icon-md" />
                      </span>
                      <div>
                        <span className="mc-info-label">Lokasi</span>
                        <strong className="mc-info-value">{venueName}</strong>
                        <p className="mc-info-sub">{venueAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Mini Couture Calendar */}
                  <div className="mc-calendar-card mc-reveal" data-reveal="scale">
                    <div className="mc-calendar-head">
                      <span>✦ {calendar.monthYear} ✦</span>
                    </div>
                    <div className="mc-calendar-days">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i} className="mc-cal-dow">
                          {d}
                        </span>
                      ))}
                      {calendar.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`mc-cal-cell ${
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
                    className="mc-primary-btn"
                  >
                    <CoutureIconSvg name="pin" className="mc-icon-sm" />
                    <span>Petunjuk Arah Google Maps</span>
                  </a>
                </section>

                <CoutureDividerSvg className="mc-divider" />

                {/* 5. Rundown Malam Perayaan */}
                <section className="mc-band mc-reveal" data-reveal="up">
                  <p className="mc-kicker">THE ITINERARY</p>
                  <h2 className="mc-heading-sm">Rangkaian Malam Soirée</h2>
                  <div className="mc-timeline">
                    {rundownItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="mc-timeline-item mc-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <span className="mc-timeline-badge">{item.time}</span>
                        <div className="mc-timeline-body">
                          <h3>{item.title}</h3>
                          {item.desc && <p>{item.desc}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <CoutureDividerSvg className="mc-divider" />

                {/* 6. Galeri Editorial */}
                <section className="mc-band mc-reveal" data-reveal="up">
                  <p className="mc-kicker">LOOKBOOK &amp; MEMORIES</p>
                  <h2 className="mc-heading-sm">Galeri Momen Indah</h2>
                  <div className="mc-gallery-grid">
                    {galleryItems.map((img, i) => (
                      <figure
                        key={i}
                        className={`mc-gallery-card mc-reveal ${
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

                <CoutureDividerSvg className="mc-divider" />

                {/* 7. Dresscode & Couture Soirée Invitation Card */}
                <section className="mc-band mc-reveal" data-reveal="up">
                  <p className="mc-kicker">ATTIRE &amp; PERSONAL PASS</p>
                  <h2 className="mc-heading-sm">Dresscode &amp; Kartu Tamu</h2>

                  <div className="mc-dresscode-box">
                    <div className="mc-swatches">
                      {dresscodeSwatches.map((hex, i) => (
                        <span
                          key={i}
                          className="mc-swatch"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="mc-dresscode-note">{dresscodeNote}</p>
                  </div>

                  {/* Chic Couture Silk Invitation Card (Refined teen alternative to kids lanyard!) */}
                  <div className="mc-soiree-pass mc-reveal" data-reveal="scale">
                    <div className="mc-pass-ribbon-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mauve-couture/mc-satin-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="mc-pass-ribbon-img"
                      />
                    </div>
                    <div className="mc-pass-body">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mauve-couture-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="mc-pass-seal"
                      />
                      <span className="mc-pass-kicker">PERSONAL SOIRÉE PASS</span>
                      <strong className="mc-pass-guest">{guestName}</strong>
                      <p className="mc-pass-meta">
                        {identity.displayName.toUpperCase()} · {identity.occasionLabel}
                      </p>
                      <p className="mc-pass-date">
                        {dateDisplay} · {partyStart}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="mc-next-section-btn"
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
              <div className="mc-section-flow" key={`rsvp-${sectionKey}`}>
                {/* 1. Turut Mengundang — Top of Section 2 */}
                {turutMengundangList.length > 0 && (
                  <>
                    <section className="mc-band mc-reveal" data-reveal="up">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mauve-couture-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="mc-mini-seal"
                      />
                      <p className="mc-kicker">HONORED GUESTS</p>
                      <h2 className="mc-heading-sm">Turut Mengundang</h2>
                      <div className="mc-turut-list">
                        {turutMengundangList.map((person, idx) => (
                          <div
                            key={idx}
                            className="mc-turut-item mc-reveal"
                            data-reveal={idx % 2 === 0 ? "left" : "right"}
                          >
                            <span className="mc-turut-dot" aria-hidden="true">✦</span>
                            <span>{person}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                    <CoutureDividerSvg className="mc-divider" />
                  </>
                )}

                {/* 2. RSVP & Ucapan Doa (Strictly 2 options: Hadir / Tidak Hadir) */}
                <section className="mc-band mc-reveal" data-reveal="up">
                  {turutMengundangList.length === 0 && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src="/images/mauve-couture-wax-seal.png"
                      alt=""
                      aria-hidden="true"
                      className="mc-mini-seal"
                    />
                  )}
                  <p className="mc-kicker">KINDLY REPLY</p>
                  <h2 className="mc-heading-sm">RSVP &amp; Ucapan Hangat</h2>
                  <p className="mc-body-copy">
                    Kehadiran serta doa terbaik dari sahabat adalah hadiah paling bermakna di hari
                    istimewa <strong>{identity.displayName}</strong>.
                  </p>

                  {rsvpDone ? (
                    <div className="mc-rsvp-done mc-reveal is-visible" data-reveal="scale">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mauve-couture-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="mc-done-seal"
                      />
                      <h3>Terima Kasih, {rsvpName}</h3>
                      <p>
                        Konfirmasi kehadiran Anda (
                        <strong>{rsvpStatus === "hadir" ? "Hadir" : "Tidak Hadir"}</strong>) telah
                        kami catat dengan penuh hangat.
                      </p>
                      <button
                        type="button"
                        className="mc-secondary-btn"
                        onClick={() => setRsvpDone(false)}
                      >
                        Ubah Konfirmasi
                      </button>
                    </div>
                  ) : (
                    <form className="mc-rsvp-form" onSubmit={handleSubmitRsvp}>
                      <div className="mc-field">
                        <label htmlFor="mc-rsvp-name">Nama Tamu</label>
                        <input
                          id="mc-rsvp-name"
                          type="text"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Tuliskan nama Anda"
                          required
                        />
                      </div>

                      <div className="mc-field">
                        <span className="mc-field-label">Konfirmasi Kehadiran</span>
                        <div className="mc-status-row">
                          <button
                            type="button"
                            className={`mc-status-btn ${rsvpStatus === "hadir" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("hadir")}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            className={`mc-status-btn ${rsvpStatus === "tidak" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("tidak")}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="mc-field">
                        <label htmlFor="mc-rsvp-msg">Ucapan &amp; Doa untuk {identity.displayName}</label>
                        <textarea
                          id="mc-rsvp-msg"
                          rows={3}
                          value={rsvpMessage}
                          onChange={(e) => setRsvpMessage(e.target.value)}
                          placeholder={`Tuliskan ucapan manis untuk ${identity.displayName}...`}
                        />
                      </div>

                      {rsvpError && <p className="mc-form-error">{rsvpError}</p>}

                      <button
                        type="submit"
                        className="mc-primary-btn is-full"
                        disabled={rsvpSending}
                      >
                        <CoutureIconSvg name="heart" className="mc-icon-sm" />
                        <span>{rsvpSending ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi RSVP"}</span>
                      </button>
                    </form>
                  )}
                </section>

                <CoutureDividerSvg className="mc-divider" />

                {/* 3. Kado Digital */}
                <section className="mc-band mc-reveal" data-reveal="up">
                  <p className="mc-kicker">THOUGHTFUL GIFT</p>
                  <h2 className="mc-heading-sm">Kado Digital</h2>
                  <p className="mc-body-copy">
                    Tanpa mengurangi rasa hormat, bagi kerabat yang ingin mengirimkan tanda kasih secara
                    digital dapat melalui rekening berikut:
                  </p>

                  <div className="mc-gift-list">
                    {accounts.map((acc, idx) => (
                      <div
                        key={acc.id || idx}
                        className="mc-gift-card mc-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <div className="mc-gift-top">
                          <span className="mc-gift-bank">
                            <CoutureIconSvg name="gift" className="mc-icon-xs" />
                            {acc.label}
                          </span>
                          <span className="mc-gift-type">
                            {acc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                          </span>
                        </div>
                        <strong className="mc-gift-no">{acc.no}</strong>
                        <p className="mc-gift-name">a.n. {acc.name}</p>
                        <button
                          type="button"
                          className={`mc-copy-btn ${copiedId === (acc.id || String(idx)) ? "is-copied" : ""}`}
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

                <CoutureDividerSvg className="mc-divider" />

                {/* 4. Grand Closing Editorial Conservatory Atelier */}
                <footer className="mc-closing-block mc-reveal" data-reveal="scale">
                  <div className="mc-atelier-frame is-closing">
                    <div className="mc-atelier-arch-window is-closing">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mauve-couture/mc-atelier-world.jpg"
                        alt="Konservatori Kaca Paris"
                        className="mc-atelier-world-img"
                      />
                      <div className="mc-atelier-glow" aria-hidden="true" />
                      <div className="mc-vellum-pane is-closing">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/mauve-couture/mc-gilded-butterfly.png"
                          alt=""
                          aria-hidden="true"
                          className="mc-closing-butterfly"
                        />
                        <span className="mc-vellum-kicker">WITH LOVE &amp; GRATITUDE</span>
                        <h3 className="mc-closing-name">{identity.displayName}</h3>
                        <p className="mc-cover-occasion">{identity.occasionLabel}</p>
                        <p className="mc-closing-host">{parentHosts}</p>
                      </div>
                    </div>

                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/mauve-couture/mc-floral-crown-tr.png"
                      alt=""
                      aria-hidden="true"
                      className="mc-cover-floral is-tr is-closing"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/mauve-couture/mc-floral-corner-bl.png"
                      alt=""
                      aria-hidden="true"
                      className="mc-cover-floral is-bl is-closing"
                    />
                  </div>
                </footer>
              </div>
            )}
          </article>

          {/* Bottom 2-Section Dock (Detail Pesta | Kado & RSVP — NO Auto Scroll badge) */}
          <nav className="mc-bottom-dock" aria-label="Navigasi Undangan">
            <button
              type="button"
              className={`mc-dock-btn ${activeSection === "event" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              <CoutureIconSvg name="cake" className="mc-dock-icon" />
              <span>Detail Pesta</span>
            </button>
            <button
              type="button"
              className={`mc-dock-btn ${activeSection === "rsvp" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              <CoutureIconSvg name="gift" className="mc-dock-icon" />
              <span>Kado &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
