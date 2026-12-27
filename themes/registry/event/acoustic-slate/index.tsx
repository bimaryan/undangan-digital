"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, EventLineupItem, HostPerson, ThemeProps } from "@/themes/types";
import { AcousticGallery } from "./AcousticGallery";
import {
  AcousticDateIconSvg,
  AcousticLocationIconSvg,
  AcousticTimeIconSvg,
  AcousticWaveformBarSvg,
  VellumAcousticBandSvg,
  VinylGrooveDividerSvg,
} from "./AcousticOrnamentsSvg";
import {
  AcousticSlateOverlay,
  type AcousticOriginRect,
} from "./AcousticSlateOverlay";
import { FallingAcousticMotes } from "./FallingAcousticMotes";
import "./acoustic-slate.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "4980 2219 04", name: "The Soundroom Collective" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "122 00 8841 209", name: "Acoustic Slate Event" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1F2228", "#434954", "#C8CFD9", "#D99B4E", "#8A5E2A"];

const DEFAULT_RUNDOWN = [
  {
    time: "18.45",
    title: "Open Gate & Vinyl Lounge Check-In",
    desc: "Penukaran akses tamu, sesi analog vinyl warm-up, dan ramah tamah di lounge.",
  },
  {
    time: "19.30",
    title: "Opening Showcase & Intimate Acoustic Set",
    desc: "Penampilan pembuka akustik langsung dengan tata suara analog dan tube-amp.",
  },
  {
    time: "20.30",
    title: "Main Listening Session & Artist Talk",
    desc: "Sesi dengar utama, bincang karya bersama musisi/kurator, dan apresiasi panggung.",
  },
  {
    time: "21.45",
    title: "Encore, Networking & Closing Notes",
    desc: "Penutup sesi musik, foto bersama, serta berbagi catatan dengar di akhir acara.",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  {
    nama: "Raka Pradipta",
    keterangan: "Event Director & Curatorial Lead\nThe Soundroom Collective",
  },
  {
    nama: "Nadia Kusuma",
    keterangan: "Stage & Acoustic Production\nAudio Engineering Team",
  },
  {
    nama: "Dimas Mahendra",
    keterangan: "Guest Relations & Hospitality\nRSVP & Access Desk",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "The Soundroom & Studio Akustik Jakarta",
  "Komunitas Penggemar Vinyl & Audio Analog Nusantara",
  "Kolektif Musisi Independen & Kurator Panggung",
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
    `Halo Panitia ${eventTitle}, saya ingin menanyakan informasi terkait acara.`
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
    return `Pukul ${sqlTime[1].padStart(2, "0")}.${sqlTime[2]} WIB s/d Selesai`;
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
  return new Date("2027-10-23T19:30:00+07:00");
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

export default function AcousticSlateTheme({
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
  const [stageActive, setStageActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<AcousticOriginRect | null>(null);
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
  const showTurutMengundang = isOn("turut_mengundang", false);
  const showAmplop = isOn("amplop", false);

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "event") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "galeri" || dj.layout_id === "editorial"
      ? dj.layout_id
      : "editorial";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Event Content Fields (Music Showcase, Seminar, Festival, Lomba, Meeting, Jamuan)
  const judulSampul = (dj.judul_sampul || "LIVE EVENT · STAGE PASS").trim();
  const namaEvent = (data?.nama_anak || "NOCTURNE VINYL & ACOUSTIC SLATE").trim();
  const labelAcara = (
    dj.label_acara || "MODERN MUSIC SHOWCASE · LISTENING PARTY · KONSER INTIM"
  )
    .replace(/:$/, "")
    .trim();
  const penyelenggara = (
    data?.nama_orang_tua || "The Soundroom Collective & Acoustic Production"
  ).trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();
  const eventAccess =
    typeof dj.event_access === "string"
      ? dj.event_access.trim()
      : "Open Gate 18.45 WIB · Khusus Pemegang Undangan & Tamu VIP";
  const eventCtaLabel = (dj.event_cta_label || "Registrasi / Info Lengkap").trim();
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

  const structuredLineup: EventLineupItem[] = Array.isArray(dj.event_lineup)
    ? dj.event_lineup.filter((item) => Boolean(item && (item.nama?.trim() || item.peran?.trim())))
    : [];

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "23 Oktober 2027").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 19.30 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "The Soundroom & Studio Akustik, Jakarta").trim();
  const lokasi = (
    data?.lokasi || "The Soundroom & Studio Akustik, Jl. Kemang Selatan No. 18, Jakarta Selatan"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburanRaw = (
    data?.hiburan ||
    "Intimate Acoustic Quartet, Analog Vinyl Listening Set, Curatorial Artist Talk & Tube-Amp Showcase"
  ).trim();
  const hiburanList = hiburanRaw
    .split(/[,\n&]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const alamatPenyelenggara = (
    dj.alamat_keluarga || "The Soundroom Collective\nJl. Kemang Selatan No. 18, Jakarta Selatan"
  ).trim();
  const sambutanAcara = (
    data?.ayat?.trim() ||
    "Sebuah malam ruang dengar intim yang mempertemukan kehangatan instrumen akustik, alur piringan hitam analog, dan perjumpaan inspiratif lintas komunitas."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Kehadiran Bapak/Ibu/Saudara/i menjadi energi terbaik bagi berlangsungnya acara ini. Sampai jumpa di ruang panggung."
  ).trim();

  const committeeList: HostPerson[] =
    Array.isArray(data?.orang_berbahagia) &&
    data.orang_berbahagia.some((p) => p?.nama?.trim())
      ? data.orang_berbahagia.filter((p) => p?.nama?.trim())
      : DEFAULT_COMMITTEE;

  const turutList =
    Array.isArray(data?.turut_mengundang) &&
    data.turut_mengundang.some((t) => Boolean(t && t.trim()))
      ? data.turut_mengundang.filter((t) => Boolean(t && t.trim()))
      : DEFAULT_TURUT_MENGUNDANG;

  const accounts: AccountItem[] =
    Array.isArray(data?.rekening) && data.rekening.length > 0 ? data.rekening : DEFAULT_ACCOUNTS;

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (dj.dresscode_note || "Noir, Charcoal & Metallic Accents").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  // Like Reuni & Kantor, Event uses preview HD photo when buyer doesn't upload custom cover
  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/acoustic-slate-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "MAIN STAGE");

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

  const handleOpenStage = () => {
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
    setStageActive(true);
  };

  const handleStagePeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleStageComplete = () => {
    setStageActive(false);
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
    const endDate = new Date(eventDateObj.getTime() + 4 * 60 * 60 * 1000);
    const endIso = endDate.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${namaEvent} — ${labelAcara}`,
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
      : "Nocturne Vinyl · Acoustic Session";

  return (
    <div className={`acs-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Obsidian Charcoal Slate, Smoked Silk Ribbon & Obsidian Envelope Flat-Lay */}
      <div className="acs-backdrop" aria-hidden="true" />

      {/* Subtle Drifting Warm Amber Stage Sparks & Brushed Aluminum Star Dust */}
      <FallingAcousticMotes density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Studio Soundcheck, Tube-Amp Warm-Up & 3-Spotlight Ignition */}
      <AcousticSlateOverlay
        active={stageActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaEvent={namaEvent}
        tempatSingkat={tempatSingkat}
        onDoorsPeak={handleStagePeak}
        onComplete={handleStageComplete}
      />

      {/* Obsidian & Warm Amber Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`acs-stage-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: AUTHENTIC EVENT POCKET-FOLDER & RECESSED STAGE COVER
          (100% Distinct Event Category DNA — Anodized Obsidian Pocket-Folder,
          Recessed Shadowbox Listening Room Window, Event Poster Specs,
          Slotted Lower Pocket with Thumb-Notch, Tucked Listening Notes & RSVP
          Card Wrapped in Frosted Vellum + Interactive Silver Waveform Wax Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="acs-cover-stage">
          <section
            className={`acs-folder-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Event Acoustic Slate"
          >
            {/* Top Event Pass Status Ribbon */}
            <div className="acs-folder-topbar">
              <span className="acs-live-pill">
                <span className="acs-live-dot" aria-hidden="true" />
                <span>{locationBadge}</span>
              </span>
              <span className="acs-pass-code">EVENT · {eventYear}</span>
            </div>

            {/* Upper Recessed Widescreen Stage Diorama Window */}
            <div
              ref={stageViewportRef}
              className="acs-stage-viewport"
              onClick={handleOpenStage}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenStage();
                }
              }}
              aria-label="Nyalakan lampu panggung dan masuk ke acara Acoustic Slate"
            >
              <div className="acs-stage-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroDisplayPhoto}
                  alt={
                    coverPhoto
                      ? `Poster ${namaEvent}`
                      : "Ruang Dengar Akustik Modern dengan Panel Kayu Walnut, Turntable & Gitar"
                  }
                  className="acs-stage-cover-photo"
                  style={{ objectPosition: coverPhoto ? "center 26%" : "center 48%" }}
                />
                <div className="acs-stage-sheen" aria-hidden="true" />
                <div className="acs-stage-badge">{judulSampul}</div>
              </div>
            </div>

            {/* Middle Event Poster Headline & Quick Specs Block */}
            <div className="acs-poster-block">
              <h1 className="acs-cover-title">{namaEvent}</h1>
              <div className="acs-cover-sub">{labelAcara}</div>

              <div className="acs-spec-lines">
                <div className="acs-spec-primary">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="acs-spec-venue">{tempatSingkat}</div>
                {eventAccess ? <div className="acs-spec-access">{eventAccess}</div> : null}
                {showDresscode ? (
                  <div className="acs-spec-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>
            </div>

            {/* Lower Interactive Slotted Pocket-Folder with Tucked Listening Notes & Frosted Vellum Band */}
            <div className="acs-pocket-zone">
              {/* Tucked-in Listening Notes & RSVP Card + Frosted Vellum Band */}
              <div className="acs-tucked-card">
                <span className="acs-tucked-kicker">LISTENING NOTES &amp; RSVP</span>

                <div className="acs-vellum-band">
                  <div className="acs-vellum-art" aria-hidden="true">
                    <VellumAcousticBandSvg className="acs-vellum-svg" label="Nocturne & Music" />
                  </div>
                  <button
                    type="button"
                    className={`acs-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenStage}
                    aria-label="Ketuk segel lilin perak waveform untuk membuka undangan event"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/acoustic-slate-wax-seal.png"
                      alt="Segel Lilin Perak Berukir Gelombang Suara"
                      className="acs-seal-img"
                    />
                  </button>
                </div>
              </div>

              {/* Front Obsidian Pocket Flap with Curved Center Thumb-Notch & Silver Vinyl Grooves */}
              <div className="acs-pocket-front">
                <div className="acs-pocket-notch" aria-hidden="true" />

                {/* Subtle Engraved Silver Waveform Above Guest Slot */}
                <AcousticWaveformBarSvg className="acs-pocket-wave-svg" />

                {/* Personalized Guest Access Plaque */}
                <div className="acs-guest-plaque" aria-label="Penerima Undangan Event">
                  <span className="acs-guest-kicker">SPECIAL INVITATION · GUEST ACCESS</span>
                  <strong className="acs-guest-name">{guestName}</strong>
                  <span className="acs-guest-note">
                    Mohon tunjukkan undangan ini saat registrasi di lokasi acara
                  </span>
                </div>

                {/* Brushed Aluminum & Warm Amber Open Stage CTA */}
                <button
                  type="button"
                  className="acs-open-btn"
                  onClick={handleOpenStage}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Menyalakan Panggung..." : "Masuk ke Acara"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="acs-cta-caption">
                  Ketuk panggung, segel perak waveform, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (AGENDA & STAGE) & SECTION 3 (PANITIA & RSVP)
           ================================================================ */
        <main className="acs-content-shell">
          {effectiveSection === "agenda" ? (
            <article
              className={`acs-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Agenda dan Detail Acara Acoustic Slate"
            >
              {/* Event Masthead Header */}
              <header className="acs-sheet-head">
                <span className="acs-sheet-live-tag">
                  <span className="acs-live-dot" aria-hidden="true" />
                  <span>{judulSampul}</span>
                </span>
                <AcousticWaveformBarSvg className="acs-sheet-wave" />
                <h2 className="acs-sheet-title">{namaEvent}</h2>
                <div className="acs-sheet-sub">{labelAcara}</div>
                <div className="acs-sheet-org">Presented by {penyelenggara}</div>

                {eventAccess ? <div className="acs-access-pill">{eventAccess}</div> : null}

                {showProfilUtama ? (
                  <p className="acs-sheet-intro">
                    {kataPembuka || sambutanAcara}
                  </p>
                ) : null}

                <VinylGrooveDividerSvg className="acs-divider-svg" />

                {/* Optional Event Banner / Poster Photo */}
                {acaraPhoto ? (
                  <div className="acs-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaEvent} className="acs-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="acs-countdown" aria-label="Hitung mundur menuju acara">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="acs-cd-box">
                        <strong className="acs-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="acs-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Acara + Interactive Calendar */}
              <section className="acs-section" aria-label="Waktu dan Lokasi Event">
                <div className="acs-sec-head">
                  <span className="acs-sec-kicker">{tempatSingkat}</span>
                  <h3 className="acs-sec-title">Waktu &amp; Venue Acara</h3>
                </div>

                <div className="acs-event-grid">
                  <div className="acs-info-stack">
                    <div className="acs-info-card">
                      <div className="acs-info-icon">
                        <AcousticDateIconSvg className="acs-info-icon-svg" />
                      </div>
                      <div>
                        <span className="acs-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="acs-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="acs-info-card">
                      <div className="acs-info-icon">
                        <AcousticTimeIconSvg className="acs-info-icon-svg" />
                      </div>
                      <div>
                        <span className="acs-info-lbl">Jam Pelaksanaan</span>
                        <strong className="acs-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="acs-info-card">
                      <div className="acs-info-icon">
                        <AcousticLocationIconSvg className="acs-info-icon-svg" />
                      </div>
                      <div>
                        <span className="acs-info-lbl">Lokasi &amp; Alamat</span>
                        <strong className="acs-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="acs-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="acs-cal-head">{calendarData.monthYear}</div>
                    <div className="acs-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="acs-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`acs-cal-cell${
                            day === calendarData.highlightDay ? " is-active" : ""
                          }${day === null ? " is-empty" : ""}`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Google Maps + Google Calendar + Optional External Event Action CTA */}
                <div className="acs-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="acs-btn-primary"
                  >
                    Petunjuk Arah Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="acs-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                  {eventCtaUrl ? (
                    <a
                      href={previewMode ? undefined : eventCtaUrl}
                      target={previewMode ? undefined : "_blank"}
                      rel={previewMode ? undefined : "noopener noreferrer"}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="acs-btn-outline is-accent"
                    >
                      {eventCtaLabel} ↗
                    </a>
                  ) : null}
                </div>
              </section>

              {/* Priority Event Feature: Rundown / Susunan Sesi */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="acs-section" aria-label="Rundown dan Susunan Sesi">
                  <div className="acs-sec-head">
                    <span className="acs-sec-kicker">Stage Schedule</span>
                    <h3 className="acs-sec-title">Rundown &amp; Susunan Sesi</h3>
                  </div>
                  <div className="acs-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="acs-tl-item">
                        <span className="acs-tl-time">{item.time}</span>
                        <div className="acs-tl-body">
                          <strong>{item.title}</strong>
                          {item.desc ? <p>{item.desc}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Line-Up / Pengisi Acara / Pembicara (Structured or Hiburan Fallback) */}
              {showHiburan && (structuredLineup.length > 0 || hiburanList.length > 0) ? (
                <section className="acs-section" aria-label="Pengisi Acara dan Pembicara">
                  <div className="acs-sec-head">
                    <span className="acs-sec-kicker">Featured Program</span>
                    <h3 className="acs-sec-title">Line-Up &amp; Highlight Acara</h3>
                  </div>
                  {structuredLineup.length > 0 ? (
                    <div className="acs-lineup-grid">
                      {structuredLineup.map((item, idx) => (
                        <div key={idx} className="acs-lineup-card is-rich">
                          <div className="acs-lineup-top">
                            <span className="acs-lineup-num">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            {item.sesi ? (
                              <span className="acs-lineup-sesi">{item.sesi}</span>
                            ) : null}
                          </div>
                          <strong>{item.nama || item.peran}</strong>
                          {item.nama && item.peran ? (
                            <span className="acs-lineup-role">{item.peran}</span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="acs-lineup-grid">
                      {hiburanList.map((item, idx) => (
                        <div key={idx} className="acs-lineup-card">
                          <span className="acs-lineup-num">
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
                <section className="acs-section" aria-label="Panduan Busana Event">
                  <div className="acs-sec-head">
                    <span className="acs-sec-kicker">Attire Guide</span>
                    <h3 className="acs-sec-title">Dress Code</h3>
                  </div>
                  <div className="acs-dress-box">
                    <div className="acs-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="acs-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="acs-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="acs-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("rsvp")}
                  className="acs-nav-btn"
                >
                  <span>Penyelenggara, Galeri &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ================================================================
               SECTION 3: PENYELENGGARA / PANITIA, GALERI, AMPLOP & RSVP
               ================================================================ */
            <article
              className={`acs-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Penyelenggara, Galeri, dan Konfirmasi Kehadiran Event"
            >
              <header className="acs-sheet-head">
                <span className="acs-sec-kicker">ORGANIZER &amp; GUEST ACCESS</span>
                <h2 className="acs-sheet-title">Penyelenggara &amp; RSVP</h2>
                <VinylGrooveDividerSvg className="acs-divider-svg" />
              </header>

              {/* Susunan Kepanitiaan / Tim Penyelenggara */}
              {showCommittee ? (
                <section className="acs-section" aria-label="Susunan Kepanitiaan">
                  <div className="acs-sec-head">
                    <span className="acs-sec-kicker">Event Committee</span>
                    <h3 className="acs-sec-title">Susunan Kepanitiaan</h3>
                  </div>
                  <div className="acs-hosts-grid">
                    {committeeList.map((person, idx) => (
                      <div key={idx} className="acs-host-card">
                        <strong>{person.nama}</strong>
                        {person.keterangan ? (
                          <p className="acs-preline">{person.keterangan}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  {alamatPenyelenggara ? (
                    <div className="acs-address-box">
                      <span className="acs-info-lbl">Sekretariat &amp; Venue Desk</span>
                      <p className="acs-preline">{alamatPenyelenggara}</p>
                    </div>
                  ) : null}

                  {eventContactName || eventContactHref ? (
                    <div className="acs-contact-box">
                      <div>
                        <span className="acs-info-lbl">Narahubung / PIC Panitia</span>
                        <strong className="acs-contact-name">
                          {eventContactName || "Tim Informasi & Registrasi"}
                        </strong>
                      </div>
                      {eventContactHref ? (
                        <a
                          href={previewMode ? undefined : eventContactHref}
                          target={previewMode ? undefined : "_blank"}
                          rel={previewMode ? undefined : "noopener noreferrer"}
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="acs-btn-outline is-accent"
                        >
                          Hubungi via WhatsApp →
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </section>
              ) : null}

              {/* Optional Partner, Sponsor & Komunitas Pendukung */}
              {showTurutMengundang && turutList.length > 0 ? (
                <section className="acs-section" aria-label="Partner dan Komunitas Pendukung">
                  <div className="acs-sec-head">
                    <span className="acs-sec-kicker">Partners &amp; Community</span>
                    <h3 className="acs-sec-title">Partner &amp; Pendukung Acara</h3>
                  </div>
                  <ul className="acs-turut-list">
                    {turutList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Optional Event Showcase Gallery */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <AcousticGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Amplop Digital / Kontribusi / Tiket */}
              {showAmplop && accounts.length > 0 ? (
                <section className="acs-section" aria-label="Kontribusi dan Amplop Digital">
                  <div className="acs-sec-head">
                    <span className="acs-sec-kicker">Event Support</span>
                    <h3 className="acs-sec-title">Rekening &amp; Kontribusi</h3>
                  </div>
                  <div className="acs-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="acs-bank-card">
                          <span className="acs-bank-badge">{acc.label}</span>
                          <strong className="acs-bank-no">{acc.no}</strong>
                          <span className="acs-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="acs-copy-btn"
                          >
                            {copiedId === accKey ? "✓ Tersalin" : "Salin Nomor"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* RSVP & Listening Notes */}
              <section className="acs-section" aria-label="Konfirmasi Kehadiran Event">
                <div className="acs-sec-head">
                  <span className="acs-sec-kicker">Listening Notes &amp; Guest List</span>
                  <h3 className="acs-sec-title">Konfirmasi Kehadiran (RSVP)</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="acs-rsvp-done" role="status">
                    <h4>Reservasi Anda Tercatat!</h4>
                    <p>
                      Terima kasih telah melakukan konfirmasi kehadiran untuk{" "}
                      <strong>{namaEvent}</strong>. Kami menantikan kehadiran Anda di venue.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="acs-rsvp-form">
                    <div className="acs-field">
                      <label htmlFor="acs-rsvp-name">Nama Lengkap</label>
                      <input
                        id="acs-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="acs-field">
                      <label htmlFor="acs-rsvp-org">Instansi / Komunitas / Perusahaan (Opsional)</label>
                      <input
                        id="acs-rsvp-org"
                        type="text"
                        value={rsvpOrg}
                        onChange={(e) => setRsvpOrg(e.target.value)}
                        placeholder="Contoh: Komunitas Audio / PT Nusantara / Umum"
                      />
                    </div>

                    <div className="acs-field">
                      <span>Status Kehadiran</span>
                      <div className="acs-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`acs-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Siap Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`acs-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="acs-field">
                      <label htmlFor="acs-rsvp-msg">Catatan / Pesan untuk Acara</label>
                      <textarea
                        id="acs-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan pesan, request lagu, atau pertanyaan singkat..."
                      />
                    </div>

                    {rsvpError ? <p className="acs-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="acs-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Konfirmasi Kehadiran"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="acs-closing">
                <p className="acs-closing-text">{footerText}</p>
                <div className="acs-closing-host">{penyelenggara}</div>
              </footer>

              {/* Back to Section 2 */}
              <div className="acs-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("agenda")}
                  className="acs-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Agenda &amp; Stage</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="acs-bottom-nav" aria-label="Navigasi halaman undangan event">
            <button
              type="button"
              onClick={() => handleSwitchSection("agenda")}
              className={`acs-nav-tab${effectiveSection === "agenda" ? " is-active" : ""}`}
            >
              Agenda &amp; Stage
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("rsvp")}
              className={`acs-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
            >
              Panitia &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
