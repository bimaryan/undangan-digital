"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingCelestialPrince } from "@/themes/shared/FallingCelestialPrince";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import {
  CelestialCrownDividerSvg,
  CelestialDateIconSvg,
  CelestialLocationIconSvg,
  CelestialTimeIconSvg,
  VellumCelestialBandSvg,
} from "./CelestialOrnamentsSvg";
import { CelestialPrinceGallery } from "./CelestialPrinceGallery";
import { CelestialPrinceOverlay } from "./CelestialPrinceOverlay";
import "./celestial-prince-gold.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bpk. Hendra Wijaya" },
  { id: "bsi", type: "bank", label: "BSI", no: "7123 4567 89", name: "Ibu Nadia Putri" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1B2E4B", "#8EA187", "#C5A059", "#F6F2E9", "#C49593"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.00",
    title: "Pembukaan, Pembacaan Ayat Suci & Doa Syukur",
    desc: "Penyambutan tamu undangan, pembacaan doa keselamatan, dan shalawat bersama.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Sambutan Keluarga",
    desc: "Doa restu untuk ananda agar tumbuh menjadi putra yang sholeh, cerdas, dan berbakti.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Hiburan & Foto Bersama",
    desc: "Santap siang bersama keluarga besar serta sesi dokumentasi kenangan bersama ananda.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. Hendra Wijaya",
    keterangan: "Bin Bpk. H. Ahmad Suryo, Alm. - Ibu Hj. Siti Aminah\n(Menteng, Jakarta Pusat)",
  },
  {
    nama: "Ibu Nadia Putri",
    keterangan: "Binti Bpk. Drs. Bambang Sutrisno - Ibu Ratna Dewi\n(Kebayoran Baru, Jakarta Selatan)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Ahmad Suryo (Alm.) — Jakarta",
  "Keluarga Besar Bpk. Drs. Bambang Sutrisno — Bandung",
  "Ust. H. Rahmat Hidayat, Lc. — Pimpinan Majelis Taklim",
  "Segenap Kerabat & Rekan Kerja PT Nusantara Karya",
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

export default function CelestialPrinceGoldTheme({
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

  // Content fields matching Biru Lavender Khitanan standard
  const judulSampul = (dj.judul_sampul || "WALIMATUL KHITAN").trim();
  const labelAcara = (dj.label_acara || "Walimatul Khitan").replace(/:$/, "").trim();
  const namaAnak = (data?.nama_anak || "Muhammad Rayyan Al-Fatih").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. Hendra Wijaya & Ibu Nadia Putri").trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "The Glasshouse Garden, Menteng Jakarta").trim();
  const lokasi = (
    data?.lokasi || "The Glasshouse Garden, Jl. Teuku Umar No. 18, Menteng, Jakarta Pusat"
  ).trim();
  const dynamicRegion = extractLocationRegion(dj.tempat_singkat, data?.lokasi, "STARLIT GARDEN");
  const eventYear = eventDateObj.getFullYear();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Hadroh Al-Munawwarah & Acoustic Islami").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Teuku Umar No. 18, Menteng\nJakarta Pusat"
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

  const dresscodeNote = (dj.dresscode_note || "Smart Sage, Cream & Royal Blue").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  // Optional child portrait photo uploaded by admin/host
  const coverChildPhoto = (data?.foto_cover || "").trim();
  const coverPhotoSrc = coverChildPhoto || "/images/celestial-prince-editorial-cover.jpg";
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

  const handleOpenCelestial = () => {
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
      : "Sholawat & Celestial Lullaby";

  return (
    <div className={`cpg-root${previewMode ? " is-preview" : ""}`}>
      {/* Royal Midnight Blue Plush Velvet & Honed Cream Travertine Flat-Lay Backdrop */}
      <div className="cpg-backdrop" aria-hidden="true" />

      {/* Gently Drifting Champagne-Gold Stars, Crescents & Sage Olive Leaves */}
      <FallingCelestialPrince density={effectiveIsOpen ? "calm" : "normal"} />

      {/* 60–120fps Royal Midnight Blue & Champagne-Gold Starlit Doors Opening Engine */}
      <CelestialPrinceOverlay
        active={doorsActive}
        origin={doorsOrigin}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {/* 60fps Starlit Navy & Champagne-Gold Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`cpg-celestial-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: ROYAL MIDNIGHT-VELVET STORYBOOK & ASTROLABE PORTAL COVER
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="cpg-cover-stage">
          <div className={`cpg-storybook-wrap${isOpening ? " is-opening" : ""}`}>
            <article
              className="cpg-storybook-frame"
              aria-label="Sampul Undangan Khitanan Celestial Prince & Gold"
            >
              {/* Left Stitched Royal Midnight-Velvet Book Spine with Gold Star Studs */}
              <aside className="cpg-book-spine" aria-hidden="true">
                <span className="cpg-spine-star">✦</span>
                <span className="cpg-spine-line" />
                <span className="cpg-spine-label">ROYAL STARLIT TALE · {eventYear}</span>
                <span className="cpg-spine-line" />
                <span className="cpg-spine-star">✦</span>
              </aside>

              {/* Main Starlit Midnight Velvet Hardcover Face */}
              <div className="cpg-book-face">
                {/* Top Dynamic Location & Edition Bar */}
                <header className="cpg-book-topbar">
                  <span className="cpg-book-pill">☽ {dynamicRegion}</span>
                  <span className="cpg-book-edition">{judulSampul}</span>
                </header>

                {/* Sculpted Circular Golden Astrolabe Moon Porthole (Unique Round Silhouette) */}
                <div
                  className="cpg-astrolabe-wrap"
                  onClick={handleOpenCelestial}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleOpenCelestial();
                    }
                  }}
                  aria-label="Ketuk portal bintang emas untuk membuka undangan"
                >
                  <div className="cpg-astrolabe-orbit" aria-hidden="true" />
                  <div className="cpg-astrolabe-bezel">
                    <div className="cpg-astrolabe-window">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverPhotoSrc}
                        alt={
                          hasCustomCover
                            ? `Potret ${namaAnak}`
                            : "Diorama 3D Taman Langit & Mahkota Pangeran Celestial Prince & Gold"
                        }
                        className="cpg-astrolabe-img"
                        style={hasCustomCover ? { objectPosition: "center 22%" } : undefined}
                      />
                      <div className="cpg-star-sheen" aria-hidden="true" />
                    </div>
                  </div>
                </div>

                {/* Split Frosted Vellum Celestial Star & Olive Sash + Golden Crown Wax Seal */}
                <div className="cpg-book-sash-wrap">
                  <div className="cpg-vellum-half is-left" aria-hidden="true">
                    <VellumCelestialBandSvg className="cpg-card-vellum-svg" />
                  </div>
                  <div className="cpg-vellum-half is-right" aria-hidden="true">
                    <VellumCelestialBandSvg className="cpg-card-vellum-svg" />
                  </div>
                  <button
                    ref={sealBtnRef}
                    type="button"
                    className={`cpg-arch-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenCelestial}
                    aria-label="Ketuk segel lilin mahkota emas untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/celestial-prince-wax-seal.png?v=2"
                      alt="Segel Lilin Mahkota Pangeran Emas"
                      className="cpg-arch-seal-img"
                    />
                  </button>
                </div>

                {/* Embossed Champagne-Gold Storybook Identity */}
                <section className="cpg-book-copy" aria-label="Informasi Utama Walimatul Khitan">
                  <div className="cpg-book-kicker">{labelAcara}</div>
                  <h1 className="cpg-book-title">{namaAnak}</h1>
                  <div className="cpg-book-parents">Putra dari {namaOrangTua}</div>
                  <CelestialCrownDividerSvg className="cpg-book-divider" />
                  <div className="cpg-book-datetime">
                    {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                  </div>
                  <div className="cpg-book-venue">{tempatSingkat}</div>
                  {showDresscode ? (
                    <div className="cpg-book-dress">Dress Code: {dresscodeNote}</div>
                  ) : null}
                </section>

                {/* Sage-Velvet & Gold Framed Guest Plaque + Open Starlit Palace Doors CTA */}
                <div className="cpg-book-footer">
                  <div className="cpg-book-guest">
                    <span className="cpg-book-guest-kicker">Kepada Yth. Bapak / Ibu / Saudara/i</span>
                    <span className="cpg-book-guest-name">{guestName}</span>
                    <span className="cpg-book-guest-note">
                      Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                    </span>
                  </div>
                  <button
                    type="button"
                    className="cpg-book-open-btn"
                    onClick={handleOpenCelestial}
                    disabled={isOpening}
                  >
                    <span>{isOpening ? "Membuka Gerbang Bintang..." : "Buka Gerbang Bintang"}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <span className="cpg-book-hint">
                    Ketuk segel mahkota emas atau tombol di atas untuk membuka undangan khitanan
                  </span>
                </div>
              </div>
            </article>
          </div>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & PROFIL) & SECTION 3 (KELUARGA, AMPLOP & RSVP)
           ================================================================ */
        <main className="cpg-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`cpg-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Hero Welcome Header — Profil Ananda & Doa Pembuka (Required) */}
              <header className="cpg-hero-banner">
                <div className="cpg-hero-arch-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={childPhoto || "/images/celestial-prince-editorial-cover.jpg"}
                    alt={
                      childPhoto
                        ? `Potret ${namaAnak}`
                        : "Diorama 3D Taman Langit & Mahkota Pangeran"
                    }
                    className="cpg-hero-arch-img"
                    style={childPhoto ? { objectPosition: "center 22%" } : undefined}
                  />
                </div>
                <span className="cpg-kicker">{judulSampul}</span>
                <p className="cpg-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="cpg-opening-copy">
                  Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan{" "}
                  <strong>{labelAcara.toLowerCase()}</strong> putra kami tercinta:
                </p>

                <h1 className="cpg-hero-title">{namaAnak}</h1>
                <div className="cpg-hero-parents">Putra dari {namaOrangTua}</div>
                <CelestialCrownDividerSvg className="cpg-deco-divider" />

                {/* Hitung Mundur Menuju Hari Acara (Required) */}
                <div className="cpg-countdown-grid" aria-label="Hitung mundur hari acara">
                  <div className="cpg-countdown-box">
                    <span className="cpg-countdown-num">{countdown.days}</span>
                    <span className="cpg-countdown-lbl">Hari</span>
                  </div>
                  <div className="cpg-countdown-box">
                    <span className="cpg-countdown-num">{countdown.hours}</span>
                    <span className="cpg-countdown-lbl">Jam</span>
                  </div>
                  <div className="cpg-countdown-box">
                    <span className="cpg-countdown-num">{countdown.mins}</span>
                    <span className="cpg-countdown-lbl">Menit</span>
                  </div>
                  <div className="cpg-countdown-box">
                    <span className="cpg-countdown-num">{countdown.secs}</span>
                    <span className="cpg-countdown-lbl">Detik</span>
                  </div>
                </div>
              </header>

              {/* Detail Acara & Lokasi (Required — format lengkap Biru Lavender) */}
              <section className="cpg-block">
                <div className="cpg-section-head">
                  <span className="cpg-kicker">{tempatSingkat}</span>
                  <h2 className="cpg-section-title">Waktu &amp; Lokasi Acara</h2>
                  <CelestialCrownDividerSvg className="cpg-deco-divider" />
                </div>

                <div className="cpg-event-grid">
                  <div className="cpg-info-list">
                    <div className="cpg-info-row">
                      <span className="cpg-info-dot" aria-hidden="true">
                        <CelestialDateIconSvg className="cpg-info-svg" />
                      </span>
                      <div>
                        <span className="cpg-info-label">Hari &amp; Tanggal</span>
                        <span className="cpg-info-val">
                          {hariAcara}, {tanggalAcara}
                        </span>
                      </div>
                    </div>
                    <div className="cpg-info-row">
                      <span className="cpg-info-dot" aria-hidden="true">
                        <CelestialTimeIconSvg className="cpg-info-svg" />
                      </span>
                      <div>
                        <span className="cpg-info-label">Waktu Pelaksanaan</span>
                        <span className="cpg-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="cpg-info-row">
                      <span className="cpg-info-dot" aria-hidden="true">
                        <CelestialLocationIconSvg className="cpg-info-svg" />
                      </span>
                      <div>
                        <span className="cpg-info-label">Tempat Acara</span>
                        <span className="cpg-info-val">{lokasi}</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="cpg-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="cpg-cal-month">{calendarData.monthYear}</div>
                    <div className="cpg-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="cpg-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`cpg-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="cpg-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="cpg-btn-primary"
                  >
                    <span>Lihat Lokasi di Google Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="cpg-btn-secondary"
                  >
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {/* INFO HIBURAN (Recommended Default ON — seperti Biru Lavender) */}
              {showHiburan && hiburan ? (
                <section className="cpg-block cpg-hiburan-box">
                  <span className="cpg-kicker">Hiburan Acara</span>
                  <div className="cpg-hiburan-name">&ldquo; {hiburan} &rdquo;</div>
                </section>
              ) : null}

              {/* GALERI FOTO ANANDA & KELUARGA (Optional — tampil otomatis bila aktif) */}
              {showGallery ? (
                <CelestialPrinceGallery
                  spec={gridSpec}
                  items={galleryItems}
                  previewMode={previewMode}
                />
              ) : null}

              {/* RUNDOWN / SUSUNAN ACARA (Optional — tampil otomatis bila aktif) */}
              {showRundown ? (
                <section className="cpg-block">
                  <div className="cpg-section-head">
                    <span className="cpg-kicker">Rangkaian Acara</span>
                    <h2 className="cpg-section-title">Susunan Acara</h2>
                    <CelestialCrownDividerSvg className="cpg-deco-divider" />
                  </div>
                  <div className="cpg-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="cpg-rundown-item">
                        {item.time ? <span className="cpg-rundown-time">{item.time} WIB</span> : null}
                        <div className="cpg-rundown-title">{item.title}</div>
                        {item.desc ? <p className="cpg-rundown-desc">{item.desc}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* DRESSCODE TAMU (Optional — tampil otomatis bila aktif) */}
              {showDresscode ? (
                <section className="cpg-block">
                  <div className="cpg-section-head">
                    <span className="cpg-kicker">Nuansa Busana Tamu</span>
                    <h2 className="cpg-section-title">Dresscode</h2>
                    <CelestialCrownDividerSvg className="cpg-deco-divider" />
                  </div>
                  <div className="cpg-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="cpg-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="cpg-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* Penutup Salam & Kami yang Berbahagia (Required — persis alur Biru Lavender) */}
              <section className="cpg-block cpg-hosts-closing">
                <p className="cpg-honor-copy">{footerText}</p>
                <p className="cpg-salam" style={{ marginTop: 10 }}>
                  Wassalamu&apos;alaikum Wr. Wb.
                </p>
                <div className="cpg-hosts-grid">
                  {hostList.map((host, idx) => (
                    <div key={idx} className="cpg-host-card">
                      <strong className="cpg-host-name">{host.nama}</strong>
                      {host.keterangan ? (
                        <span className="cpg-host-desc">{host.keterangan}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="cpg-sekeluarga">{sekeluarga}</div>
              </section>

              <div className="cpg-nav-row">
                <button
                  type="button"
                  className="cpg-nav-btn"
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
              className={`cpg-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Keluarga & Turut Mengundang + Kutipan Ayat / Doa (Required: Kami yang Berbahagia & Ayat; Toggleable: Turut Mengundang) */}
              <section className="cpg-block" style={{ marginTop: 0 }}>
                <div className="cpg-section-head">
                  <span className="cpg-kicker">Keluarga Besar &amp; Doa Restu</span>
                  <h2 className="cpg-section-title">
                    {showTurutMengundang ? "Turut Mengundang & Keluarga" : "Kami yang Berbahagia"}
                  </h2>
                  <CelestialCrownDividerSvg className="cpg-deco-divider" />
                </div>

                <div
                  className={`cpg-family-cols${showTurutMengundang ? "" : " is-single"}`}
                >
                  {showTurutMengundang ? (
                    <div className="cpg-turut-card">
                      <h3 className="cpg-sub-heading">Turut Mengundang</h3>
                      <ol className="cpg-turut-ol">
                        {turutList.map((item, idx) => (
                          <li key={idx}>
                            {item.startsWith(`${idx + 1}.`) ? item : `${idx + 1}. ${item}`}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}

                  <div className="cpg-berbahagia-card">
                    <h3 className="cpg-sub-heading">Kami yang Berbahagia</h3>
                    <div className="cpg-berbahagia-list">
                      {hostList.map((host, idx) => (
                        <div key={idx} className="cpg-berbahagia-item">
                          <strong>{host.nama}</strong>
                          {host.keterangan ? <p>{host.keterangan}</p> : null}
                        </div>
                      ))}
                    </div>
                    <div className="cpg-family-rule" />
                    <p className="cpg-family-address">{alamatKeluarga}</p>
                  </div>
                </div>

                <blockquote className="cpg-verse">&ldquo; {ayat} &rdquo;</blockquote>
              </section>

              {/* Amplop Digital (Recommended Default ON — persis Biru Lavender, toggleable) */}
              {showAmplop ? (
                <section className="cpg-block">
                  <div className="cpg-section-head">
                    <span className="cpg-kicker">Tanda Kasih &amp; Doa</span>
                    <h2 className="cpg-section-title">Amplop Digital</h2>
                    <CelestialCrownDividerSvg className="cpg-deco-divider" />
                  </div>
                  <div className="cpg-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="cpg-account-card">
                          <div>
                            <div className="cpg-account-bank">{acc.label}</div>
                            <div className="cpg-account-no">{acc.no}</div>
                            <div className="cpg-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`cpg-copy-btn${isCopied ? " is-copied" : ""}`}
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
              <section className="cpg-rsvp-section">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/celestial-prince-wax-seal.png?v=2"
                  alt="Segel Lilin Mahkota Pangeran Emas"
                  className="cpg-rsvp-seal"
                />
                <div className="cpg-section-head">
                  <span className="cpg-kicker">Doa &amp; Konfirmasi Kehadiran</span>
                  <h2 className="cpg-section-title">RSVP &amp; Ucapan Doa</h2>
                  <CelestialCrownDividerSvg className="cpg-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="cpg-rsvp-done">
                    <h4>Jazakumullahu Khairan, {rsvpName || guestName}</h4>
                    <p>
                      Terima kasih atas konfirmasi kehadiran serta untaian doa restu yang tulus untuk{" "}
                      <strong>{namaAnak}</strong>. Semoga Allah SWT membalas segala kebaikan Anda.
                    </p>
                  </div>
                ) : (
                  <form className="cpg-form" onSubmit={handleRsvpSubmit}>
                    <div className="cpg-field">
                      <label htmlFor="cpg-rsvp-name" className="cpg-field-label">
                        Nama Lengkap
                      </label>
                      <input
                        id="cpg-rsvp-name"
                        type="text"
                        className="cpg-input"
                        placeholder="Tuliskan nama lengkap Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="cpg-field">
                      <span className="cpg-field-label">Konfirmasi Kehadiran</span>
                      <div className="cpg-attend-row">
                        <button
                          type="button"
                          className={`cpg-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          className={`cpg-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="cpg-field">
                      <label htmlFor="cpg-rsvp-msg" className="cpg-field-label">
                        Ucapan &amp; Doa untuk {namaAnak.split(" ")[0] || "Ananda"}
                      </label>
                      <textarea
                        id="cpg-rsvp-msg"
                        rows={3}
                        className="cpg-textarea"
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
                      className="cpg-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Doa & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="cpg-nav-row">
                <button
                  type="button"
                  className="cpg-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Acara &amp; Profil</span>
                </button>
              </div>

              <footer className="cpg-closing">
                <p className="cpg-closing-text">
                  Terima kasih atas do&apos;a restu Bapak/Ibu/Saudara/i
                </p>
                <div className="cpg-closing-host">
                  {namaOrangTua} · {sekeluarga}
                </div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="cpg-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`cpg-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Acara &amp; Profil
            </button>
            <button
              type="button"
              className={`cpg-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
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
