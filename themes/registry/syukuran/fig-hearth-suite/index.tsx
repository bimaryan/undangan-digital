"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { FallingFigMotes } from "./FallingFigMotes";
import { FigGallery } from "./FigGallery";
import { FigHearthOverlay, type FigOriginRect } from "./FigHearthOverlay";
import {
  FigArchDividerSvg,
  FigDateIconSvg,
  FigLeafCrestSvg,
  FigLocationIconSvg,
  FigTimeIconSvg,
  VellumAlhamdulillahFigBandSvg,
} from "./FigOrnamentsSvg";
import "./fig-hearth-suite.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7112 8845 30", name: "H. Ahmad Dahlan" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "144 00 2188 731", name: "Hj. Fatimah" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#5A2843", "#B46042", "#9C7840", "#FBF8F2", "#3E192D"];

const DEFAULT_RUNDOWN = [
  {
    time: "13.00",
    title: "Penyambutan & Silaturahmi Keluarga",
    desc: "Penyambutan sanak saudara dari perantauan, ramah tamah di teras rumah utama, serta foto keluarga.",
  },
  {
    time: "14.00",
    title: "Doa Syukur Pulang Kampung & Tausiyah",
    desc: "Pembacaan Alhamdulillah, doa keberkahan keluarga lintas generasi, serta sambutan sesepuh.",
  },
  {
    time: "15.15",
    title: "Jamuan Keluarga & Kisah Kenangan",
    desc: "Santap bersama di meja jamuan halaman dalam suasana hangat penuh kekeluargaan.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Keluarga Besar H. Ahmad Dahlan & Hj. Fatimah",
    keterangan: "Tuan Rumah · Rumah Utama Keluarga\n(Ngawi, Jawa Timur)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Putra-Putri & Menantu Keluarga Besar H. Ahmad Dahlan",
  "Para Cucu & Generasi Penerus Keluarga",
  "Kerabat & Sanak Saudara di Perantauan",
  "Sesepuh & Tetangga Sekitar Rumah Utama Ngawi",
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
    const parsed = new Date(`${clean}T13:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2027-09-18T13:00:00+07:00");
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

export default function FigHearthSuiteTheme({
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
  const [gatefoldActive, setGatefoldActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<FigOriginRect | null>(null);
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

  // Full 5-point Syukuran content fields (Pulang Kampung, Reuni Keluarga, Rumah Baru, dll.)
  const judulSampul = (dj.judul_sampul || "WALIMATUL SYUKUR").trim();
  const labelAcara = (dj.label_acara || "Syukuran Pulang Kampung & Reuni Keluarga")
    .replace(/:$/, "")
    .trim();
  const namaUtama = (
    data?.nama_anak || "Keluarga Besar H. Ahmad Dahlan & Hj. Fatimah"
  ).trim();
  const namaTuanRumah = (
    data?.nama_orang_tua || "Bapak H. Ahmad Dahlan & Ibu Hj. Fatimah"
  ).trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();
  const catatanSyukuran = (
    dj.catatan_syukuran || "Syukuran Pulang Kampung, Silaturahmi & Jamuan Keluarga Besar"
  ).trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "18 September 2027").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 13.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Rumah Utama & Pendopo Keluarga, Ngawi").trim();
  const lokasi = (
    data?.lokasi || "Rumah Utama & Pendopo Keluarga, Jl. Merdeka Timur No. 28, Ngawi"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Tausiyah Silaturahmi, Doa Bersama & Jamuan Keluarga").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Merdeka Timur No. 28\nNgawi, Jawa Timur"
  ).trim();
  const ayat = (
    data?.ayat?.trim() ||
    "Sesungguhnya jika kamu bersyukur, pasti Kami akan menambah (nikmat) kepadamu. (QS. Ibrahim: 7)"
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk menyambung tali silaturahmi serta memanjatkan doa syukur bersama keluarga kami."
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
    dj.dresscode_note || "Fig Purple, Baked Terracotta & Warm Chalk"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/fig-hearth-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "FIG & HEARTH");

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

  const handleOpenGatefold = () => {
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
    setGatefoldActive(true);
  };

  const handleGatefoldPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleGatefoldComplete = () => {
    setGatefoldActive(false);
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
      : "Alunan Hangat Pulang Kampung & Syukur";

  return (
    <div className={`fhs-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Limewash Grey, Velvet Fig-Plum Ribbon, Fresh Figs & Terracotta Envelope Flat-Lay */}
      <div className="fhs-backdrop" aria-hidden="true" />

      {/* Gently Drifting Fig Leaves, Velvet Plum Petals & Aged-Bronze Motes */}
      <FallingFigMotes density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: 3D Ivory Cotton Gatefold Archway & Living Homecoming Courtyard */}
      <FigHearthOverlay
        active={gatefoldActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaUtama={namaUtama}
        namaTuanRumah={namaTuanRumah}
        onDoorsPeak={handleGatefoldPeak}
        onComplete={handleGatefoldComplete}
      />

      {/* Fig Plum & Baked Terracotta Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`fhs-plum-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: FIG & HEARTH SUITE SYUKURAN KEEPSAKE FOLIO COVER
          (Zero Homecoming Pass — Matte Terracotta & Fig-Plum Star Shell,
          Left Velvet Fig-Plum Stitched Spine, Ivory Cotton Card, Brick Fig
          Archway & Family Banquet Window, Vellum "Alhamdulillah" Band + Bronze Wax Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="fhs-cover-stage">
          <section
            className={`fhs-folio-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Syukuran Fig & Hearth Suite"
          >
            {/* Signature Left Stitched Fig-Plum Velvet Leather Spine */}
            <div className="fhs-plum-spine" aria-hidden="true" />

            <div className="fhs-folio-card">
              {/* Top Fig Plum & Terracotta Location + Year Ribbon */}
              <div className="fhs-folio-topbar">
                <span className="fhs-loc-pill">
                  <span className="fhs-loc-dot" aria-hidden="true" />
                  <span>{locationBadge}</span>
                </span>
                <span className="fhs-year-pill">{eventYear}</span>
              </div>

              {/* Aged-Bronze Fig Leaf & Crescent Crest */}
              <div className="fhs-crest-wrap">
                <FigLeafCrestSvg className="fhs-crest-svg" />
              </div>

              {/* Full-Width Terracotta Brick Fig Archway & Warm Family Banquet Courtyard */}
              <div
                ref={archViewportRef}
                className="fhs-arch-viewport"
                onClick={handleOpenGatefold}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenGatefold();
                  }
                }}
                aria-label="Buka sayap gatefold dan masuk ke gerbang jamuan keluarga Fig & Hearth Suite"
              >
                <div className="fhs-arch-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroDisplayPhoto}
                    alt={
                      coverPhoto
                        ? `Foto ${namaUtama}`
                        : "Gerbang Bata Terakota Berbuah Ara & Meja Jamuan Keluarga Senja"
                    }
                    className="fhs-arch-photo"
                    style={{ objectPosition: coverPhoto ? "center 24%" : "center 52%" }}
                  />
                  <div className="fhs-arch-sheen" aria-hidden="true" />
                  <div className="fhs-arch-kicker">{judulSampul}</div>
                </div>
              </div>

              {/* Frosted Vellum Belly Band: "Alhamdulillah" + Clickable Aged-Bronze Fig Leaf Wax Seal */}
              <div className="fhs-vellum-band">
                <div className="fhs-vellum-art" aria-hidden="true">
                  <VellumAlhamdulillahFigBandSvg className="fhs-vellum-svg" />
                </div>
                <button
                  type="button"
                  className={`fhs-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenGatefold}
                  aria-label="Ketuk segel lilin perunggu daun ara untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/fig-hearth-wax-seal.png"
                    alt="Segel Lilin Perunggu Berukir Daun Ara & Bulan Sabit"
                    className="fhs-seal-img"
                  />
                </button>
              </div>

              {/* Ivory Cotton Deckle-Edge Letter Content */}
              <div className="fhs-folio-body">
                <h1 className="fhs-cover-title">{namaUtama}</h1>
                <div className="fhs-cover-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="fhs-cover-note">{catatanSyukuran}</p>
                ) : null}

                <FigArchDividerSvg className="fhs-divider-svg" />

                <div className="fhs-cover-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="fhs-cover-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="fhs-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* High-Contrast Ivory Cotton & Fig Plum Guest Plaque */}
                <div className="fhs-guest-plaque" aria-label="Penerima Undangan">
                  <span className="fhs-guest-kicker">KEPADA YTH. BAPAK / IBU / SAUDARA/I</span>
                  <strong className="fhs-guest-name">{guestName}</strong>
                  <span className="fhs-guest-note">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                {/* Velvet Fig Plum & Aged Bronze Gatefold Entrance CTA Button */}
                <button
                  type="button"
                  className="fhs-open-btn"
                  onClick={handleOpenGatefold}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Gerbang Syukur..." : "Buka Gerbang Syukur"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="fhs-cta-caption">
                  Ketuk gerbang halaman, segel perunggu, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & DOA) & SECTION 3 (KELUARGA & RSVP)
           ================================================================ */
        <main className="fhs-content-shell">
          {effectiveSection === "event" ? (
            <article
              className={`fhs-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Detail Acara Syukuran Fig & Hearth Suite"
            >
              {/* Header Section 2 */}
              <header className="fhs-sheet-head">
                <FigLeafCrestSvg className="fhs-sheet-crest" />
                <span className="fhs-sheet-arabic">الْحَمْدُ لِلَّهِ</span>
                <span className="fhs-sheet-eyebrow">{judulSampul}</span>
                <p className="fhs-sheet-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="fhs-sheet-intro">
                  {kataPembuka ? (
                    kataPembuka
                  ) : (
                    <>
                      Dengan memanjatkan puji syukur ke hadirat Allah SWT atas segala limpahan
                      rahmat, kesehatan, dan kesempatan berkumpul kembali, kami mengundang
                      Bapak/Ibu/Saudara/i untuk menghadiri{" "}
                      <strong>{labelAcara.toLowerCase()}</strong> kami:
                    </>
                  )}
                </p>

                <h2 className="fhs-sheet-title">{namaUtama}</h2>
                <div className="fhs-sheet-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="fhs-sheet-note-box">{catatanSyukuran}</p>
                ) : null}

                <FigArchDividerSvg className="fhs-divider-svg" />

                {/* Optional Acara Photo */}
                {acaraPhoto ? (
                  <div className="fhs-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaUtama} className="fhs-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="fhs-countdown" aria-label="Hitung mundur acara">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="fhs-cd-box">
                        <strong className="fhs-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="fhs-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Acara + Interactive Calendar */}
              <section className="fhs-section" aria-label="Waktu dan Lokasi Acara">
                <div className="fhs-sec-head">
                  <span className="fhs-sec-kicker">{tempatSingkat}</span>
                  <h3 className="fhs-sec-title">Waktu &amp; Lokasi Acara</h3>
                </div>

                <div className="fhs-event-grid">
                  <div className="fhs-info-stack">
                    <div className="fhs-info-card">
                      <div className="fhs-info-icon">
                        <FigDateIconSvg className="fhs-info-icon-svg" />
                      </div>
                      <div>
                        <span className="fhs-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="fhs-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="fhs-info-card">
                      <div className="fhs-info-icon">
                        <FigTimeIconSvg className="fhs-info-icon-svg" />
                      </div>
                      <div>
                        <span className="fhs-info-lbl">Waktu Pelaksanaan</span>
                        <strong className="fhs-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="fhs-info-card">
                      <div className="fhs-info-icon">
                        <FigLocationIconSvg className="fhs-info-icon-svg" />
                      </div>
                      <div>
                        <span className="fhs-info-lbl">Tempat Acara</span>
                        <strong className="fhs-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="fhs-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="fhs-cal-head">{calendarData.monthYear}</div>
                    <div className="fhs-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="fhs-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`fhs-cal-cell${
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
                <div className="fhs-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="fhs-btn-primary"
                  >
                    Buka Google Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="fhs-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                </div>
              </section>

              {/* Optional Tausiyah / Pengisi Acara / Hiburan */}
              {showHiburan && hiburan ? (
                <section className="fhs-section" aria-label="Rangkaian Syukuran dan Tausiyah">
                  <div className="fhs-highlight-box">
                    <span className="fhs-sec-kicker">Rangkaian Syukuran</span>
                    <strong className="fhs-highlight-title">{hiburan}</strong>
                  </div>
                </section>
              ) : null}

              {/* Optional Dresscode */}
              {showDresscode ? (
                <section className="fhs-section" aria-label="Panduan Busana">
                  <div className="fhs-sec-head">
                    <span className="fhs-sec-kicker">Panduan Busana</span>
                    <h3 className="fhs-sec-title">Dress Code</h3>
                  </div>
                  <div className="fhs-dress-box">
                    <div className="fhs-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="fhs-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="fhs-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Optional Rundown */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="fhs-section" aria-label="Susunan Acara">
                  <div className="fhs-sec-head">
                    <span className="fhs-sec-kicker">Agenda</span>
                    <h3 className="fhs-sec-title">Susunan Acara</h3>
                  </div>
                  <div className="fhs-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="fhs-tl-item">
                        <span className="fhs-tl-time">{item.time}</span>
                        <div className="fhs-tl-body">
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
                <section className="fhs-section" aria-label="Ayat dan Doa Syukur">
                  <blockquote className="fhs-quote-box">
                    <p>&ldquo;{ayat}&rdquo;</p>
                  </blockquote>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="fhs-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("family")}
                  className="fhs-nav-btn"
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
              className={`fhs-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Keluarga Tuan Rumah, Dokumentasi, dan Konfirmasi Kehadiran"
            >
              <header className="fhs-sheet-head">
                <span className="fhs-sheet-eyebrow">KELUARGA &amp; SILATURAHMI</span>
                <h2 className="fhs-sheet-title">Kami yang Berbahagia</h2>
                <FigArchDividerSvg className="fhs-divider-svg" />
              </header>

              {/* Tuan Rumah & Alamat */}
              <section className="fhs-section">
                <div className="fhs-hosts-grid">
                  {hostList.map((person, idx) => (
                    <div key={idx} className="fhs-host-card">
                      <strong>{person.nama}</strong>
                      {person.keterangan ? (
                        <p className="fhs-preline">{person.keterangan}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
                {alamatKeluarga ? (
                  <div className="fhs-address-box">
                    <span className="fhs-info-lbl">Alamat Rumah Utama Keluarga</span>
                    <p className="fhs-preline">{alamatKeluarga}</p>
                  </div>
                ) : null}
              </section>

              {/* Turut Mengundang */}
              {showTurutMengundang && turutList.length > 0 ? (
                <section className="fhs-section" aria-label="Turut Mengundang">
                  <div className="fhs-sec-head">
                    <span className="fhs-sec-kicker">Keluarga Besar &amp; Kerabat</span>
                    <h3 className="fhs-sec-title">Turut Mengundang</h3>
                  </div>
                  <ul className="fhs-turut-list">
                    {turutList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Optional Galeri / Dokumentasi */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <FigGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Amplop Digital / Tanda Kasih */}
              {showAmplop && accounts.length > 0 ? (
                <section className="fhs-section" aria-label="Tanda Kasih dan Amplop Digital">
                  <div className="fhs-sec-head">
                    <span className="fhs-sec-kicker">Tanda Kasih &amp; Silaturahmi</span>
                    <h3 className="fhs-sec-title">Amplop Digital</h3>
                  </div>
                  <div className="fhs-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="fhs-bank-card">
                          <span className="fhs-bank-badge">{acc.label}</span>
                          <strong className="fhs-bank-no">{acc.no}</strong>
                          <span className="fhs-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="fhs-copy-btn"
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
              <section className="fhs-section" aria-label="Konfirmasi Kehadiran dan Doa">
                <div className="fhs-sec-head">
                  <span className="fhs-sec-kicker">Konfirmasi Kehadiran</span>
                  <h3 className="fhs-sec-title">Doa &amp; RSVP</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="fhs-rsvp-done" role="status">
                    <h4>Alhamdulillah, Terima Kasih!</h4>
                    <p>
                      Konfirmasi kehadiran dan untaian doa Anda untuk{" "}
                      <strong>{namaUtama}</strong> telah kami terima.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="fhs-rsvp-form">
                    <div className="fhs-field">
                      <label htmlFor="fhs-rsvp-name">Nama Bapak/Ibu/Saudara/i</label>
                      <input
                        id="fhs-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="fhs-field">
                      <span>Konfirmasi Kehadiran</span>
                      <div className="fhs-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`fhs-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`fhs-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="fhs-field">
                      <label htmlFor="fhs-rsvp-msg">Ucapan &amp; Doa</label>
                      <textarea
                        id="fhs-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan doa dan ucapan hangat untuk keluarga..."
                      />
                    </div>

                    {rsvpError ? <p className="fhs-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="fhs-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Ucapan & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="fhs-closing">
                <p className="fhs-closing-text">{footerText}</p>
                <div className="fhs-closing-host">
                  {namaTuanRumah} · {sekeluarga}
                </div>
              </footer>

              {/* Back to Section 2 */}
              <div className="fhs-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("event")}
                  className="fhs-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Detail Acara</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="fhs-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection("event")}
              className={`fhs-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
            >
              Acara &amp; Doa
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("family")}
              className={`fhs-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
            >
              Keluarga &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
