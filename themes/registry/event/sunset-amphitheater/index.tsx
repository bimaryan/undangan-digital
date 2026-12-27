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
import { FallingSunsetMotes } from "./FallingSunsetMotes";
import {
  SunsetAmphitheaterOverlay,
  type SunsetOriginRect,
} from "./SunsetAmphitheaterOverlay";
import { SunsetGallery } from "./SunsetGallery";
import {
  SunsetDateIconSvg,
  SunsetHorizonDividerSvg,
  SunsetLocationIconSvg,
  SunsetSunburstCrestSvg,
  SunsetTimeIconSvg,
  VellumSunsetBandSvg,
} from "./SunsetOrnamentsSvg";
import "./sunset-amphitheater.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "7720 4192 80", name: "Golden Hour Collective" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "145 00 8821 903", name: "Golden Hour Fest Bali" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#C06747", "#E89643", "#FBF7EE", "#CFA256", "#3B3F66"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.30",
    title: "Open Gate & Sunset Lounge Check-In",
    desc: "Penyambutan tamu di teras batu kapur, artisan mocktail & vinyl warm-up menatap lembah Ubud.",
  },
  {
    time: "17.00",
    title: "Golden Hour Folk & Acoustic Showcase",
    desc: "Sesi musik akustik dan folk tropis bertepatan saat langit senja berubah keemasan.",
  },
  {
    time: "18.30",
    title: "Festoon Twilight Headline Performance",
    desc: "Penampilan utama di panggung kayu beratap lampu festoon di bawah langit twilight indigo.",
  },
  {
    time: "20.30",
    title: "Starlight Encore & Bonfire Mingling",
    desc: "Lagu penutup intim bersama penonton, ramah tamah di lounge, dan foto kenangan.",
  },
];

const DEFAULT_LINEUP: EventLineupItem[] = [
  {
    nama: "SENJA & SENAR QUARTET",
    peran: "Golden Hour Headline — Indie Folk & Acoustic Strings",
    sesi: "18.30 WITA",
  },
  {
    nama: "LUNA TROPICA",
    peran: "Sunset Session — Soulful Jazz & Bossa Nova",
    sesi: "17.00 WITA",
  },
  {
    nama: "UBUD ANALOG SELECTORS",
    peran: "Vinyl Warm-Up & Sunset Terrace Beats",
    sesi: "15.45 WITA",
  },
  {
    nama: "KALA MALAM ENSEMBLE",
    peran: "Twilight Encore & Intimate Sing-Along",
    sesi: "20.15 WITA",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  {
    nama: "Putu Mahendra",
    keterangan: "Festival Director & Curatorial Lead\nGolden Hour Collective Ubud",
  },
  {
    nama: "Ayu Larasati",
    keterangan: "Artist Hospitality & Stage Manager\nOpen-Air Amphitheater Ops",
  },
  {
    nama: "Raka Pradnyana",
    keterangan: "Guest Experience & Ticketing Desk\nVenue & Shuttle Coordinator",
  },
];

const DEFAULT_PARTNERS = [
  "Golden Hour Collective — Ubud, Bali",
  "Amfiteater Terbuka Lembah Ubud",
  "Komunitas Musik Akustik & Folk Nusantara",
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
    `Halo Panitia ${eventTitle}, saya ingin menanyakan informasi terkait tiket / jadwal konser senja.`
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
    return `Open Gate ${sqlTime[1].padStart(2, "0")}.${sqlTime[2]} WITA – Selesai`;
  }
  return trimmed;
}

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T15:30:00+08:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2027-07-24T15:30:00+08:00");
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

