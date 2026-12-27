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
import { AuditoriumGallery } from "./AuditoriumGallery";
import {
  AuditoriumDateIconSvg,
  AuditoriumLocationIconSvg,
  AuditoriumSlatsCrestSvg,
  AuditoriumStageDividerSvg,
  AuditoriumTimeIconSvg,
  VellumGridBandSvg,
} from "./AuditoriumOrnamentsSvg";
import { FallingAuditoriumMotes } from "./FallingAuditoriumMotes";
import {
  ModernAuditoriumOverlay,
  type AuditoriumOriginRect,
} from "./ModernAuditoriumOverlay";
import "./modern-auditorium.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "6020 4418 90", name: "Forum Inovasi Digital" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "125 00 9930 412", name: "Panitia Seminar Nasional" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#262B34", "#2563EB", "#CBD5E1", "#FFFFFF", "#B88B58"];

const DEFAULT_RUNDOWN = [
  {
    time: "08.30",
    title: "Registrasi Peserta & Morning Coffee",
    desc: "Verifikasi undangan/badge peserta, pengambilan seminar kit, dan sesi jejaring pagi.",
  },
  {
    time: "09.00",
    title: "Opening Remarks & Keynote Session",
    desc: "Pemaparan visi strategis transformasi digital, arsitektur AI, dan daya saing bisnis.",
  },
  {
    time: "10.45",
    title: "Panel Diskusi Eksekutif & Tanya Jawab",
    desc: "Bedah studi kasus nyata bersama pimpinan teknologi, praktisi industri, dan regulator.",
  },
  {
    time: "13.30",
    title: "Executive Workshop & Penutupan",
    desc: "Sesi terapan, penyerahan e-certificate & apresiasi pembicara, serta foto bersama.",
  },
];

