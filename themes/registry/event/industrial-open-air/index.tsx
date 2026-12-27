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
import { FallingIndustrialMotes } from "./FallingIndustrialMotes";
import { IndustrialGallery } from "./IndustrialGallery";
import {
  IndustrialOpenAirOverlay,
  type IndustrialOriginRect,
} from "./IndustrialOpenAirOverlay";
import {
  IndustrialDateIconSvg,
  IndustrialLocationIconSvg,
  IndustrialStageDividerSvg,
  IndustrialTimeIconSvg,
  IndustrialTrussCrestSvg,
  VellumTrussBandSvg,
} from "./IndustrialOrnamentsSvg";
import "./industrial-open-air.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "8290 5512 40", name: "Soundwave Live Production" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "126 00 7741 882", name: "Soundwave Festival 2027" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#171A21", "#2563EB", "#EC4899", "#94A3B8", "#38BDF8"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.00",
    title: "Gate Open & Wristband Exchange",
    desc: "Penukaran e-ticket/wristband VIP, akses food & merch village, serta warm-up vinyl/electronic set.",
  },
  {
    time: "17.30",
    title: "Sunset Indie & Alternative Rock Set",
    desc: "Penampilan band pembuka energi penuh menyambut senja di Industrial Park Arena.",
  },
  {
    time: "20.00",
    title: "Main Headline Rock Act & Visual Rig",
    desc: "Panggung utama dengan tata cahaya truss penuh, laser biru-magenta, dan produksi sound stadium.",
  },
  {
    time: "22.00",
    title: "Closing Electronic Live DJ Set & Encore",
    desc: "Sesi DJ elektronik penutup di bawah langit malam kota hingga akhir festival.",
  },
];