export default function SunsetAmphitheaterTheme({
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
  const [sunsetActive, setSunsetActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<SunsetOriginRect | null>(null);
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

  // Full 6-Point Event Standard Fields (Konser Senja, Open-Air Amphitheater, Festival)
  const judulSampul = (dj.judul_sampul || "GOLDEN HOUR FEST").trim();
  const namaEvent = (data?.nama_anak || "KONSER SENJA & FESTIVAL MUSIK OUTDOOR").trim();
  const labelAcara = (dj.label_acara || "Sunset Stage · Acoustic Folk · Open-Air Amphitheater")
    .replace(/:$/, "")
    .trim();
  const penyelenggara = (data?.nama_orang_tua || "Golden Hour Collective Ubud").trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();
  const eventAccess =
    typeof dj.event_access === "string"
      ? dj.event_access.trim()
      : "Open Gate 15.30 WITA · Amphitheater Seating & Sunset Lounge";
  const eventCtaLabel = (dj.event_cta_label || "Reservasi Tiket / Peta Venue").trim();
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
  const tanggalAcara = (dj.tanggal_acara || "24 Juli 2027").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Open Gate 15.30 WITA – Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Amfiteater Terbuka, Ubud, Bali").trim();
  const lokasi = (
    data?.lokasi || "Amfiteater Terbuka Lembah Sayan, Jl. Raya Sayan, Ubud, Bali"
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
    dj.alamat_keluarga || "Golden Hour Collective\nJl. Raya Sayan, Ubud, Gianyar, Bali"
  ).trim();
  const sambutanAcara = (
    data?.ayat?.trim() ||
    "Nikmati alunan musik akustik dan folk di amfiteater terbuka sambil menyambut cahaya keemasan matahari terbenam di balik perbukitan Ubud."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Sampai bertemu di bangku amfiteater saat matahari mulai turun di ufuk barat!"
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
    dj.dresscode_note || "Breezy Linen — Terracotta, Sand Cream, Warm Amber & Twilight Indigo"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/sunset-amphitheater-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "UBUD · BALI");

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

  const handleOpenSunset = () => {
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
    setSunsetActive(true);
  };

  const handleSunsetPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleSunsetComplete = () => {
    setSunsetActive(false);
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
      : "Golden Hour Fest · Acoustic Sunset";

  return (
    <div className={`sat-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Sand Limestone, Terracotta Linen, Sand-Gold Ribbon & Brass Pick Flat-Lay */}
      <div className="sat-backdrop" aria-hidden="true" />

      {/* Gently Drifting Warm Amber Fireflies, Gold Rays & Terracotta Petals */}
      <FallingSunsetMotes density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Golden Hour Horizon Bloom & Festoon String Lights Ignition */}
      <SunsetAmphitheaterOverlay
        active={sunsetActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaEvent={namaEvent}
        tempatSingkat={tempatSingkat}
        onDoorsPeak={handleSunsetPeak}
        onComplete={handleSunsetComplete}
      />

      {/* Terracotta & Twilight Indigo Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`sat-dusk-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: EVENT POCKET-FOLDER COVER — SAND CREAM, TERRACOTTA & INDIGO
          (Zero Festival Pass Lanyard — Warm Sand-Cream Upper Card, Recessed
          Ubud Sunset Amphitheater Window, Slotted Twilight-Indigo Pocket with
          Thumb-Notch, Tucked Lineup & RSVP Card Wrapped in Frosted Vellum
          Festoon Lights Band + Interactive Antique-Bronze Sunset Stage Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="sat-cover-stage">
          <section
            className={`sat-folder-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Konser Senja Sunset Amphitheater"
          >
            {/* Top Sunset Festival Status Ribbon */}
            <div className="sat-folder-topbar">
              <span className="sat-live-pill">
                <span className="sat-live-dot" aria-hidden="true" />
                <span>{locationBadge}</span>
              </span>
              <span className="sat-pass-code">FEST · {eventYear}</span>
            </div>

            {/* Upper Recessed Widescreen Ubud Sunset Amphitheater Window */}
            <div
              ref={stageViewportRef}
              className="sat-stage-viewport"
              onClick={handleOpenSunset}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenSunset();
                }
              }}
              aria-label="Nyalakan lampu festoon senja dan masuk ke amfiteater terbuka"
            >
              <div className="sat-stage-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroDisplayPhoto}
                  alt={
                    coverPhoto
                      ? `Poster ${namaEvent}`
                      : "Amfiteater Kayu Terbuka Ubud dengan Lampu Festoon dan Matahari Terbenam"
                  }
                  className="sat-stage-cover-photo"
                  style={{ objectPosition: coverPhoto ? "center 24%" : "center 52%" }}
                />
                <div className="sat-stage-sheen" aria-hidden="true" />
                <div className="sat-stage-badge">{judulSampul}</div>
              </div>
            </div>

            {/* Middle Sunset Festival Headline & Quick Specs */}
            <div className="sat-poster-block">
              <h1 className="sat-cover-title">{namaEvent}</h1>
              <div className="sat-cover-sub">{labelAcara}</div>

              <div className="sat-spec-lines">
                <div className="sat-spec-primary">
                  {dateDisplay} · {timeDisplay}
                </div>
                <div className="sat-spec-venue">{tempatSingkat}</div>
                {eventAccess ? <div className="sat-spec-access">{eventAccess}</div> : null}
                {showDresscode ? (
                  <div className="sat-spec-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>
            </div>

            {/* Lower Slotted Twilight-Indigo Pocket-Folder with Tucked Lineup & RSVP Card */}
            <div className="sat-pocket-zone">
              {/* Tucked-in Lineup & RSVP Card Wrapped in Frosted Vellum Festoon Band */}
              <div className="sat-tucked-card">
                <span className="sat-tucked-kicker">LINEUP &amp; RSVP</span>

                <div className="sat-vellum-band">
                  <div className="sat-vellum-art" aria-hidden="true">
                    <VellumSunsetBandSvg className="sat-vellum-svg" label="Sunset Stage & Lounge" />
                  </div>
                  <button
                    type="button"
                    className={`sat-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenSunset}
                    aria-label="Ketuk segel lilin perunggu panggung senja untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/sunset-amphitheater-wax-seal.png"
                      alt="Segel Lilin Perunggu Berukir Panggung Konser Senja"
                      className="sat-seal-img"
                    />
                  </button>
                </div>
              </div>

              {/* Front Twilight-Indigo Pocket Flap with Curved Center Thumb-Notch */}
              <div className="sat-pocket-front">
                <div className="sat-pocket-notch" aria-hidden="true" />

                <SunsetSunburstCrestSvg className="sat-pocket-crest-svg" />

                {/* Personalized Guest Access Plaque */}
                <div className="sat-guest-plaque" aria-label="Penerima Undangan Konser Senja">
                  <span className="sat-guest-kicker">SPECIAL INVITATION · SUNSET PASS</span>
                  <strong className="sat-guest-name">{guestName}</strong>
                  <span className="sat-guest-note">
                    Tunjukkan undangan ini saat check-in di gerbang amfiteater senja
                  </span>
                </div>

                {/* Terracotta & Sand-Gold Open Amphitheater CTA */}
                <button
                  type="button"
                  className="sat-open-btn"
                  onClick={handleOpenSunset}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Amfiteater Senja..." : "Masuk ke Amfiteater"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="sat-cta-caption">
                  Ketuk amfiteater, segel panggung senja, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (LINEUP & SENJA) & SECTION 3 (CREW & RSVP)
           ================================================================ */
        <main className="sat-content-shell">
          {effectiveSection === "agenda" ? (
            <article
              className={`sat-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Jadwal dan Lineup Konser Senja Sunset Amphitheater"
            >
              {/* Festival Masthead Header */}
              <header className="sat-sheet-head">
                <span className="sat-sheet-live-tag">
                  <span className="sat-live-dot" aria-hidden="true" />
                  <span>{judulSampul}</span>
                </span>
                <SunsetSunburstCrestSvg className="sat-sheet-crest" />
                <h2 className="sat-sheet-title">{namaEvent}</h2>
                <div className="sat-sheet-sub">{labelAcara}</div>
                <div className="sat-sheet-org">Presented by {penyelenggara}</div>

                {eventAccess ? <div className="sat-access-pill">{eventAccess}</div> : null}

                {showProfilUtama ? (
                  <p className="sat-sheet-intro">{kataPembuka || sambutanAcara}</p>
                ) : null}

                <SunsetHorizonDividerSvg className="sat-divider-svg" />

                {/* Optional Banner / Poster Photo */}
                {acaraPhoto ? (
                  <div className="sat-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaEvent} className="sat-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="sat-countdown" aria-label="Hitung mundur menuju konser senja">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="sat-cd-box">
                        <strong className="sat-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="sat-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Amfiteater + Interactive Calendar */}
              <section className="sat-section" aria-label="Waktu dan Lokasi Amfiteater">
                <div className="sat-sec-head">
                  <span className="sat-sec-kicker">{tempatSingkat}</span>
                  <h3 className="sat-sec-title">Jadwal &amp; Lokasi Amfiteater</h3>
                </div>

                <div className="sat-event-grid">
                  <div className="sat-info-stack">
                    <div className="sat-info-card">
                      <div className="sat-info-icon">
                        <SunsetDateIconSvg className="sat-info-icon-svg" />
                      </div>
                      <div>
                        <span className="sat-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="sat-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="sat-info-card">
                      <div className="sat-info-icon">
                        <SunsetTimeIconSvg className="sat-info-icon-svg" />
                      </div>
                      <div>
                        <span className="sat-info-lbl">Waktu Open Gate</span>
                        <strong className="sat-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="sat-info-card">
                      <div className="sat-info-icon">
                        <SunsetLocationIconSvg className="sat-info-icon-svg" />
                      </div>
                      <div>
                        <span className="sat-info-lbl">Lokasi Amfiteater</span>
                        <strong className="sat-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="sat-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="sat-cal-head">{calendarData.monthYear}</div>
                    <div className="sat-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="sat-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`sat-cal-cell${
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
                <div className="sat-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="sat-btn-primary"
                  >
                    Petunjuk Arah Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="sat-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                  {eventCtaUrl ? (
                    <a
                      href={previewMode ? undefined : eventCtaUrl}
                      target={previewMode ? undefined : "_blank"}
                      rel={previewMode ? undefined : "noopener noreferrer"}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="sat-btn-outline is-accent"
                    >
                      {eventCtaLabel} ↗
                    </a>
                  ) : null}
                </div>
              </section>

              {/* Priority Event Feature: Rundown / Sunset Timetable */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="sat-section" aria-label="Susunan Sesi Konser Senja">
                  <div className="sat-sec-head">
                    <span className="sat-sec-kicker">Golden Hour Schedule</span>
                    <h3 className="sat-sec-title">Rundown &amp; Susunan Sesi</h3>
                  </div>
                  <div className="sat-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="sat-tl-item">
                        <span className="sat-tl-time">{item.time}</span>
                        <div className="sat-tl-body">
                          <strong>{item.title}</strong>
                          {item.desc ? <p>{item.desc}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Line-Up Musisi Senja (Structured or Hiburan Fallback) */}
              {showHiburan && (structuredLineup.length > 0 || hiburanList.length > 0) ? (
                <section className="sat-section" aria-label="Lineup Musisi Senja">
                  <div className="sat-sec-head">
                    <span className="sat-sec-kicker">Sunset Stage Performers</span>
                    <h3 className="sat-sec-title">Lineup &amp; Pengisi Acara</h3>
                  </div>
                  {structuredLineup.length > 0 ? (
                    <div className="sat-lineup-grid">
                      {structuredLineup.map((item, idx) => (
                        <div key={idx} className="sat-lineup-card is-rich">
                          <div className="sat-lineup-top">
                            <span className="sat-lineup-num">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            {item.sesi ? (
                              <span className="sat-lineup-sesi">{item.sesi}</span>
                            ) : null}
                          </div>
                          <strong>{item.nama || item.peran}</strong>
                          {item.nama && item.peran ? (
                            <span className="sat-lineup-role">{item.peran}</span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="sat-lineup-grid">
                      {hiburanList.map((item, idx) => (
                        <div key={idx} className="sat-lineup-card">
                          <span className="sat-lineup-num">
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
                <section className="sat-section" aria-label="Panduan Busana Konser Senja">
                  <div className="sat-sec-head">
                    <span className="sat-sec-kicker">Sunset Attire</span>
                    <h3 className="sat-sec-title">Dress Code</h3>
                  </div>
                  <div className="sat-dress-box">
                    <div className="sat-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="sat-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="sat-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="sat-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("rsvp")}
                  className="sat-nav-btn"
                >
                  <span>Penyelenggara, Galeri &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ================================================================
               SECTION 3: PANITIA, KONTAK PIC, PARTNER, GALERI, TIKET & RSVP
               ================================================================ */
            <article
              className={`sat-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Penyelenggara, Galeri, dan Konfirmasi Kehadiran Konser Senja"
            >
              <header className="sat-sheet-head">
                <span className="sat-sec-kicker">FESTIVAL HOST, PARTNERS &amp; RSVP</span>
                <h2 className="sat-sheet-title">Penyelenggara &amp; Sunset Pass</h2>
                <SunsetHorizonDividerSvg className="sat-divider-svg" />
              </header>

              {/* Susunan Kepanitiaan + Sekretariat + Kontak PIC WA */}
              {showCommittee ? (
                <section className="sat-section" aria-label="Tim Penyelenggara Festival">
                  <div className="sat-sec-head">
                    <span className="sat-sec-kicker">Curatorial &amp; Hospitality Team</span>
                    <h3 className="sat-sec-title">Susunan Kepanitiaan</h3>
                  </div>
                  <div className="sat-hosts-grid">
                    {committeeList.map((person, idx) => (
                      <div key={idx} className="sat-host-card">
                        <strong>{person.nama}</strong>
                        {person.keterangan ? (
                          <p className="sat-preline">{person.keterangan}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  {alamatPenyelenggara ? (
                    <div className="sat-address-box">
                      <span className="sat-info-lbl">Sekretariat &amp; Amphitheater Desk</span>
                      <p className="sat-preline">{alamatPenyelenggara}</p>
                    </div>
                  ) : null}
                  {eventContactName || eventContactHref ? (
                    <div className="sat-contact-box">
                      <div>
                        <span className="sat-info-lbl">Narahubung / PIC Festival &amp; Shuttle</span>
                        <strong className="sat-contact-name">
                          {eventContactName || "Tim Informasi & Hospitality Festival"}
                        </strong>
                      </div>
                      {eventContactHref ? (
                        <a
                          href={previewMode ? undefined : eventContactHref}
                          target={previewMode ? undefined : "_blank"}
                          rel={previewMode ? undefined : "noopener noreferrer"}
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="sat-btn-outline is-accent"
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
                <section className="sat-section" aria-label="Partner dan Komunitas Pendukung">
                  <div className="sat-sec-head">
                    <span className="sat-sec-kicker">Partners &amp; Collective</span>
                    <h3 className="sat-sec-title">Partner &amp; Pendukung Acara</h3>
                  </div>
                  <ul className="sat-turut-list">
                    {partnerList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Event Showcase Gallery */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <SunsetGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Tiket / Pembayaran / Kontribusi */}
              {showAmplop && accounts.length > 0 ? (
                <section className="sat-section" aria-label="Pembayaran Tiket dan Kontribusi">
                  <div className="sat-sec-head">
                    <span className="sat-sec-kicker">Ticketing &amp; Support</span>
                    <h3 className="sat-sec-title">Rekening Tiket &amp; Kontribusi</h3>
                  </div>
                  <div className="sat-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="sat-bank-card">
                          <span className="sat-bank-badge">{acc.label}</span>
                          <strong className="sat-bank-no">{acc.no}</strong>
                          <span className="sat-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="sat-copy-btn"
                          >
                            {copiedId === accKey ? "✓ Tersalin" : "Salin Nomor"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* RSVP & Sunset Guest List */}
              <section className="sat-section" aria-label="Konfirmasi Kehadiran Konser Senja">
                <div className="sat-sec-head">
                  <span className="sat-sec-kicker">Lineup &amp; Guest Confirmation</span>
                  <h3 className="sat-sec-title">Konfirmasi Kehadiran (RSVP)</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="sat-rsvp-done" role="status">
                    <h4>Kursi Senja Anda Tercatat!</h4>
                    <p>
                      Terima kasih telah melakukan konfirmasi kehadiran untuk{" "}
                      <strong>{namaEvent}</strong>. Sampai jumpa di amfiteater terbuka!
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="sat-rsvp-form">
                    <div className="sat-field">
                      <label htmlFor="sat-rsvp-name">Nama Lengkap</label>
                      <input
                        id="sat-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="sat-field">
                      <label htmlFor="sat-rsvp-org">
                        Komunitas / Instansi / Grup (Opsional)
                      </label>
                      <input
                        id="sat-rsvp-org"
                        type="text"
                        value={rsvpOrg}
                        onChange={(e) => setRsvpOrg(e.target.value)}
                        placeholder="Contoh: Komunitas Folk / Media / Pribadi"
                      />
                    </div>

                    <div className="sat-field">
                      <span>Status Kehadiran</span>
                      <div className="sat-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`sat-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Siap Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`sat-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="sat-field">
                      <label htmlFor="sat-rsvp-msg">Pesan / Lagu Senja Favorit</label>
                      <textarea
                        id="sat-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan pesan hangat atau request lagu senja Anda..."
                      />
                    </div>

                    {rsvpError ? <p className="sat-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="sat-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Konfirmasi Kehadiran"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="sat-closing">
                <p className="sat-closing-text">{footerText}</p>
                <div className="sat-closing-host">{penyelenggara}</div>
              </footer>

              {/* Back to Section 2 */}
              <div className="sat-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("agenda")}
                  className="sat-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Lineup &amp; Jadwal Senja</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="sat-bottom-nav" aria-label="Navigasi halaman konser senja">
            <button
              type="button"
              onClick={() => handleSwitchSection("agenda")}
              className={`sat-nav-tab${effectiveSection === "agenda" ? " is-active" : ""}`}
            >
              Lineup &amp; Senja
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("rsvp")}
              className={`sat-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
            >
              Crew &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