const DEFAULT_SPEAKERS: EventLineupItem[] = [
  {
    nama: "Dr. Bagas Narendra, M.T.",
    peran: "Keynote Speaker — Arsitektur AI & Transformasi Bisnis",
    sesi: "09.15 WIB",
  },
  {
    nama: "Rina Kartika, MBA",
    peran: "Chief Digital Officer — Panelis Strategi Ekspansi Digital",
    sesi: "10.45 WIB",
  },
  {
    nama: "Fajar Pratama",
    peran: "Principal Solutions Architect — Panelis Cloud & Keamanan Data",
    sesi: "11.15 WIB",
  },
  {
    nama: "Nadia Permata",
    peran: "Moderator & Kurator Program Konferensi",
    sesi: "Main Stage",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  {
    nama: "Ir. Hendra Kusuma",
    keterangan: "Conference Chair\nAsosiasi Teknologi & Inovasi Bisnis",
  },
  {
    nama: "Dina Oktaviani",
    keterangan: "Program & Speaker Relations\nDivisi Kurasi Materi",
  },
  {
    nama: "Kevin Pratama",
    keterangan: "Registrasi & Technical Desk\nAuditorium Operations",
  },
];

const DEFAULT_PARTNERS = [
  "Asosiasi Teknologi & Inovasi Bisnis Indonesia",
  "Pusat Riset Transformasi Digital Nusantara",
  "Komunitas Pemimpin Produk & Rekayasa Perangkat Lunak",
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
    `Halo Panitia ${eventTitle}, saya ingin menanyakan informasi terkait registrasi / jadwal seminar.`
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
    const parsed = new Date(`${clean}T09:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2027-04-14T09:00:00+07:00");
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

export default function ModernAuditoriumTheme({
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
  const [auditoriumActive, setAuditoriumActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<AuditoriumOriginRect | null>(null);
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

  // Full 6-Point Event Standard Fields (Seminar, Konferensi, Talkshow, Forum Bisnis)
  const judulSampul = (dj.judul_sampul || "SEMINAR NASIONAL TEKNOLOGI").trim();
  const namaEvent = (data?.nama_anak || "INOVASI BISNIS & TRANSFORMASI DIGITAL").trim();
  const labelAcara = (dj.label_acara || "Keynote Speech · Panel Diskusi · Executive Workshop")
    .replace(/:$/, "")
    .trim();
  const penyelenggara = (
    data?.nama_orang_tua || "Asosiasi Teknologi & Inovasi Bisnis Indonesia"
  ).trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();
  const eventAccess =
    typeof dj.event_access === "string"
      ? dj.event_access.trim()
      : "Free Entry · E-Certificate & Seminar Kit · Kuota 300 Peserta";
  const eventCtaLabel = (dj.event_cta_label || "Daftar Peserta / Akses Materi").trim();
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

  const hariAcara = (dj.hari_acara || "Rabu").trim();
  const tanggalAcara = (dj.tanggal_acara || "14 April 2027").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 09.00 – 15.30 WIB");
  const tempatSingkat = (dj.tempat_singkat || "Auditorium Utama, Jakarta").trim();
  const lokasi = (
    data?.lokasi || "Auditorium Utama Gedung Graha Teknologi, Jl. Jend. Sudirman Kav. 42, Jakarta"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hasCustomLineup =
    Array.isArray(dj.event_lineup) &&
    dj.event_lineup.some((item) => Boolean(item && (item.nama?.trim() || item.peran?.trim())));
  const structuredSpeakers: EventLineupItem[] = hasCustomLineup
    ? (dj.event_lineup as EventLineupItem[]).filter((item) =>
        Boolean(item && (item.nama?.trim() || item.peran?.trim()))
      )
    : data?.hiburan?.trim()
      ? []
      : DEFAULT_SPEAKERS;

  const hiburanList = (data?.hiburan || "")
    .split(/[,\n&]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const alamatPenyelenggara = (
    dj.alamat_keluarga ||
    "Sekretariat Seminar Nasional Teknologi\nGedung Graha Teknologi Lt. 4, Jakarta Selatan"
  ).trim();
  const sambutanAcara = (
    data?.ayat?.trim() ||
    "Menghadirkan pemikiran strategis dari para praktisi dan inovator untuk mendorong akselerasi transformasi digital dan daya saing organisasi di era modern."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Kami menantikan kehadiran dan partisipasi aktif Bapak/Ibu pada seminar ini."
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
    dj.dresscode_note || "Business Smart — Charcoal Slate, Crisp White & Electric Cobalt"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/modern-auditorium-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "MAIN AUDITORIUM");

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

  const handleOpenAuditorium = () => {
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
    setAuditoriumActive(true);
  };

  const handleAuditoriumPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleAuditoriumComplete = () => {
    setAuditoriumActive(false);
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
      : "Modern Auditorium · Conference Ambient";

  return (
    <div className={`mad-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Charcoal Slate, Structured Linen, Silver Grosgrain & Cobalt Envelope Flat-Lay */}
      <div className="mad-backdrop" aria-hidden="true" />

      {/* Crisp Subtle Electric Cobalt & Brushed Aluminum Motes */}
      <FallingAuditoriumMotes density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Architectural Louver Parting & Electric Cobalt Stage Power-Up */}
      <ModernAuditoriumOverlay
        active={auditoriumActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaEvent={namaEvent}
        tempatSingkat={tempatSingkat}
        onDoorsPeak={handleAuditoriumPeak}
        onComplete={handleAuditoriumComplete}
      />

      {/* Charcoal Slate & Electric Cobalt Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`mad-cobalt-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: EVENT POCKET-FOLDER COVER — CRISP WHITE, CHARCOAL & COBALT
          (Zero Seminar VIP Pass Lanyard — Straight-Cut Crisp White Architectural
          Upper Card with Electric Cobalt Corner Brackets, Recessed Auditorium
          Window, Slotted Charcoal Pocket-Folder with Thumb-Notch, Tucked Agenda
          & RSVP Card Wrapped in Frosted Vellum Parallel Lines + Aluminum Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="mad-cover-stage">
          <section
            className={`mad-folder-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Seminar Modern Auditorium"
          >
            {/* Electric Cobalt Architectural Corner Brackets (Top Left & Top Right) */}
            <span className="mad-corner-bracket tl" aria-hidden="true" />
            <span className="mad-corner-bracket tr" aria-hidden="true" />

            {/* Top Conference Status Ribbon */}
            <div className="mad-folder-topbar">
              <span className="mad-live-pill">
                <span className="mad-live-dot" aria-hidden="true" />
                <span>{locationBadge}</span>
              </span>
              <span className="mad-pass-code">SEMINAR · {eventYear}</span>
            </div>

            {/* Upper Recessed Widescreen Modern Oak & Electric Cobalt Auditorium Window */}
            <div
              ref={stageViewportRef}
              className="mad-stage-viewport"
              onClick={handleOpenAuditorium}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenAuditorium();
                }
              }}
              aria-label="Buka panel louver dan masuk ke auditorium seminar"
            >
              <div className="mad-stage-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroDisplayPhoto}
                  alt={
                    coverPhoto
                      ? `Poster ${namaEvent}`
                      : "Modern Auditorium dengan Panel Kayu Oak & Pencahayaan Electric Cobalt"
                  }
                  className="mad-stage-cover-photo"
                  style={{ objectPosition: coverPhoto ? "center 24%" : "center 48%" }}
                />
                <div className="mad-stage-sheen" aria-hidden="true" />
                <div className="mad-stage-badge">{judulSampul}</div>
              </div>
            </div>

            {/* Middle Seminar Headline & Quick Specs */}
            <div className="mad-poster-block">
              <h1 className="mad-cover-title">{namaEvent}</h1>
              <div className="mad-cover-sub">{labelAcara}</div>

              <div className="mad-spec-lines">
                <div className="mad-spec-primary">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="mad-spec-venue">{tempatSingkat}</div>
                {eventAccess ? <div className="mad-spec-access">{eventAccess}</div> : null}
                {showDresscode ? (
                  <div className="mad-spec-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>
            </div>

            {/* Lower Slotted Charcoal Slate Pocket-Folder with Tucked Agenda & RSVP Card */}
            <div className="mad-pocket-zone">
              {/* Tucked-in Agenda & RSVP Card Wrapped in Frosted Vellum Parallel Lines */}
              <div className="mad-tucked-card">
                <span className="mad-tucked-kicker">AGENDA &amp; RSVP</span>

                <div className="mad-vellum-band">
                  <div className="mad-vellum-art" aria-hidden="true">
                    <VellumGridBandSvg className="mad-vellum-svg" label="Keynote & Panel Diskusi" />
                  </div>
                  <button
                    type="button"
                    className={`mad-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenAuditorium}
                    aria-label="Ketuk segel lilin aluminium amfiteater untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/modern-auditorium-wax-seal.png"
                      alt="Segel Lilin Aluminium Perak Berukir Aula Amfiteater"
                      className="mad-seal-img"
                    />
                  </button>
                </div>
              </div>

              {/* Front Charcoal Slate Architectural Pocket Flap with Curved Center Thumb-Notch */}
              <div className="mad-pocket-front">
                <div className="mad-pocket-notch" aria-hidden="true" />

                <AuditoriumSlatsCrestSvg className="mad-pocket-crest-svg" />

                {/* Personalized Delegate / Guest Plaque */}
                <div className="mad-guest-plaque" aria-label="Penerima Undangan Seminar">
                  <span className="mad-guest-kicker">OFFICIAL DELEGATE · INVITATION PASS</span>
                  <strong className="mad-guest-name">{guestName}</strong>
                  <span className="mad-guest-note">
                    Tunjukkan undangan ini di meja registrasi auditorium untuk pengambilan kit
                  </span>
                </div>

                {/* Electric Cobalt & Brushed Aluminum Open Seminar CTA */}
                <button
                  type="button"
                  className="mad-open-btn"
                  onClick={handleOpenAuditorium}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Auditorium..." : "Masuk ke Auditorium"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="mad-cta-caption">
                  Ketuk auditorium, segel aluminium amfiteater, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (AGENDA & SPEAKERS) & SECTION 3 (PANITIA & RSVP)
           ================================================================ */
        <main className="mad-content-shell">
          {effectiveSection === "agenda" ? (
            <article
              className={`mad-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Agenda dan Pembicara Seminar Modern Auditorium"
            >
              {/* Seminar Masthead Header */}
              <header className="mad-sheet-head">
                <span className="mad-sheet-live-tag">
                  <span className="mad-live-dot" aria-hidden="true" />
                  <span>{judulSampul}</span>
                </span>
                <AuditoriumSlatsCrestSvg className="mad-sheet-crest" />
                <h2 className="mad-sheet-title">{namaEvent}</h2>
                <div className="mad-sheet-sub">{labelAcara}</div>
                <div className="mad-sheet-org">Diselenggarakan oleh {penyelenggara}</div>

                {eventAccess ? <div className="mad-access-pill">{eventAccess}</div> : null}

                {showProfilUtama ? (
                  <p className="mad-sheet-intro">{kataPembuka || sambutanAcara}</p>
                ) : null}

                <AuditoriumStageDividerSvg className="mad-divider-svg" />

                {/* Optional Seminar Banner / Poster Photo */}
                {acaraPhoto ? (
                  <div className="mad-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaEvent} className="mad-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="mad-countdown" aria-label="Hitung mundur menuju seminar">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="mad-cd-box">
                        <strong className="mad-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="mad-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Seminar + Interactive Calendar */}
              <section className="mad-section" aria-label="Waktu dan Lokasi Seminar">
                <div className="mad-sec-head">
                  <span className="mad-sec-kicker">{tempatSingkat}</span>
                  <h3 className="mad-sec-title">Waktu &amp; Lokasi Auditorium</h3>
                </div>

                <div className="mad-event-grid">
                  <div className="mad-info-stack">
                    <div className="mad-info-card">
                      <div className="mad-info-icon">
                        <AuditoriumDateIconSvg className="mad-info-icon-svg" />
                      </div>
                      <div>
                        <span className="mad-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="mad-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="mad-info-card">
                      <div className="mad-info-icon">
                        <AuditoriumTimeIconSvg className="mad-info-icon-svg" />
                      </div>
                      <div>
                        <span className="mad-info-lbl">Jam Pelaksanaan</span>
                        <strong className="mad-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="mad-info-card">
                      <div className="mad-info-icon">
                        <AuditoriumLocationIconSvg className="mad-info-icon-svg" />
                      </div>
                      <div>
                        <span className="mad-info-lbl">Lokasi &amp; Alamat</span>
                        <strong className="mad-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="mad-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="mad-cal-head">{calendarData.monthYear}</div>
                    <div className="mad-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="mad-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`mad-cal-cell${
                            day === calendarData.highlightDay ? " is-active" : ""
                          }${day === null ? " is-empty" : ""}`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Google Maps + Google Calendar + Optional External Action CTA (Zoom / Daftar / Materi) */}
                <div className="mad-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="mad-btn-primary"
                  >
                    Petunjuk Arah Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="mad-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                  {eventCtaUrl ? (
                    <a
                      href={previewMode ? undefined : eventCtaUrl}
                      target={previewMode ? undefined : "_blank"}
                      rel={previewMode ? undefined : "noopener noreferrer"}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="mad-btn-outline is-accent"
                    >
                      {eventCtaLabel} ↗
                    </a>
                  ) : null}
                </div>
              </section>

              {/* Priority Event Feature: Rundown / Susunan Sesi Seminar */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="mad-section" aria-label="Susunan Sesi Seminar">
                  <div className="mad-sec-head">
                    <span className="mad-sec-kicker">Conference Agenda</span>
                    <h3 className="mad-sec-title">Rundown &amp; Susunan Sesi</h3>
                  </div>
                  <div className="mad-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="mad-tl-item">
                        <span className="mad-tl-time">{item.time}</span>
                        <div className="mad-tl-body">
                          <strong>{item.title}</strong>
                          {item.desc ? <p>{item.desc}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Keynote Speakers & Panelists (Structured or Hiburan Fallback) */}
              {showHiburan && (structuredSpeakers.length > 0 || hiburanList.length > 0) ? (
                <section className="mad-section" aria-label="Pembicara dan Panelis">
                  <div className="mad-sec-head">
                    <span className="mad-sec-kicker">Keynote &amp; Panelists</span>
                    <h3 className="mad-sec-title">Pembicara &amp; Pengisi Sesi</h3>
                  </div>
                  {structuredSpeakers.length > 0 ? (
                    <div className="mad-lineup-grid">
                      {structuredSpeakers.map((item, idx) => (
                        <div key={idx} className="mad-lineup-card is-rich">
                          <div className="mad-lineup-top">
                            <span className="mad-lineup-num">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            {item.sesi ? (
                              <span className="mad-lineup-sesi">{item.sesi}</span>
                            ) : null}
                          </div>
                          <strong>{item.nama || item.peran}</strong>
                          {item.nama && item.peran ? (
                            <span className="mad-lineup-role">{item.peran}</span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mad-lineup-grid">
                      {hiburanList.map((item, idx) => (
                        <div key={idx} className="mad-lineup-card">
                          <span className="mad-lineup-num">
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
                <section className="mad-section" aria-label="Panduan Busana Seminar">
                  <div className="mad-sec-head">
                    <span className="mad-sec-kicker">Attire Guide</span>
                    <h3 className="mad-sec-title">Dress Code</h3>
                  </div>
                  <div className="mad-dress-box">
                    <div className="mad-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="mad-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="mad-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="mad-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("rsvp")}
                  className="mad-nav-btn"
                >
                  <span>Panitia, Dokumentasi &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ================================================================
               SECTION 3: PANITIA, KONTAK PIC, PARTNER, GALERI, TIKET & RSVP
               ================================================================ */
            <article
              className={`mad-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Penyelenggara, Dokumentasi, dan Konfirmasi Kehadiran Seminar"
            >
              <header className="mad-sheet-head">
                <span className="mad-sec-kicker">ORGANIZER, PARTNERS &amp; DELEGATE RSVP</span>
                <h2 className="mad-sheet-title">Penyelenggara &amp; Registrasi</h2>
                <AuditoriumStageDividerSvg className="mad-divider-svg" />
              </header>

              {/* Susunan Kepanitiaan + Sekretariat + Kontak PIC WA */}
              {showCommittee ? (
                <section className="mad-section" aria-label="Susunan Kepanitiaan Seminar">
                  <div className="mad-sec-head">
                    <span className="mad-sec-kicker">Organizing Committee</span>
                    <h3 className="mad-sec-title">Susunan Kepanitiaan</h3>
                  </div>
                  <div className="mad-hosts-grid">
                    {committeeList.map((person, idx) => (
                      <div key={idx} className="mad-host-card">
                        <strong>{person.nama}</strong>
                        {person.keterangan ? (
                          <p className="mad-preline">{person.keterangan}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  {alamatPenyelenggara ? (
                    <div className="mad-address-box">
                      <span className="mad-info-lbl">Sekretariat &amp; Conference Desk</span>
                      <p className="mad-preline">{alamatPenyelenggara}</p>
                    </div>
                  ) : null}
                  {eventContactName || eventContactHref ? (
                    <div className="mad-contact-box">
                      <div>
                        <span className="mad-info-lbl">Narahubung / PIC Registrasi Seminar</span>
                        <strong className="mad-contact-name">
                          {eventContactName || "Tim Informasi & Registrasi Peserta"}
                        </strong>
                      </div>
                      {eventContactHref ? (
                        <a
                          href={previewMode ? undefined : eventContactHref}
                          target={previewMode ? undefined : "_blank"}
                          rel={previewMode ? undefined : "noopener noreferrer"}
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="mad-btn-outline is-accent"
                        >
                          Hubungi via WhatsApp →
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </section>
              ) : null}

              {/* Partner, Sponsor & Media Partner */}
              {showTurutMengundang && partnerList.length > 0 ? (
                <section className="mad-section" aria-label="Partner dan Pendukung Seminar">
                  <div className="mad-sec-head">
                    <span className="mad-sec-kicker">Strategic Partners &amp; Co-Hosts</span>
                    <h3 className="mad-sec-title">Partner &amp; Pendukung Acara</h3>
                  </div>
                  <ul className="mad-turut-list">
                    {partnerList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Event Showcase Gallery */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <AuditoriumGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Tiket / Biaya Registrasi / Kontribusi */}
              {showAmplop && accounts.length > 0 ? (
                <section className="mad-section" aria-label="Pembayaran Tiket dan Kontribusi">
                  <div className="mad-sec-head">
                    <span className="mad-sec-kicker">Registration &amp; Support</span>
                    <h3 className="mad-sec-title">Rekening Registrasi &amp; Kontribusi</h3>
                  </div>
                  <div className="mad-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="mad-bank-card">
                          <span className="mad-bank-badge">{acc.label}</span>
                          <strong className="mad-bank-no">{acc.no}</strong>
                          <span className="mad-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="mad-copy-btn"
                          >
                            {copiedId === accKey ? "✓ Tersalin" : "Salin Nomor"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* RSVP & Pertanyaan Sesi */}
              <section className="mad-section" aria-label="Konfirmasi Kehadiran Peserta Seminar">
                <div className="mad-sec-head">
                  <span className="mad-sec-kicker">Delegate Confirmation</span>
                  <h3 className="mad-sec-title">Konfirmasi Kehadiran (RSVP)</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="mad-rsvp-done" role="status">
                    <h4>Konfirmasi Kehadiran Tercatat</h4>
                    <p>
                      Terima kasih telah mengonfirmasi kehadiran Anda untuk{" "}
                      <strong>{namaEvent}</strong>. Sampai jumpa di auditorium.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="mad-rsvp-form">
                    <div className="mad-field">
                      <label htmlFor="mad-rsvp-name">Nama Lengkap &amp; Gelar (Opsional)</label>
                      <input
                        id="mad-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="mad-field">
                      <label htmlFor="mad-rsvp-org">
                        Perusahaan / Instansi / Universitas (Opsional)
                      </label>
                      <input
                        id="mad-rsvp-org"
                        type="text"
                        value={rsvpOrg}
                        onChange={(e) => setRsvpOrg(e.target.value)}
                        placeholder="Contoh: PT Teknologi Nusantara / Fakultas Teknik / Umum"
                      />
                    </div>

                    <div className="mad-field">
                      <span>Status Kehadiran</span>
                      <div className="mad-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`mad-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Siap Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`mad-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="mad-field">
                      <label htmlFor="mad-rsvp-msg">Catatan / Pertanyaan untuk Pembicara</label>
                      <textarea
                        id="mad-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan pertanyaan sesi Q&A atau catatan kehadiran..."
                      />
                    </div>

                    {rsvpError ? <p className="mad-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="mad-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Konfirmasi Kehadiran"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="mad-closing">
                <p className="mad-closing-text">{footerText}</p>
                <div className="mad-closing-host">{penyelenggara}</div>
              </footer>

              {/* Back to Section 2 */}
              <div className="mad-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("agenda")}
                  className="mad-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Agenda &amp; Pembicara</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="mad-bottom-nav" aria-label="Navigasi halaman seminar">
            <button
              type="button"
              onClick={() => handleSwitchSection("agenda")}
              className={`mad-nav-tab${effectiveSection === "agenda" ? " is-active" : ""}`}
            >
              Agenda &amp; Sesi
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("rsvp")}
              className={`mad-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
            >
              Panitia &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
