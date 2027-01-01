"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingTerracottaCouture } from "@/themes/shared/FallingTerracottaCouture";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  TerracottaIconSvg,
  TuscanGalleryRuleSvg,
  extractTerracottaIdentity,
} from "./TerracottaOrnamentsSvg";
import { CopperSealOverlay } from "./CopperSealOverlay";
import "./terracotta-couture.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "Bank BCA", no: "1234 5678 90", name: "Keluarga Nayla" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "0987 6543 21", name: "Keluarga Nayla" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Nayla" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#F6EFE4", "#B5481C", "#C99A4E", "#737D5A", "#4A2E1F"];

const DEFAULT_RUNDOWN = [
  {
    time: "16.00 WIB",
    title: "Welcome Reception & Editorial Photo Corner",
    desc: "Penyambutan sahabat di teras batu kapur, sajian teh hangat & canapé, serta sesi foto senja.",
  },
  {
    time: "17.30 WIB",
    title: "Sunset Toast & Candle Wishes",
    desc: "Sambutan hangat keluarga, doa syukur, pemotongan kue terakota, dan momen tiup lilin.",
  },
  {
    time: "18.30 WIB",
    title: "Intimate Terrace Dinner & Acoustic Evening",
    desc: "Santap malam hangat di bawah lampu gantung villa, alunan musik akustik, dan kenangan indah.",
  },
];

