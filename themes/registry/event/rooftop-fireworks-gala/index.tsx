"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type {
  AccountItem,
  CategoryId,
  EventLineupItem,
  HostPerson,
  ThemeProps,
} from "@/themes/types";
import { FallingGalaSparks } from "./FallingGalaSparks";
import {
  RooftopFireworksOverlay,
  type RooftopOriginRect,
} from "./RooftopFireworksOverlay";
import { RooftopGallery } from "./RooftopGallery";
import {
  RooftopDateIconSvg,
  RooftopFireworksCrestSvg,
  RooftopLocationIconSvg,
  RooftopSkylineDividerSvg,
  RooftopTimeIconSvg,
  VellumFireworksBandSvg,
} from "./RooftopOrnamentsSvg";
import "./rooftop-fireworks-gala.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "8801 2027 45", name: "The Grand Horizon Gala" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "122 00 2027 891", name: "Horizon Sky Lounge Hospitality" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#0E1524", "#1B2C4A", "#D4AF6A", "#FCF9F2", "#B88A44"];

const DEFAULT_RUNDOWN = [
  {
    time: "19.30",
    title: "Red Carpet Arrival & Welcome Champagne",
    desc: "Penyambutan tamu di Sky Lounge Rooftop, sesi foto skyline, dan sajian welcome champagne & canapé.",
  },
  {
    time: "20.30",
    title: "Four-Course New Year's Eve Gala Dinner",
    desc: "Santap malam eksklusif bertema candlelight diiringi alunan live quartet jazz di teras terbuka.",
  },
  {
    time: "22.30",
    title: "Midnight Mixology & Sky Lounge Showcase",
    desc: "Penampilan musik kontemporer dan suguhan signature cocktails menjelang detik-detik pergantian tahun.",
  },
  {
    time: "23.55",
    title: "Grand Countdown, Champagne Toast & Fireworks",
    desc: "Hitung mundur menuju 00.00 WIB, bersulang sampanye bersama, dan pertunjukan kembang api di atas skyline kota.",
  },
];

