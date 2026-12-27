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
import { FallingSunlitPetals } from "./FallingSunlitPetals";
import {
  SunlitCourtyardOverlay,
  type SunlitOriginRect,
} from "./SunlitCourtyardOverlay";
import { SunlitGallery } from "./SunlitGallery";
import {
  SunlitArchDividerSvg,
  SunlitDateIconSvg,
  SunlitLocationIconSvg,
  SunlitRoseCrestSvg,
  SunlitTimeIconSvg,
  VellumSunlitRoseBandSvg,
} from "./SunlitOrnamentsSvg";
import "./sunlit-courtyard-velvet-rose.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "4091 2527 18", name: "Panitia Perpisahan Angkatan XXV" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "130 00 2527 604", name: "Kas Wisuda SMA Nusantara" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#7D4454", "#A85568", "#DFAF96", "#F7EDE5", "#B58E72"];

const DEFAULT_RUNDOWN = [
  {
    time: "08.30",
    title: "Registrasi, Red Carpet & Foto Angkatan",
    desc: "Penyambutan siswa, orang tua, dan dewan guru di halaman utama serta sesi foto bersama di lengkungan mawar.",
  },
  {
    time: "09.30",
    title: "Prosesi Pelepasan & Pengalungan Medali",
    desc: "Sambutan Kepala Sekolah, pembacaan prestasi lulusan terbaik, dan prosesi pelepasan siswa Angkatan XXV.",
  },
  {
    time: "11.00",
    title: "Persembahan Seni, Paduan Suara & Akustik",
    desc: "Penampilan paduan suara sekolah, tari Nusantara, serta sesi kesan & pesan penuh haru dari perwakilan siswa.",
  },
  {
    time: "12.00",
    title: "Jamuan Siang, Ramah Tamah & Penutup",
    desc: "Santap siang bersama di meja bundar courtyard, penukaran buku kenangan, dan doa penutup langkah masa depan.",
  },
];

const DEFAULT_LINEUP: EventLineupItem[] = [
  {
    nama: "PADUAN SUARA GEMA NUSANTARA",
    peran: "Opening Harmony & Hymne Guru",
    sesi: "09.30 WIB",
  },
  {
    nama: "SANGGAR TARI PELANGI SMA",
    peran: "Tari Penyambutan Nusantara",
    sesi: "10.30 WIB",
  },
  {
    nama: "SENJA AKUSTIK ANGKATAN XXV",
    peran: "Live Acoustic & Medley Kenangan SMA",
    sesi: "11.15 WIB",
  },
  {
    nama: "KILAS BALIK & AWAKENING AWARD",
    peran: "Pemutaran Film Angkatan & Apresiasi Siswa",
    sesi: "12.15 WIB",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  {
    nama: "Naufal Ramadhan",
    keterangan: "Ketua Panitia Perpisahan\nAngkatan XXV · SMA Negeri Nusantara",
  },
  {
    nama: "Clarissa Putri Anindya",
    keterangan: "Koordinator Acara & Dekorasi\nTim Kreatif Pelepasan Siswa",
  },
  {
    nama: "Ibu Dra. Sri Wahyuni, M.Pd.",
    keterangan: "Pembina OSIS & Penanggung Jawab\nSMA Negeri Nusantara",
  },
];

const DEFAULT_PARTNERS = [
  "OSIS & MPK SMA Negeri Nusantara",
  "Komite Orang Tua Siswa Angkatan XXV",
  "Ikatan Alumni SMA Negeri Nusantara",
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
    `Halo Panitia ${eventTitle}, saya ingin menanyakan informasi terkait kehadiran / jadwal pelepasan siswa.`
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
    return `Pukul ${sqlTime[1].padStart(2, "0")}.${sqlTime[2]} WIB – Selesai`;
  }
  return trimmed;
}

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T08:30:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2027-05-22T08:30:00+07:00");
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

