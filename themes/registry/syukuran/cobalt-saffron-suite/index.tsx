"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { CobaltGallery } from "./CobaltGallery";
import {
  CobaltArchDividerSvg,
  CobaltDateIconSvg,
  CobaltLocationIconSvg,
  CobaltStarCrestSvg,
  CobaltTimeIconSvg,
  VellumAlhamdulillahCobaltBandSvg,
} from "./CobaltOrnamentsSvg";
import {
  CobaltSaffronOverlay,
  type CobaltOriginRect,
} from "./CobaltSaffronOverlay";
import { FallingCobaltMotes } from "./FallingCobaltMotes";
import "./cobalt-saffron-suite.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7099 4412 88", name: "Yayasan Masjid Al-Barakah" },
  { id: "muamalat", type: "bank", label: "Bank Muamalat", no: "3010 5582 14", name: "Wakaf Al-Barakah" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1D447A", "#DC9626", "#A7B2C2", "#F8F8F5", "#122C52"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.00",
    title: "Registrasi Jamaah & Silaturahmi",
    desc: "Penyambutan tokoh masyarakat, donatur wakaf, jamaah, serta keluarga besar.",
  },
  {
    time: "09.30",
    title: "Tasyakuran Wakaf & Tausiyah Syukur",
    desc: "Pembacaan Alhamdulillah, laporan amanah wakaf, serta doa keberkahan bersama.",
  },
  {
    time: "11.15",
    title: "Ramah Tamah & Santap Siang",
    desc: "Beramah tamah di pelataran masjid dalam suasana penuh kekeluargaan.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Yayasan & Jamaah Masjid Al-Barakah",
    keterangan: "Penyelenggara · Pengurus Wakaf\n(Bandung, Jawa Barat)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Dewan Pembina Yayasan Al-Barakah — Bandung",
  "Para Muwakif & Donatur Komunitas",
  "Pengurus DKM & Remaja Masjid Al-Barakah",
  "Segenap Jamaah & Warga Sekitar",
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
    const parsed = new Date(`${clean}T09:30:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2027-10-10T09:30:00+07:00");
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

export default function CobaltSaffronSuiteTheme({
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
  const [portalOriginRect, setPortalOriginRect] = useState<CobaltOriginRect | null>(null);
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

  // Full 5-point Syukuran content fields (ideal for Wakaf, Prestasi Komunitas, Masjid, dll.)
  const judulSampul = (dj.judul_sampul || "WALIMATUL SYUKUR").trim();
  const labelAcara = (dj.label_acara || "Syukuran Prestasi Komunitas & Wakaf")
    .replace(/:$/, "")
    .trim();
  const namaUtama = (data?.nama_anak || "Yayasan & Jamaah Masjid Al-Barakah").trim();
  const namaTuanRumah = (
    data?.nama_orang_tua || "Pengurus Wakaf & Komunitas Al-Barakah"
  ).trim();
  const sekeluarga = (dj.sekeluarga || "Beserta Jamaah").trim();
  const catatanSyukuran = (
    dj.catatan_syukuran || "Syukuran Prestasi Komunitas & Peresmian Wakaf Pelataran"
  ).trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Ahad").trim();
  const tanggalAcara = (dj.tanggal_acara || "10 Oktober 2027").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 09.30 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Aula Utama & Pelataran Wakaf Al-Barakah, Bandung").trim();
  const lokasi = (
    data?.lokasi ||
    "Aula Utama & Pelataran Wakaf Al-Barakah, Jl. Diponegoro No. 55, Bandung"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Tausiyah Hikmah Wakaf & Doa Keberkahan").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Diponegoro No. 55\nBandung, Jawa Barat"
  ).trim();
  const ayat = (
    data?.ayat?.trim() ||
    "Perumpamaan orang yang menginfakkan hartanya di jalan Allah seperti sebutir biji yang menumbuhkan tujuh tangkai, pada setiap tangkai ada seratus biji. (QS. Al-Baqarah: 261)"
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
    dj.dresscode_note || "Cobalt Blue, Saffron Amber & Brushed Silver Accents"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/cobalt-saffron-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "COBALT & SAFFRON");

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
      : "Alunan Teduh Pelataran & Doa Syukur";

  return (
    <div className={`css-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Cobalt-Flecked Terrazzo Grey, Ivory Linen & Cobalt Envelope Flat-Lay */}
      <div className="css-backdrop" aria-hidden="true" />

      {/* Gently Drifting Brushed-Silver Stars, Saffron Sparks & Cobalt Chips */}
      <FallingCobaltMotes density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Living Saffron Stained-Glass Skylight, Mashrabiya & Reflecting Pool */}
      <CobaltSaffronOverlay
        active={courtyardActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaUtama={namaUtama}
        namaTuanRumah={namaTuanRumah}
        onDoorsPeak={handleCourtyardPeak}
        onComplete={handleCourtyardComplete}
      />

      {/* Cobalt Blue & Saffron Amber Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`css-cobalt-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: COBALT & SAFFRON SUITE SYUKURAN KEEPSAKE FOLIO COVER
          (Zero Wakaf Pass — Matte Cobalt Geometric Star Shell, Left Stitched
          Cobalt Spine, Crisp Chalk Ivory Card, Sunlit Courtyard & Saffron
          Skylight Arch Window, Vellum "Alhamdulillah" Band + Silver Wax Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="css-cover-stage">
          <section
            className={`css-folio-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Syukuran Cobalt & Saffron Suite"
          >
            {/* Signature Left Stitched Cobalt Blue Leather Spine */}
            <div className="css-cobalt-spine" aria-hidden="true" />

            <div className="css-folio-card">
              {/* Top Cobalt Blue & Saffron Location + Year Ribbon */}
              <div className="css-folio-topbar">
                <span className="css-loc-pill">
                  <span className="css-loc-dot" aria-hidden="true" />
                  <span>{locationBadge}</span>
                </span>
                <span className="css-year-pill">{eventYear}</span>
              </div>

              {/* Geometric Saffron & Silver Star-Crescent Crest */}
              <div className="css-crest-wrap">
                <CobaltStarCrestSvg className="css-crest-svg" />
              </div>

              {/* Full-Width Sunlit Courtyard, Saffron Skylight & Cobalt Reflecting Pool Window */}
              <div
                ref={archViewportRef}
                className="css-arch-viewport"
                onClick={handleOpenCourtyard}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenCourtyard();
                  }
                }}
                aria-label="Buka kisi pelataran masjid dan hidupkan cahaya saffron Cobalt & Saffron Suite"
              >
                <div className="css-arch-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroDisplayPhoto}
                    alt={
                      coverPhoto
                        ? `Foto ${namaUtama}`
                        : "Pelataran Masjid, Langit Kaca Saffron & Kolam Pantul Kobalt"
                    }
                    className="css-arch-photo"
                    style={{ objectPosition: coverPhoto ? "center 24%" : "center 48%" }}
                  />
                  <div className="css-arch-sheen" aria-hidden="true" />
                  <div className="css-arch-kicker">{judulSampul}</div>
                </div>
              </div>

              {/* Frosted Vellum Belly Band: "Alhamdulillah" + Clickable Brushed-Silver Wax Seal */}
              <div className="css-vellum-band">
                <div className="css-vellum-art" aria-hidden="true">
                  <VellumAlhamdulillahCobaltBandSvg className="css-vellum-svg" />
                </div>
                <button
                  type="button"
                  className={`css-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenCourtyard}
                  aria-label="Ketuk segel lilin perak untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/cobalt-saffron-wax-seal.png"
                    alt="Segel Lilin Perak Berukir Bintang & Bulan Sabit"
                    className="css-seal-img"
                  />
                </button>
              </div>

              {/* Crisp Chalk Ivory Deckle-Edge Cotton Letter Content */}
              <div className="css-folio-body">
                <h1 className="css-cover-title">{namaUtama}</h1>
                <div className="css-cover-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="css-cover-note">{catatanSyukuran}</p>
                ) : null}

                <CobaltArchDividerSvg className="css-divider-svg" />

                <div className="css-cover-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="css-cover-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="css-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* High-Contrast Chalk Ivory & Cobalt Blue Guest Plaque */}
                <div className="css-guest-plaque" aria-label="Penerima Undangan">
                  <span className="css-guest-kicker">KEPADA YTH. BAPAK / IBU / SAUDARA/I</span>
                  <strong className="css-guest-name">{guestName}</strong>
                  <span className="css-guest-note">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                {/* Cobalt Blue & Saffron Amber Entrance CTA Button */}
                <button
                  type="button"
                  className="css-open-btn"
                  onClick={handleOpenCourtyard}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Pelataran Syukur..." : "Buka Pelataran Syukur"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="css-cta-caption">
                  Ketuk pelataran masjid, segel perak, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & DOA) & SECTION 3 (KELUARGA & RSVP)
           ================================================================ */
        <main className="css-content-shell">
          {effectiveSection === "event" ? (
            <article
              className={`css-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Detail Acara Syukuran Cobalt & Saffron Suite"
            >
              {/* Header Section 2 */}
              <header className="css-sheet-head">
                <CobaltStarCrestSvg className="css-sheet-crest" />
                <span className="css-sheet-arabic">الْحَمْدُ لِلَّهِ</span>
                <span className="css-sheet-eyebrow">{judulSampul}</span>
                <p className="css-sheet-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="css-sheet-intro">
                  {kataPembuka ? (
                    kataPembuka
                  ) : (
                    <>
                      Dengan memanjatkan puji syukur ke hadirat Allah SWT atas segala limpahan
                      rahmat, amanah, dan keberkahan-Nya, kami mengundang Bapak/Ibu/Saudara/i untuk
                      menghadiri <strong>{labelAcara.toLowerCase()}</strong> kami:
                    </>
                  )}
                </p>

                <h2 className="css-sheet-title">{namaUtama}</h2>
                <div className="css-sheet-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="css-sheet-note-box">{catatanSyukuran}</p>
                ) : null}

                <CobaltArchDividerSvg className="css-divider-svg" />

                {/* Optional Acara Photo */}
                {acaraPhoto ? (
                  <div className="css-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaUtama} className="css-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="css-countdown" aria-label="Hitung mundur acara">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="css-cd-box">
                        <strong className="css-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="css-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Acara + Interactive Calendar */}
              <section className="css-section" aria-label="Waktu dan Lokasi Acara">
                <div className="css-sec-head">
                  <span className="css-sec-kicker">{tempatSingkat}</span>
                  <h3 className="css-sec-title">Waktu &amp; Lokasi Acara</h3>
                </div>

                <div className="css-event-grid">
                  <div className="css-info-stack">
                    <div className="css-info-card">
                      <div className="css-info-icon">
                        <CobaltDateIconSvg className="css-info-icon-svg" />
                      </div>
                      <div>
                        <span className="css-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="css-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="css-info-card">
                      <div className="css-info-icon">
                        <CobaltTimeIconSvg className="css-info-icon-svg" />
                      </div>
                      <div>
                        <span className="css-info-lbl">Waktu Pelaksanaan</span>
                        <strong className="css-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="css-info-card">
                      <div className="css-info-icon">
                        <CobaltLocationIconSvg className="css-info-icon-svg" />
                      </div>
                      <div>
                        <span className="css-info-lbl">Tempat Acara</span>
                        <strong className="css-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="css-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="css-cal-head">{calendarData.monthYear}</div>
                    <div className="css-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="css-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`css-cal-cell${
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
                <div className="css-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="css-btn-primary"
                  >
                    Buka Google Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="css-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                </div>
              </section>

              {/* Optional Tausiyah / Pengisi Acara / Hiburan */}
              {showHiburan && hiburan ? (
                <section className="css-section" aria-label="Tausiyah dan Pengisi Acara">
                  <div className="css-highlight-box">
                    <span className="css-sec-kicker">Rangkaian Syukuran</span>
                    <strong className="css-highlight-title">{hiburan}</strong>
                  </div>
                </section>
              ) : null}

              {/* Optional Dresscode */}
              {showDresscode ? (
                <section className="css-section" aria-label="Panduan Busana">
                  <div className="css-sec-head">
                    <span className="css-sec-kicker">Panduan Busana</span>
                    <h3 className="css-sec-title">Dress Code</h3>
                  </div>
                  <div className="css-dress-box">
                    <div className="css-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="css-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="css-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Optional Rundown */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="css-section" aria-label="Susunan Acara">
                  <div className="css-sec-head">
                    <span className="css-sec-kicker">Agenda</span>
                    <h3 className="css-sec-title">Susunan Acara</h3>
                  </div>
                  <div className="css-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="css-tl-item">
                        <span className="css-tl-time">{item.time}</span>
                        <div className="css-tl-body">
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
                <section className="css-section" aria-label="Ayat dan Doa Syukur">
                  <blockquote className="css-quote-box">
                    <p>&ldquo;{ayat}&rdquo;</p>
                  </blockquote>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="css-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("family")}
                  className="css-nav-btn"
                >
                  <span>Penyelenggara, Doa &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ================================================================
               SECTION 3: PENYELENGGARA, GALERI, AMPLOP DIGITAL & RSVP
               ================================================================ */
            <article
              className={`css-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Penyelenggara, Dokumentasi, dan Konfirmasi Kehadiran"
            >
              <header className="css-sheet-head">
                <span className="css-sheet-eyebrow">PENYELENGGARA &amp; SILATURAHMI</span>
                <h2 className="css-sheet-title">Kami yang Berbahagia</h2>
                <CobaltArchDividerSvg className="css-divider-svg" />
              </header>

              {/* Tuan Rumah & Alamat */}
              <section className="css-section">
                <div className="css-hosts-grid">
                  {hostList.map((person, idx) => (
                    <div key={idx} className="css-host-card">
                      <strong>{person.nama}</strong>
                      {person.keterangan ? (
                        <p className="css-preline">{person.keterangan}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
                {alamatKeluarga ? (
                  <div className="css-address-box">
                    <span className="css-info-lbl">Alamat Pelataran / Sekretariat</span>
                    <p className="css-preline">{alamatKeluarga}</p>
                  </div>
                ) : null}
              </section>

              {/* Turut Mengundang */}
              {showTurutMengundang && turutList.length > 0 ? (
                <section className="css-section" aria-label="Turut Mengundang">
                  <div className="css-sec-head">
                    <span className="css-sec-kicker">Komunitas &amp; Keluarga Besar</span>
                    <h3 className="css-sec-title">Turut Mengundang</h3>
                  </div>
                  <ul className="css-turut-list">
                    {turutList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Optional Galeri / Dokumentasi */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <CobaltGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Amplop Digital / Wakaf */}
              {showAmplop && accounts.length > 0 ? (
                <section className="css-section" aria-label="Tanda Kasih dan Wakaf">
                  <div className="css-sec-head">
                    <span className="css-sec-kicker">Tanda Kasih &amp; Wakaf</span>
                    <h3 className="css-sec-title">Amplop Digital</h3>
                  </div>
                  <div className="css-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="css-bank-card">
                          <span className="css-bank-badge">{acc.label}</span>
                          <strong className="css-bank-no">{acc.no}</strong>
                          <span className="css-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="css-copy-btn"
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
              <section className="css-section" aria-label="Konfirmasi Kehadiran dan Doa">
                <div className="css-sec-head">
                  <span className="css-sec-kicker">Konfirmasi Kehadiran</span>
                  <h3 className="css-sec-title">Doa &amp; RSVP</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="css-rsvp-done" role="status">
                    <h4>Alhamdulillah, Terima Kasih!</h4>
                    <p>
                      Konfirmasi kehadiran dan untaian doa Anda untuk{" "}
                      <strong>{namaUtama}</strong> telah kami terima.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="css-rsvp-form">
                    <div className="css-field">
                      <label htmlFor="css-rsvp-name">Nama Bapak/Ibu/Saudara/i</label>
                      <input
                        id="css-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="css-field">
                      <span>Konfirmasi Kehadiran</span>
                      <div className="css-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`css-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`css-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="css-field">
                      <label htmlFor="css-rsvp-msg">Ucapan &amp; Doa</label>
                      <textarea
                        id="css-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan doa dan ucapan keberkahan terbaik..."
                      />
                    </div>

                    {rsvpError ? <p className="css-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="css-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Ucapan & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="css-closing">
                <p className="css-closing-text">{footerText}</p>
                <div className="css-closing-host">
                  {namaTuanRumah} · {sekeluarga}
                </div>
              </footer>

              {/* Back to Section 2 */}
              <div className="css-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("event")}
                  className="css-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Detail Acara</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="css-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection("event")}
              className={`css-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
            >
              Acara &amp; Doa
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("family")}
              className={`css-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
            >
              Keluarga &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
