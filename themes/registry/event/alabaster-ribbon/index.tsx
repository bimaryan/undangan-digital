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
import { AlabasterGallery } from "./AlabasterGallery";
import {
  AlabasterDateIconSvg,
  AlabasterLanternDividerSvg,
  AlabasterLocationIconSvg,
  AlabasterRibbonBowSvg,
  AlabasterTimeIconSvg,
  VellumRibbonBandSvg,
} from "./AlabasterOrnamentsSvg";
import {
  AlabasterRibbonOverlay,
  type AlabasterOriginRect,
} from "./AlabasterRibbonOverlay";
import { FallingAlabasterMotes } from "./FallingAlabasterMotes";
import "./alabaster-ribbon.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7188 9023 44", name: "Yayasan Cahaya Harapan" },
  { id: "bca", type: "bank", label: "BCA", no: "5420 8819 20", name: "Dana Amal Cahaya Harapan" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#FBFBF8", "#7E9BB5", "#C9AD74", "#B6BBC0", "#45607B"];

const DEFAULT_RUNDOWN = [
  {
    time: "18.30",
    title: "Registrasi Tamu & Welcome Reception",
    desc: "Penyambutan donatur, mitra filantropi, dan tamu undangan di foyer lentera.",
  },
  {
    time: "19.00",
    title: "Pembukaan Gala & Paparan Dampak Yayasan",
    desc: "Sambutan ketua yayasan, pemutaran film dokumenter, dan persembahan musik kamar.",
  },
  {
    time: "20.00",
    title: "Gala Dinner & Sesi Lelang Amal",
    desc: "Jamuan makan malam resmi diiringi sesi lelang karya seni dan penggalangan donasi.",
  },
  {
    time: "21.30",
    title: "Apresiasi Donatur & Penutupan",
    desc: "Pengumuman capaian donasi malam amal, penyerahan apresiasi, dan foto bersama.",
  },
];

const DEFAULT_LINEUP: EventLineupItem[] = [
  {
    nama: "Chamber String Ensemble",
    peran: "Harmoni Musik Klasik & Pengiring Jamuan",
    sesi: "19.15 WIB",
  },
  {
    nama: "Dewan Pembina Yayasan",
    peran: "Laporan Dampak & Kisah Penerima Manfaat",
    sesi: "19.45 WIB",
  },
  {
    nama: "Sesi Lelang Karya Amal",
    peran: "Kurasi Karya Seni untuk Beasiswa Pendidikan",
    sesi: "20.30 WIB",
  },
  {
    nama: "Malam Apresiasi Filantropi",
    peran: "Penghargaan Mitra & Komunitas Donatur",
    sesi: "21.15 WIB",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  {
    nama: "Clara Wijaya",
    keterangan: "Ketua Panitia Gala Amal\nYayasan Cahaya Harapan",
  },
  {
    nama: "Reza Mahendra",
    keterangan: "Koordinator Lelang & Filantropi\nDivisi Penggalangan Dana",
  },
  {
    nama: "Hana Salsabila",
    keterangan: "Relasi Donatur & Registrasi\nGala Hospitality Desk",
  },
];

const DEFAULT_PARTNERS = [
  "Yayasan Cahaya Harapan Indonesia",
  "Aliansi Filantropi & Pendidikan Nusantara",
  "Komunitas Mitra Peduli & Donatur Sahabat",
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
    `Halo Panitia ${eventTitle}, saya ingin menanyakan informasi terkait acara / donasi.`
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
    const parsed = new Date(`${clean}T19:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2027-03-20T19:00:00+07:00");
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

export default function AlabasterRibbonTheme({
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
  const [promenadeActive, setPromenadeActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<AlabasterOriginRect | null>(null);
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

  // Event Category Feature Flags (100% aligned with lib/orderPresets.ts & Charity defaults)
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
  // For Charity Gala, donation account card defaults ON in preview when no explicit fitur filter is passed
  const showAmplop = isOn("amplop", true);

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "event") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "galeri" || dj.layout_id === "editorial"
      ? dj.layout_id
      : "editorial";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Full 6-Point Event Standard Fields (Charity Gala, Fundraiser, Auction, Dinner, etc.)
  const judulSampul = (dj.judul_sampul || "CHARITY GALA NIGHT").trim();
  const namaEvent = (data?.nama_anak || "MALAM AMAL & PENGGALANGAN DANA").trim();
  const labelAcara = (dj.label_acara || "Gala Dinner, Lelang Karya & Penggalangan Donasi")
    .replace(/:$/, "")
    .trim();
  const penyelenggara = (data?.nama_orang_tua || "Yayasan Cahaya Harapan").trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();
  const eventAccess =
    typeof dj.event_access === "string"
      ? dj.event_access.trim()
      : "Seated Charity Gala · Undangan Resmi & Mitra Donatur · Open Gate 18.30 WIB";
  const eventCtaLabel = (dj.event_cta_label || "Salurkan Donasi / Katalog Lelang").trim();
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
  const tanggalAcara = (dj.tanggal_acara || "20 Maret 2027").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 19.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Ballroom Dharmawangsa, Jakarta").trim();
  const lokasi = (
    data?.lokasi || "Ballroom Dharmawangsa, Jl. Brawijaya Raya No. 26, Jakarta Selatan"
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
    dj.alamat_keluarga || "Sekretariat Yayasan Cahaya Harapan\nJl. Brawijaya Raya No. 26, Jakarta Selatan"
  ).trim();
  const sambutanAcara = (
    data?.ayat?.trim() ||
    "Setiap kepedulian yang kita satukan malam ini menjadi cahaya harapan baru bagi pendidikan dan masa depan generasi penerus."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Terima kasih atas kehadiran, ketulusan hati, serta dukungan Bapak/Ibu dalam malam amal ini."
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

  const dresscodeNote = (dj.dresscode_note || "Alabaster White & Dusty Blue").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/alabaster-ribbon-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "CHARITY GALA");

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

  const handleOpenPromenade = () => {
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
    setPromenadeActive(true);
  };

  const handlePromenadePeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handlePromenadeComplete = () => {
    setPromenadeActive(false);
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
      : "Alabaster Strings · Charity Gala";

  return (
    <div className={`alr-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Soft Dove Grey, Alabaster Silk, Dusty-Blue Ribbon & Freesia Flat-Lay */}
      <div className="alr-backdrop" aria-hidden="true" />

      {/* Gently Drifting White Freesia Petals, Champagne Stars & Silver Leaves */}
      <FallingAlabasterMotes density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Sheer Alabaster Silk Veil Parting & 5-Lantern Gala Promenade */}
      <AlabasterRibbonOverlay
        active={promenadeActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaEvent={namaEvent}
        tempatSingkat={tempatSingkat}
        onDoorsPeak={handlePromenadePeak}
        onComplete={handlePromenadeComplete}
      />

      {/* Dusty Blue & Soft Champagne Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`alr-silk-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: EVENT POCKET-FOLDER COVER — ALABASTER WHITE & DUSTY BLUE
          (Zero Charity Gala Pass Lanyard — Luminous Alabaster Cotton Upper
          Stage Shell, Recessed Pillared Lantern Promenade Window, Gala Poster
          Specs, Slotted Dusty-Blue Lower Pocket with Thumb-Notch, Tucked
          Program & RSVP Card Wrapped in Frosted Vellum Ribbon + Pale-Gold Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="alr-cover-stage">
          <section
            className={`alr-folder-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Charity Gala Alabaster Ribbon"
          >
            {/* Top Gala Event Status Ribbon */}
            <div className="alr-folder-topbar">
              <span className="alr-live-pill">
                <span className="alr-live-dot" aria-hidden="true" />
                <span>{locationBadge}</span>
              </span>
              <span className="alr-pass-code">GALA · {eventYear}</span>
            </div>

            {/* Upper Recessed Widescreen Alabaster Pillared Lantern Promenade */}
            <div
              ref={stageViewportRef}
              className="alr-stage-viewport"
              onClick={handleOpenPromenade}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenPromenade();
                }
              }}
              aria-label="Sibak tirai sutra alabaster dan masuk ke aula lentera Charity Gala"
            >
              <div className="alr-stage-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroDisplayPhoto}
                  alt={
                    coverPhoto
                      ? `Poster ${namaEvent}`
                      : "Aula Pilar Putih Alabaster dengan Tirai Sutra & Lentera Kaca Emas"
                  }
                  className="alr-stage-cover-photo"
                  style={{ objectPosition: coverPhoto ? "center 24%" : "center 44%" }}
                />
                <div className="alr-stage-sheen" aria-hidden="true" />
                <div className="alr-stage-badge">{judulSampul}</div>
              </div>
            </div>

            {/* Middle Charity Gala Poster Headline & Quick Specs */}
            <div className="alr-poster-block">
              <h1 className="alr-cover-title">{namaEvent}</h1>
              <div className="alr-cover-host">{penyelenggara}</div>
              <div className="alr-cover-sub">{labelAcara}</div>

              <div className="alr-spec-lines">
                <div className="alr-spec-primary">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="alr-spec-venue">{tempatSingkat}</div>
                {eventAccess ? <div className="alr-spec-access">{eventAccess}</div> : null}
                {showDresscode ? (
                  <div className="alr-spec-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>
            </div>

            {/* Lower Slotted Dusty-Blue Pocket-Folder with Tucked Program & RSVP Card */}
            <div className="alr-pocket-zone">
              {/* Tucked-in Program & RSVP Card Wrapped in Frosted Vellum Ribbon Band */}
              <div className="alr-tucked-card">
                <span className="alr-tucked-kicker">PROGRAM &amp; RSVP</span>

                <div className="alr-vellum-band">
                  <div className="alr-vellum-art" aria-hidden="true">
                    <VellumRibbonBandSvg className="alr-vellum-svg" label="Gala Dinner & Auction" />
                  </div>
                  <button
                    type="button"
                    className={`alr-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenPromenade}
                    aria-label="Ketuk segel lilin emas pucat pita lentera untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/alabaster-ribbon-wax-seal.png"
                      alt="Segel Lilin Emas Pucat Berukir Simpul Pita & Lentera"
                      className="alr-seal-img"
                    />
                  </button>
                </div>
              </div>

              {/* Front Dusty-Blue Pocket Flap with Curved Center Thumb-Notch */}
              <div className="alr-pocket-front">
                <div className="alr-pocket-notch" aria-hidden="true" />

                <AlabasterRibbonBowSvg className="alr-pocket-bow-svg" />

                {/* Personalized Guest Access Plaque */}
                <div className="alr-guest-plaque" aria-label="Penerima Undangan Gala">
                  <span className="alr-guest-kicker">KEPADA YTH. BAPAK / IBU / MITRA DONATUR</span>
                  <strong className="alr-guest-name">{guestName}</strong>
                  <span className="alr-guest-note">
                    Mohon tunjukkan undangan ini saat registrasi di meja penerima tamu
                  </span>
                </div>

                {/* Pale Gold & Alabaster Open Gala CTA */}
                <button
                  type="button"
                  className="alr-open-btn"
                  onClick={handleOpenPromenade}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Aula Gala..." : "Buka Undangan Gala"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="alr-cta-caption">
                  Ketuk aula lentera, segel pita emas, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (PROGRAM & GALA) & SECTION 3 (DONASI, PANITIA & RSVP)
           ================================================================ */
        <main className="alr-content-shell">
          {effectiveSection === "agenda" ? (
            <article
              className={`alr-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Program dan Detail Acara Charity Gala Alabaster Ribbon"
            >
              {/* Gala Masthead Header */}
              <header className="alr-sheet-head">
                <span className="alr-sheet-live-tag">
                  <span className="alr-live-dot" aria-hidden="true" />
                  <span>{judulSampul}</span>
                </span>
                <AlabasterRibbonBowSvg className="alr-sheet-bow" />
                <h2 className="alr-sheet-title">{namaEvent}</h2>
                <div className="alr-sheet-sub">{labelAcara}</div>
                <div className="alr-sheet-org">Diselenggarakan oleh {penyelenggara}</div>

                {eventAccess ? <div className="alr-access-pill">{eventAccess}</div> : null}

                {showProfilUtama ? (
                  <p className="alr-sheet-intro">{kataPembuka || sambutanAcara}</p>
                ) : null}

                <AlabasterLanternDividerSvg className="alr-divider-svg" />

                {/* Optional Event Banner / Poster Photo */}
                {acaraPhoto ? (
                  <div className="alr-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaEvent} className="alr-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="alr-countdown" aria-label="Hitung mundur menuju malam amal">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="alr-cd-box">
                        <strong className="alr-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="alr-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Gala + Interactive Calendar */}
              <section className="alr-section" aria-label="Waktu dan Lokasi Gala">
                <div className="alr-sec-head">
                  <span className="alr-sec-kicker">{tempatSingkat}</span>
                  <h3 className="alr-sec-title">Waktu &amp; Venue Gala</h3>
                </div>

                <div className="alr-event-grid">
                  <div className="alr-info-stack">
                    <div className="alr-info-card">
                      <div className="alr-info-icon">
                        <AlabasterDateIconSvg className="alr-info-icon-svg" />
                      </div>
                      <div>
                        <span className="alr-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="alr-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="alr-info-card">
                      <div className="alr-info-icon">
                        <AlabasterTimeIconSvg className="alr-info-icon-svg" />
                      </div>
                      <div>
                        <span className="alr-info-lbl">Jam Pelaksanaan</span>
                        <strong className="alr-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="alr-info-card">
                      <div className="alr-info-icon">
                        <AlabasterLocationIconSvg className="alr-info-icon-svg" />
                      </div>
                      <div>
                        <span className="alr-info-lbl">Lokasi &amp; Alamat</span>
                        <strong className="alr-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="alr-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="alr-cal-head">{calendarData.monthYear}</div>
                    <div className="alr-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="alr-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`alr-cal-cell${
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
                <div className="alr-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="alr-btn-primary"
                  >
                    Petunjuk Arah Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="alr-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                  {eventCtaUrl ? (
                    <a
                      href={previewMode ? undefined : eventCtaUrl}
                      target={previewMode ? undefined : "_blank"}
                      rel={previewMode ? undefined : "noopener noreferrer"}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="alr-btn-outline is-accent"
                    >
                      {eventCtaLabel} ↗
                    </a>
                  ) : null}
                </div>
              </section>

              {/* Priority Event Feature: Rundown / Susunan Program Gala */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="alr-section" aria-label="Susunan Program Gala">
                  <div className="alr-sec-head">
                    <span className="alr-sec-kicker">Evening Program</span>
                    <h3 className="alr-sec-title">Rundown &amp; Susunan Acara</h3>
                  </div>
                  <div className="alr-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="alr-tl-item">
                        <span className="alr-tl-time">{item.time}</span>
                        <div className="alr-tl-body">
                          <strong>{item.title}</strong>
                          {item.desc ? <p>{item.desc}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Line-Up / Pembicara / Pengisi Acara (Structured or Hiburan Fallback) */}
              {showHiburan && (structuredLineup.length > 0 || hiburanList.length > 0) ? (
                <section className="alr-section" aria-label="Pengisi Acara dan Sesi Spesial">
                  <div className="alr-sec-head">
                    <span className="alr-sec-kicker">Featured Program</span>
                    <h3 className="alr-sec-title">Rangkaian &amp; Pengisi Acara</h3>
                  </div>
                  {structuredLineup.length > 0 ? (
                    <div className="alr-lineup-grid">
                      {structuredLineup.map((item, idx) => (
                        <div key={idx} className="alr-lineup-card is-rich">
                          <div className="alr-lineup-top">
                            <span className="alr-lineup-num">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            {item.sesi ? (
                              <span className="alr-lineup-sesi">{item.sesi}</span>
                            ) : null}
                          </div>
                          <strong>{item.nama || item.peran}</strong>
                          {item.nama && item.peran ? (
                            <span className="alr-lineup-role">{item.peran}</span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="alr-lineup-grid">
                      {hiburanList.map((item, idx) => (
                        <div key={idx} className="alr-lineup-card">
                          <span className="alr-lineup-num">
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
                <section className="alr-section" aria-label="Panduan Busana Gala">
                  <div className="alr-sec-head">
                    <span className="alr-sec-kicker">Attire Guide</span>
                    <h3 className="alr-sec-title">Dress Code</h3>
                  </div>
                  <div className="alr-dress-box">
                    <div className="alr-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="alr-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="alr-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="alr-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("rsvp")}
                  className="alr-nav-btn"
                >
                  <span>Donasi, Panitia &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ================================================================
               SECTION 3: PENYELENGGARA / PANITIA, GALERI, DONASI & RSVP
               ================================================================ */
            <article
              className={`alr-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Penyelenggara, Saluran Donasi, dan Konfirmasi Kehadiran"
            >
              <header className="alr-sheet-head">
                <span className="alr-sec-kicker">ORGANIZER, PHILANTHROPY &amp; RSVP</span>
                <h2 className="alr-sheet-title">Penyelenggara &amp; Donasi</h2>
                <AlabasterLanternDividerSvg className="alr-divider-svg" />
              </header>

              {/* Susunan Kepanitiaan + Sekretariat + Kontak PIC WA */}
              {showCommittee ? (
                <section className="alr-section" aria-label="Susunan Kepanitiaan Gala">
                  <div className="alr-sec-head">
                    <span className="alr-sec-kicker">Gala Committee</span>
                    <h3 className="alr-sec-title">Susunan Kepanitiaan</h3>
                  </div>
                  <div className="alr-hosts-grid">
                    {committeeList.map((person, idx) => (
                      <div key={idx} className="alr-host-card">
                        <strong>{person.nama}</strong>
                        {person.keterangan ? (
                          <p className="alr-preline">{person.keterangan}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  {alamatPenyelenggara ? (
                    <div className="alr-address-box">
                      <span className="alr-info-lbl">Sekretariat &amp; Hospitality Desk</span>
                      <p className="alr-preline">{alamatPenyelenggara}</p>
                    </div>
                  ) : null}
                  {eventContactName || eventContactHref ? (
                    <div className="alr-contact-box">
                      <div>
                        <span className="alr-info-lbl">Narahubung / PIC Donasi &amp; Tamu</span>
                        <strong className="alr-contact-name">
                          {eventContactName || "Tim Relasi Donatur & Registrasi"}
                        </strong>
                      </div>
                      {eventContactHref ? (
                        <a
                          href={previewMode ? undefined : eventContactHref}
                          target={previewMode ? undefined : "_blank"}
                          rel={previewMode ? undefined : "noopener noreferrer"}
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="alr-btn-outline is-accent"
                        >
                          Hubungi via WhatsApp →
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </section>
              ) : null}

              {/* Partner, Sponsor & Komunitas Pendukung */}
              {showTurutMengundang && partnerList.length > 0 ? (
                <section className="alr-section" aria-label="Partner dan Mitra Pendukung">
                  <div className="alr-sec-head">
                    <span className="alr-sec-kicker">Partners &amp; Philanthropy Circle</span>
                    <h3 className="alr-sec-title">Partner &amp; Pendukung Acara</h3>
                  </div>
                  <ul className="alr-turut-list">
                    {partnerList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Event Showcase Gallery */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <AlabasterGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Saluran Donasi / Rekening Charity */}
              {showAmplop && accounts.length > 0 ? (
                <section className="alr-section" aria-label="Saluran Donasi dan Kontribusi">
                  <div className="alr-sec-head">
                    <span className="alr-sec-kicker">Charity Contribution</span>
                    <h3 className="alr-sec-title">Saluran Donasi &amp; Kontribusi</h3>
                  </div>
                  <div className="alr-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="alr-bank-card">
                          <span className="alr-bank-badge">{acc.label}</span>
                          <strong className="alr-bank-no">{acc.no}</strong>
                          <span className="alr-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="alr-copy-btn"
                          >
                            {copiedId === accKey ? "✓ Tersalin" : "Salin Nomor"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* RSVP & Pesan Harapan */}
              <section className="alr-section" aria-label="Konfirmasi Kehadiran Gala">
                <div className="alr-sec-head">
                  <span className="alr-sec-kicker">Program &amp; Guest Confirmation</span>
                  <h3 className="alr-sec-title">Konfirmasi Kehadiran (RSVP)</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="alr-rsvp-done" role="status">
                    <h4>Terima Kasih atas Konfirmasi Anda</h4>
                    <p>
                      Kehadiran dan pesan dukungan Anda untuk <strong>{namaEvent}</strong> telah
                      kami catat. Sampai bertemu di malam gala.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="alr-rsvp-form">
                    <div className="alr-field">
                      <label htmlFor="alr-rsvp-name">Nama Lengkap</label>
                      <input
                        id="alr-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="alr-field">
                      <label htmlFor="alr-rsvp-org">
                        Instansi / Yayasan / Perusahaan (Opsional)
                      </label>
                      <input
                        id="alr-rsvp-org"
                        type="text"
                        value={rsvpOrg}
                        onChange={(e) => setRsvpOrg(e.target.value)}
                        placeholder="Contoh: PT Nusantara / Komunitas Peduli / Pribadi"
                      />
                    </div>

                    <div className="alr-field">
                      <span>Status Kehadiran</span>
                      <div className="alr-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`alr-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Berkenan Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`alr-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="alr-field">
                      <label htmlFor="alr-rsvp-msg">Pesan Dukungan / Catatan Meja</label>
                      <textarea
                        id="alr-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan pesan harapan, dukungan, atau catatan khusus..."
                      />
                    </div>

                    {rsvpError ? <p className="alr-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="alr-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Konfirmasi Kehadiran"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="alr-closing">
                <p className="alr-closing-text">{footerText}</p>
                <div className="alr-closing-host">{penyelenggara}</div>
              </footer>

              {/* Back to Section 2 */}
              <div className="alr-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("agenda")}
                  className="alr-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Program &amp; Gala</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="alr-bottom-nav" aria-label="Navigasi halaman undangan gala">
            <button
              type="button"
              onClick={() => handleSwitchSection("agenda")}
              className={`alr-nav-tab${effectiveSection === "agenda" ? " is-active" : ""}`}
            >
              Program &amp; Gala
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("rsvp")}
              className={`alr-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
            >
              Donasi &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