const DEFAULT_GALLERY = [
  {
    url: "/images/terracotta-couture/tc-courtyard-world.jpg",
    caption: "Halaman Villa Mediterania Saat Golden Hour",
  },
  {
    url: "/images/terracotta-couture/tc-terrace-hall.jpg",
    caption: "Meja Intimate Dinner & Kue Terakota",
  },
  {
    url: "/images/terracotta-couture/tc-linen-ledge.jpg",
    caption: "Detail Pita Beludru Terakota & Cosmos",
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
    const parsed = new Date(`${clean}T16:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-08-22T16:00:00+07:00");
}

function formatDateLongId(dateObj: Date): string {
  const dayName = DAY_NAMES_ID[dateObj.getDay()] || "Sabtu";
  const day = dateObj.getDate();
  const monthRaw = MONTH_NAMES_ID[dateObj.getMonth()] || "AGUSTUS";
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

export default function TerracottaCoutureTheme({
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
  const rawName = (typeof data?.nama_anak === "string" && data.nama_anak.trim()) || "Nayla";
  const rawLabel =
    (typeof dj.label_acara === "string" && dj.label_acara.trim()) ||
    "Chapter 21 · Sunset Soirée";
  const identity = extractTerracottaIdentity(rawName, rawLabel);

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const hariAcara = (dj.hari_acara || DAY_NAMES_ID[eventDateObj.getDay()]).trim();
  const tanggalAcara = (
    dj.tanggal_acara ||
    formatDateLongId(eventDateObj).replace(/^[^,]+,\s*/, "")
  ).trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const calendar = buildCalendarMonth(eventDateObj);

  const partyStart = formatEventTime(dj.jam_acara || data?.jam, "Pukul 16.00 WIB");
  const partyEnd = formatEventTime(dj.jam_selesai ?? dj.waktu_selesai, "20.30 WIB");
  const timeDisplay =
    partyStart.includes("–") || partyStart.includes("-")
      ? partyStart
      : `${partyStart} – ${partyEnd.replace(/^Pukul\s*/i, "")}`;

  const venueName =
    (typeof data?.lokasi === "string" && data.lokasi.trim()) ||
    "Villa Terracotta Courtyard";
  const venueAddress =
    (typeof dj.alamat_keluarga === "string" && dj.alamat_keluarga.trim()) ||
    (typeof dj.tempat_singkat === "string" && dj.tempat_singkat.trim()) ||
    "Jl. Kemang Timur No. 21, Jakarta Selatan";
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
    `Dalam kehangatan cahaya senja, kami mengundang sahabat terkasih untuk berkumpul, bersulang, dan merayakan perjalanan usia ke-${identity.ageNumber} ${identity.displayName} dalam malam yang hangat dan penuh makna.`;

  const dresscodeNote =
    (typeof dj.dresscode_note === "string" && dj.dresscode_note.trim()) ||
    "Warm Linen, Burnt Terracotta, Antique Gold & Olive Sage";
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
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Tuscan Sunset Acoustic";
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

    const nodes = Array.from(container.querySelectorAll<HTMLElement>(".tc-reveal"));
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
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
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
    <div className="tc-root">
      {/* Preserved Desktop Warm Terracotta Silk & Velvet Studio Backdrop */}
      <div className="tc-desktop-bg" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/terracotta-couture-bg-wide.jpg"
          alt=""
          className="tc-desktop-bg-wide"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/terracotta-couture-bg-portrait.jpg"
          alt=""
          className="tc-desktop-bg-portrait"
        />
        <div className="tc-desktop-bg-vignette" />
      </div>

      {/* GPU-Composited Falling Terracotta Cosmos Petals & Copper Sparkles */}
      <FallingTerracottaCouture
        count={isOpen ? 14 : 20}
        contained={previewMode}
        burstKey={burstKey}
      />

      {/* Warm Editorial ~2.65s Copper Seal Break & Tuscan Sunburst Zoom Overlay */}
      <CopperSealOverlay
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
          COVER — 1-SCREEN (100dvh) TUSCAN GALLERY-FRAME EDITORIAL COVER
          (Distinct rectangular double-brass frame + TL/BR diagonal florals!)
      ================================================================= */}
      {!isOpen && (
        <main className={`tc-cover-screen ${isOpening ? "is-launching" : ""}`}>
          <div className="tc-cover-column">
            {/* Crisp Rectangular Editorial Gallery-Frame */}
            <div className="tc-gallery-frame">
              <div className="tc-gallery-window">
                {/* Living Sun-Drenched Tuscan Villa Courtyard Background */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/terracotta-couture/tc-courtyard-world.jpg"
                  alt="Halaman Villa Mediterania"
                  className="tc-gallery-world-img"
                />
                <div className="tc-gallery-sunwash" aria-hidden="true" />

                {/* Floating Warm Linen Editorial Card */}
                <div className="tc-linen-card">
                  <span className="tc-linen-kicker">INVITATION</span>

                  {childPhoto ? (
                    <div className="tc-cover-portrait-rect">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={childPhoto}
                        alt={identity.displayName}
                        className="tc-cover-portrait-img"
                      />
                    </div>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src="/images/terracotta-couture/tc-copper-emblem.png"
                      alt="Medali Matahari Tembaga"
                      className="tc-cover-emblem-img"
                    />
                  )}

                  <h1 className="tc-cover-name">{identity.displayName}</h1>
                  <p className="tc-cover-occasion">{identity.occasionLabel}</p>

                  <span className="tc-linen-rule" aria-hidden="true" />

                  <div className="tc-cover-meta">
                    <span>{dateDisplay}</span>
                    <span className="tc-meta-sep" aria-hidden="true">·</span>
                    <span>{partyStart}</span>
                  </div>
                  <p className="tc-cover-venue">{venueName}</p>
                </div>
              </div>

              {/* Diagonal Top-Left & Bottom-Right Editorial Florals (Opposite of Mauve Couture!) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/terracotta-couture/tc-floral-corner-tl.png"
                alt=""
                aria-hidden="true"
                className="tc-cover-floral is-tl"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/terracotta-couture/tc-floral-corner-br.png"
                alt=""
                aria-hidden="true"
                className="tc-cover-floral is-br"
              />
            </div>

            {/* Warm Linen Guest Plate & Terracotta Velvet CTA */}
            <div className="tc-cover-footer">
              <div className="tc-guest-plate">
                <span className="tc-guest-label">Kepada Yth. Sahabat Terkasih</span>
                <strong className="tc-guest-name">{guestName}</strong>
              </div>

              <button
                type="button"
                className="tc-open-btn"
                onClick={handleOpenInvitation}
                disabled={isOpening}
              >
                <span className="tc-open-btn-dot" aria-hidden="true">✦</span>
                <span>Buka Undangan</span>
                <span className="tc-open-btn-dot" aria-hidden="true">✦</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* =================================================================
          OPENED INVITATION — 1 SEAMLESS WARM LINEN EDITORIAL FOLIO (2 SECTIONS)
      ================================================================= */}
      {isOpen && (
        <main className="tc-folio-shell" ref={folioRef}>
          <article className="tc-folio-canvas">
            {/* ===========================================================
                SECTION 1: DETAIL PESTA
            =========================================================== */}
            {activeSection === "event" && (
              <div className="tc-section-flow" key={`event-${sectionKey}`}>
                {/* 1. Editorial Hero Tuscan Gallery Showcase */}
                <header className="tc-hero-block tc-reveal" data-reveal="scale">
                  <div className="tc-gallery-frame is-hero">
                    <div className="tc-gallery-window is-hero">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/terracotta-couture/tc-courtyard-world.jpg"
                        alt="Halaman Villa Mediterania"
                        className="tc-gallery-world-img"
                      />
                      <div className="tc-gallery-sunwash" aria-hidden="true" />
                      <div className="tc-linen-card is-hero">
                        <span className="tc-linen-kicker">GOLDEN HOUR CELEBRATION</span>
                        <h1 className="tc-cover-name">{identity.displayName}</h1>
                        <p className="tc-cover-occasion">{identity.occasionLabel}</p>
                        <span className="tc-linen-rule" aria-hidden="true" />
                        <div className="tc-cover-meta">
                          <span>{dateDisplay}</span>
                        </div>
                      </div>
                    </div>

                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/terracotta-couture/tc-floral-corner-tl.png"
                      alt=""
                      aria-hidden="true"
                      className="tc-cover-floral is-tl"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/terracotta-couture/tc-floral-corner-br.png"
                      alt=""
                      aria-hidden="true"
                      className="tc-cover-floral is-br"
                    />
                  </div>
                </header>

                {/* 2. Sambutan & Profil Celebrant */}
                <section className="tc-band tc-reveal" data-reveal="up">
                  <div className="tc-portrait-wrap">
                    {childPhoto ? (
                      <div className="tc-editorial-portrait">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={childPhoto}
                          alt={identity.displayName}
                          className="tc-editorial-portrait-img"
                        />
                      </div>
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src="/images/terracotta-couture/tc-copper-emblem.png"
                        alt="Medali Matahari Tembaga"
                        className="tc-crest-emblem"
                      />
                    )}
                  </div>

                  <p className="tc-kicker">CELEBRATING</p>
                  <h2 className="tc-heading">{identity.displayName}</h2>
                  <p className="tc-subheading">{identity.occasionLabel}</p>
                  <p className="tc-body-copy">{welcomeMessage}</p>
                  <p className="tc-host-line">
                    Dengan penuh hangat, <strong>{parentHosts}</strong>
                  </p>
                </section>

                <TuscanGalleryRuleSvg className="tc-divider" />

                {/* 3. Countdown Sunset Soirée */}
                <section className="tc-band tc-reveal" data-reveal="scale">
                  <p className="tc-kicker">COUNTDOWN TO SUNSET</p>
                  <h2 className="tc-heading-sm">Menuju Malam Perayaan</h2>
                  <div className="tc-countdown-grid">
                    <div className="tc-countdown-cell">
                      <strong>{String(countdown.days).padStart(2, "0")}</strong>
                      <span>Hari</span>
                    </div>
                    <div className="tc-countdown-cell">
                      <strong>{String(countdown.hours).padStart(2, "0")}</strong>
                      <span>Jam</span>
                    </div>
                    <div className="tc-countdown-cell">
                      <strong>{String(countdown.mins).padStart(2, "0")}</strong>
                      <span>Menit</span>
                    </div>
                    <div className="tc-countdown-cell">
                      <strong>{String(countdown.secs).padStart(2, "0")}</strong>
                      <span>Detik</span>
                    </div>
                  </div>
                </section>

                <TuscanGalleryRuleSvg className="tc-divider" />

                {/* 4. Intimate Terrace Hall, Jadwal & Kalender Mini */}
                <section className="tc-band tc-reveal" data-reveal="up">
                  <p className="tc-kicker">DATE &amp; VENUE</p>
                  <h2 className="tc-heading-sm">Sunset Villa Terrace Dinner</h2>

                  <figure className="tc-hall-card tc-reveal" data-reveal="scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/terracotta-couture/tc-terrace-hall.jpg"
                      alt="Meja Intimate Dinner & Kue Terakota"
                      className="tc-hall-img"
                    />
                    <figcaption className="tc-hall-caption">
                      <TerracottaIconSvg name="sparkles" className="tc-icon-sm" />
                      <span>Sunset Dinner · Terracotta Cake · Acoustic Evening</span>
                    </figcaption>
                  </figure>

                  <div className="tc-info-stack">
                    <div className="tc-info-row tc-reveal" data-reveal="left">
                      <span className="tc-info-icon">
                        <TerracottaIconSvg name="calendar" className="tc-icon-md" />
                      </span>
                      <div>
                        <span className="tc-info-label">Hari &amp; Tanggal</span>
                        <strong className="tc-info-value">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="tc-info-row tc-reveal" data-reveal="right">
                      <span className="tc-info-icon">
                        <TerracottaIconSvg name="clock" className="tc-icon-md" />
                      </span>
                      <div>
                        <span className="tc-info-label">Waktu Acara</span>
                        <strong className="tc-info-value">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="tc-info-row tc-reveal" data-reveal="left">
                      <span className="tc-info-icon">
                        <TerracottaIconSvg name="pin" className="tc-icon-md" />
                      </span>
                      <div>
                        <span className="tc-info-label">Lokasi</span>
                        <strong className="tc-info-value">{venueName}</strong>
                        <p className="tc-info-sub">{venueAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Mini Terracotta Calendar */}
                  <div className="tc-calendar-card tc-reveal" data-reveal="scale">
                    <div className="tc-calendar-head">
                      <span>✦ {calendar.monthYear} ✦</span>
                    </div>
                    <div className="tc-calendar-days">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i} className="tc-cal-dow">
                          {d}
                        </span>
                      ))}
                      {calendar.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`tc-cal-cell ${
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
                    className="tc-primary-btn"
                  >
                    <TerracottaIconSvg name="pin" className="tc-icon-sm" />
                    <span>Petunjuk Arah Google Maps</span>
                  </a>
                </section>

                <TuscanGalleryRuleSvg className="tc-divider" />

                {/* 5. Rundown Malam Perayaan */}
                <section className="tc-band tc-reveal" data-reveal="up">
                  <p className="tc-kicker">THE ITINERARY</p>
                  <h2 className="tc-heading-sm">Rangkaian Acara Senja</h2>
                  <div className="tc-timeline">
                    {rundownItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="tc-timeline-item tc-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <span className="tc-timeline-badge">{item.time}</span>
                        <div className="tc-timeline-body">
                          <h3>{item.title}</h3>
                          {item.desc && <p>{item.desc}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <TuscanGalleryRuleSvg className="tc-divider" />

                {/* 6. Galeri Editorial */}
                <section className="tc-band tc-reveal" data-reveal="up">
                  <p className="tc-kicker">LOOKBOOK &amp; MEMORIES</p>
                  <h2 className="tc-heading-sm">Galeri Momen Hangat</h2>
                  <div className="tc-gallery-grid">
                    {galleryItems.map((img, i) => (
                      <figure
                        key={i}
                        className={`tc-gallery-card tc-reveal ${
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

                <TuscanGalleryRuleSvg className="tc-divider" />

                {/* 7. Dresscode & Editorial Guest Card */}
                <section className="tc-band tc-reveal" data-reveal="up">
                  <p className="tc-kicker">ATTIRE &amp; PERSONAL PASS</p>
                  <h2 className="tc-heading-sm">Dresscode &amp; Kartu Tamu</h2>

                  <div className="tc-dresscode-box">
                    <div className="tc-swatches">
                      {dresscodeSwatches.map((hex, i) => (
                        <span
                          key={i}
                          className="tc-swatch"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="tc-dresscode-note">{dresscodeNote}</p>
                  </div>

                  {/* Chic Travertine & Copper Wax Seal Personal Soirée Card */}
                  <div className="tc-soiree-pass tc-reveal" data-reveal="scale">
                    <div className="tc-pass-ribbon-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/terracotta-couture/tc-linen-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="tc-pass-ribbon-img"
                      />
                    </div>
                    <div className="tc-pass-body">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/terracotta-couture-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="tc-pass-seal"
                      />
                      <span className="tc-pass-kicker">PERSONAL SOIRÉE PASS</span>
                      <strong className="tc-pass-guest">{guestName}</strong>
                      <p className="tc-pass-meta">
                        {identity.displayName.toUpperCase()} · {identity.occasionLabel}
                      </p>
                      <p className="tc-pass-date">
                        {dateDisplay} · {partyStart}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="tc-next-section-btn"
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
              <div className="tc-section-flow" key={`rsvp-${sectionKey}`}>
                {/* 1. Turut Mengundang — Top of Section 2 */}
                {turutMengundangList.length > 0 && (
                  <>
                    <section className="tc-band tc-reveal" data-reveal="up">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/terracotta-couture-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="tc-mini-seal"
                      />
                      <p className="tc-kicker">HONORED GUESTS</p>
                      <h2 className="tc-heading-sm">Turut Mengundang</h2>
                      <div className="tc-turut-list">
                        {turutMengundangList.map((person, idx) => (
                          <div
                            key={idx}
                            className="tc-turut-item tc-reveal"
                            data-reveal={idx % 2 === 0 ? "left" : "right"}
                          >
                            <span className="tc-turut-dot" aria-hidden="true">✦</span>
                            <span>{person}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                    <TuscanGalleryRuleSvg className="tc-divider" />
                  </>
                )}

                {/* 2. RSVP & Ucapan Doa (Strictly 2 options: Hadir / Tidak Hadir) */}
                <section className="tc-band tc-reveal" data-reveal="up">
                  {turutMengundangList.length === 0 && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src="/images/terracotta-couture-wax-seal.png"
                      alt=""
                      aria-hidden="true"
                      className="tc-mini-seal"
                    />
                  )}
                  <p className="tc-kicker">KINDLY REPLY</p>
                  <h2 className="tc-heading-sm">RSVP &amp; Ucapan Hangat</h2>
                  <p className="tc-body-copy">
                    Kehadiran serta doa terbaik dari sahabat adalah hadiah paling berarti di hari
                    istimewa <strong>{identity.displayName}</strong>.
                  </p>

                  {rsvpDone ? (
                    <div className="tc-rsvp-done tc-reveal is-visible" data-reveal="scale">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/terracotta-couture-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="tc-done-seal"
                      />
                      <h3>Terima Kasih, {rsvpName}</h3>
                      <p>
                        Konfirmasi kehadiran Anda (
                        <strong>{rsvpStatus === "hadir" ? "Hadir" : "Tidak Hadir"}</strong>) telah
                        kami terima dengan hangat.
                      </p>
                      <button
                        type="button"
                        className="tc-secondary-btn"
                        onClick={() => setRsvpDone(false)}
                      >
                        Ubah Konfirmasi
                      </button>
                    </div>
                  ) : (
                    <form className="tc-rsvp-form" onSubmit={handleSubmitRsvp}>
                      <div className="tc-field">
                        <label htmlFor="tc-rsvp-name">Nama Tamu</label>
                        <input
                          id="tc-rsvp-name"
                          type="text"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Tuliskan nama Anda"
                          required
                        />
                      </div>

                      <div className="tc-field">
                        <span className="tc-field-label">Konfirmasi Kehadiran</span>
                        <div className="tc-status-row">
                          <button
                            type="button"
                            className={`tc-status-btn ${rsvpStatus === "hadir" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("hadir")}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            className={`tc-status-btn ${rsvpStatus === "tidak" ? "is-active" : ""}`}
                            onClick={() => setRsvpStatus("tidak")}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="tc-field">
                        <label htmlFor="tc-rsvp-msg">Ucapan &amp; Doa untuk {identity.displayName}</label>
                        <textarea
                          id="tc-rsvp-msg"
                          rows={3}
                          value={rsvpMessage}
                          onChange={(e) => setRsvpMessage(e.target.value)}
                          placeholder={`Tuliskan ucapan hangat untuk ${identity.displayName}...`}
                        />
                      </div>

                      {rsvpError && <p className="tc-form-error">{rsvpError}</p>}

                      <button
                        type="submit"
                        className="tc-primary-btn is-full"
                        disabled={rsvpSending}
                      >
                        <TerracottaIconSvg name="heart" className="tc-icon-sm" />
                        <span>{rsvpSending ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi RSVP"}</span>
                      </button>
                    </form>
                  )}
                </section>

                <TuscanGalleryRuleSvg className="tc-divider" />

                {/* 3. Kado Digital */}
                <section className="tc-band tc-reveal" data-reveal="up">
                  <p className="tc-kicker">THOUGHTFUL GIFT</p>
                  <h2 className="tc-heading-sm">Kado Digital</h2>
                  <p className="tc-body-copy">
                    Tanpa mengurangi rasa hormat, bagi kerabat yang ingin mengirimkan tanda kasih secara
                    digital dapat melalui rekening berikut:
                  </p>

                  <div className="tc-gift-list">
                    {accounts.map((acc, idx) => (
                      <div
                        key={acc.id || idx}
                        className="tc-gift-card tc-reveal"
                        data-reveal={idx % 2 === 0 ? "left" : "right"}
                      >
                        <div className="tc-gift-top">
                          <span className="tc-gift-bank">
                            <TerracottaIconSvg name="gift" className="tc-icon-xs" />
                            {acc.label}
                          </span>
                          <span className="tc-gift-type">
                            {acc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                          </span>
                        </div>
                        <strong className="tc-gift-no">{acc.no}</strong>
                        <p className="tc-gift-name">a.n. {acc.name}</p>
                        <button
                          type="button"
                          className={`tc-copy-btn ${copiedId === (acc.id || String(idx)) ? "is-copied" : ""}`}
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

                <TuscanGalleryRuleSvg className="tc-divider" />

                {/* 4. Grand Closing Tuscan Villa Courtyard Gallery */}
                <footer className="tc-closing-block tc-reveal" data-reveal="scale">
                  <div className="tc-gallery-frame is-closing">
                    <div className="tc-gallery-window is-closing">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/terracotta-couture/tc-courtyard-world.jpg"
                        alt="Halaman Villa Mediterania"
                        className="tc-gallery-world-img"
                      />
                      <div className="tc-gallery-sunwash" aria-hidden="true" />
                      <div className="tc-linen-card is-closing">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/terracotta-couture/tc-copper-emblem.png"
                          alt=""
                          aria-hidden="true"
                          className="tc-closing-emblem"
                        />
                        <span className="tc-linen-kicker">WITH WARMTH &amp; GRATITUDE</span>
                        <h3 className="tc-closing-name">{identity.displayName}</h3>
                        <p className="tc-cover-occasion">{identity.occasionLabel}</p>
                        <p className="tc-closing-host">{parentHosts}</p>
                      </div>
                    </div>

                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/terracotta-couture/tc-floral-corner-tl.png"
                      alt=""
                      aria-hidden="true"
                      className="tc-cover-floral is-tl is-closing"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/terracotta-couture/tc-floral-corner-br.png"
                      alt=""
                      aria-hidden="true"
                      className="tc-cover-floral is-br is-closing"
                    />
                  </div>
                </footer>
              </div>
            )}
          </article>

          {/* Bottom 2-Section Dock (Detail Pesta | Kado & RSVP — NO Auto Scroll badge) */}
          <nav className="tc-bottom-dock" aria-label="Navigasi Undangan">
            <button
              type="button"
              className={`tc-dock-btn ${activeSection === "event" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              <TerracottaIconSvg name="cake" className="tc-dock-icon" />
              <span>Detail Pesta</span>
            </button>
            <button
              type="button"
              className={`tc-dock-btn ${activeSection === "rsvp" ? "is-active" : ""}`}
              onClick={() => handleSwitchSection("rsvp")}
            >
              <TerracottaIconSvg name="gift" className="tc-dock-icon" />
              <span>Kado &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
