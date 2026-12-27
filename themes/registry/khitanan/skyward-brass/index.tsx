"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingSkywardBrass } from "@/themes/shared/FallingSkywardBrass";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { SkywardBrassGallery } from "./SkywardBrassGallery";
import { SkywardCompassOverlay } from "./SkywardCompassOverlay";
import {
  SkywardCompassDividerSvg,
  SkywardDateIconSvg,
  SkywardLocationIconSvg,
  SkywardTimeIconSvg,
  VellumBiplaneCompassBandSvg,
} from "./SkywardOrnamentsSvg";
import "./skyward-brass.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "5210 8842 19", name: "Bpk. Dimas Pratama" },
  { id: "bsi", type: "bank", label: "BSI", no: "7194 3305 62", name: "Ibu Clara Wijaya" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#547189", "#8A5A3B", "#B0853B", "#F7F3EA", "#C9B99B"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.00",
    title: "Boarding Tamu, Pembacaan Ayat Suci & Doa Syukur",
    desc: "Penyambutan sanak saudara dan kerabat di pavilion disertai lantunan doa keselamatan.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Doa Restu Keluarga",
    desc: "Memohon keberkahan agar ananda tumbuh menjadi putra yang sholeh, tangguh, dan berakhlak mulia.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Hiburan & Dokumentasi Keluarga",
    desc: "Santap siang bersama keluarga besar serta sesi foto kenangan bersama ananda.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. Dimas Pratama",
    keterangan: "Bin Bpk. H. Santoso Pradipta, Alm. - Ibu Hj. Kartini\n(Kemang, Jakarta Selatan)",
  },
  {
    nama: "Ibu Clara Wijaya",
    keterangan: "Binti Bpk. Ir. Hendro Wijaya - Ibu Melati Kusuma\n(Pondok Indah, Jakarta Selatan)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Santoso Pradipta (Alm.) — Jakarta",
  "Keluarga Besar Bpk. Ir. Hendro Wijaya — Surabaya",
  "Ust. H. Luthfi Hakim, Lc. — Pimpinan Majelis Syukur",
  "Segenap Sahabat & Rekan Kerja Keluarga",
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

export default function SkywardBrassTheme({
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
  const cockpitRef = useRef<HTMLDivElement | null>(null);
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
  const namaAnak = (data?.nama_anak || "Kaisar Alvaro Pradipta").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. Dimas Pratama & Ibu Clara Wijaya").trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "The Hangar Garden Pavilion, Jakarta").trim();
  const lokasi = (
    data?.lokasi || "The Hangar Garden Pavilion, Jl. Kemang Raya No. 45, Jakarta Selatan"
  ).trim();
  const dynamicRegion = extractLocationRegion(dj.tempat_singkat, data?.lokasi, "SKYWARD");
  const mapsCoords = extractCoordsFromMapsUrl(data?.maps_url);
  const eventYear = eventDateObj.getFullYear();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Acoustic Classic & Hadroh Syukuran").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Kemang Raya No. 45, Kemang\nJakarta Selatan"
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

  const dresscodeNote = (dj.dresscode_note || "Sky Blue, Khaki & Smart Casual").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverChildPhoto = (data?.foto_cover || "").trim();
  const coverPhotoSrc = coverChildPhoto || "/images/skyward-brass-editorial-cover.jpg";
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

  const handleOpenExpedition = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    const targetEl = cockpitRef.current ?? sealBtnRef.current;
    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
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
      : "Skyward Acoustic & Sholawat";

  return (
    <div className={`swb-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Vintage Cognac Trunk Leather & Sky Slate Linen Flat-Lay Backdrop (Zero VIP Pass) */}
      <div className="swb-backdrop" aria-hidden="true" />

      {/* Gently Drifting Compass Stars & Paper Cloud Wisps */}
      <FallingSkywardBrass />

      {/* 60–120fps Sky Slate Aviation Chart Folios & Rotating Brass Compass Opening Engine */}
      <SkywardCompassOverlay
        active={doorsActive}
        origin={doorsOrigin}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {/* 60fps Sky Slate & Antique Brass Horizon Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`swb-horizon-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: COGNAC-LEATHER AVIATOR CASE & PERFORATED BOARDING PASS COVER
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="swb-cover-stage">
          <div className={`swb-boarding-wrap${isOpening ? " is-opening" : ""}`}>
            <article
              className="swb-leather-case"
              aria-label="Sampul Undangan Khitanan Skyward & Brass"
            >
              {/* Brass Corner Rivets */}
              <span className="swb-rivet is-tl" aria-hidden="true" />
              <span className="swb-rivet is-tr" aria-hidden="true" />
              <span className="swb-rivet is-bl" aria-hidden="true" />
              <span className="swb-rivet is-br" aria-hidden="true" />

              {/* Inner Perforated Parchment Aviation Boarding Pass */}
              <div className="swb-pass-sheet">
                {/* Top Dynamic Route & Flight Index Strip */}
                <header className="swb-pass-topbar">
                  <span className="swb-pass-route">✈ {dynamicRegion}</span>
                  <span className="swb-pass-coords">{mapsCoords || `FLIGHT ${eventYear}`}</span>
                </header>

                {/* Wide Brass-Riveted Cockpit Horizon Viewport */}
                <div
                  ref={cockpitRef}
                  className={`swb-cockpit-viewport${isOpening ? " is-igniting" : ""}`}
                  onClick={handleOpenExpedition}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleOpenExpedition();
                    }
                  }}
                  aria-label="Ketuk jendela penerbangan Skyward & Brass untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverPhotoSrc}
                    alt={
                      hasCustomCover
                        ? `Potret ${namaAnak}`
                        : "Pesawat Baling-Baling Klasik & Awan Skyward & Brass"
                    }
                    className="swb-cockpit-photo"
                    style={hasCustomCover ? { objectPosition: "center 22%" } : undefined}
                  />
                  <div className="swb-sky-sheen" aria-hidden="true" />
                  <span className="swb-cockpit-tag">{judulSampul}</span>
                </div>

                {/* Authentic Perforated Boarding-Pass Tear Line + Vellum Sash + Compass Wax Seal */}
                <div className="swb-pass-tear-row">
                  <span className="swb-notch is-left" aria-hidden="true" />
                  <span className="swb-notch is-right" aria-hidden="true" />
                  <div className="swb-tear-vellum" aria-hidden="true">
                    <VellumBiplaneCompassBandSvg className="swb-tear-vellum-svg" />
                  </div>
                  <button
                    ref={sealBtnRef}
                    type="button"
                    className={`swb-pass-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenExpedition}
                    aria-label="Ketuk segel lilin kompas kuningan untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/skyward-brass-wax-seal.png"
                      alt="Segel Lilin Kompas Kuningan Antik"
                      className="swb-pass-seal-img"
                    />
                  </button>
                </div>

                {/* Flight Manifest Identity & Passenger Stub */}
                <section className="swb-pass-body" aria-label="Detail Penerbangan Walimatul Khitan">
                  <div className="swb-pass-kicker">{labelAcara}</div>
                  <h1 className="swb-pass-title">{namaAnak}</h1>
                  <div className="swb-pass-parents">Putra dari {namaOrangTua}</div>
                  <SkywardCompassDividerSvg className="swb-pass-divider" />

                  <div className="swb-pass-manifest-grid">
                    <div>
                      <span className="swb-manifest-lbl">TANGGAL &amp; WAKTU</span>
                      <strong className="swb-manifest-val">
                        {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                      </strong>
                    </div>
                    <div>
                      <span className="swb-manifest-lbl">TUJUAN / LOKASI</span>
                      <strong className="swb-manifest-val">{tempatSingkat}</strong>
                    </div>
                  </div>
                  {showDresscode ? (
                    <div className="swb-pass-dress">Dress Code: {dresscodeNote}</div>
                  ) : null}

                  {/* High-Contrast Passenger Boarding Box */}
                  <div className="swb-pass-guest">
                    <span className="swb-pass-guest-kicker">
                      PASSENGER · KEPADA YTH. BAPAK / IBU / SAUDARA/I
                    </span>
                    <strong className="swb-pass-guest-name">{guestName}</strong>
                    <span className="swb-pass-guest-note">
                      Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                    </span>
                  </div>

                  <button
                    type="button"
                    className="swb-pass-open-btn"
                    onClick={handleOpenExpedition}
                    disabled={isOpening}
                  >
                    <span>{isOpening ? "Pesawat Lepas Landas..." : "Buka Flight Plan"}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <span className="swb-pass-hint">
                    Ketuk segel kompas kuningan atau tombol di atas untuk membuka undangan khitanan
                  </span>
                </section>
              </div>
            </article>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & PROFIL) & SECTION 3 (KELUARGA, AMPLOP & RSVP)
           ================================================================ */
        <main className="swb-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`swb-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Hero Welcome Header — Profil Ananda & Doa Pembuka (Required) */}
              <header className="swb-hero-banner">
                <div className="swb-hero-arch-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={childPhoto || "/images/skyward-brass-editorial-cover.jpg"}
                    alt={childPhoto ? `Potret ${namaAnak}` : "Pesawat Baling-Baling Klasik & Awan"}
                    className="swb-hero-arch-img"
                    style={childPhoto ? { objectPosition: "center 22%" } : undefined}
                  />
                </div>
                <span className="swb-kicker">{judulSampul}</span>
                <p className="swb-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="swb-opening-copy">
                  Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan{" "}
                  <strong>{labelAcara.toLowerCase()}</strong> putra kami tercinta:
                </p>

                <h1 className="swb-hero-title">{namaAnak}</h1>
                <div className="swb-hero-parents">Putra dari {namaOrangTua}</div>
                <SkywardCompassDividerSvg className="swb-deco-divider" />

                {/* Hitung Mundur Menuju Hari Acara (Required) */}
                <div className="swb-countdown-grid" aria-label="Hitung mundur hari acara">
                  <div className="swb-countdown-box">
                    <span className="swb-countdown-num">{countdown.days}</span>
                    <span className="swb-countdown-lbl">Hari</span>
                  </div>
                  <div className="swb-countdown-box">
                    <span className="swb-countdown-num">{countdown.hours}</span>
                    <span className="swb-countdown-lbl">Jam</span>
                  </div>
                  <div className="swb-countdown-box">
                    <span className="swb-countdown-num">{countdown.mins}</span>
                    <span className="swb-countdown-lbl">Menit</span>
                  </div>
                  <div className="swb-countdown-box">
                    <span className="swb-countdown-num">{countdown.secs}</span>
                    <span className="swb-countdown-lbl">Detik</span>
                  </div>
                </div>
              </header>

              {/* Detail Acara & Lokasi (Required — format lengkap Khitanan) */}
              <section className="swb-block">
                <div className="swb-section-head">
                  <span className="swb-kicker">{tempatSingkat}</span>
                  <h2 className="swb-section-title">Waktu &amp; Lokasi Acara</h2>
                  <SkywardCompassDividerSvg className="swb-deco-divider" />
                </div>

                <div className="swb-event-grid">
                  <div className="swb-info-list">
                    <div className="swb-info-row">
                      <span className="swb-info-dot" aria-hidden="true">
                        <SkywardDateIconSvg className="swb-info-svg" />
                      </span>
                      <div>
                        <span className="swb-info-label">Hari &amp; Tanggal</span>
                        <span className="swb-info-val">
                          {hariAcara}, {tanggalAcara}
                        </span>
                      </div>
                    </div>
                    <div className="swb-info-row">
                      <span className="swb-info-dot" aria-hidden="true">
                        <SkywardTimeIconSvg className="swb-info-svg" />
                      </span>
                      <div>
                        <span className="swb-info-label">Waktu Pelaksanaan</span>
                        <span className="swb-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="swb-info-row">
                      <span className="swb-info-dot" aria-hidden="true">
                        <SkywardLocationIconSvg className="swb-info-svg" />
                      </span>
                      <div>
                        <span className="swb-info-label">Tempat Acara</span>
                        <span className="swb-info-val">{lokasi}</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="swb-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="swb-cal-month">{calendarData.monthYear}</div>
                    <div className="swb-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="swb-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`swb-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="swb-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="swb-btn-primary"
                  >
                    <span>Lihat Lokasi di Google Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="swb-btn-secondary"
                  >
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {/* INFO HIBURAN (Recommended Default ON) */}
              {showHiburan && hiburan ? (
                <section className="swb-block swb-hiburan-box">
                  <span className="swb-kicker">Hiburan Acara</span>
                  <div className="swb-hiburan-name">&ldquo; {hiburan} &rdquo;</div>
                </section>
              ) : null}

              {/* GALERI FOTO ANANDA & KELUARGA (Optional — tampil otomatis bila aktif) */}
              {showGallery ? (
                <SkywardBrassGallery
                  spec={gridSpec}
                  items={galleryItems}
                  previewMode={previewMode}
                />
              ) : null}

              {/* RUNDOWN / FLIGHT PLAN ACARA (Optional — tampil otomatis bila aktif) */}
              {showRundown ? (
                <section className="swb-block">
                  <div className="swb-section-head">
                    <span className="swb-kicker">Flight Plan · Rangkaian Acara</span>
                    <h2 className="swb-section-title">Susunan Acara</h2>
                    <SkywardCompassDividerSvg className="swb-deco-divider" />
                  </div>
                  <div className="swb-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="swb-rundown-item">
                        {item.time ? <span className="swb-rundown-time">{item.time} WIB</span> : null}
                        <div className="swb-rundown-title">{item.title}</div>
                        {item.desc ? <p className="swb-rundown-desc">{item.desc}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* DRESSCODE TAMU (Optional — tampil otomatis bila aktif) */}
              {showDresscode ? (
                <section className="swb-block">
                  <div className="swb-section-head">
                    <span className="swb-kicker">Nuansa Busana Tamu</span>
                    <h2 className="swb-section-title">Dresscode</h2>
                    <SkywardCompassDividerSvg className="swb-deco-divider" />
                  </div>
                  <div className="swb-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="swb-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="swb-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* Penutup Salam & Kami yang Berbahagia (Required) */}
              <section className="swb-block swb-hosts-closing">
                <p className="swb-honor-copy">{footerText}</p>
                <p className="swb-salam" style={{ marginTop: 10 }}>
                  Wassalamu&apos;alaikum Wr. Wb.
                </p>
                <div className="swb-hosts-grid">
                  {hostList.map((host, idx) => (
                    <div key={idx} className="swb-host-card">
                      <strong className="swb-host-name">{host.nama}</strong>
                      {host.keterangan ? (
                        <span className="swb-host-desc">{host.keterangan}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="swb-sekeluarga">{sekeluarga}</div>
              </section>

              <div className="swb-nav-row">
                <button
                  type="button"
                  className="swb-nav-btn"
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
              className={`swb-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Keluarga & Turut Mengundang + Kutipan Ayat / Doa */}
              <section className="swb-block" style={{ marginTop: 0 }}>
                <div className="swb-section-head">
                  <span className="swb-kicker">Keluarga Besar &amp; Doa Restu</span>
                  <h2 className="swb-section-title">
                    {showTurutMengundang ? "Turut Mengundang & Keluarga" : "Kami yang Berbahagia"}
                  </h2>
                  <SkywardCompassDividerSvg className="swb-deco-divider" />
                </div>

                <div className={`swb-family-cols${showTurutMengundang ? "" : " is-single"}`}>
                  {showTurutMengundang ? (
                    <div className="swb-turut-card">
                      <h3 className="swb-sub-heading">Turut Mengundang</h3>
                      <ol className="swb-turut-ol">
                        {turutList.map((item, idx) => (
                          <li key={idx}>
                            {item.startsWith(`${idx + 1}.`) ? item : `${idx + 1}. ${item}`}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}

                  <div className="swb-berbahagia-card">
                    <h3 className="swb-sub-heading">Kami yang Berbahagia</h3>
                    <div className="swb-berbahagia-list">
                      {hostList.map((host, idx) => (
                        <div key={idx} className="swb-berbahagia-item">
                          <strong>{host.nama}</strong>
                          {host.keterangan ? <p>{host.keterangan}</p> : null}
                        </div>
                      ))}
                    </div>
                    <div className="swb-family-rule" />
                    <p className="swb-family-address">{alamatKeluarga}</p>
                  </div>
                </div>

                <blockquote className="swb-verse">&ldquo; {ayat} &rdquo;</blockquote>
              </section>

              {/* Amplop Digital (Recommended Default ON, toggleable) */}
              {showAmplop ? (
                <section className="swb-block">
                  <div className="swb-section-head">
                    <span className="swb-kicker">Tanda Kasih &amp; Doa</span>
                    <h2 className="swb-section-title">Amplop Digital</h2>
                    <SkywardCompassDividerSvg className="swb-deco-divider" />
                  </div>
                  <div className="swb-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="swb-account-card">
                          <div>
                            <div className="swb-account-bank">{acc.label}</div>
                            <div className="swb-account-no">{acc.no}</div>
                            <div className="swb-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`swb-copy-btn${isCopied ? " is-copied" : ""}`}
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
              <section className="swb-rsvp-section">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/skyward-brass-wax-seal.png"
                  alt="Segel Lilin Kompas Kuningan Antik"
                  className="swb-rsvp-seal"
                />
                <div className="swb-section-head">
                  <span className="swb-kicker">Flight Plan &amp; Konfirmasi Kehadiran</span>
                  <h2 className="swb-section-title">RSVP &amp; Ucapan Doa</h2>
                  <SkywardCompassDividerSvg className="swb-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="swb-rsvp-done">
                    <h4>Jazakumullahu Khairan, {rsvpName || guestName}</h4>
                    <p>
                      Terima kasih atas konfirmasi kehadiran serta untaian doa restu yang tulus untuk{" "}
                      <strong>{namaAnak}</strong>. Semoga Allah SWT membalas segala kebaikan Anda.
                    </p>
                  </div>
                ) : (
                  <form className="swb-form" onSubmit={handleRsvpSubmit}>
                    <div className="swb-field">
                      <label htmlFor="swb-rsvp-name" className="swb-field-label">
                        Nama Lengkap
                      </label>
                      <input
                        id="swb-rsvp-name"
                        type="text"
                        className="swb-input"
                        placeholder="Tuliskan nama lengkap Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="swb-field">
                      <span className="swb-field-label">Konfirmasi Kehadiran</span>
                      <div className="swb-attend-row">
                        <button
                          type="button"
                          className={`swb-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          className={`swb-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="swb-field">
                      <label htmlFor="swb-rsvp-msg" className="swb-field-label">
                        Ucapan &amp; Doa untuk {namaAnak.split(" ")[0] || "Ananda"}
                      </label>
                      <textarea
                        id="swb-rsvp-msg"
                        rows={3}
                        className="swb-textarea"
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
                      className="swb-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Doa & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="swb-nav-row">
                <button
                  type="button"
                  className="swb-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Acara &amp; Profil</span>
                </button>
              </div>

              <footer className="swb-closing">
                <p className="swb-closing-text">
                  Terima kasih atas do&apos;a restu Bapak/Ibu/Saudara/i
                </p>
                <div className="swb-closing-host">
                  {namaOrangTua} · {sekeluarga}
                </div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="swb-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`swb-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Acara &amp; Profil
            </button>
            <button
              type="button"
              className={`swb-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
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