const DEFAULT_LINEUP: EventLineupItem[] = [
  {
    nama: "THE HORIZON JAZZ QUARTET",
    peran: "Gala Dinner Live Jazz & Swing Standards",
    sesi: "20.30 WIB",
  },
  {
    nama: "CLARA VALENCIA STRINGS",
    peran: "Chamber Pop & Velvet Evening Ensemble",
    sesi: "22.00 WIB",
  },
  {
    nama: "DJ AURELIA NOCTURNE",
    peran: "Midnight Countdown & Deep Lounge Set",
    sesi: "23.15 WIB",
  },
  {
    nama: "GRAND SKYLINE PYROTECHNICS",
    peran: "New Year 2027 Fireworks & Champagne Toast",
    sesi: "00.00 WIB",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  {
    nama: "Adrian Kusuma",
    keterangan: "Director of Events & Gala Host\nThe Grand Horizon Hotel",
  },
  {
    nama: "Nadia Permatasari",
    keterangan: "Executive Sommelier & Culinary Lead\nSky Lounge Rooftop Dining",
  },
  {
    nama: "Dimas Prawira",
    keterangan: "VIP Concierge & Table Reservations\nMidnight Gala Hospitality Desk",
  },
];

const DEFAULT_PARTNERS = [
  "The Grand Horizon Hotel — Sky Lounge Rooftop",
  "Maison Étoile Champagne Cellar",
  "Metropolitan Pyrotechnics & Gala Production",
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

function formatWhatsappHref(rawWa: string, eventTitle: string): string {
  const digits = rawWa.replace(/[^\d]/g, "");
  if (!digits) return "";
  const normalized = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("62")
      ? digits
      : `62${digits}`;
  const text = encodeURIComponent(
    `Halo Concierge ${eventTitle}, saya ingin menanyakan informasi terkait reservasi meja / akses Rooftop Gala.`
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

function normalizeExternalUrl(rawUrl: string): string {
  const clean = rawUrl.trim();
  if (!clean) return "";
  if (/^https?:\/\//i.test(clean)) return clean;
  return `https://${clean}`;
}

function formatEventTime(raw: unknown, fallback: string): string {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  const sqlTime = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (sqlTime) {
    return `Pukul ${sqlTime[1].padStart(2, "0")}.${sqlTime[2]} WIB – 01.00 WIB`;
  }
  return trimmed;
}

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T19:30:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-12-31T19:30:00+07:00");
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

export default function RooftopFireworksGalaTheme({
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
  const [fireworksActive, setFireworksActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<RooftopOriginRect | null>(null);
  const stageViewportRef = useRef<HTMLDivElement>(null);

  const [activeSection, setActiveSection] = useState<"agenda" | "rsvp">(
    previewSection === 3 ? "rsvp" : "agenda"
  );
  const [turnAnim, setTurnAnim] = useState<"idle" | "out-next" | "out-prev">("idle");
  const [veilKey, setVeilKey] = useState(0);
  const [veilActive, setVeilActive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // RSVP state
  const [rsvpName, setRsvpName] = useState(guestName !== "Tamu Undangan" ? guestName : "");
  const [rsvpOrg, setRsvpOrg] = useState("");
  const [rsvpHadir, setRsvpHadir] = useState(true);
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const timerRefs = useRef<number[]>([]);

  const effectiveIsOpen = previewMode && previewSection ? previewSection > 1 : isOpen;
  const effectiveSection: "agenda" | "rsvp" =
    previewMode && previewSection
      ? previewSection >= 3
        ? "rsvp"
        : "agenda"
      : activeSection;

  // Event Category Feature Flags (100% aligned with lib/orderPresets.ts)
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);

  const showProfilUtama = isOn("profil_utama", true);
  const showCountdown = isOn("countdown", true);
  const showRundown = isOn("rundown", true);
  const showHiburan = isOn("hiburan", true);
  const showDresscode = isOn("dresscode", true);
  const showCommittee = isOn("susunan_kepanitiaan", true);
  const showGallery = isOn("galeri", true);
  const showMusik = isOn("musik", false) && dj.musik_disabled !== true;
  const showTurutMengundang = isOn("turut_mengundang", true);
  const showAmplop = isOn("amplop", false);

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "event") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "galeri" || dj.layout_id === "editorial"
      ? dj.layout_id
      : "editorial";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Full 6-Point Event Standard Fields (Perayaan Tahun Baru / Midnight Rooftop Gala)
  const judulSampul = (dj.judul_sampul || "MIDNIGHT ROOFTOP GALA 2027").trim();
  const namaEvent = (data?.nama_anak || "NEW YEAR'S EVE CELEBRATION & COUNTDOWN").trim();
  const labelAcara = (dj.label_acara || "Gala Dinner · Champagne Toast · Midnight Fireworks")
    .replace(/:$/, "")
    .trim();
  const penyelenggara = (data?.nama_orang_tua || "The Grand Horizon Hotel").trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();
  const eventAccess =
    typeof dj.event_access === "string"
      ? dj.event_access.trim()
      : "VIP Table Seating · Welcome Champagne & Rooftop Fireworks View";
  const eventCtaLabel = (dj.event_cta_label || "Reservasi Meja / E-Ticket").trim();
  const eventCtaUrl = normalizeExternalUrl(
    typeof dj.event_cta_url === "string" ? dj.event_cta_url : ""
  );
  const eventContactName = (
    typeof dj.event_contact_name === "string" ? dj.event_contact_name : ""
  ).trim();
  const eventContactWa = (
    typeof dj.event_contact_wa === "string" ? dj.event_contact_wa : ""
  ).trim();
  const eventContactHref = formatWhatsappHref(eventContactWa, namaEvent);

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Kamis").trim();
  const tanggalAcara = (dj.tanggal_acara || "31 Desember 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 19.30 WIB – 01.00 WIB");
  const tempatSingkat = (dj.tempat_singkat || "Sky Lounge Rooftop, The Grand Horizon Hotel").trim();
  const lokasi = (
    data?.lokasi || "Sky Lounge Rooftop Lt. 38, The Grand Horizon Hotel, Sudirman, Jakarta"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hasCustomLineup =
    Array.isArray(dj.event_lineup) &&
    dj.event_lineup.some((item) => Boolean(item && (item.nama?.trim() || item.peran?.trim())));
  const structuredLineup: EventLineupItem[] = hasCustomLineup
    ? (dj.event_lineup as EventLineupItem[]).filter((item) =>
        Boolean(item && (item.nama?.trim() || item.peran?.trim()))
      )
    : data?.hiburan?.trim()
      ? []
      : DEFAULT_LINEUP;

  const hiburanList = (data?.hiburan || "")
    .split(/[,\n&]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const alamatPenyelenggara = (
    dj.alamat_keluarga || "Sky Lounge Concierge Desk\nThe Grand Horizon Hotel, Jl. Jend. Sudirman, Jakarta"
  ).trim();
  const sambutanAcara = (
    data?.ayat?.trim() ||
    "Rayakan malam pergantian tahun dari ketinggian langit kota bersama santap malam elegan, bersulang sampanye, dan simfoni kembang api menyambut Tahun Baru 2027."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Mari bersulang untuk awal tahun baru yang gemilang di Sky Lounge Rooftop!"
  ).trim();

  const committeeList: HostPerson[] =
    Array.isArray(data?.orang_berbahagia) &&
    data.orang_berbahagia.some((p) => p?.nama?.trim())
      ? data.orang_berbahagia.filter((p) => p?.nama?.trim())
      : DEFAULT_COMMITTEE;

  const partnerList =
    Array.isArray(data?.turut_mengundang) &&
    data.turut_mengundang.some((t) => Boolean(t && t.trim()))
      ? data.turut_mengundang.filter((t) => Boolean(t && t.trim()))
      : DEFAULT_PARTNERS;

  const accounts: AccountItem[] =
    Array.isArray(data?.rekening) && data.rekening.length > 0 ? data.rekening : DEFAULT_ACCOUNTS;

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (
    dj.dresscode_note || "Black Tie Optional — Midnight Navy, Obsidian Black, Champagne Gold & Ivory"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/rooftop-fireworks-editorial-cover.jpg";
  const celebrationYear = String(
    eventDateObj.getMonth() === 11 && eventDateObj.getDate() === 31
      ? eventDateObj.getFullYear() + 1
      : eventDateObj.getFullYear()
  );
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "SKY LOUNGE · ROOFTOP");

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

  const handleOpenGala = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    const rect = stageViewportRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      setPortalOriginRect({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
    } else {
      setPortalOriginRect(null);
    }
    setIsOpening(true);
    setFireworksActive(true);
  };

  const handleGalaPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleGalaComplete = () => {
    setFireworksActive(false);
  };

  const handleSwitchSection = (target: "agenda" | "rsvp") => {
    if (previewMode) {
      onPreviewSectionChange?.(target === "rsvp" ? 3 : 2);
      return;
    }
    if (target === effectiveSection || turnAnim !== "idle") return;
    setTurnAnim(target === "rsvp" ? "out-next" : "out-prev");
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
    const endDate = new Date(eventDateObj.getTime() + 6 * 60 * 60 * 1000);
    const endIso = endDate.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${judulSampul} — ${namaEvent}`,
      dates: `${startIso}/${endIso}`,
      location: lokasi,
      details: `${namaEvent} · ${penyelenggara}`,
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
      const formattedName = rsvpOrg.trim()
        ? `${rsvpName.trim()} (${rsvpOrg.trim()})`
        : rsvpName.trim();
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          nama: formattedName,
          hadir: rsvpHadir ? "Hadir" : "Berhalangan",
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
      : "Midnight Rooftop Gala · Champagne Jazz";

  return (
    <div className={`rfg-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Obsidian Marble, Midnight Navy Satin, Pocket Watch & Champagne Cork Flat-Lay */}
      <div className="rfg-backdrop" aria-hidden="true" />

      {/* Gently Drifting Champagne Star Confetti & Golden Sparkles */}
      <FallingGalaSparks density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Midnight Chime & Champagne Fireworks Finale */}
      <RooftopFireworksOverlay
        active={fireworksActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaEvent={namaEvent}
        tempatSingkat={tempatSingkat}
        onDoorsPeak={handleGalaPeak}
        onComplete={handleGalaComplete}
      />

      {/* Midnight Navy & Champagne-Gold Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`rfg-midnight-veil${veilActive ? " is-sweeping" : ""}`}
        aria-hidden="true"
      />

      {/* Music Player (When audio URL is configured & enabled) */}
      {showMusik && musicSrc && effectiveIsOpen && !previewMode ? (
        <MusicPlayer
          src={musicSrc}
          title={musicTitle}
          startTime={dj.musik_start}
          endTime={dj.musik_end}
        />
      ) : null}

      {/* ================================================================
          SECTION 1: EVENT POCKET-FOLDER COVER — WARM IVORY, MIDNIGHT NAVY & CHAMPAGNE GOLD
          (Zero Rooftop Gala Pass Lanyard — Straight-Cut Warm Ivory Card with
          Art Deco Geometric Gold Frame, Recessed Sky Lounge Rooftop Diorama,
          Slotted Midnight-Navy Pocket with Thumb-Notch, Tucked Agenda & RSVP
          Card Wrapped in Frosted Vellum Fireworks Band + Interactive Midnight Clock Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="rfg-cover-stage">
          <section
            className={`rfg-folder-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Tahun Baru Rooftop & Fireworks Gala"
          >
            {/* Top Midnight Gala Status Ribbon */}
            <div className="rfg-folder-topbar">
              <span className="rfg-live-pill">
                <span className="rfg-live-dot" aria-hidden="true" />
                <span>{locationBadge}</span>
              </span>
              <span className="rfg-pass-code">NYE · {celebrationYear}</span>
            </div>

            {/* Upper Recessed Widescreen Sky Lounge Rooftop & Fireworks Window */}
            <div
              ref={stageViewportRef}
              className="rfg-stage-viewport"
              onClick={handleOpenGala}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenGala();
                }
              }}
              aria-label="Nyalakan hitung mundur tengah malam dan kembang api rooftop"
            >
              <div className="rfg-stage-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroDisplayPhoto}
                  alt={
                    coverPhoto
                      ? `Poster ${namaEvent}`
                      : "Teras Sky Lounge Rooftop dengan Gala Dinner, Champagne Bar, dan Kembang Api Tahun Baru"
                  }
                  className="rfg-stage-cover-photo"
                  style={{ objectPosition: coverPhoto ? "center 24%" : "center 44%" }}
                />
                <div className="rfg-stage-sheen" aria-hidden="true" />
                <div className="rfg-stage-badge">{judulSampul}</div>
              </div>
            </div>

            {/* Middle Gala Headline & Quick Specs */}
            <div className="rfg-poster-block">
              <h1 className="rfg-cover-title">{namaEvent}</h1>
              <div className="rfg-cover-sub">{labelAcara}</div>

              <div className="rfg-spec-lines">
                <div className="rfg-spec-primary">
                  {dateDisplay} · {timeDisplay}
                </div>
                <div className="rfg-spec-venue">{tempatSingkat}</div>
                {eventAccess ? <div className="rfg-spec-access">{eventAccess}</div> : null}
                {showDresscode ? (
                  <div className="rfg-spec-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>
            </div>

            {/* Lower Slotted Midnight-Navy Pocket-Folder with Tucked Agenda & RSVP Card */}
            <div className="rfg-pocket-zone">
              {/* Tucked-in Agenda & RSVP Card Wrapped in Frosted Vellum Fireworks Band */}
              <div className="rfg-tucked-card">
                <span className="rfg-tucked-kicker">AGENDA &amp; RSVP</span>

                <div className="rfg-vellum-band">
                  <div className="rfg-vellum-art" aria-hidden="true">
                    <VellumFireworksBandSvg
                      className="rfg-vellum-svg"
                      label="Gala Dinner & Countdown"
                    />
                  </div>
                  <button
                    type="button"
                    className={`rfg-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenGala}
                    aria-label="Ketuk segel lilin jam tengah malam untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/rooftop-fireworks-wax-seal.png"
                      alt="Segel Lilin Kuningan Jam Tengah Malam"
                      className="rfg-seal-img"
                    />
                  </button>
                </div>
              </div>

              {/* Front Midnight-Navy Pocket Flap with Curved Center Thumb-Notch */}
              <div className="rfg-pocket-front">
                <div className="rfg-pocket-notch" aria-hidden="true" />

                <RooftopFireworksCrestSvg className="rfg-pocket-crest-svg" />

                {/* Personalized Guest Access Plaque */}
                <div className="rfg-guest-plaque" aria-label="Penerima Undangan Rooftop Gala">
                  <span className="rfg-guest-kicker">EXCLUSIVE INVITATION · SKY LOUNGE</span>
                  <strong className="rfg-guest-name">{guestName}</strong>
                  <span className="rfg-guest-note">
                    Tunjukkan undangan ini di meja concierge Sky Lounge saat kedatangan
                  </span>
                </div>

                {/* Champagne Gold & Midnight Navy Open Gala CTA */}
                <button
                  type="button"
                  className="rfg-open-btn"
                  onClick={handleOpenGala}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Menyambut Tengah Malam..." : "Masuk ke Sky Lounge"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="rfg-cta-caption">
                  Ketuk teras rooftop, segel jam tengah malam, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (GALA & COUNTDOWN) & SECTION 3 (HOST & RSVP)
           ================================================================ */
        <main className="rfg-content-shell">
          {effectiveSection === "agenda" ? (
            <article
              className={`rfg-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Agenda dan Countdown Rooftop & Fireworks Gala"
            >
              {/* Gala Masthead Header */}
              <header className="rfg-sheet-head">
                <span className="rfg-sheet-live-tag">
                  <span className="rfg-live-dot" aria-hidden="true" />
                  <span>{judulSampul}</span>
                </span>
                <RooftopFireworksCrestSvg className="rfg-sheet-crest" />
                <h2 className="rfg-sheet-title">{namaEvent}</h2>
                <div className="rfg-sheet-sub">{labelAcara}</div>
                <div className="rfg-sheet-org">Hosted by {penyelenggara}</div>

                {eventAccess ? <div className="rfg-access-pill">{eventAccess}</div> : null}

                {showProfilUtama ? (
                  <p className="rfg-sheet-intro">{kataPembuka || sambutanAcara}</p>
                ) : null}

                <RooftopSkylineDividerSvg className="rfg-divider-svg" />

                {/* Optional Banner / Poster Photo */}
                {acaraPhoto ? (
                  <div className="rfg-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaEvent} className="rfg-acara-photo" />
                  </div>
                ) : null}

                {/* Midnight Countdown Timer */}
                {showCountdown ? (
                  <div className="rfg-countdown" aria-label="Hitung mundur menuju malam tahun baru">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="rfg-cd-box">
                        <strong className="rfg-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="rfg-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Sky Lounge + Interactive Calendar */}
              <section className="rfg-section" aria-label="Waktu dan Lokasi Sky Lounge">
                <div className="rfg-sec-head">
                  <span className="rfg-sec-kicker">{tempatSingkat}</span>
                  <h3 className="rfg-sec-title">Jadwal &amp; Lokasi Gala</h3>
                </div>

                <div className="rfg-event-grid">
                  <div className="rfg-info-stack">
                    <div className="rfg-info-card">
                      <div className="rfg-info-icon">
                        <RooftopDateIconSvg className="rfg-info-icon-svg" />
                      </div>
                      <div>
                        <span className="rfg-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="rfg-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="rfg-info-card">
                      <div className="rfg-info-icon">
                        <RooftopTimeIconSvg className="rfg-info-icon-svg" />
                      </div>
                      <div>
                        <span className="rfg-info-lbl">Waktu Perayaan</span>
                        <strong className="rfg-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="rfg-info-card">
                      <div className="rfg-info-icon">
                        <RooftopLocationIconSvg className="rfg-info-icon-svg" />
                      </div>
                      <div>
                        <span className="rfg-info-lbl">Lokasi Rooftop</span>
                        <strong className="rfg-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="rfg-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="rfg-cal-head">{calendarData.monthYear}</div>
                    <div className="rfg-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="rfg-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`rfg-cal-cell${
                            day === calendarData.highlightDay ? " is-active" : ""
                          }${day === null ? " is-empty" : ""}`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Google Maps + Google Calendar + Optional External Action CTA */}
                <div className="rfg-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="rfg-btn-primary"
                  >
                    Petunjuk Arah Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="rfg-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                  {eventCtaUrl ? (
                    <a
                      href={previewMode ? undefined : eventCtaUrl}
                      target={previewMode ? undefined : "_blank"}
                      rel={previewMode ? undefined : "noopener noreferrer"}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="rfg-btn-outline is-accent"
                    >
                      {eventCtaLabel} ↗
                    </a>
                  ) : null}
                </div>
              </section>

              {/* Priority Event Feature: Rundown / Countdown Schedule */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="rfg-section" aria-label="Susunan Acara Malam Tahun Baru">
                  <div className="rfg-sec-head">
                    <span className="rfg-sec-kicker">New Year&apos;s Eve Program</span>
                    <h3 className="rfg-sec-title">Rundown &amp; Susunan Gala</h3>
                  </div>
                  <div className="rfg-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="rfg-tl-item">
                        <span className="rfg-tl-time">{item.time}</span>
                        <div className="rfg-tl-body">
                          <strong>{item.title}</strong>
                          {item.desc ? <p>{item.desc}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Line-Up Hiburan & Countdown Performers (Structured or Hiburan Fallback) */}
              {showHiburan && (structuredLineup.length > 0 || hiburanList.length > 0) ? (
                <section className="rfg-section" aria-label="Pengisi Acara dan Pertunjukan Gala">
                  <div className="rfg-sec-head">
                    <span className="rfg-sec-kicker">Midnight Entertainment</span>
                    <h3 className="rfg-sec-title">Lineup &amp; Pertunjukan Malam</h3>
                  </div>
                  {structuredLineup.length > 0 ? (
                    <div className="rfg-lineup-grid">
                      {structuredLineup.map((item, idx) => (
                        <div key={idx} className="rfg-lineup-card is-rich">
                          <div className="rfg-lineup-top">
                            <span className="rfg-lineup-num">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            {item.sesi ? (
                              <span className="rfg-lineup-sesi">{item.sesi}</span>
                            ) : null}
                          </div>
                          <strong>{item.nama || item.peran}</strong>
                          {item.nama && item.peran ? (
                            <span className="rfg-lineup-role">{item.peran}</span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rfg-lineup-grid">
                      {hiburanList.map((item, idx) => (
                        <div key={idx} className="rfg-lineup-card">
                          <span className="rfg-lineup-num">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <strong>{item}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ) : null}

              {/* Dresscode */}
              {showDresscode ? (
                <section className="rfg-section" aria-label="Panduan Busana Malam Tahun Baru">
                  <div className="rfg-sec-head">
                    <span className="rfg-sec-kicker">Evening Gala Attire</span>
                    <h3 className="rfg-sec-title">Dress Code</h3>
                  </div>
                  <div className="rfg-dress-box">
                    <div className="rfg-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="rfg-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="rfg-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="rfg-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("rsvp")}
                  className="rfg-nav-btn"
                >
                  <span>Host, Galeri &amp; Konfirmasi RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ================================================================
               SECTION 3: HOST/PANITIA, CONCIERGE PIC, PARTNER, GALERI, RESERVASI & RSVP
               ================================================================ */
            <article
              className={`rfg-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Penyelenggara, Galeri, dan Konfirmasi Kehadiran Rooftop Gala"
            >
              <header className="rfg-sheet-head">
                <span className="rfg-sec-kicker">GALA HOSTS, PARTNERS &amp; RSVP</span>
                <h2 className="rfg-sheet-title">Penyelenggara &amp; Reservasi</h2>
                <RooftopSkylineDividerSvg className="rfg-divider-svg" />
              </header>

              {/* Susunan Kepanitiaan + Concierge + Kontak PIC WA */}
              {showCommittee ? (
                <section className="rfg-section" aria-label="Tim Penyelenggara dan Hospitality">
                  <div className="rfg-sec-head">
                    <span className="rfg-sec-kicker">Gala Host &amp; Hospitality Team</span>
                    <h3 className="rfg-sec-title">Susunan Kepanitiaan</h3>
                  </div>
                  <div className="rfg-hosts-grid">
                    {committeeList.map((person, idx) => (
                      <div key={idx} className="rfg-host-card">
                        <strong>{person.nama}</strong>
                        {person.keterangan ? (
                          <p className="rfg-preline">{person.keterangan}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  {alamatPenyelenggara ? (
                    <div className="rfg-address-box">
                      <span className="rfg-info-lbl">Sekretariat &amp; Sky Lounge Concierge</span>
                      <p className="rfg-preline">{alamatPenyelenggara}</p>
                    </div>
                  ) : null}
                  {eventContactName || eventContactHref ? (
                    <div className="rfg-contact-box">
                      <div>
                        <span className="rfg-info-lbl">Narahubung / VIP Concierge &amp; Reservasi</span>
                        <strong className="rfg-contact-name">
                          {eventContactName || "Tim Concierge & Reservasi Sky Lounge"}
                        </strong>
                      </div>
                      {eventContactHref ? (
                        <a
                          href={previewMode ? undefined : eventContactHref}
                          target={previewMode ? undefined : "_blank"}
                          rel={previewMode ? undefined : "noopener noreferrer"}
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="rfg-btn-outline is-accent"
                        >
                          Hubungi via WhatsApp →
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </section>
              ) : null}

              {/* Partner, Sponsor & Komunitas */}
              {showTurutMengundang && partnerList.length > 0 ? (
                <section className="rfg-section" aria-label="Partner dan Pendukung Gala">
                  <div className="rfg-sec-head">
                    <span className="rfg-sec-kicker">Official Partners</span>
                    <h3 className="rfg-sec-title">Partner &amp; Pendukung Acara</h3>
                  </div>
                  <ul className="rfg-turut-list">
                    {partnerList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Event Showcase Gallery */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <RooftopGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Pembayaran Tiket / Table Reservation */}
              {showAmplop && accounts.length > 0 ? (
                <section className="rfg-section" aria-label="Pembayaran Tiket dan Reservasi Meja">
                  <div className="rfg-sec-head">
                    <span className="rfg-sec-kicker">Table Reservation &amp; Ticketing</span>
                    <h3 className="rfg-sec-title">Rekening Reservasi &amp; Tiket Gala</h3>
                  </div>
                  <div className="rfg-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="rfg-bank-card">
                          <span className="rfg-bank-badge">{acc.label}</span>
                          <strong className="rfg-bank-no">{acc.no}</strong>
                          <span className="rfg-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="rfg-copy-btn"
                          >
                            {copiedId === accKey ? "✓ Tersalin" : "Salin Nomor"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* RSVP & New Year Wishes */}
              <section className="rfg-section" aria-label="Konfirmasi Kehadiran Malam Tahun Baru">
                <div className="rfg-sec-head">
                  <span className="rfg-sec-kicker">Guest List &amp; New Year Wishes</span>
                  <h3 className="rfg-sec-title">Konfirmasi Kehadiran (RSVP)</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="rfg-rsvp-done" role="status">
                    <h4>Kehadiran Anda Tercatat di Guest List!</h4>
                    <p>
                      Terima kasih telah mengonfirmasi kehadiran untuk{" "}
                      <strong>{namaEvent}</strong>. Sampai jumpa di Sky Lounge Rooftop!
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="rfg-rsvp-form">
                    <div className="rfg-field">
                      <label htmlFor="rfg-rsvp-name">Nama Lengkap</label>
                      <input
                        id="rfg-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="rfg-field">
                      <label htmlFor="rfg-rsvp-org">
                        Instansi / Perusahaan / Grup Meja (Opsional)
                      </label>
                      <input
                        id="rfg-rsvp-org"
                        type="text"
                        value={rsvpOrg}
                        onChange={(e) => setRsvpOrg(e.target.value)}
                        placeholder="Contoh: Table VIP-04 / PT Horizon / Keluarga"
                      />
                    </div>

                    <div className="rfg-field">
                      <span>Status Kehadiran</span>
                      <div className="rfg-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`rfg-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Siap Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`rfg-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="rfg-field">
                      <label htmlFor="rfg-rsvp-msg">Harapan Tahun Baru / Catatan Meja</label>
                      <textarea
                        id="rfg-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan ucapan selamat tahun baru atau preferensi tempat duduk..."
                      />
                    </div>

                    {rsvpError ? <p className="rfg-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="rfg-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Konfirmasi Kehadiran"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="rfg-closing">
                <p className="rfg-closing-text">{footerText}</p>
                <div className="rfg-closing-host">{penyelenggara}</div>
              </footer>

              {/* Back to Section 2 */}
              <div className="rfg-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("agenda")}
                  className="rfg-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Gala &amp; Countdown</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="rfg-bottom-nav" aria-label="Navigasi halaman rooftop gala">
            <button
              type="button"
              onClick={() => handleSwitchSection("agenda")}
              className={`rfg-nav-tab${effectiveSection === "agenda" ? " is-active" : ""}`}
            >
              Gala &amp; Countdown
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("rsvp")}
              className={`rfg-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
            >
              Host &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