export default function SunlitCourtyardVelvetRoseTheme({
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
  const [courtyardActive, setCourtyardActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<SunlitOriginRect | null>(null);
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

  // Full 6-Point Event Standard Fields (Daytime School Farewell & Graduation Ceremony)
  const judulSampul = (dj.judul_sampul || "PELEPASAN & PERPISAHAN SISWA").trim();
  const namaEvent = (data?.nama_anak || "SMA NEGERI NUSANTARA — ANGKATAN XXV").trim();
  const labelAcara = (dj.label_acara || "Graduation Ceremony · Acoustic Showcase · Luncheon")
    .replace(/:$/, "")
    .trim();
  const penyelenggara = (data?.nama_orang_tua || "Panitia Perpisahan Siswa Angkatan XXV").trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();
  const eventAccess =
    typeof dj.event_access === "string"
      ? dj.event_access.trim()
      : "Siswa Angkatan XXV, Orang Tua & Dewan Guru · Open Gate 08.30 WIB";
  const eventCtaLabel = (dj.event_cta_label || "Ambil E-Pass / Buku Kenangan").trim();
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
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 08.30 – 13.30 WIB");
  const tempatSingkat = (dj.tempat_singkat || "Halaman Utama, SMA Negeri Nusantara").trim();
  const lokasi = (
    data?.lokasi || "Halaman Tengah & Koridor Utama SMA Negeri Nusantara, Jl. Pendidikan No. 25"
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
    dj.alamat_keluarga || "Sekretariat OSIS & Panitia Perpisahan\nSMA Negeri Nusantara, Ruang OSIS Lt. 1"
  ).trim();
  const sambutanAcara = (
    data?.ayat?.trim() ||
    "Di bawah cahaya pagi halaman sekolah tercinta, mari kita rayakan kelulusan, syukur, dan persahabatan tiga tahun sebelum melangkah menjemput masa depan gemilang."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Terima kasih atas setiap cerita di koridor SMA Negeri Nusantara — sampai jumpa di puncak kesuksesan!"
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
    dj.dresscode_note || "Kebaya Modern & Jas Formal — Velvet Rose, Dusty Pink, Champagne & Ivory"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/sunlit-courtyard-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "SMA NUSANTARA");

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

  const handleOpenCourtyard = () => {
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
    setCourtyardActive(true);
  };

  const handleCourtyardPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleCourtyardComplete = () => {
    setCourtyardActive(false);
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
    const endDate = new Date(eventDateObj.getTime() + 5 * 60 * 60 * 1000);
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
      : "Sunlit Courtyard · Graduation Strings";

  return (
    <div className={`scv-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Sunlit Warm Travertine, Velvet Rose Fabric & Rose Petals Flat-Lay */}
      <div className="scv-backdrop" aria-hidden="true" />

      {/* Gently Drifting Fresh Crimson & Blush Rose Petals & Morning Sun-Motes */}
      <FallingSunlitPetals density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Sunlit Velvet Drapes, Morning Sunbeams & Floating Rose Petals */}
      <SunlitCourtyardOverlay
        active={courtyardActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaEvent={namaEvent}
        tempatSingkat={tempatSingkat}
        onDoorsPeak={handleCourtyardPeak}
        onComplete={handleCourtyardComplete}
      />

      {/* Sunlit Velvet Rose & Champagne Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`scv-rose-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: EVENT POCKET-FOLDER COVER — SOFT PEARL, VELVET ROSE & CHAMPAGNE ROSE GOLD
          (Exact Locked Event Pocket-Folder Dimensions — Zero VIP Pass Lanyard)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="scv-cover-stage">
          <section
            className={`scv-folder-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Perpisahan Sekolah Sunlit Courtyard & Velvet Rose"
          >
            {/* Top Graduation Day Status Ribbon */}
            <div className="scv-folder-topbar">
              <span className="scv-live-pill">
                <span className="scv-live-dot" aria-hidden="true" />
                <span>{locationBadge}</span>
              </span>
              <span className="scv-pass-code">GRAD · {eventYear}</span>
            </div>

            {/* Upper Recessed Widescreen Sunlit Indonesian School Courtyard Window */}
            <div
              ref={stageViewportRef}
              className="scv-stage-viewport"
              onClick={handleOpenCourtyard}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenCourtyard();
                }
              }}
              aria-label="Sibak tirai velvet rose dan masuk ke halaman sekolah yang cerah"
            >
              <div className="scv-stage-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroDisplayPhoto}
                  alt={
                    coverPhoto
                      ? `Poster ${namaEvent}`
                      : "Halaman Tengah Gedung Sekolah SMA Siang Hari Cerah dengan Tirai Velvet Rose dan Lampu Kristal"
                  }
                  className="scv-stage-cover-photo"
                  style={{ objectPosition: coverPhoto ? "center 24%" : "center 48%" }}
                />
                <div className="scv-stage-sheen" aria-hidden="true" />
                <div className="scv-stage-badge">{judulSampul}</div>
              </div>
            </div>

            {/* Middle Graduation Headline & Quick Specs */}
            <div className="scv-poster-block">
              <h1 className="scv-cover-title">{namaEvent}</h1>
              <div className="scv-cover-sub">{labelAcara}</div>

              <div className="scv-spec-lines">
                <div className="scv-spec-primary">
                  {dateDisplay} · {timeDisplay}
                </div>
                <div className="scv-spec-venue">{tempatSingkat}</div>
                {eventAccess ? <div className="scv-spec-access">{eventAccess}</div> : null}
                {showDresscode ? (
                  <div className="scv-spec-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>
            </div>

            {/* Lower Slotted Velvet-Rose Pocket-Folder with Tucked Graduation Agenda & RSVP Card */}
            <div className="scv-pocket-zone">
              {/* Tucked-in Agenda & RSVP Card Wrapped in Frosted Vellum Rose-Garland Band */}
              <div className="scv-tucked-card">
                <span className="scv-tucked-kicker">AGENDA &amp; RSVP</span>

                <div className="scv-vellum-band">
                  <div className="scv-vellum-art" aria-hidden="true">
                    <VellumSunlitRoseBandSvg
                      className="scv-vellum-svg"
                      label="GRADUATION & FAREWELL"
                    />
                  </div>
                  <button
                    type="button"
                    className={`scv-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenCourtyard}
                    aria-label="Ketuk segel lilin mawar rose gold untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/sunlit-courtyard-wax-seal.png"
                      alt="Segel Lilin Rose Gold Berukir Bunga Mawar"
                      className="scv-seal-img"
                    />
                  </button>
                </div>
              </div>

              {/* Front Sunlit Velvet-Rose Pocket Flap with Curved Center Thumb-Notch */}
              <div className="scv-pocket-front">
                <div className="scv-pocket-notch" aria-hidden="true" />

                <SunlitRoseCrestSvg className="scv-pocket-crest-svg" />

                {/* Personalized Guest Access Plaque */}
                <div className="scv-guest-plaque" aria-label="Penerima Undangan Perpisahan">
                  <span className="scv-guest-kicker">SPECIAL INVITATION · GRADUATION DAY</span>
                  <strong className="scv-guest-name">{guestName}</strong>
                  <span className="scv-guest-note">
                    Tunjukkan undangan ini di meja registrasi halaman sekolah saat kedatangan
                  </span>
                </div>

                {/* Champagne Rose-Gold & Velvet Rose Open Courtyard CTA */}
                <button
                  type="button"
                  className="scv-open-btn"
                  onClick={handleOpenCourtyard}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Halaman Sekolah..." : "Masuk ke Courtyard"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="scv-cta-caption">
                  Ketuk halaman sekolah, segel mawar rose gold, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (AGENDA & WISUDA) & SECTION 3 (PANITIA & RSVP)
           ================================================================ */
        <main className="scv-content-shell">
          {effectiveSection === "agenda" ? (
            <article
              className={`scv-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Agenda dan Rangkaian Acara Perpisahan Sunlit Courtyard & Velvet Rose"
            >
              {/* Graduation Masthead Header */}
              <header className="scv-sheet-head">
                <span className="scv-sheet-live-tag">
                  <span className="scv-live-dot" aria-hidden="true" />
                  <span>{judulSampul}</span>
                </span>
                <SunlitRoseCrestSvg className="scv-sheet-crest" />
                <h2 className="scv-sheet-title">{namaEvent}</h2>
                <div className="scv-sheet-sub">{labelAcara}</div>
                <div className="scv-sheet-org">Presented by {penyelenggara}</div>

                {eventAccess ? <div className="scv-access-pill">{eventAccess}</div> : null}

                {showProfilUtama ? (
                  <p className="scv-sheet-intro">{kataPembuka || sambutanAcara}</p>
                ) : null}

                <SunlitArchDividerSvg className="scv-divider-svg" />

                {/* Optional Banner / Poster Photo */}
                {acaraPhoto ? (
                  <div className="scv-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaEvent} className="scv-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="scv-countdown" aria-label="Hitung mundur menuju hari pelepasan">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="scv-cd-box">
                        <strong className="scv-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="scv-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Halaman Sekolah + Interactive Calendar */}
              <section className="scv-section" aria-label="Waktu dan Lokasi Pelepasan Siswa">
                <div className="scv-sec-head">
                  <span className="scv-sec-kicker">{tempatSingkat}</span>
                  <h3 className="scv-sec-title">Jadwal &amp; Lokasi Courtyard</h3>
                </div>

                <div className="scv-event-grid">
                  <div className="scv-info-stack">
                    <div className="scv-info-card">
                      <div className="scv-info-icon">
                        <SunlitDateIconSvg className="scv-info-icon-svg" />
                      </div>
                      <div>
                        <span className="scv-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="scv-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="scv-info-card">
                      <div className="scv-info-icon">
                        <SunlitTimeIconSvg className="scv-info-icon-svg" />
                      </div>
                      <div>
                        <span className="scv-info-lbl">Waktu Acara</span>
                        <strong className="scv-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="scv-info-card">
                      <div className="scv-info-icon">
                        <SunlitLocationIconSvg className="scv-info-icon-svg" />
                      </div>
                      <div>
                        <span className="scv-info-lbl">Lokasi Halaman Sekolah</span>
                        <strong className="scv-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="scv-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="scv-cal-head">{calendarData.monthYear}</div>
                    <div className="scv-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="scv-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`scv-cal-cell${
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
                <div className="scv-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="scv-btn-primary"
                  >
                    Petunjuk Arah Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="scv-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                  {eventCtaUrl ? (
                    <a
                      href={previewMode ? undefined : eventCtaUrl}
                      target={previewMode ? undefined : "_blank"}
                      rel={previewMode ? undefined : "noopener noreferrer"}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="scv-btn-outline is-accent"
                    >
                      {eventCtaLabel} ↗
                    </a>
                  ) : null}
                </div>
              </section>

              {/* Priority Event Feature: Rundown / Graduation Schedule */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="scv-section" aria-label="Susunan Acara Pelepasan Siswa">
                  <div className="scv-sec-head">
                    <span className="scv-sec-kicker">Graduation Day Program</span>
                    <h3 className="scv-sec-title">Rundown &amp; Susunan Acara</h3>
                  </div>
                  <div className="scv-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="scv-tl-item">
                        <span className="scv-tl-time">{item.time}</span>
                        <div className="scv-tl-body">
                          <strong>{item.title}</strong>
                          {item.desc ? <p>{item.desc}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Line-Up Penampil & Hiburan Perpisahan (Structured or Hiburan Fallback) */}
              {showHiburan && (structuredLineup.length > 0 || hiburanList.length > 0) ? (
                <section className="scv-section" aria-label="Pengisi Acara dan Penampil Perpisahan">
                  <div className="scv-sec-head">
                    <span className="scv-sec-kicker">Courtyard Stage Performers</span>
                    <h3 className="scv-sec-title">Pengisi Acara &amp; Hiburan</h3>
                  </div>
                  {structuredLineup.length > 0 ? (
                    <div className="scv-lineup-grid">
                      {structuredLineup.map((item, idx) => (
                        <div key={idx} className="scv-lineup-card is-rich">
                          <div className="scv-lineup-top">
                            <span className="scv-lineup-num">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            {item.sesi ? (
                              <span className="scv-lineup-sesi">{item.sesi}</span>
                            ) : null}
                          </div>
                          <strong>{item.nama || item.peran}</strong>
                          {item.nama && item.peran ? (
                            <span className="scv-lineup-role">{item.peran}</span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="scv-lineup-grid">
                      {hiburanList.map((item, idx) => (
                        <div key={idx} className="scv-lineup-card">
                          <span className="scv-lineup-num">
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
                <section className="scv-section" aria-label="Panduan Busana Pelepasan">
                  <div className="scv-sec-head">
                    <span className="scv-sec-kicker">Graduation Day Attire</span>
                    <h3 className="scv-sec-title">Dress Code</h3>
                  </div>
                  <div className="scv-dress-box">
                    <div className="scv-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="scv-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="scv-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="scv-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("rsvp")}
                  className="scv-nav-btn"
                >
                  <span>Panitia, Galeri &amp; Konfirmasi RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ================================================================
               SECTION 3: PANITIA, KONTAK PIC, PARTNER, GALERI, KONTRIBUSI & RSVP
               ================================================================ */
            <article
              className={`scv-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Panitia, Galeri Kenangan, dan Konfirmasi Kehadiran Perpisahan"
            >
              <header className="scv-sheet-head">
                <span className="scv-sec-kicker">COMMITTEE, MEMORIES &amp; RSVP</span>
                <h2 className="scv-sheet-title">Panitia &amp; Buku Kenangan</h2>
                <SunlitArchDividerSvg className="scv-divider-svg" />
              </header>

              {/* Susunan Kepanitiaan + Sekretariat OSIS + Kontak PIC WA */}
              {showCommittee ? (
                <section className="scv-section" aria-label="Susunan Panitia Perpisahan">
                  <div className="scv-sec-head">
                    <span className="scv-sec-kicker">Graduation Committee</span>
                    <h3 className="scv-sec-title">Susunan Kepanitiaan</h3>
                  </div>
                  <div className="scv-hosts-grid">
                    {committeeList.map((person, idx) => (
                      <div key={idx} className="scv-host-card">
                        <strong>{person.nama}</strong>
                        {person.keterangan ? (
                          <p className="scv-preline">{person.keterangan}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  {alamatPenyelenggara ? (
                    <div className="scv-address-box">
                      <span className="scv-info-lbl">Sekretariat &amp; Meja Registrasi</span>
                      <p className="scv-preline">{alamatPenyelenggara}</p>
                    </div>
                  ) : null}
                  {eventContactName || eventContactHref ? (
                    <div className="scv-contact-box">
                      <div>
                        <span className="scv-info-lbl">Narahubung / PIC Panitia Perpisahan</span>
                        <strong className="scv-contact-name">
                          {eventContactName || "Tim Informasi Panitia Angkatan XXV"}
                        </strong>
                      </div>
                      {eventContactHref ? (
                        <a
                          href={previewMode ? undefined : eventContactHref}
                          target={previewMode ? undefined : "_blank"}
                          rel={previewMode ? undefined : "noopener noreferrer"}
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="scv-btn-outline is-accent"
                        >
                          Hubungi via WhatsApp →
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </section>
              ) : null}

              {/* Partner, OSIS & Komite Sekolah */}
              {showTurutMengundang && partnerList.length > 0 ? (
                <section className="scv-section" aria-label="Dukungan Sekolah dan Komite">
                  <div className="scv-sec-head">
                    <span className="scv-sec-kicker">Supported By</span>
                    <h3 className="scv-sec-title">Partner &amp; Pendukung Acara</h3>
                  </div>
                  <ul className="scv-turut-list">
                    {partnerList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Event Showcase Gallery */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <SunlitGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Pembayaran Tiket / Kontribusi Perpisahan */}
              {showAmplop && accounts.length > 0 ? (
                <section className="scv-section" aria-label="Pembayaran Kontribusi Perpisahan">
                  <div className="scv-sec-head">
                    <span className="scv-sec-kicker">Graduation Pass &amp; Contribution</span>
                    <h3 className="scv-sec-title">Rekening Tiket &amp; Kontribusi</h3>
                  </div>
                  <div className="scv-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="scv-bank-card">
                          <span className="scv-bank-badge">{acc.label}</span>
                          <strong className="scv-bank-no">{acc.no}</strong>
                          <span className="scv-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="scv-copy-btn"
                          >
                            {copiedId === accKey ? "✓ Tersalin" : "Salin Nomor"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* RSVP & Pesan Kenangan Angkatan */}
              <section className="scv-section" aria-label="Konfirmasi Kehadiran Perpisahan">
                <div className="scv-sec-head">
                  <span className="scv-sec-kicker">Attendance &amp; Farewell Wishes</span>
                  <h3 className="scv-sec-title">Konfirmasi Kehadiran (RSVP)</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="scv-rsvp-done" role="status">
                    <h4>Kehadiran Anda Sudah Tercatat!</h4>
                    <p>
                      Terima kasih telah melakukan konfirmasi kehadiran untuk{" "}
                      <strong>{namaEvent}</strong>. Sampai jumpa di hari pelepasan!
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="scv-rsvp-form">
                    <div className="scv-field">
                      <label htmlFor="scv-rsvp-name">Nama Lengkap</label>
                      <input
                        id="scv-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="scv-field">
                      <label htmlFor="scv-rsvp-org">
                        Kelas / Jabatan / Orang Tua Siswa (Opsional)
                      </label>
                      <input
                        id="scv-rsvp-org"
                        type="text"
                        value={rsvpOrg}
                        onChange={(e) => setRsvpOrg(e.target.value)}
                        placeholder="Contoh: XII IPA 2 / Guru / Orang Tua Siswa"
                      />
                    </div>

                    <div className="scv-field">
                      <span>Status Kehadiran</span>
                      <div className="scv-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`scv-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Siap Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`scv-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="scv-field">
                      <label htmlFor="scv-rsvp-msg">Pesan &amp; Doa Perpisahan</label>
                      <textarea
                        id="scv-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan pesan kenangan atau doa terbaik untuk teman-teman angkatan..."
                      />
                    </div>

                    {rsvpError ? <p className="scv-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="scv-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Konfirmasi Kehadiran"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="scv-closing">
                <p className="scv-closing-text">{footerText}</p>
                <div className="scv-closing-host">{penyelenggara}</div>
              </footer>

              {/* Back to Section 2 */}
              <div className="scv-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("agenda")}
                  className="scv-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Agenda &amp; Wisuda</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="scv-bottom-nav" aria-label="Navigasi halaman perpisahan">
            <button
              type="button"
              onClick={() => handleSwitchSection("agenda")}
              className={`scv-nav-tab${effectiveSection === "agenda" ? " is-active" : ""}`}
            >
              Agenda &amp; Wisuda
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("rsvp")}
              className={`scv-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
            >
              Panitia &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
