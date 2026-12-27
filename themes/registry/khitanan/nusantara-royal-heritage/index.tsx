"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingNusantaraRoyal } from "@/themes/shared/FallingNusantaraRoyal";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import {
  NusantaraDateIconSvg,
  NusantaraGununganDividerSvg,
  NusantaraLocationIconSvg,
  NusantaraTimeIconSvg,
  VellumKawungGununganBandSvg,
} from "./NusantaraOrnamentsSvg";
import { NusantaraPendopoOverlay } from "./NusantaraPendopoOverlay";
import { NusantaraRoyalGallery } from "./NusantaraRoyalGallery";
import "./nusantara-royal-heritage.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "2840 9912 34", name: "Bpk. Bagus Santoso" },
  { id: "bsi", type: "bank", label: "BSI", no: "7182 4401 29", name: "Ibu Ratna Dewi" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#184B41", "#5C3B24", "#B68D40", "#F6F1E7", "#8F6A29"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.00",
    title: "Penyambutan Tamu, Lantunan Gamelan & Doa Syukur",
    desc: "Penyambutan sanak saudara di Pendopo disertai pembacaan doa keselamatan dan shalawat bersama.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Sungkeman Ananda",
    desc: "Mohon doa restu agar ananda tumbuh menjadi putra yang sholeh, berbudi luhur, dan berbakti kepada orang tua.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Hidangan Nusantara & Foto Keluarga",
    desc: "Santap siang bersama keluarga besar serta sesi dokumentasi kenangan di pendopo.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. Bagus Santoso",
    keterangan: "Bin Bpk. R. H. Prawiro Kusumo, Alm. - Ibu Hj. Endang Sulastri\n(Dago, Bandung)",
  },
  {
    nama: "Ibu Ratna Dewi",
    keterangan: "Binti Bpk. Drs. H. Suryo Pranoto - Ibu Sri Wahyuni\n(Ciumbuleuit, Bandung)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. R. H. Prawiro Kusumo (Alm.) — Bandung",
  "Keluarga Besar Bpk. Drs. H. Suryo Pranoto — Yogyakarta",
  "KH. Ahmad Fauzi, M.Ag. — Pimpinan Majelis Taklim Al-Hikmah",
  "Segenap Kerabat, Sahabat & Rekan Kerja Keluarga",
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
  return new Date("2026-09-19T10:00:00+07:00");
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

export default function NusantaraRoyalHeritageTheme({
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
  const [doorsOrigin, setDoorsOrigin] = useState<{ x: number; y: number } | null>(null);
  const sealBtnRef = useRef<HTMLButtonElement | null>(null);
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

  // Khitanan Feature Flags (matches Biru Lavender mandatory + recommended defaults, plus optional features)
  // Required (Always ON): sampul, profil_utama, detail_acara, lokasi_maps, countdown, rsvp
  // Recommended (Default ON, toggleable): turut_mengundang, hiburan, amplop, musik
  // Optional (Default OFF, toggleable): galeri, rundown, dresscode
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);

  const showTurutMengundang = isOn("turut_mengundang", true);
  const showHiburan = isOn("hiburan", true);
  const showAmplop = isOn("amplop", true);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;
  const showGallery = isOn("galeri", false);
  const showRundown = isOn("rundown", false);
  const showDresscode = isOn("dresscode", false);

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "khitanan") as CategoryId;
  const layoutId =
    dj.layout_id === "galeri" || dj.layout_id === "editorial" ? dj.layout_id : "ringkas";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Content fields matching Khitanan standard
  const judulSampul = (dj.judul_sampul || "WALIMATUL KHITAN").trim();
  const labelAcara = (dj.label_acara || "Walimatul Khitan").replace(/:$/, "").trim();
  const namaAnak = (data?.nama_anak || "Raden Arya Pratama").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. Bagus Santoso & Ibu Ratna Dewi").trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Pendopo Agung Heritage, Bandung").trim();
  const lokasi = (
    data?.lokasi || "Pendopo Agung Heritage, Jl. Braga No. 28, Kota Bandung"
  ).trim();
  const dynamicRegion = extractLocationRegion(dj.tempat_singkat, data?.lokasi, "PENDOPO KERATON");
  const eventYear = eventDateObj.getFullYear();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Gamelan Klasik Nusantara & Hadroh Syukuran").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Ir. H. Juanda No. 42, Dago\nKota Bandung, Jawa Barat"
  ).trim();
  const ayat = (
    data?.ayat?.trim() ||
    "Ya Tuhanku, anugerahkanlah kepadaku dari sisi-Mu seorang anak yang baik (sholeh). Sesungguhnya Engkau Maha Pendengar do'a. (QS. Ali Imran: 38)"
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan do'a restu kepada putra kami."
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

  const dresscodeNote = (dj.dresscode_note || "Batik, Kebaya & Nusantara Smart Attire").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  // Optional child portrait photo uploaded by admin/host
  const coverChildPhoto = (data?.foto_cover || "").trim();
  const coverPhotoSrc = coverChildPhoto || "/images/nusantara-royal-editorial-cover.jpg";
  const hasCustomCover = Boolean(coverChildPhoto);
  const childPhoto = (data?.foto_acara || data?.foto_cover || "").trim();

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

  const handleOpenPendopo = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    if (sealBtnRef.current) {
      const rect = sealBtnRef.current.getBoundingClientRect();
      setDoorsOrigin({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    } else {
      setDoorsOrigin(null);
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
      text: `${labelAcara} ${namaAnak}`,
      dates: `${startIso}/${endIso}`,
      location: lokasi,
      details: `${labelAcara} ${namaAnak}, Putra dari ${namaOrangTua}`,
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
      : "Gamelan & Sholawat Nusantara";

  return (
    <div className={`nrh-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Carved Javanese Teak Wood & Emerald-Gold Songket Flat-Lay Backdrop (Zero VIP Pass) */}
      <div className="nrh-backdrop" aria-hidden="true" />

      {/* Gently Drifting Melati Blossoms, Emerald Leaves & Antique-Gold Shimmer */}
      <FallingNusantaraRoyal />

      {/* 60–120fps Royal Emerald Jade & Carved Teak Pendopo Doors Opening Engine */}
      <NusantaraPendopoOverlay
        active={doorsActive}
        origin={doorsOrigin}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {/* 60fps Royal Emerald & Antique-Gold Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`nrh-songket-veil${veilActive ? " is-sweeping" : ""}`}
        aria-hidden="true"
      />

      {/* Music Player (Default ON for Khitanan when audio URL is set, toggleable) */}
      {showMusik && musicSrc && effectiveIsOpen && !previewMode ? (
        <MusicPlayer
          src={musicSrc}
          title={musicTitle}
          startTime={dj.musik_start}
          endTime={dj.musik_end}
        />
      ) : null}

      {/* ================================================================
          SECTION 1: ROYAL EMERALD SONGKET & CARVED PENDOPO PRASASTI COVER
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="nrh-cover-stage">
          <div className={`nrh-pavilion-wrap${isOpening ? " is-opening" : ""}`}>
            <article
              className="nrh-pavilion-card"
              aria-label="Sampul Undangan Khitanan Nusantara Royal Heritage"
            >
              {/* Top Carved Sogan & Antique-Gold Keraton Cornice Bar */}
              <header className="nrh-pavilion-topbar">
                <span className="nrh-pavilion-pill">❖ {dynamicRegion}</span>
                <span className="nrh-pavilion-year">{eventYear} · KERATON</span>
              </header>

              {/* Sculpted Stepped Javanese Pendopo Pavilion Photo Stage */}
              <div
                className="nrh-pendopo-stage"
                onClick={handleOpenPendopo}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenPendopo();
                  }
                }}
                aria-label="Ketuk panggung Pendopo Keraton untuk membuka undangan"
              >
                <div className="nrh-pendopo-bezel">
                  <div className="nrh-pendopo-window">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverPhotoSrc}
                      alt={
                        hasCustomCover
                          ? `Potret ${namaAnak}`
                          : "Pendopo Kayu Jati, Gunungan Emas & Ronce Melati Nusantara Royal Heritage"
                      }
                      className="nrh-pendopo-photo"
                      style={hasCustomCover ? { objectPosition: "center 22%" } : undefined}
                    />
                    <div className="nrh-pendopo-sheen" aria-hidden="true" />
                  </div>
                </div>
              </div>

              {/* Split Frosted Vellum Kawung Sash + Interactive Antique-Gold Gunungan Wax Seal */}
              <div className="nrh-pavilion-sash-wrap">
                <div className="nrh-vellum-half is-left" aria-hidden="true">
                  <VellumKawungGununganBandSvg className="nrh-card-vellum-svg" />
                </div>
                <div className="nrh-vellum-half is-right" aria-hidden="true">
                  <VellumKawungGununganBandSvg className="nrh-card-vellum-svg" />
                </div>
                <button
                  ref={sealBtnRef}
                  type="button"
                  className={`nrh-arch-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenPendopo}
                  aria-label="Ketuk segel lilin gunungan emas untuk membuka pintu pendopo"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/nusantara-royal-wax-seal.png?v=2"
                    alt="Segel Lilin Gunungan Emas Antik"
                    className="nrh-arch-seal-img"
                  />
                </button>
              </div>

              {/* Overlapping Parchment-Ivory & Antique-Gold Royal Keraton Prasasti Cartouche */}
              <section
                className="nrh-prasasti-plaque"
                aria-label="Informasi Utama Walimatul Khitan Nusantara Royal Heritage"
              >
                <div className="nrh-prasasti-kicker">{labelAcara}</div>
                <h1 className="nrh-prasasti-title">{namaAnak}</h1>
                <div className="nrh-prasasti-parents">Putra dari {namaOrangTua}</div>
                <NusantaraGununganDividerSvg className="nrh-prasasti-divider" />
                <div className="nrh-prasasti-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="nrh-prasasti-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="nrh-prasasti-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* Guest Greeting Box */}
                <div className="nrh-prasasti-guest">
                  <span className="nrh-guest-kicker">Kepada Yth. Bapak / Ibu / Saudara/i</span>
                  <span className="nrh-guest-name">{guestName}</span>
                  <span className="nrh-guest-note">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                <button
                  type="button"
                  className="nrh-pavilion-open-btn"
                  onClick={handleOpenPendopo}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Pintu Pendopo..." : "Buka Pintu Pendopo"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="nrh-pavilion-hint">
                  Ketuk segel gunungan emas atau tombol di atas untuk membuka undangan khitanan
                </span>
              </section>
            </article>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & PROFIL) & SECTION 3 (KELUARGA, AMPLOP & RSVP)
           ================================================================ */
        <main className="nrh-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`nrh-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Hero Welcome Header — Profil Ananda & Doa Pembuka (Required) */}
              <header className="nrh-hero-banner">
                <div className="nrh-hero-arch-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={childPhoto || "/images/nusantara-royal-editorial-cover.jpg"}
                    alt={childPhoto ? `Potret ${namaAnak}` : "Pendopo Kayu Jati & Gunungan Emas"}
                    className="nrh-hero-arch-img"
                    style={childPhoto ? { objectPosition: "center 22%" } : undefined}
                  />
                </div>
                <span className="nrh-kicker">{judulSampul}</span>
                <p className="nrh-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="nrh-opening-copy">
                  Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan{" "}
                  <strong>{labelAcara.toLowerCase()}</strong> putra kami tercinta:
                </p>

                <h1 className="nrh-hero-title">{namaAnak}</h1>
                <div className="nrh-hero-parents">Putra dari {namaOrangTua}</div>
                <NusantaraGununganDividerSvg className="nrh-deco-divider" />

                {/* Hitung Mundur Menuju Hari Acara (Required) */}
                <div className="nrh-countdown-grid" aria-label="Hitung mundur hari acara">
                  <div className="nrh-countdown-box">
                    <span className="nrh-countdown-num">{countdown.days}</span>
                    <span className="nrh-countdown-lbl">Hari</span>
                  </div>
                  <div className="nrh-countdown-box">
                    <span className="nrh-countdown-num">{countdown.hours}</span>
                    <span className="nrh-countdown-lbl">Jam</span>
                  </div>
                  <div className="nrh-countdown-box">
                    <span className="nrh-countdown-num">{countdown.mins}</span>
                    <span className="nrh-countdown-lbl">Menit</span>
                  </div>
                  <div className="nrh-countdown-box">
                    <span className="nrh-countdown-num">{countdown.secs}</span>
                    <span className="nrh-countdown-lbl">Detik</span>
                  </div>
                </div>
              </header>

              {/* Detail Acara & Lokasi (Required — format lengkap Khitanan) */}
              <section className="nrh-block">
                <div className="nrh-section-head">
                  <span className="nrh-kicker">{tempatSingkat}</span>
                  <h2 className="nrh-section-title">Waktu &amp; Lokasi Acara</h2>
                  <NusantaraGununganDividerSvg className="nrh-deco-divider" />
                </div>

                <div className="nrh-event-grid">
                  <div className="nrh-info-list">
                    <div className="nrh-info-row">
                      <span className="nrh-info-dot" aria-hidden="true">
                        <NusantaraDateIconSvg className="nrh-info-svg" />
                      </span>
                      <div>
                        <span className="nrh-info-label">Hari &amp; Tanggal</span>
                        <span className="nrh-info-val">
                          {hariAcara}, {tanggalAcara}
                        </span>
                      </div>
                    </div>
                    <div className="nrh-info-row">
                      <span className="nrh-info-dot" aria-hidden="true">
                        <NusantaraTimeIconSvg className="nrh-info-svg" />
                      </span>
                      <div>
                        <span className="nrh-info-label">Waktu Pelaksanaan</span>
                        <span className="nrh-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="nrh-info-row">
                      <span className="nrh-info-dot" aria-hidden="true">
                        <NusantaraLocationIconSvg className="nrh-info-svg" />
                      </span>
                      <div>
                        <span className="nrh-info-label">Tempat Acara</span>
                        <span className="nrh-info-val">{lokasi}</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="nrh-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="nrh-cal-month">{calendarData.monthYear}</div>
                    <div className="nrh-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="nrh-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`nrh-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="nrh-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="nrh-btn-primary"
                  >
                    <span>Lihat Lokasi di Google Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="nrh-btn-secondary"
                  >
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {/* INFO HIBURAN (Recommended Default ON) */}
              {showHiburan && hiburan ? (
                <section className="nrh-block nrh-hiburan-box">
                  <span className="nrh-kicker">Hiburan Acara</span>
                  <div className="nrh-hiburan-name">&ldquo; {hiburan} &rdquo;</div>
                </section>
              ) : null}

              {/* GALERI FOTO ANANDA & KELUARGA (Optional — tampil otomatis bila aktif) */}
              {showGallery ? (
                <NusantaraRoyalGallery
                  spec={gridSpec}
                  items={galleryItems}
                  previewMode={previewMode}
                />
              ) : null}

              {/* RUNDOWN / SUSUNAN ACARA (Optional — tampil otomatis bila aktif) */}
              {showRundown ? (
                <section className="nrh-block">
                  <div className="nrh-section-head">
                    <span className="nrh-kicker">Rangkaian Acara</span>
                    <h2 className="nrh-section-title">Susunan Acara</h2>
                    <NusantaraGununganDividerSvg className="nrh-deco-divider" />
                  </div>
                  <div className="nrh-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="nrh-rundown-item">
                        {item.time ? <span className="nrh-rundown-time">{item.time} WIB</span> : null}
                        <div className="nrh-rundown-title">{item.title}</div>
                        {item.desc ? <p className="nrh-rundown-desc">{item.desc}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* DRESSCODE TAMU (Optional — tampil otomatis bila aktif) */}
              {showDresscode ? (
                <section className="nrh-block">
                  <div className="nrh-section-head">
                    <span className="nrh-kicker">Nuansa Busana Tamu</span>
                    <h2 className="nrh-section-title">Dresscode</h2>
                    <NusantaraGununganDividerSvg className="nrh-deco-divider" />
                  </div>
                  <div className="nrh-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="nrh-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="nrh-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* Penutup Salam & Kami yang Berbahagia (Required) */}
              <section className="nrh-block nrh-hosts-closing">
                <p className="nrh-honor-copy">{footerText}</p>
                <p className="nrh-salam" style={{ marginTop: 10 }}>
                  Wassalamu&apos;alaikum Wr. Wb.
                </p>
                <div className="nrh-hosts-grid">
                  {hostList.map((host, idx) => (
                    <div key={idx} className="nrh-host-card">
                      <strong className="nrh-host-name">{host.nama}</strong>
                      {host.keterangan ? (
                        <span className="nrh-host-desc">{host.keterangan}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="nrh-sekeluarga">{sekeluarga}</div>
              </section>

              <div className="nrh-nav-row">
                <button
                  type="button"
                  className="nrh-nav-btn"
                  onClick={() => handleSwitchSection("family")}
                >
                  <span>Keluarga, Doa &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: KELUARGA, TURUT MENGUNDANG, AYAT, AMPLOP & RSVP
               ============================================================ */
            <article
              key="section-family"
              className={`nrh-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Keluarga & Turut Mengundang + Kutipan Ayat / Doa */}
              <section className="nrh-block" style={{ marginTop: 0 }}>
                <div className="nrh-section-head">
                  <span className="nrh-kicker">Keluarga Besar &amp; Doa Restu</span>
                  <h2 className="nrh-section-title">
                    {showTurutMengundang ? "Turut Mengundang & Keluarga" : "Kami yang Berbahagia"}
                  </h2>
                  <NusantaraGununganDividerSvg className="nrh-deco-divider" />
                </div>

                <div className={`nrh-family-cols${showTurutMengundang ? "" : " is-single"}`}>
                  {showTurutMengundang ? (
                    <div className="nrh-turut-card">
                      <h3 className="nrh-sub-heading">Turut Mengundang</h3>
                      <ol className="nrh-turut-ol">
                        {turutList.map((item, idx) => (
                          <li key={idx}>
                            {item.startsWith(`${idx + 1}.`) ? item : `${idx + 1}. ${item}`}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}

                  <div className="nrh-berbahagia-card">
                    <h3 className="nrh-sub-heading">Kami yang Berbahagia</h3>
                    <div className="nrh-berbahagia-list">
                      {hostList.map((host, idx) => (
                        <div key={idx} className="nrh-berbahagia-item">
                          <strong>{host.nama}</strong>
                          {host.keterangan ? <p>{host.keterangan}</p> : null}
                        </div>
                      ))}
                    </div>
                    <div className="nrh-family-rule" />
                    <p className="nrh-family-address">{alamatKeluarga}</p>
                  </div>
                </div>

                <blockquote className="nrh-verse">&ldquo; {ayat} &rdquo;</blockquote>
              </section>

              {/* Amplop Digital (Recommended Default ON, toggleable) */}
              {showAmplop ? (
                <section className="nrh-block">
                  <div className="nrh-section-head">
                    <span className="nrh-kicker">Tanda Kasih &amp; Doa</span>
                    <h2 className="nrh-section-title">Amplop Digital</h2>
                    <NusantaraGununganDividerSvg className="nrh-deco-divider" />
                  </div>
                  <div className="nrh-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="nrh-account-card">
                          <div>
                            <div className="nrh-account-bank">{acc.label}</div>
                            <div className="nrh-account-no">{acc.no}</div>
                            <div className="nrh-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`nrh-copy-btn${isCopied ? " is-copied" : ""}`}
                            onClick={() => handleCopy(accKey, acc.no)}
                          >
                            {isCopied ? "Tersalin ✓" : "Salin"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* RSVP & Ucapan Doa (Required) */}
              <section className="nrh-rsvp-section">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/nusantara-royal-wax-seal.png?v=2"
                  alt="Segel Lilin Gunungan Emas Antik"
                  className="nrh-rsvp-seal"
                />
                <div className="nrh-section-head">
                  <span className="nrh-kicker">Doa &amp; Konfirmasi Kehadiran</span>
                  <h2 className="nrh-section-title">RSVP &amp; Ucapan Doa</h2>
                  <NusantaraGununganDividerSvg className="nrh-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="nrh-rsvp-done">
                    <h4>Jazakumullahu Khairan, {rsvpName || guestName}</h4>
                    <p>
                      Terima kasih atas konfirmasi kehadiran serta untaian doa restu yang tulus untuk{" "}
                      <strong>{namaAnak}</strong>. Semoga Allah SWT membalas segala kebaikan Anda.
                    </p>
                  </div>
                ) : (
                  <form className="nrh-form" onSubmit={handleRsvpSubmit}>
                    <div className="nrh-field">
                      <label htmlFor="nrh-rsvp-name" className="nrh-field-label">
                        Nama Lengkap
                      </label>
                      <input
                        id="nrh-rsvp-name"
                        type="text"
                        className="nrh-input"
                        placeholder="Tuliskan nama lengkap Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="nrh-field">
                      <span className="nrh-field-label">Konfirmasi Kehadiran</span>
                      <div className="nrh-attend-row">
                        <button
                          type="button"
                          className={`nrh-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          className={`nrh-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="nrh-field">
                      <label htmlFor="nrh-rsvp-msg" className="nrh-field-label">
                        Ucapan &amp; Doa untuk {namaAnak.split(" ")[0] || "Ananda"}
                      </label>
                      <textarea
                        id="nrh-rsvp-msg"
                        rows={3}
                        className="nrh-textarea"
                        placeholder={`Tuliskan ucapan dan doa terbaik untuk ${namaAnak}...`}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                      />
                    </div>

                    {rsvpError ? (
                      <p style={{ color: "#991b1b", fontSize: "0.78rem", fontWeight: 600 }}>
                        {rsvpError}
                      </p>
                    ) : null}

                    <button
                      type="submit"
                      className="nrh-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Doa & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="nrh-nav-row">
                <button
                  type="button"
                  className="nrh-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Acara &amp; Profil</span>
                </button>
              </div>

              <footer className="nrh-closing">
                <p className="nrh-closing-text">
                  Terima kasih atas do&apos;a restu Bapak/Ibu/Saudara/i
                </p>
                <div className="nrh-closing-host">
                  {namaOrangTua} · {sekeluarga}
                </div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="nrh-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`nrh-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Acara &amp; Profil
            </button>
            <button
              type="button"
              className={`nrh-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("family")}
            >
              Keluarga &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
