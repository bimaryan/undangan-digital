"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { FallingJasminePetals } from "./FallingJasminePetals";
import {
  PendopoDateIconSvg,
  PendopoGununganDividerSvg,
  PendopoJogloCrownSvg,
  PendopoLocationIconSvg,
  PendopoTimeIconSvg,
  VellumBarakallahuBandSvg,
} from "./PendopoOrnamentsSvg";
import { PendopoSyukurGallery } from "./PendopoSyukurGallery";
import { PendopoSyukurOverlay, type PendopoOriginRect } from "./PendopoSyukurOverlay";
import "./pendopo-syukur.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7194 8201 36", name: "Bpk. H. Suryo Wibowo" },
  { id: "bca", type: "bank", label: "BCA", no: "5218 4409 73", name: "Ibu Hj. Ratna Dewi" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#D48E1F", "#5C3419", "#F9F4E8", "#3C6B42", "#A76D3B"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.30",
    title: "Penyambutan Tamu & Tilawah Al-Qur'an",
    desc: "Penyambutan keluarga, kerabat, dan tetangga di Pendopo dalam suasana teduh penuh keakraban.",
  },
  {
    time: "10.15",
    title: "Tausiyah & Doa Syukur Bersama",
    desc: "Memanjatkan puji syukur atas segala limpahan berkah, keselamatan, dan ketenteraman.",
  },
  {
    time: "11.30",
    title: "Pemotongan Tumpeng & Ramah Tamah",
    desc: "Santap siang hidangan syukuran bersama keluarga besar dan seluruh tamu undangan.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. H. Suryo Wibowo & Ibu Hj. Ratna Dewi",
    keterangan: "Tuan Rumah · Keluarga Besar\n(Pendopo Griya Asri, Indramayu)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Darmawan — Solo",
  "Keluarga Besar Ibu Hj. Hartini — Cirebon",
  "Ust. H. Miftahul Huda — Majelis Doa Griya Asri",
  "Segenap Kerabat, Tetangga & Sahabat",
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
    const parsed = new Date(`${clean}T10:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-12-27T10:00:00+07:00");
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

export default function PendopoSyukurTheme({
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
  const [doorsActive, setDoorsActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<PendopoOriginRect | null>(null);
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

  // Full 5-point Syukuran content fields (fleksibel untuk Rumah Baru, Aqiqah, Haji/Umrah, 7 Bulanan, dll.)
  const judulSampul = (dj.judul_sampul || "UNDANGAN SYUKURAN").trim();
  const labelAcara = (dj.label_acara || "Tasyakuran").replace(/:$/, "").trim();
  const namaUtama = (data?.nama_anak || "Tasyakuran Rumah Baru").trim();
  const namaTuanRumah = (
    data?.nama_orang_tua || "Keluarga Bpk. H. Suryo Wibowo & Ibu Hj. Ratna Dewi"
  ).trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();
  const catatanSyukuran = (dj.catatan_syukuran || "").trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Minggu").trim();
  const tanggalAcara = (dj.tanggal_acara || "27 Desember 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Pendopo Griya Asri, Indramayu").trim();
  const lokasi = (
    data?.lokasi ||
    "Pendopo Griya Asri Blok B2, Jl. Pahlawan No. 18, Indramayu"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Tausiyah & Do'a Syukur Bersama").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Pendopo Griya Asri Blok B2\nIndramayu, Jawa Barat"
  ).trim();
  const ayat = (
    data?.ayat?.trim() ||
    "Sesungguhnya jika kamu bersyukur, pasti Kami akan menambah (nikmat) kepadamu. (QS. Ibrahim: 7)"
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk turut memanjatkan do'a syukur bersama kami."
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
    dj.dresscode_note || "Busana Muslim / Batik Rapi · Royal Marigold, Sogan & Putih Melati"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/pendopo-syukur-editorial-cover.jpg?v=2";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "PENDOPO SYUKUR");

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
    if (previewMode || typeof window === "undefined") return;
    // Preload pixel-exact living Joglo facade, interior hall & door leaves for instant 60fps open
    const preloadUrls = [
      "/images/pendopo-living-facade.png",
      "/images/pendopo-living-interior.jpg",
      "/images/pendopo-living-door-left.png",
      "/images/pendopo-living-door-right.png",
    ];
    const imgs = preloadUrls.map((src) => {
      const img = new window.Image();
      img.src = src;
      return img;
    });
    return () => {
      imgs.length = 0;
    };
  }, [previewMode]);

  useEffect(() => {
    const timers = timerRefs.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleOpenPendopo = () => {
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
    setDoorsActive(true);
  };

  const handleDoorsPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleDoorsComplete = () => {
    setDoorsActive(false);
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
      : "Alunan Gamelan & Doa Syukur Teduh";

  return (
    <div className={`pds-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Cream Limestone, Batik Sogan, Royal Marigold Silk & Fresh Jasmine Flat-Lay */}
      <div className="pds-backdrop" aria-hidden="true" />

      {/* Gently Drifting Fresh White Jasmine Blossoms, Leaf Green Sprigs & Gold Sparkles */}
      <FallingJasminePetals density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Crisp HD Joglo Pendopo Solid Carved Teak Double Doors */}
      <PendopoSyukurOverlay
        active={doorsActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaUtama={namaUtama}
        namaTuanRumah={namaTuanRumah}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {/* Royal Marigold & Sogan Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`pds-gold-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: PENDOPO SYUKUR ROYAL MARIGOLD & WARM IVORY COVER
          (Zero VIP Pass — Blind-Emboss Batik Frame, Joglo Roofline Crown,
          Pointed Islamic-Nusantara Pendopo Arch, Frosted Vellum "Barakallahu
          Fiikum" Band + Interactive Gold Gunungan Wax Seal, Sogan Guest Plaque)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="pds-cover-stage">
          <section
            className={`pds-cover-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Syukuran Pendopo Syukur"
          >
            {/* Signature Left Stitched Tan-Leather Binding Spine (Authentic Syukuran Keepsake Folio) */}
            <div className="pds-leather-spine" aria-hidden="true" />

            <div className="pds-cover-card">
              {/* Top Royal Marigold & Sogan Location + Year Ribbon */}
              <div className="pds-cover-topbar">
                <span className="pds-loc-pill">
                  <span className="pds-loc-dot" aria-hidden="true" />
                  <span>{locationBadge}</span>
                </span>
                <span className="pds-year-pill">{eventYear}</span>
              </div>

              {/* Subtle Sculpted Javanese Joglo Roofline Crown */}
              <div className="pds-joglo-crown-wrap">
                <PendopoJogloCrownSvg className="pds-joglo-crown-svg" />
              </div>

              {/* Full-Width Sunlit Joglo Pendopo & Ronce Melati Arch Window */}
              <div
                ref={archViewportRef}
                className="pds-arch-viewport"
                onClick={handleOpenPendopo}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenPendopo();
                  }
                }}
                aria-label="Buka pintu Gebyok Pendopo Syukur"
              >
                <div className="pds-arch-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroDisplayPhoto}
                    alt={
                      coverPhoto
                        ? `Foto ${namaUtama}`
                        : "Pendopo Joglo, Ronce Melati & Tumpeng Syukur"
                    }
                    className="pds-arch-photo"
                    style={{ objectPosition: coverPhoto ? "center 24%" : "center 52%" }}
                  />
                  <div className="pds-arch-sheen" aria-hidden="true" />
                  <div className="pds-arch-kicker">{judulSampul}</div>
                </div>
              </div>

              {/* Frosted Vellum Belly Band: "Barakallahu Fiikum" + Clickable Gold Gunungan Seal */}
              <div className="pds-vellum-band">
                <div className="pds-vellum-art" aria-hidden="true">
                  <VellumBarakallahuBandSvg className="pds-vellum-svg" />
                </div>
                <button
                  type="button"
                  className={`pds-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenPendopo}
                  aria-label="Ketuk segel lilin Gunungan emas untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/pendopo-syukur-wax-seal.png"
                    alt="Segel Lilin Gunungan Emas"
                    className="pds-seal-img"
                  />
                </button>
              </div>

              {/* Warm Ivory Cotton Deckle-Edge Letter Content */}
              <div className="pds-cover-body">
                <h1 className="pds-cover-title">{namaUtama}</h1>
                <div className="pds-cover-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="pds-cover-note">{catatanSyukuran}</p>
                ) : null}

                <PendopoGununganDividerSvg className="pds-divider-svg" />

                <div className="pds-cover-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="pds-cover-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="pds-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* High-Contrast Warm Ivory & Sogan Batik Guest Plaque */}
                <div className="pds-guest-plaque" aria-label="Penerima Undangan">
                  <span className="pds-guest-kicker">KEPADA YTH. BAPAK / IBU / SAUDARA/I</span>
                  <strong className="pds-guest-name">{guestName}</strong>
                  <span className="pds-guest-note">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                {/* Royal Marigold & Sogan Entrance CTA Button */}
                <button
                  type="button"
                  className="pds-open-btn"
                  onClick={handleOpenPendopo}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Pintu Pendopo..." : "Masuk ke Pendopo Syukur"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="pds-cta-caption">
                  Ketuk pintu pendopo, segel Gunungan emas, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & DOA) & SECTION 3 (KELUARGA & RSVP)
           ================================================================ */
        <main className="pds-content-shell">
          {effectiveSection === "event" ? (
            <article
              className={`pds-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Detail Acara Syukuran Pendopo Syukur"
            >
              {/* Header Section 2 */}
              <header className="pds-sheet-head">
                <PendopoJogloCrownSvg className="pds-sheet-crown" />
                <span className="pds-sheet-arabic">بَارَكَ اللَّهُ فِيْكُمْ</span>
                <span className="pds-sheet-eyebrow">{judulSampul}</span>
                <p className="pds-sheet-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="pds-sheet-intro">
                  {kataPembuka ? (
                    kataPembuka
                  ) : (
                    <>
                      Dengan memanjatkan puji syukur ke hadirat Allah SWT atas segala limpahan
                      rahmat dan karunia-Nya, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri{" "}
                      <strong>{labelAcara.toLowerCase()}</strong> kami:
                    </>
                  )}
                </p>

                <h2 className="pds-sheet-title">{namaUtama}</h2>
                <div className="pds-sheet-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="pds-sheet-note-box">{catatanSyukuran}</p>
                ) : null}

                <PendopoGununganDividerSvg className="pds-divider-svg" />

                {/* Optional Acara Photo (Shown when user uploads foto_cover / foto_acara) */}
                {acaraPhoto ? (
                  <div className="pds-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaUtama} className="pds-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="pds-countdown" aria-label="Hitung mundur acara">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="pds-cd-box">
                        <strong className="pds-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="pds-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Acara + Interactive Calendar Card */}
              <section className="pds-section" aria-label="Waktu dan Lokasi Acara">
                <div className="pds-sec-head">
                  <span className="pds-sec-kicker">{tempatSingkat}</span>
                  <h3 className="pds-sec-title">Waktu &amp; Lokasi Acara</h3>
                </div>

                <div className="pds-event-grid">
                  <div className="pds-info-stack">
                    <div className="pds-info-card">
                      <div className="pds-info-icon">
                        <PendopoDateIconSvg className="pds-info-icon-svg" />
                      </div>
                      <div>
                        <span className="pds-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="pds-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="pds-info-card">
                      <div className="pds-info-icon">
                        <PendopoTimeIconSvg className="pds-info-icon-svg" />
                      </div>
                      <div>
                        <span className="pds-info-lbl">Waktu Pelaksanaan</span>
                        <strong className="pds-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="pds-info-card">
                      <div className="pds-info-icon">
                        <PendopoLocationIconSvg className="pds-info-icon-svg" />
                      </div>
                      <div>
                        <span className="pds-info-lbl">Tempat Acara</span>
                        <strong className="pds-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="pds-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="pds-cal-head">{calendarData.monthYear}</div>
                    <div className="pds-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="pds-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`pds-cal-cell${
                            day === calendarData.highlightDay ? " is-active" : ""
                          }${day === null ? " is-empty" : ""}`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Pills: Google Maps + Google Calendar */}
                <div className="pds-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="pds-btn-primary"
                  >
                    Buka Google Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="pds-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                </div>
              </section>

              {/* Optional Tausiyah / Pengisi Acara / Hiburan */}
              {showHiburan && hiburan ? (
                <section className="pds-section" aria-label="Tausiyah dan Pengisi Acara">
                  <div className="pds-highlight-box">
                    <span className="pds-sec-kicker">Rangkaian Syukuran</span>
                    <strong className="pds-highlight-title">{hiburan}</strong>
                  </div>
                </section>
              ) : null}

              {/* Optional Dresscode */}
              {showDresscode ? (
                <section className="pds-section" aria-label="Panduan Busana">
                  <div className="pds-sec-head">
                    <span className="pds-sec-kicker">Panduan Busana</span>
                    <h3 className="pds-sec-title">Dress Code</h3>
                  </div>
                  <div className="pds-dress-box">
                    <div className="pds-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="pds-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="pds-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Optional Rundown */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="pds-section" aria-label="Susunan Acara">
                  <div className="pds-sec-head">
                    <span className="pds-sec-kicker">Agenda</span>
                    <h3 className="pds-sec-title">Susunan Acara</h3>
                  </div>
                  <div className="pds-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="pds-tl-item">
                        <span className="pds-tl-time">{item.time}</span>
                        <div className="pds-tl-body">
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
                <section className="pds-section" aria-label="Ayat dan Doa Syukur">
                  <blockquote className="pds-quote-box">
                    <p>&ldquo;{ayat}&rdquo;</p>
                  </blockquote>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="pds-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("family")}
                  className="pds-nav-btn"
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
              className={`pds-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Keluarga, Dokumentasi, dan Konfirmasi Kehadiran"
            >
              <header className="pds-sheet-head">
                <span className="pds-sheet-eyebrow">KELUARGA &amp; SILATURAHMI</span>
                <h2 className="pds-sheet-title">Kami yang Berbahagia</h2>
                <PendopoGununganDividerSvg className="pds-divider-svg" />
              </header>

              {/* Tuan Rumah & Alamat */}
              <section className="pds-section">
                <div className="pds-hosts-grid">
                  {hostList.map((person, idx) => (
                    <div key={idx} className="pds-host-card">
                      <strong>{person.nama}</strong>
                      {person.keterangan ? (
                        <p className="pds-preline">{person.keterangan}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
                {alamatKeluarga ? (
                  <div className="pds-address-box">
                    <span className="pds-info-lbl">Alamat Kediaman</span>
                    <p className="pds-preline">{alamatKeluarga}</p>
                  </div>
                ) : null}
              </section>

              {/* Turut Mengundang */}
              {showTurutMengundang && turutList.length > 0 ? (
                <section className="pds-section" aria-label="Turut Mengundang">
                  <div className="pds-sec-head">
                    <span className="pds-sec-kicker">Kerabat &amp; Keluarga Besar</span>
                    <h3 className="pds-sec-title">Turut Mengundang</h3>
                  </div>
                  <ul className="pds-turut-list">
                    {turutList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Optional Dokumentasi / Galeri */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <PendopoSyukurGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Amplop Digital */}
              {showAmplop && accounts.length > 0 ? (
                <section className="pds-section" aria-label="Tanda Kasih">
                  <div className="pds-sec-head">
                    <span className="pds-sec-kicker">Tanda Kasih</span>
                    <h3 className="pds-sec-title">Amplop Digital</h3>
                  </div>
                  <div className="pds-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="pds-bank-card">
                          <span className="pds-bank-badge">{acc.label}</span>
                          <strong className="pds-bank-no">{acc.no}</strong>
                          <span className="pds-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="pds-copy-btn"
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
              <section className="pds-section" aria-label="Konfirmasi Kehadiran dan Doa">
                <div className="pds-sec-head">
                  <span className="pds-sec-kicker">Konfirmasi Kehadiran</span>
                  <h3 className="pds-sec-title">Doa &amp; RSVP</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="pds-rsvp-done" role="status">
                    <h4>Barakallahu Fiikum, Terima Kasih!</h4>
                    <p>
                      Konfirmasi kehadiran dan untaian doa Anda untuk{" "}
                      <strong>{namaUtama}</strong> telah kami terima.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="pds-rsvp-form">
                    <div className="pds-field">
                      <label htmlFor="pds-rsvp-name">Nama Bapak/Ibu/Saudara/i</label>
                      <input
                        id="pds-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="pds-field">
                      <span>Konfirmasi Kehadiran</span>
                      <div className="pds-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`pds-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`pds-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="pds-field">
                      <label htmlFor="pds-rsvp-msg">Ucapan &amp; Doa</label>
                      <textarea
                        id="pds-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan doa dan harapan baik untuk tuan rumah..."
                      />
                    </div>

                    {rsvpError ? <p className="pds-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="pds-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Ucapan & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="pds-closing">
                <p className="pds-closing-text">{footerText}</p>
                <div className="pds-closing-host">
                  {namaTuanRumah} · {sekeluarga}
                </div>
              </footer>

              {/* Back to Section 2 */}
              <div className="pds-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("event")}
                  className="pds-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Detail Acara</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="pds-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection("event")}
              className={`pds-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
            >
              Acara &amp; Doa
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("family")}
              className={`pds-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
            >
              Keluarga &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