const DEFAULT_LINEUP: EventLineupItem[] = [
  {
    nama: "KINETIC STATIC",
    peran: "Main Headline Act — Alternative Rock & Synth",
    sesi: "20.00 WIB",
  },
  {
    nama: "NEON FREQUENCY (LIVE DJ)",
    peran: "Closing Electronic Set & Laser Visual Show",
    sesi: "22.00 WIB",
  },
  {
    nama: "THE CONCRETE ECHOES",
    peran: "Sunset Stage — Post-Rock & Shoegaze",
    sesi: "18.15 WIB",
  },
  {
    nama: "PULSE COLLECTIVE",
    peran: "Opening Warm-Up & Modular Audio Set",
    sesi: "16.30 WIB",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  {
    nama: "Bima Sakti",
    keterangan: "Festival Director & Executive Producer\nSoundwave Live Production",
  },
  {
    nama: "Tara Kirana",
    keterangan: "Artist & Stage Production Lead\nMain Rigging & Lighting Ops",
  },
  {
    nama: "Gilang Ramadhan",
    keterangan: "Ticketing, VIP Access & Crowd Safety\nArena Hospitality Desk",
  },
];

const DEFAULT_PARTNERS = [
  "Soundwave Live Production Indonesia",
  "Industrial Park Open-Air Arena Jakarta",
  "Komunitas Musik Rock, Indie & Electronic Nusantara",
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
    `Halo Panitia ${eventTitle}, saya ingin menanyakan informasi terkait tiket / akses festival.`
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
    return `Gate Open ${sqlTime[1].padStart(2, "0")}.${sqlTime[2]} WIB – Selesai`;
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
  return new Date("2027-05-22T15:00:00+07:00");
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

export default function IndustrialOpenAirTheme({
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
  const [festivalActive, setFestivalActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<IndustrialOriginRect | null>(null);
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

  // Full 6-Point Event Standard Fields (Outdoor Concert, Festival, Music Arena)
  const judulSampul = (dj.judul_sampul || "OPEN-AIR FESTIVAL").trim();
  const namaEvent = (data?.nama_anak || "SOUNDWAVE OPEN-AIR FESTIVAL 2027").trim();
  const labelAcara = (
    dj.label_acara || "Outdoor Rock & Electronic Music Concert · Headline Acts & Live DJ Sets"
  )
    .replace(/:$/, "")
    .trim();
  const penyelenggara = (data?.nama_orang_tua || "Soundwave Live Production").trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();
  const eventAccess =
    typeof dj.event_access === "string"
      ? dj.event_access.trim()
      : "Gate Open 15.00 WIB · Wristband VIP & Festival Area · Outdoor Arena";
  const eventCtaLabel = (dj.event_cta_label || "Beli Tiket / Peta Festival").trim();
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

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "22 Mei 2027").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Gate Open 15.00 WIB – Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Industrial Park Open-Air Arena, Jakarta").trim();
  const lokasi = (
    data?.lokasi || "Industrial Park Open-Air Arena, Kawasan Timur Raya, Jakarta"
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
    dj.alamat_keluarga || "Soundwave Live Production\nIndustrial Park Open-Air Arena, Jakarta"
  ).trim();
  const sambutanAcara = (
    data?.ayat?.trim() ||
    "Rasakan dentuman panggung terbuka berskala festival, pencahayaan truss industrial neon biru-magenta, dan energi musik rock hingga elektronik bersama ribuan penikmat musik."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Siapkan energimu dan sampai bertemu di depan panggung utama!"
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
    dj.dresscode_note || "Streetwear Noir · Obsidian Black, Electric Cobalt & Neon Magenta"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/industrial-open-air-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "OPEN-AIR ARENA");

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

  const handleOpenFestival = () => {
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
    setFestivalActive(true);
  };

  const handleFestivalPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleFestivalComplete = () => {
    setFestivalActive(false);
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
    const endDate = new Date(eventDateObj.getTime() + 8 * 60 * 60 * 1000);
    const endIso = endDate.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${namaEvent} — ${judulSampul}`,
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
      : "Soundwave Open-Air · Festival Mix";

  return (
    <div className={`ioa-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Raw Concrete, Dark Linen, Guitar Picks, Audio Jack & Obsidian Envelope Flat-Lay */}
      <div className="ioa-backdrop" aria-hidden="true" />

      {/* Drifting Dual-Neon Cobalt/Magenta Sparks & Brushed Steel Shards */}
      <FallingIndustrialMotes density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Steel Truss Rig Lift & Dual-Neon Laser Sweep */}
      <IndustrialOpenAirOverlay
        active={festivalActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaEvent={namaEvent}
        tempatSingkat={tempatSingkat}
        onDoorsPeak={handleFestivalPeak}
        onComplete={handleFestivalComplete}
      />

      {/* Electric Cobalt & Neon Magenta Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`ioa-neon-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: EVENT POCKET-FOLDER COVER — OBSIDIAN & DUAL-NEON TRUSS
          (Zero Festival VIP Pass Lanyard — Dark Obsidian Cotton Upper Card
          with Dual Cobalt/Magenta Corner Accents, Recessed Open-Air Concert
          Stage Window, Slotted Industrial Pocket-Folder with Thumb-Notch,
          Tucked Lineup & RSVP Card Wrapped in Frosted Vellum + Steel Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="ioa-cover-stage">
          <section
            className={`ioa-folder-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Konser Industrial Open-Air"
          >
            {/* Dual-Neon Corner Accents (Cobalt Left / Magenta Right) */}
            <span className="ioa-corner-bracket tl" aria-hidden="true" />
            <span className="ioa-corner-bracket tr" aria-hidden="true" />

            {/* Top Festival Arena Status Ribbon */}
            <div className="ioa-folder-topbar">
              <span className="ioa-live-pill">
                <span className="ioa-live-dot" aria-hidden="true" />
                <span>{locationBadge}</span>
              </span>
              <span className="ioa-pass-code">FEST · {eventYear}</span>
            </div>

            {/* Upper Recessed Widescreen Industrial Open-Air Stage Window */}
            <div
              ref={stageViewportRef}
              className="ioa-stage-viewport"
              onClick={handleOpenFestival}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenFestival();
                }
              }}
              aria-label="Angkat rig panggung truss dan nyalakan laser konser Industrial Open-Air"
            >
              <div className="ioa-stage-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroDisplayPhoto}
                  alt={
                    coverPhoto
                      ? `Poster ${namaEvent}`
                      : "Panggung Konser Open-Air Industrial dengan Truss Baja & Laser Biru Magenta"
                  }
                  className="ioa-stage-cover-photo"
                  style={{ objectPosition: coverPhoto ? "center 24%" : "center 52%" }}
                />
                <div className="ioa-stage-sheen" aria-hidden="true" />
                <div className="ioa-stage-badge">{judulSampul}</div>
              </div>
            </div>

            {/* Middle Concert Headline & Quick Specs */}
            <div className="ioa-poster-block">
              <h1 className="ioa-cover-title">{namaEvent}</h1>
              <div className="ioa-cover-sub">{labelAcara}</div>

              <div className="ioa-spec-lines">
                <div className="ioa-spec-primary">
                  {dateDisplay} · {timeDisplay}
                </div>
                <div className="ioa-spec-venue">{tempatSingkat}</div>
                {eventAccess ? <div className="ioa-spec-access">{eventAccess}</div> : null}
                {showDresscode ? (
                  <div className="ioa-spec-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>
            </div>

            {/* Lower Slotted Obsidian Pocket-Folder with Tucked Lineup & RSVP Card */}
            <div className="ioa-pocket-zone">
              {/* Tucked-in Lineup & RSVP Card Wrapped in Frosted Vellum Truss Band */}
              <div className="ioa-tucked-card">
                <span className="ioa-tucked-kicker">LINEUP &amp; RSVP</span>

                <div className="ioa-vellum-band">
                  <div className="ioa-vellum-art" aria-hidden="true">
                    <VellumTrussBandSvg className="ioa-vellum-svg" label="Festival Pass & Info" />
                  </div>
                  <button
                    type="button"
                    className={`ioa-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenFestival}
                    aria-label="Ketuk segel lilin baja panggung festival untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/industrial-open-air-wax-seal.png"
                      alt="Segel Lilin Baja Perak Berukir Panggung Festival"
                      className="ioa-seal-img"
                    />
                  </button>
                </div>
              </div>

              {/* Front Obsidian Industrial Pocket Flap with Curved Center Thumb-Notch */}
              <div className="ioa-pocket-front">
                <div className="ioa-pocket-notch" aria-hidden="true" />

                <IndustrialTrussCrestSvg className="ioa-pocket-crest-svg" />

                {/* Personalized Festival Pass Holder Plaque */}
                <div className="ioa-guest-plaque" aria-label="Penerima Undangan Festival">
                  <span className="ioa-guest-kicker">SPECIAL GUEST · ARENA ACCESS PASS</span>
                  <strong className="ioa-guest-name">{guestName}</strong>
                  <span className="ioa-guest-note">
                    Tunjukkan undangan ini di gerbang penukaran wristband arena
                  </span>
                </div>

                {/* Dual-Neon Electric Cobalt & Magenta Open Arena CTA */}
                <button
                  type="button"
                  className="ioa-open-btn"
                  onClick={handleOpenFestival}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Menyalakan Panggung Arena..." : "Masuk ke Arena Festival"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="ioa-cta-caption">
                  Ketuk panggung, segel baja festival, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (LINEUP & STAGE) & SECTION 3 (CREW & RSVP)
           ================================================================ */
        <main className="ioa-content-shell">
          {effectiveSection === "agenda" ? (
            <article
              className={`ioa-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Lineup dan Jadwal Konser Industrial Open-Air"
            >
              {/* Festival Masthead Header */}
              <header className="ioa-sheet-head">
                <span className="ioa-sheet-live-tag">
                  <span className="ioa-live-dot" aria-hidden="true" />
                  <span>{judulSampul}</span>
                </span>
                <IndustrialTrussCrestSvg className="ioa-sheet-crest" />
                <h2 className="ioa-sheet-title">{namaEvent}</h2>
                <div className="ioa-sheet-sub">{labelAcara}</div>
                <div className="ioa-sheet-org">Presented by {penyelenggara}</div>

                {eventAccess ? <div className="ioa-access-pill">{eventAccess}</div> : null}

                {showProfilUtama ? (
                  <p className="ioa-sheet-intro">{kataPembuka || sambutanAcara}</p>
                ) : null}

                <IndustrialStageDividerSvg className="ioa-divider-svg" />

                {/* Optional Festival Banner / Poster Photo */}
                {acaraPhoto ? (
                  <div className="ioa-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaEvent} className="ioa-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="ioa-countdown" aria-label="Hitung mundur menuju gate open">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="ioa-cd-box">
                        <strong className="ioa-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="ioa-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Arena + Interactive Calendar */}
              <section className="ioa-section" aria-label="Waktu dan Lokasi Arena Konser">
                <div className="ioa-sec-head">
                  <span className="ioa-sec-kicker">{tempatSingkat}</span>
                  <h3 className="ioa-sec-title">Jadwal &amp; Lokasi Arena</h3>
                </div>

                <div className="ioa-event-grid">
                  <div className="ioa-info-stack">
                    <div className="ioa-info-card">
                      <div className="ioa-info-icon">
                        <IndustrialDateIconSvg className="ioa-info-icon-svg" />
                      </div>
                      <div>
                        <span className="ioa-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="ioa-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="ioa-info-card">
                      <div className="ioa-info-icon">
                        <IndustrialTimeIconSvg className="ioa-info-icon-svg" />
                      </div>
                      <div>
                        <span className="ioa-info-lbl">Waktu Gate Open</span>
                        <strong className="ioa-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="ioa-info-card">
                      <div className="ioa-info-icon">
                        <IndustrialLocationIconSvg className="ioa-info-icon-svg" />
                      </div>
                      <div>
                        <span className="ioa-info-lbl">Lokasi Arena</span>
                        <strong className="ioa-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="ioa-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="ioa-cal-head">{calendarData.monthYear}</div>
                    <div className="ioa-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="ioa-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`ioa-cal-cell${
                            day === calendarData.highlightDay ? " is-active" : ""
                          }${day === null ? " is-empty" : ""}`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Google Maps + Google Calendar + Optional External Ticket / Wristband CTA */}
                <div className="ioa-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="ioa-btn-primary"
                  >
                    Petunjuk Arah Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="ioa-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                  {eventCtaUrl ? (
                    <a
                      href={previewMode ? undefined : eventCtaUrl}
                      target={previewMode ? undefined : "_blank"}
                      rel={previewMode ? undefined : "noopener noreferrer"}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="ioa-btn-outline is-accent"
                    >
                      {eventCtaLabel} ↗
                    </a>
                  ) : null}
                </div>
              </section>

              {/* Priority Event Feature: Rundown / Stage Timetable */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="ioa-section" aria-label="Timetable Panggung Festival">
                  <div className="ioa-sec-head">
                    <span className="ioa-sec-kicker">Stage Timetable</span>
                    <h3 className="ioa-sec-title">Rundown &amp; Jadwal Panggung</h3>
                  </div>
                  <div className="ioa-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="ioa-tl-item">
                        <span className="ioa-tl-time">{item.time}</span>
                        <div className="ioa-tl-body">
                          <strong>{item.title}</strong>
                          {item.desc ? <p>{item.desc}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Headline Acts & Live DJ Sets (Structured or Hiburan Fallback) */}
              {showHiburan && (structuredLineup.length > 0 || hiburanList.length > 0) ? (
                <section className="ioa-section" aria-label="Headline Acts dan Guest Star">
                  <div className="ioa-sec-head">
                    <span className="ioa-sec-kicker">Headline Acts &amp; DJ Sets</span>
                    <h3 className="ioa-sec-title">Official Lineup</h3>
                  </div>
                  {structuredLineup.length > 0 ? (
                    <div className="ioa-lineup-grid">
                      {structuredLineup.map((item, idx) => (
                        <div key={idx} className="ioa-lineup-card is-rich">
                          <div className="ioa-lineup-top">
                            <span className="ioa-lineup-num">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            {item.sesi ? (
                              <span className="ioa-lineup-sesi">{item.sesi}</span>
                            ) : null}
                          </div>
                          <strong>{item.nama || item.peran}</strong>
                          {item.nama && item.peran ? (
                            <span className="ioa-lineup-role">{item.peran}</span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="ioa-lineup-grid">
                      {hiburanList.map((item, idx) => (
                        <div key={idx} className="ioa-lineup-card">
                          <span className="ioa-lineup-num">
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
                <section className="ioa-section" aria-label="Panduan Outfit Festival">
                  <div className="ioa-sec-head">
                    <span className="ioa-sec-kicker">Festival Style</span>
                    <h3 className="ioa-sec-title">Dress Code</h3>
                  </div>
                  <div className="ioa-dress-box">
                    <div className="ioa-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="ioa-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="ioa-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="ioa-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("rsvp")}
                  className="ioa-nav-btn"
                >
                  <span>Penyelenggara, Galeri &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ================================================================
               SECTION 3: PENYELENGGARA, PIC WA, PARTNER, GALERI, TIKET & RSVP
               ================================================================ */
            <article
              className={`ioa-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Penyelenggara, Galeri, dan Konfirmasi Kehadiran Festival"
            >
              <header className="ioa-sheet-head">
                <span className="ioa-sec-kicker">PRODUCTION CREW, PARTNERS &amp; RSVP</span>
                <h2 className="ioa-sheet-title">Penyelenggara &amp; Guest Pass</h2>
                <IndustrialStageDividerSvg className="ioa-divider-svg" />
              </header>

              {/* Susunan Kepanitiaan + Sekretariat + Kontak PIC WA */}
              {showCommittee ? (
                <section className="ioa-section" aria-label="Tim Produksi dan Panitia">
                  <div className="ioa-sec-head">
                    <span className="ioa-sec-kicker">Festival Production</span>
                    <h3 className="ioa-sec-title">Susunan Kepanitiaan</h3>
                  </div>
                  <div className="ioa-hosts-grid">
                    {committeeList.map((person, idx) => (
                      <div key={idx} className="ioa-host-card">
                        <strong>{person.nama}</strong>
                        {person.keterangan ? (
                          <p className="ioa-preline">{person.keterangan}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  {alamatPenyelenggara ? (
                    <div className="ioa-address-box">
                      <span className="ioa-info-lbl">Arena Desk &amp; Production Office</span>
                      <p className="ioa-preline">{alamatPenyelenggara}</p>
                    </div>
                  ) : null}
                  {eventContactName || eventContactHref ? (
                    <div className="ioa-contact-box">
                      <div>
                        <span className="ioa-info-lbl">Narahubung / PIC Ticketing &amp; Info</span>
                        <strong className="ioa-contact-name">
                          {eventContactName || "Tim Informasi & Ticketing Festival"}
                        </strong>
                      </div>
                      {eventContactHref ? (
                        <a
                          href={previewMode ? undefined : eventContactHref}
                          target={previewMode ? undefined : "_blank"}
                          rel={previewMode ? undefined : "noopener noreferrer"}
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="ioa-btn-outline is-accent"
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
                <section className="ioa-section" aria-label="Sponsor dan Komunitas Pendukung">
                  <div className="ioa-sec-head">
                    <span className="ioa-sec-kicker">Official Partners &amp; Community</span>
                    <h3 className="ioa-sec-title">Partner &amp; Pendukung Festival</h3>
                  </div>
                  <ul className="ioa-turut-list">
                    {partnerList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Event Showcase Gallery */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <IndustrialGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Tiket / Pembayaran / Kontribusi */}
              {showAmplop && accounts.length > 0 ? (
                <section className="ioa-section" aria-label="Pembayaran Tiket dan Kontribusi">
                  <div className="ioa-sec-head">
                    <span className="ioa-sec-kicker">Ticketing &amp; Event Support</span>
                    <h3 className="ioa-sec-title">Rekening Tiket &amp; Kontribusi</h3>
                  </div>
                  <div className="ioa-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="ioa-bank-card">
                          <span className="ioa-bank-badge">{acc.label}</span>
                          <strong className="ioa-bank-no">{acc.no}</strong>
                          <span className="ioa-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="ioa-copy-btn"
                          >
                            {copiedId === accKey ? "✓ Tersalin" : "Salin Nomor"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* RSVP & Guest Pass Confirmation */}
              <section className="ioa-section" aria-label="Konfirmasi Kehadiran Festival">
                <div className="ioa-sec-head">
                  <span className="ioa-sec-kicker">Lineup &amp; Guest List</span>
                  <h3 className="ioa-sec-title">Konfirmasi Kehadiran (RSVP)</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="ioa-rsvp-done" role="status">
                    <h4>Akses Kehadiran Anda Tercatat!</h4>
                    <p>
                      Terima kasih telah melakukan konfirmasi untuk{" "}
                      <strong>{namaEvent}</strong>. Sampai jumpa di arena konser!
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="ioa-rsvp-form">
                    <div className="ioa-field">
                      <label htmlFor="ioa-rsvp-name">Nama Lengkap</label>
                      <input
                        id="ioa-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="ioa-field">
                      <label htmlFor="ioa-rsvp-org">
                        Komunitas / Media / Instansi (Opsional)
                      </label>
                      <input
                        id="ioa-rsvp-org"
                        type="text"
                        value={rsvpOrg}
                        onChange={(e) => setRsvpOrg(e.target.value)}
                        placeholder="Contoh: Komunitas Indie / Media Partner / Umum"
                      />
                    </div>

                    <div className="ioa-field">
                      <span>Status Kehadiran</span>
                      <div className="ioa-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`ioa-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Siap Datang
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`ioa-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="ioa-field">
                      <label htmlFor="ioa-rsvp-msg">Shoutout / Pesan untuk Festival</label>
                      <textarea
                        id="ioa-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tulis band yang paling ditunggu atau pesan semangat..."
                      />
                    </div>

                    {rsvpError ? <p className="ioa-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="ioa-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Konfirmasi Kehadiran"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="ioa-closing">
                <p className="ioa-closing-text">{footerText}</p>
                <div className="ioa-closing-host">{penyelenggara}</div>
              </footer>

              {/* Back to Section 2 */}
              <div className="ioa-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("agenda")}
                  className="ioa-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Lineup &amp; Jadwal</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="ioa-bottom-nav" aria-label="Navigasi halaman festival">
            <button
              type="button"
              onClick={() => handleSwitchSection("agenda")}
              className={`ioa-nav-tab${effectiveSection === "agenda" ? " is-active" : ""}`}
            >
              Lineup &amp; Stage
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("rsvp")}
              className={`ioa-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
            >
              Crew &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
