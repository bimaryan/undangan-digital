"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { BurgundyGallery } from "./BurgundyGallery";
import {
  BurgundyDamaskDividerSvg,
  BurgundyDateIconSvg,
  BurgundyLaurelCrestSvg,
  BurgundyLocationIconSvg,
  BurgundyTimeIconSvg,
  VellumAlhamdulillahLaurelBandSvg,
} from "./BurgundyOrnamentsSvg";
import {
  BurgundyVelvetOverlay,
  type BurgundyOriginRect,
} from "./BurgundyVelvetOverlay";
import { FallingBurgundyMotes } from "./FallingBurgundyMotes";
import "./burgundy-velvet.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7125 6048 91", name: "H. Hendra Wijaya" },
  { id: "bca", type: "bank", label: "BCA", no: "4370 8821 15", name: "Hj. Ratna Wijaya" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#5B1826", "#3D231A", "#B89042", "#FAF5EC", "#A7947A"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.30",
    title: "Penyambutan & Silaturahmi Keluarga",
    desc: "Kehadiran rekan kerja, sahabat, serta keluarga besar di Pendopo Wijaya.",
  },
  {
    time: "10.15",
    title: "Doa Syukur Purna Tugas & Milad",
    desc: "Memanjatkan Alhamdulillah atas masa pengabdian yang penuh berkah serta doa kesehatan.",
  },
  {
    time: "11.30",
    title: "Santap Siang & Foto Kenangan",
    desc: "Ramah tamah hangat bersama keluarga besar dan para sahabat seperjuangan.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Keluarga Besar Bpk. H. Hendra Wijaya & Ibu Hj. Ratna",
    keterangan: "Tuan Rumah · Penyelenggara Tasyakuran\n(Bandung, Jawa Barat)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Putra & Putri Keluarga Besar Wijaya — Bandung",
  "Rekan Sejawat & Sahabat Purna Tugas",
  "Keluarga Besar Bpk. H. Suryadi — Jakarta",
  "Segenap Kerabat & Handai Taulan",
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
  return new Date("2026-12-12T10:00:00+07:00");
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

export default function BurgundyVelvetTheme({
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
  const [studyActive, setStudyActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<BurgundyOriginRect | null>(null);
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

  // Full 5-point Syukuran content fields (ideal for Purna Tugas, Milad, Syukuran Keluarga, dll.)
  const judulSampul = (dj.judul_sampul || "WALIMATUL SYUKUR").trim();
  const labelAcara = (dj.label_acara || "Tasyakuran Purna Tugas & Milad")
    .replace(/:$/, "")
    .trim();
  const namaUtama = (data?.nama_anak || "Bapak H. Hendra Wijaya").trim();
  const namaTuanRumah = (
    data?.nama_orang_tua || "Keluarga Besar H. Hendra Wijaya & Hj. Ratna"
  ).trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();
  const catatanSyukuran = (
    dj.catatan_syukuran || "Tasyakuran Purna Tugas & Milad Penuh Syukur"
  ).trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "12 Desember 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Pendopo Wijaya, Bandung").trim();
  const lokasi = (
    data?.lokasi ||
    "Pendopo Wijaya, Jl. Ciumbuleuit No. 42, Bandung, Jawa Barat"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Tausiyah Hikmah Usia & Doa Keberkahan").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Ciumbuleuit No. 42\nBandung, Jawa Barat"
  ).trim();
  const ayat = (
    data?.ayat?.trim() ||
    "Ya Tuhanku, berilah aku ilham untuk tetap mensyukuri nikmat-Mu yang telah Engkau anugerahkan kepadaku dan kepada dua orang ibu bapakku. (QS. An-Naml: 19)"
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk bersilaturahmi serta turut memanjatkan doa syukur bersama kami."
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
    dj.dresscode_note || "Deep Burgundy, Warm Cream, Espresso & Antique Gold"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/burgundy-velvet-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "BURGUNDY VELVET");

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

  const handleOpenStudy = () => {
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
    setStudyActive(true);
  };

  const handleStudyPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleStudyComplete = () => {
    setStudyActive(false);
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
      : "Alunan Klasik Hangat & Doa Syukur";

  return (
    <div className={`bgv-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Warm Stone, Deep Burgundy Velvet, Pocket Watch, Envelope & Dried Botanicals */}
      <div className="bgv-backdrop" aria-hidden="true" />

      {/* Gently Drifting Dried Botanicals, Wine Petals & Antique-Gold Motes */}
      <FallingBurgundyMotes density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Living Mahogany Study Lamp Glow & Solid 3D French Doors */}
      <BurgundyVelvetOverlay
        active={studyActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaUtama={namaUtama}
        namaTuanRumah={namaTuanRumah}
        onDoorsPeak={handleStudyPeak}
        onComplete={handleStudyComplete}
      />

      {/* Deep Burgundy & Antique Gold Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`bgv-wine-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: BURGUNDY VELVET SYUKURAN KEEPSAKE FOLIO COVER
          (Zero Silaturahmi Pass — Deep Wine Velvet Damask Shell, Left Stitched
          Burgundy Spine, Parchment Cream Cotton Card, Mahogany Study Arch
          Window, Frosted Vellum "Alhamdulillah" Laurel Band + Pocket Watch Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="bgv-cover-stage">
          <section
            className={`bgv-folio-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Syukuran Burgundy Velvet"
          >
            {/* Signature Left Stitched Deep Burgundy Leather Spine */}
            <div className="bgv-velvet-spine" aria-hidden="true" />

            <div className="bgv-folio-card">
              {/* Top Deep Burgundy & Antique-Gold Location + Year Ribbon */}
              <div className="bgv-folio-topbar">
                <span className="bgv-loc-pill">
                  <span className="bgv-loc-dot" aria-hidden="true" />
                  <span>{locationBadge}</span>
                </span>
                <span className="bgv-year-pill">{eventYear}</span>
              </div>

              {/* Classic Antique-Gold Pocket Watch & Laurel Crest */}
              <div className="bgv-crest-wrap">
                <BurgundyLaurelCrestSvg className="bgv-crest-svg" />
              </div>

              {/* Full-Width Mahogany Reading Study, Brass Lamp & Sunset Garden Arch Window */}
              <div
                ref={archViewportRef}
                className="bgv-arch-viewport"
                onClick={handleOpenStudy}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenStudy();
                  }
                }}
                aria-label="Nyalakan lampu ruang baca dan buka pintu taman senja Burgundy Velvet"
              >
                <div className="bgv-arch-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroDisplayPhoto}
                    alt={
                      coverPhoto
                        ? `Foto ${namaUtama}`
                        : "Ruang Baca Mahoni Klasik, Lampu Kuningan & Jendela Taman Senja"
                    }
                    className="bgv-arch-photo"
                    style={{ objectPosition: coverPhoto ? "center 24%" : "center 52%" }}
                  />
                  <div className="bgv-arch-sheen" aria-hidden="true" />
                  <div className="bgv-arch-kicker">{judulSampul}</div>
                </div>
              </div>

              {/* Frosted Vellum Belly Band: "Alhamdulillah" & Laurel + Pocket Watch Wax Seal */}
              <div className="bgv-vellum-band">
                <div className="bgv-vellum-art" aria-hidden="true">
                  <VellumAlhamdulillahLaurelBandSvg className="bgv-vellum-svg" />
                </div>
                <button
                  type="button"
                  className={`bgv-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenStudy}
                  aria-label="Ketuk segel lilin jam saku emas untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/burgundy-velvet-wax-seal.png"
                    alt="Segel Lilin Jam Saku & Daun Laurel Emas"
                    className="bgv-seal-img"
                  />
                </button>
              </div>

              {/* Parchment Cream Deckle-Edge Cotton Letter Content */}
              <div className="bgv-folio-body">
                <h1 className="bgv-cover-title">{namaUtama}</h1>
                <div className="bgv-cover-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="bgv-cover-note">{catatanSyukuran}</p>
                ) : null}

                <BurgundyDamaskDividerSvg className="bgv-divider-svg" />

                <div className="bgv-cover-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="bgv-cover-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="bgv-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* High-Contrast Parchment Cream & Deep Burgundy Guest Plaque */}
                <div className="bgv-guest-plaque" aria-label="Penerima Undangan">
                  <span className="bgv-guest-kicker">KEPADA YTH. BAPAK / IBU / SAUDARA/I</span>
                  <strong className="bgv-guest-name">{guestName}</strong>
                  <span className="bgv-guest-note">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                {/* Deep Wine Burgundy & Antique Gold Entrance CTA Button */}
                <button
                  type="button"
                  className="bgv-open-btn"
                  onClick={handleOpenStudy}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Pintu Taman Senja..." : "Buka Undangan Syukur"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="bgv-cta-caption">
                  Ketuk ruang baca, segel jam saku emas, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & DOA) & SECTION 3 (KELUARGA & RSVP)
           ================================================================ */
        <main className="bgv-content-shell">
          {effectiveSection === "event" ? (
            <article
              className={`bgv-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Detail Acara Syukuran Burgundy Velvet"
            >
              {/* Header Section 2 */}
              <header className="bgv-sheet-head">
                <BurgundyLaurelCrestSvg className="bgv-sheet-crest" />
                <span className="bgv-sheet-arabic">الْحَمْدُ لِلَّهِ</span>
                <span className="bgv-sheet-eyebrow">{judulSampul}</span>
                <p className="bgv-sheet-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="bgv-sheet-intro">
                  {kataPembuka ? (
                    kataPembuka
                  ) : (
                    <>
                      Dengan memanjatkan puji syukur ke hadirat Allah SWT atas segala limpahan
                      rahmat, kesehatan, dan karunia-Nya, kami mengundang Bapak/Ibu/Saudara/i
                      untuk menghadiri <strong>{labelAcara.toLowerCase()}</strong> kami:
                    </>
                  )}
                </p>

                <h2 className="bgv-sheet-title">{namaUtama}</h2>
                <div className="bgv-sheet-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="bgv-sheet-note-box">{catatanSyukuran}</p>
                ) : null}

                <BurgundyDamaskDividerSvg className="bgv-divider-svg" />

                {/* Optional Acara Photo */}
                {acaraPhoto ? (
                  <div className="bgv-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaUtama} className="bgv-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="bgv-countdown" aria-label="Hitung mundur acara">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="bgv-cd-box">
                        <strong className="bgv-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="bgv-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Acara + Interactive Calendar */}
              <section className="bgv-section" aria-label="Waktu dan Lokasi Acara">
                <div className="bgv-sec-head">
                  <span className="bgv-sec-kicker">{tempatSingkat}</span>
                  <h3 className="bgv-sec-title">Waktu &amp; Lokasi Acara</h3>
                </div>

                <div className="bgv-event-grid">
                  <div className="bgv-info-stack">
                    <div className="bgv-info-card">
                      <div className="bgv-info-icon">
                        <BurgundyDateIconSvg className="bgv-info-icon-svg" />
                      </div>
                      <div>
                        <span className="bgv-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="bgv-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="bgv-info-card">
                      <div className="bgv-info-icon">
                        <BurgundyTimeIconSvg className="bgv-info-icon-svg" />
                      </div>
                      <div>
                        <span className="bgv-info-lbl">Waktu Pelaksanaan</span>
                        <strong className="bgv-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="bgv-info-card">
                      <div className="bgv-info-icon">
                        <BurgundyLocationIconSvg className="bgv-info-icon-svg" />
                      </div>
                      <div>
                        <span className="bgv-info-lbl">Tempat Acara</span>
                        <strong className="bgv-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="bgv-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="bgv-cal-head">{calendarData.monthYear}</div>
                    <div className="bgv-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="bgv-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`bgv-cal-cell${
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
                <div className="bgv-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="bgv-btn-primary"
                  >
                    Buka Google Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="bgv-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                </div>
              </section>

              {/* Optional Tausiyah / Pengisi Acara / Hiburan */}
              {showHiburan && hiburan ? (
                <section className="bgv-section" aria-label="Tausiyah dan Pengisi Acara">
                  <div className="bgv-highlight-box">
                    <span className="bgv-sec-kicker">Rangkaian Syukuran</span>
                    <strong className="bgv-highlight-title">{hiburan}</strong>
                  </div>
                </section>
              ) : null}

              {/* Optional Dresscode */}
              {showDresscode ? (
                <section className="bgv-section" aria-label="Panduan Busana">
                  <div className="bgv-sec-head">
                    <span className="bgv-sec-kicker">Panduan Busana</span>
                    <h3 className="bgv-sec-title">Dress Code</h3>
                  </div>
                  <div className="bgv-dress-box">
                    <div className="bgv-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="bgv-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="bgv-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Optional Rundown */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="bgv-section" aria-label="Susunan Acara">
                  <div className="bgv-sec-head">
                    <span className="bgv-sec-kicker">Agenda</span>
                    <h3 className="bgv-sec-title">Susunan Acara</h3>
                  </div>
                  <div className="bgv-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="bgv-tl-item">
                        <span className="bgv-tl-time">{item.time}</span>
                        <div className="bgv-tl-body">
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
                <section className="bgv-section" aria-label="Ayat dan Doa Syukur">
                  <blockquote className="bgv-quote-box">
                    <p>&ldquo;{ayat}&rdquo;</p>
                  </blockquote>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="bgv-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("family")}
                  className="bgv-nav-btn"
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
              className={`bgv-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Keluarga, Dokumentasi, dan Konfirmasi Kehadiran"
            >
              <header className="bgv-sheet-head">
                <span className="bgv-sheet-eyebrow">KELUARGA &amp; SILATURAHMI</span>
                <h2 className="bgv-sheet-title">Kami yang Berbahagia</h2>
                <BurgundyDamaskDividerSvg className="bgv-divider-svg" />
              </header>

              {/* Tuan Rumah & Alamat */}
              <section className="bgv-section">
                <div className="bgv-hosts-grid">
                  {hostList.map((person, idx) => (
                    <div key={idx} className="bgv-host-card">
                      <strong>{person.nama}</strong>
                      {person.keterangan ? (
                        <p className="bgv-preline">{person.keterangan}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
                {alamatKeluarga ? (
                  <div className="bgv-address-box">
                    <span className="bgv-info-lbl">Alamat Kediaman</span>
                    <p className="bgv-preline">{alamatKeluarga}</p>
                  </div>
                ) : null}
              </section>

              {/* Turut Mengundang */}
              {showTurutMengundang && turutList.length > 0 ? (
                <section className="bgv-section" aria-label="Turut Mengundang">
                  <div className="bgv-sec-head">
                    <span className="bgv-sec-kicker">Kerabat &amp; Keluarga Besar</span>
                    <h3 className="bgv-sec-title">Turut Mengundang</h3>
                  </div>
                  <ul className="bgv-turut-list">
                    {turutList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Optional Galeri / Dokumentasi */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <BurgundyGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Amplop Digital */}
              {showAmplop && accounts.length > 0 ? (
                <section className="bgv-section" aria-label="Tanda Kasih">
                  <div className="bgv-sec-head">
                    <span className="bgv-sec-kicker">Tanda Kasih</span>
                    <h3 className="bgv-sec-title">Amplop Digital</h3>
                  </div>
                  <div className="bgv-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="bgv-bank-card">
                          <span className="bgv-bank-badge">{acc.label}</span>
                          <strong className="bgv-bank-no">{acc.no}</strong>
                          <span className="bgv-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="bgv-copy-btn"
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
              <section className="bgv-section" aria-label="Konfirmasi Kehadiran dan Doa">
                <div className="bgv-sec-head">
                  <span className="bgv-sec-kicker">Konfirmasi Kehadiran</span>
                  <h3 className="bgv-sec-title">Doa &amp; RSVP</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="bgv-rsvp-done" role="status">
                    <h4>Alhamdulillah, Terima Kasih!</h4>
                    <p>
                      Konfirmasi kehadiran dan untaian doa Anda untuk{" "}
                      <strong>{namaUtama}</strong> telah kami terima.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="bgv-rsvp-form">
                    <div className="bgv-field">
                      <label htmlFor="bgv-rsvp-name">Nama Bapak/Ibu/Saudara/i</label>
                      <input
                        id="bgv-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="bgv-field">
                      <span>Konfirmasi Kehadiran</span>
                      <div className="bgv-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`bgv-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`bgv-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="bgv-field">
                      <label htmlFor="bgv-rsvp-msg">Ucapan &amp; Doa</label>
                      <textarea
                        id="bgv-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan doa dan ucapan hangat terbaik..."
                      />
                    </div>

                    {rsvpError ? <p className="bgv-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="bgv-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Ucapan & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="bgv-closing">
                <p className="bgv-closing-text">{footerText}</p>
                <div className="bgv-closing-host">
                  {namaTuanRumah} · {sekeluarga}
                </div>
              </footer>

              {/* Back to Section 2 */}
              <div className="bgv-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("event")}
                  className="bgv-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Detail Acara</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="bgv-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection("event")}
              className={`bgv-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
            >
              Acara &amp; Doa
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("family")}
              className={`bgv-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
            >
              Keluarga &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
