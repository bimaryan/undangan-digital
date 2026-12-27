"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { FallingSovereignMotes } from "./FallingSovereignMotes";
import { SovereignGallery } from "./SovereignGallery";
import {
  SovereignArchCrestSvg,
  SovereignCompassDividerSvg,
  SovereignDateIconSvg,
  SovereignLocationIconSvg,
  SovereignTimeIconSvg,
  VellumAlhamdulillahBrassBandSvg,
} from "./SovereignOrnamentsSvg";
import {
  SovereignSlateOverlay,
  type SovereignOriginRect,
} from "./SovereignSlateOverlay";
import "./sovereign-slate.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "8210 4920 11", name: "Ardian Mahendra" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "1240 0089 4412", name: "Atelier Mahendra" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#16181C", "#2C313A", "#C8A252", "#F5EFE0", "#6C8476"];

const DEFAULT_RUNDOWN = [
  {
    time: "16.00",
    title: "Penyambutan Tamu & Tur Atelier",
    desc: "Kehadiran rekan, klien, keluarga, serta ramah tamah di ruang pamer & taman zen.",
  },
  {
    time: "17.00",
    title: "Doa Syukur & Peresmian Ruang Baru",
    desc: "Memanjatkan Alhamdulillah dan doa keberkahan atas dibukanya kantor & studio baru.",
  },
  {
    time: "18.15",
    title: "Jamuan Makan Malam & Silaturahmi",
    desc: "Menikmati hidangan senja bersama dalam suasana hangat dan penuh rasa syukur.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Keluarga Besar & Tim Atelier Mahendra",
    keterangan: "Tuan Rumah · Pendiri Studio\n(Jakarta Selatan, DKI Jakarta)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Mahendra — Jakarta",
  "Direksi & Tim Arsitek Atelier Mahendra",
  "Mitra Kerja & Sahabat Profesional",
  "Segenap Kerabat & Keluarga Tercinta",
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
    const parsed = new Date(`${clean}T16:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-11-14T16:00:00+07:00");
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

export default function SovereignSlateTheme({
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
  const [doorActive, setDoorActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<SovereignOriginRect | null>(null);
  const archViewportRef = useRef<HTMLDivElement>(null);

  const [activeSection, setActiveSection] = useState<"event" | "family">(
    previewSection === 3 ? "family" : "event"
  );
  const [turnAnim, setTurnAnim] = useState<"idle" | "out-next" | "out-prev">("idle");
  const [veilKey, setVeilKey] = useState(0);
  const [veilActive, setVeilActive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // RSVP state
  const [rsvpName, setRsvpName] = useState(guestName !== "Tamu Undangan" ? guestName : "");
  const [rsvpHadir, setRsvpHadir] = useState(true);
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const timerRefs = useRef<number[]>([]);

  const effectiveIsOpen = previewMode && previewSection ? previewSection > 1 : isOpen;
  const effectiveSection: "event" | "family" =
    previewMode && previewSection
      ? previewSection >= 3
        ? "family"
        : "event"
      : activeSection;

  // Syukuran Feature Flags (100% compatible with lib/orderPresets.ts)
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);

  const showCountdown = isOn("countdown", true);
  const showTurutMengundang = isOn("turut_mengundang", true);
  const showHiburan = isOn("hiburan", false);
  const showAmplop = isOn("amplop", false);
  const showMusik = isOn("musik", false) && dj.musik_disabled !== true;
  const showGallery = isOn("galeri", false);
  const showRundown = isOn("rundown", false);
  const showDresscode = isOn("dresscode", false);

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "syukuran") as CategoryId;
  const layoutId =
    dj.layout_id === "galeri" || dj.layout_id === "editorial" ? dj.layout_id : "ringkas";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Full 5-point Syukuran content fields (ideal for Kantor/Atelier Baru, Rumah Modern, Promosi, dll.)
  const judulSampul = (dj.judul_sampul || "WALIMATUL SYUKUR").trim();
  const labelAcara = (dj.label_acara || "Syukuran & Peresmian Atelier Baru")
    .replace(/:$/, "")
    .trim();
  const namaUtama = (data?.nama_anak || "Peresmian Atelier Mahendra").trim();
  const namaTuanRumah = (
    data?.nama_orang_tua || "Ardian Mahendra, IAI & Keluarga Besar"
  ).trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();
  const catatanSyukuran = (
    dj.catatan_syukuran || "Tasyakuran Pembukaan Kantor & Studio Arsitektur Baru"
  ).trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "14 November 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 16.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Sovereign Atelier, Kemang, Jakarta Selatan").trim();
  const lokasi = (
    data?.lokasi ||
    "Sovereign Atelier, Jl. Kemang Timur Raya No. 28, Jakarta Selatan"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Tausiyah Keberkahan Usaha & Doa Bersama").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Kemang Timur Raya No. 28\nJakarta Selatan, DKI Jakarta"
  ).trim();
  const ayat = (
    data?.ayat?.trim() ||
    "Ya Tuhanku, masukkanlah aku ke tempat masuk yang benar dan keluarkanlah pula aku ke tempat keluar yang benar, dan berikanlah kepadaku dari sisi-Mu kekuasaan yang dapat menolong. (QS. Al-Isra: 80)"
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk bersilaturahmi serta memanjatkan doa keberkahan bersama kami."
  ).trim();

  const hostList: HostPerson[] =
    Array.isArray(data?.orang_berbahagia) &&
    data.orang_berbahagia.some((p) => p?.nama?.trim())
      ? data.orang_berbahagia.filter((p) => p?.nama?.trim())
      : DEFAULT_HOSTS;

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

  const dresscodeNote = (
    dj.dresscode_note || "Obsidian Black, Charcoal Slate, Warm Ivory & Gold Accent"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/sovereign-slate-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "SOVEREIGN SLATE");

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

  const handleOpenAtelier = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    const rect = archViewportRef.current?.getBoundingClientRect();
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
    setDoorActive(true);
  };

  const handleDoorPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleDoorComplete = () => {
    setDoorActive(false);
  };

  const handleSwitchSection = (target: "event" | "family") => {
    if (previewMode) {
      onPreviewSectionChange?.(target === "family" ? 3 : 2);
      return;
    }
    if (target === effectiveSection || turnAnim !== "idle") return;
    setTurnAnim(target === "family" ? "out-next" : "out-prev");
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
      text: `${labelAcara} — ${namaUtama}`,
      dates: `${startIso}/${endIso}`,
      location: lokasi,
      details: `${namaUtama} · ${namaTuanRumah}`,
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
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          nama: rsvpName.trim(),
          hadir: rsvpHadir,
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
      : "Alunan Instrumen Elegan & Doa Syukur";

  return (
    <div className={`svs-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Obsidian Slate, Black Linen, Brass Drafting Compass, Envelope & Eucalyptus */}
      <div className="svs-backdrop" aria-hidden="true" />

      {/* Gently Drifting Muted Eucalyptus Leaves, Mini Brass Stars & Warm Amber Sparks */}
      <FallingSovereignMotes density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Living Twilight Atelier Awakening & 3D Brushed-Brass Double Doors */}
      <SovereignSlateOverlay
        active={doorActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaUtama={namaUtama}
        namaTuanRumah={namaTuanRumah}
        onDoorsPeak={handleDoorPeak}
        onComplete={handleDoorComplete}
      />

      {/* Obsidian & Brushed Brass Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`svs-brass-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: SOVEREIGN SLATE OBSIDIAN KEEPSAKE FOLIO COVER
          (Zero Guest Pass — Obsidian Black Matte Star-Lattice Shell, Left
          Stitched Obsidian Spine, Deep Charcoal Cotton Card, Twilight Atelier
          Arch Window, Warm-Ivory Vellum "Alhamdulillah" Band + Brass Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="svs-cover-stage">
          <section
            className={`svs-folio-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Syukuran Sovereign Slate"
          >
            {/* Signature Left Stitched Obsidian Leather Spine */}
            <div className="svs-obsidian-spine" aria-hidden="true" />

            <div className="svs-folio-card">
              {/* Top Obsidian & Brushed-Brass Location + Year Ribbon */}
              <div className="svs-folio-topbar">
                <span className="svs-loc-pill">
                  <span className="svs-loc-dot" aria-hidden="true" />
                  <span>{locationBadge}</span>
                </span>
                <span className="svs-year-pill">{eventYear}</span>
              </div>

              {/* Delicate Brushed-Brass Architectural Archway Crest */}
              <div className="svs-crest-wrap">
                <SovereignArchCrestSvg className="svs-crest-svg" />
              </div>

              {/* Full-Width Twilight Slate Atelier, Brass Lanterns & Zen Garden Arch Window */}
              <div
                ref={archViewportRef}
                className="svs-arch-viewport"
                onClick={handleOpenAtelier}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenAtelier();
                  }
                }}
                aria-label="Nyalakan lentera dan buka gerbang kaca kuningan Sovereign Slate"
              >
                <div className="svs-arch-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroDisplayPhoto}
                    alt={
                      coverPhoto
                        ? `Foto ${namaUtama}`
                        : "Fasad Atelier Modern Senja, Lentera Kuningan & Taman Zen"
                    }
                    className="svs-arch-photo"
                    style={{ objectPosition: coverPhoto ? "center 24%" : "center 56%" }}
                  />
                  <div className="svs-arch-sheen" aria-hidden="true" />
                  <div className="svs-arch-kicker">{judulSampul}</div>
                </div>
              </div>

              {/* Translucent Warm-Ivory Vellum Belly Band: "Alhamdulillah" + Brass Gate Wax Seal */}
              <div className="svs-vellum-band">
                <div className="svs-vellum-art" aria-hidden="true">
                  <VellumAlhamdulillahBrassBandSvg className="svs-vellum-svg" />
                </div>
                <button
                  type="button"
                  className={`svs-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenAtelier}
                  aria-label="Ketuk segel lilin gerbang kuningan untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/sovereign-slate-wax-seal.png"
                    alt="Segel Lilin Gerbang Lengkung & Bulan Sabit Kuningan"
                    className="svs-seal-img"
                  />
                </button>
              </div>

              {/* Obsidian Black Matte Cotton Letter Content */}
              <div className="svs-folio-body">
                <h1 className="svs-cover-title">{namaUtama}</h1>
                <div className="svs-cover-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="svs-cover-note">{catatanSyukuran}</p>
                ) : null}

                <SovereignCompassDividerSvg className="svs-divider-svg" />

                <div className="svs-cover-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="svs-cover-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="svs-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* High-Contrast Warm Ivory & Brushed Brass Guest Plaque */}
                <div className="svs-guest-plaque" aria-label="Penerima Undangan">
                  <span className="svs-guest-kicker">KEPADA YTH. BAPAK / IBU / SAUDARA/I</span>
                  <strong className="svs-guest-name">{guestName}</strong>
                  <span className="svs-guest-note">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                {/* Brushed Brass & Antique Gold Entrance CTA Button */}
                <button
                  type="button"
                  className="svs-open-btn"
                  onClick={handleOpenAtelier}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Gerbang Atelier..." : "Buka Gerbang Syukur"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="svs-cta-caption">
                  Ketuk fasad atelier, segel gerbang kuningan, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: WARM IVORY & BRUSHED BRASS ARCHED SHEETS
           (Section 2: Acara & Doa · Section 3: Keluarga, Galeri & RSVP)
           ================================================================ */
        <main className="svs-content-shell">
          {effectiveSection === "event" ? (
            <article
              className={`svs-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Detail Acara Syukuran Sovereign Slate"
            >
              {/* Header Section 2 */}
              <header className="svs-sheet-head">
                <SovereignArchCrestSvg className="svs-sheet-crest" />
                <span className="svs-sheet-arabic">الْحَمْدُ لِلَّهِ</span>
                <span className="svs-sheet-eyebrow">{judulSampul}</span>
                <p className="svs-sheet-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="svs-sheet-intro">
                  {kataPembuka ? (
                    kataPembuka
                  ) : (
                    <>
                      Dengan memanjatkan puji syukur ke hadirat Allah SWT atas segala limpahan
                      rahmat, rezeki, dan keberkahan-Nya, kami mengundang Bapak/Ibu/Saudara/i
                      untuk menghadiri <strong>{labelAcara.toLowerCase()}</strong> kami:
                    </>
                  )}
                </p>

                <h2 className="svs-sheet-title">{namaUtama}</h2>
                <div className="svs-sheet-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="svs-sheet-note-box">{catatanSyukuran}</p>
                ) : null}

                <SovereignCompassDividerSvg className="svs-divider-svg" />

                {/* Optional Acara Photo */}
                {acaraPhoto ? (
                  <div className="svs-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaUtama} className="svs-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="svs-countdown" aria-label="Hitung mundur acara">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="svs-cd-box">
                        <strong className="svs-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="svs-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Acara + Interactive Calendar */}
              <section className="svs-section" aria-label="Waktu dan Lokasi Acara">
                <div className="svs-sec-head">
                  <span className="svs-sec-kicker">{tempatSingkat}</span>
                  <h3 className="svs-sec-title">Waktu &amp; Lokasi Acara</h3>
                </div>

                <div className="svs-event-grid">
                  <div className="svs-info-stack">
                    <div className="svs-info-card">
                      <div className="svs-info-icon">
                        <SovereignDateIconSvg className="svs-info-icon-svg" />
                      </div>
                      <div>
                        <span className="svs-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="svs-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="svs-info-card">
                      <div className="svs-info-icon">
                        <SovereignTimeIconSvg className="svs-info-icon-svg" />
                      </div>
                      <div>
                        <span className="svs-info-lbl">Waktu Pelaksanaan</span>
                        <strong className="svs-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="svs-info-card">
                      <div className="svs-info-icon">
                        <SovereignLocationIconSvg className="svs-info-icon-svg" />
                      </div>
                      <div>
                        <span className="svs-info-lbl">Tempat Acara</span>
                        <strong className="svs-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="svs-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="svs-cal-head">{calendarData.monthYear}</div>
                    <div className="svs-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="svs-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`svs-cal-cell${
                            day === calendarData.highlightDay ? " is-active" : ""
                          }${day === null ? " is-empty" : ""}`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Google Maps + Google Calendar Buttons */}
                <div className="svs-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="svs-btn-primary"
                  >
                    Buka Google Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="svs-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                </div>
              </section>

              {/* Optional Tausiyah / Pengisi Acara / Hiburan */}
              {showHiburan && hiburan ? (
                <section className="svs-section" aria-label="Tausiyah dan Pengisi Acara">
                  <div className="svs-highlight-box">
                    <span className="svs-sec-kicker">Rangkaian Syukuran</span>
                    <strong className="svs-highlight-title">{hiburan}</strong>
                  </div>
                </section>
              ) : null}

              {/* Optional Dresscode */}
              {showDresscode ? (
                <section className="svs-section" aria-label="Panduan Busana">
                  <div className="svs-sec-head">
                    <span className="svs-sec-kicker">Panduan Busana</span>
                    <h3 className="svs-sec-title">Dress Code</h3>
                  </div>
                  <div className="svs-dress-box">
                    <div className="svs-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="svs-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="svs-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Optional Rundown */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="svs-section" aria-label="Susunan Acara">
                  <div className="svs-sec-head">
                    <span className="svs-sec-kicker">Agenda</span>
                    <h3 className="svs-sec-title">Susunan Acara</h3>
                  </div>
                  <div className="svs-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="svs-tl-item">
                        <span className="svs-tl-time">{item.time}</span>
                        <div className="svs-tl-body">
                          <strong>{item.title}</strong>
                          {item.desc ? <p>{item.desc}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Ayat / Doa Syukur */}
              {ayat ? (
                <section className="svs-section" aria-label="Ayat dan Doa Syukur">
                  <blockquote className="svs-quote-box">
                    <p>&ldquo;{ayat}&rdquo;</p>
                  </blockquote>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="svs-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("family")}
                  className="svs-nav-btn"
                >
                  <span>Keluarga, Doa &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ================================================================
               SECTION 3: KELUARGA, GALERI, AMPLOP DIGITAL & RSVP
               ================================================================ */
            <article
              className={`svs-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Keluarga, Dokumentasi, dan Konfirmasi Kehadiran"
            >
              <header className="svs-sheet-head">
                <span className="svs-sheet-eyebrow">KELUARGA &amp; SILATURAHMI</span>
                <h2 className="svs-sheet-title">Kami yang Berbahagia</h2>
                <SovereignCompassDividerSvg className="svs-divider-svg" />
              </header>

              {/* Tuan Rumah & Alamat */}
              <section className="svs-section">
                <div className="svs-hosts-grid">
                  {hostList.map((person, idx) => (
                    <div key={idx} className="svs-host-card">
                      <strong>{person.nama}</strong>
                      {person.keterangan ? (
                        <p className="svs-preline">{person.keterangan}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
                {alamatKeluarga ? (
                  <div className="svs-address-box">
                    <span className="svs-info-lbl">Alamat Atelier / Kediaman</span>
                    <p className="svs-preline">{alamatKeluarga}</p>
                  </div>
                ) : null}
              </section>

              {/* Turut Mengundang */}
              {showTurutMengundang && turutList.length > 0 ? (
                <section className="svs-section" aria-label="Turut Mengundang">
                  <div className="svs-sec-head">
                    <span className="svs-sec-kicker">Kerabat &amp; Keluarga Besar</span>
                    <h3 className="svs-sec-title">Turut Mengundang</h3>
                  </div>
                  <ul className="svs-turut-list">
                    {turutList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Optional Galeri / Dokumentasi */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <SovereignGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Amplop Digital */}
              {showAmplop && accounts.length > 0 ? (
                <section className="svs-section" aria-label="Tanda Kasih">
                  <div className="svs-sec-head">
                    <span className="svs-sec-kicker">Tanda Kasih</span>
                    <h3 className="svs-sec-title">Amplop Digital</h3>
                  </div>
                  <div className="svs-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="svs-bank-card">
                          <span className="svs-bank-badge">{acc.label}</span>
                          <strong className="svs-bank-no">{acc.no}</strong>
                          <span className="svs-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="svs-copy-btn"
                          >
                            {copiedId === accKey ? "✓ Tersalin" : "Salin Nomor"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* RSVP & Buku Doa */}
              <section className="svs-section" aria-label="Konfirmasi Kehadiran dan Doa">
                <div className="svs-sec-head">
                  <span className="svs-sec-kicker">Konfirmasi Kehadiran</span>
                  <h3 className="svs-sec-title">Doa &amp; RSVP</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="svs-rsvp-done" role="status">
                    <h4>Alhamdulillah, Terima Kasih!</h4>
                    <p>
                      Konfirmasi kehadiran dan untaian doa Anda untuk{" "}
                      <strong>{namaUtama}</strong> telah kami terima.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="svs-rsvp-form">
                    <div className="svs-field">
                      <label htmlFor="svs-rsvp-name">Nama Bapak/Ibu/Saudara/i</label>
                      <input
                        id="svs-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="svs-field">
                      <span>Konfirmasi Kehadiran</span>
                      <div className="svs-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`svs-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`svs-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="svs-field">
                      <label htmlFor="svs-rsvp-msg">Ucapan &amp; Doa</label>
                      <textarea
                        id="svs-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan doa dan ucapan keberkahan terbaik..."
                      />
                    </div>

                    {rsvpError ? <p className="svs-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="svs-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Ucapan & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="svs-closing">
                <p className="svs-closing-text">{footerText}</p>
                <div className="svs-closing-host">
                  {namaTuanRumah} · {sekeluarga}
                </div>
              </footer>

              {/* Back to Section 2 */}
              <div className="svs-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("event")}
                  className="svs-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Detail Acara</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="svs-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection("event")}
              className={`svs-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
            >
              Acara &amp; Doa
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("family")}
              className={`svs-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
            >
              Keluarga &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
