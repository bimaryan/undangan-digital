"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { FallingHarvestWheat } from "./FallingHarvestWheat";
import { HarvestHearthGallery } from "./HarvestHearthGallery";
import { HarvestHearthOverlay, type PortalOriginRect } from "./HarvestHearthOverlay";
import {
  HarvestDateIconSvg,
  HarvestLocationIconSvg,
  HarvestTimeIconSvg,
  HarvestWheatDividerSvg,
  VellumAlhamdulillahWheatBandSvg,
} from "./HarvestOrnamentsSvg";
import "./harvest-hearth.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7182 4093 15", name: "Bpk. H. Ridwan" },
  { id: "bca", type: "bank", label: "BCA", no: "5210 6618 42", name: "Ibu Hj. Aminah" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#2F4834", "#C9963F", "#9E6234", "#F8F3E8", "#5A4331"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.30",
    title: "Penyambutan Tamu & Pembacaan Ayat Suci Al-Qur'an",
    desc: "Penyambutan kerabat, tetangga, dan sahabat di kediaman dalam suasana hangat penuh kekeluargaan.",
  },
  {
    time: "10.15",
    title: "Tausiyah Singkat & Doa Syukur Bersama",
    desc: "Memanjatkan rasa syukur Alhamdulillah atas limpahan nikmat, keselamatan, dan keberkahan dari Allah SWT.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah & Santap Siang Bersama",
    desc: "Menikmati hidangan syukuran bersama keluarga besar dan tamu undangan.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. H. Ridwan & Ibu Hj. Aminah",
    keterangan: "Tuan Rumah · Keluarga Besar\n(Cluster Harmoni Residence, Indramayu)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Ahmad Fauzi — Indramayu",
  "Keluarga Besar Ibu Hj. Siti Rahmah — Cirebon",
  "Ust. H. Lukman Hakim — Pimpinan Majelis Doa Harmoni",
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

export default function HarvestHearthTheme({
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
  const [envActive, setEnvActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<PortalOriginRect | null>(null);
  const hearthViewportRef = useRef<HTMLDivElement>(null);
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

  // Syukuran Feature Flags (matches lib/orderPresets.ts syukuran defaults + all optional features)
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

  // Syukuran content fields (works cleanly for Rumah Baru, Aqiqah, Haji, Kelulusan, dll.)
  const judulSampul = (dj.judul_sampul || "UNDANGAN SYUKURAN").trim();
  const labelAcara = (dj.label_acara || "Tasyakuran").replace(/:$/, "").trim();
  const namaUtama = (data?.nama_anak || "Tasyakuran Rumah Baru").trim();
  const namaTuanRumah = (data?.nama_orang_tua || "Keluarga Bpk. H. Ridwan & Ibu Hj. Aminah").trim();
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
  const tempatSingkat = (dj.tempat_singkat || "Cluster Harmoni Residence, Indramayu").trim();
  const lokasi = (
    data?.lokasi ||
    "Cluster Harmoni Residence Blok A5, Jl. Merdeka No. 28, Indramayu"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Tausiyah & Do'a Bersama").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Cluster Harmoni Residence Blok A5\nIndramayu, Jawa Barat"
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

  const dresscodeNote = (dj.dresscode_note || "Busana Muslim Rapi · Forest Moss, Warm Ivory & Gold").trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/harvest-hearth-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "HARVEST & HEARTH");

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

  const handleOpenEnvelope = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    const rect = hearthViewportRef.current?.getBoundingClientRect();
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
    setEnvActive(true);
  };

  const handleEnvelopePeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleEnvelopeComplete = () => {
    setEnvActive(false);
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
      : "Alunan Doa Syukur & Akustik Teduh";

  return (
    <div className={`hvh-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Smoked Oak Timber, Oatmeal Woven Linen, Rattan & Golden Wheat Backdrop */}
      <div className="hvh-backdrop" aria-hidden="true" />

      {/* Gently Drifting Golden Wheat Grains, Warm Hearth Embers & Moss Leaves */}
      <FallingHarvestWheat density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Cinematic Portal Zoom-In Into the Sunlit Harvest Cover World */}
      <HarvestHearthOverlay
        active={envActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        subtitle={namaUtama}
        onDoorsPeak={handleEnvelopePeak}
        onComplete={handleEnvelopeComplete}
      />

      {/* Forest Moss & Honey Gold Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`hvh-moss-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: AUTHENTIC SYUKURAN FOREST-MOSS & WARM IVORY GRATITUDE FOLIO
          Left Cognac-Tan Stitched Leather Binding + Forest Moss Velvet Trim,
          Dynamic Location & Year Header, Full-Width Sunlit Harvest Hearth Window,
          Frosted Vellum "Alhamdulillah" Wheat Sash + 56px Gold Wheat Wax Seal,
          High-Contrast Cognac-Oatmeal Guest Plaque & "Buka Surat Syukur →" CTA.
          (Zero VIP Pass!)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="hvh-cover-stage">
          <section
            className={`hvh-folio-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Syukuran Harvest & Hearth"
          >
            {/* Left Stitched Cognac-Leather Binding Strip (Signature Syukuran Keepsake) */}
            <div className="hvh-leather-spine" aria-hidden="true" />

            <div className="hvh-folio-card">
              {/* Top Forest-Moss Dynamic Location & Year Ribbon */}
              <div className="hvh-folio-topbar">
                <span className="hvh-loc-pill">
                  <span className="hvh-loc-crescent" aria-hidden="true">☪</span>
                  <span>{locationBadge}</span>
                </span>
                <span className="hvh-year-pill">{eventYear}</span>
              </div>

              {/* Full-Width Symmetric Sunlit Harvest & Hearth Photo Window (Clickable Portal) */}
              <div
                ref={hearthViewportRef}
                className="hvh-hearth-viewport"
                onClick={handleOpenEnvelope}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenEnvelope();
                  }
                }}
                aria-label="Masuk ke dunia Harvest & Hearth untuk membuka undangan"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroDisplayPhoto}
                  alt={coverPhoto ? `Foto ${namaUtama}` : "Ladang Gandum Keemasan & Lentera Senja Harvest & Hearth"}
                  className="hvh-hearth-photo"
                  style={{ objectPosition: coverPhoto ? "center 24%" : "center 42%" }}
                />
                <div className="hvh-hearth-sheen" aria-hidden="true" />
                <div className="hvh-hearth-kicker-badge">{judulSampul}</div>
              </div>

              {/* Frosted Vellum "Alhamdulillah" Wheat Sash + Interactive 56px Gold Wheat Wax Seal */}
              <div className="hvh-folio-sash">
                <div className="hvh-folio-sash-art" aria-hidden="true">
                  <VellumAlhamdulillahWheatBandSvg className="hvh-folio-sash-svg" />
                </div>
                <button
                  type="button"
                  className={`hvh-sash-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenEnvelope}
                  aria-label="Ketuk segel lilin ikatan gandum emas untuk membuka undangan syukuran"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/harvest-hearth-wax-seal.png"
                    alt="Segel Lilin Ikatan Gandum & Bulan Sabit"
                    className="hvh-sash-seal-img"
                  />
                </button>
              </div>

              {/* Warm Ivory Cotton Gratitude Letter Content */}
              <div className="hvh-folio-body">
                <h1 className="hvh-cover-title">{namaUtama}</h1>
                <div className="hvh-cover-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="hvh-cover-note">{catatanSyukuran}</p>
                ) : null}

                <div className="hvh-cover-ornament" aria-hidden="true">
                  <span className="hvh-orn-line" />
                  <span className="hvh-orn-grain" />
                  <span className="hvh-orn-line" />
                </div>

                <div className="hvh-cover-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="hvh-cover-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="hvh-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* High-Contrast Cognac-Tan & Oatmeal Linen Guest Plaque */}
                <div className="hvh-guest-plaque" aria-label="Penerima Undangan">
                  <span className="hvh-guest-kicker">KEPADA YTH. BAPAK / IBU / SAUDARA/I</span>
                  <strong className="hvh-guest-name">{guestName}</strong>
                  <span className="hvh-guest-note">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                {/* Forest Moss Green & Antique Gold Entrance CTA Button */}
                <button
                  type="button"
                  className="hvh-open-btn"
                  onClick={handleOpenEnvelope}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Surat Syukur..." : "Buka Surat Syukur"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="hvh-cta-caption">
                  Ketuk jendela gambar, segel lilin gandum, atau tombol di atas untuk masuk
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & DOA SYUKUR) & SECTION 3 (KELUARGA & RSVP)
           ================================================================ */
        <main className="hvh-content-shell">
          {effectiveSection === "event" ? (
            <article
              key="section-event"
              className={`hvh-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              {/* Hero Welcome Header — Alhamdulillah & Info Utama Syukuran */}
              <header className="hvh-hero-banner">
                {!gridSpec.allowNoPhoto || acaraPhoto ? (
                  <div className="hvh-hero-arch-frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={acaraPhoto || "/images/harvest-hearth-editorial-cover.jpg"}
                      alt={acaraPhoto ? `Foto ${namaUtama}` : "Ladang Gandum & Lentera Senja Harvest & Hearth"}
                      className="hvh-hero-arch-img"
                    />
                  </div>
                ) : (
                  <div className="hvh-hero-seal-crest">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/harvest-hearth-wax-seal.png"
                      alt="Segel Lilin Ikatan Gandum"
                      className="hvh-hero-seal-img"
                    />
                  </div>
                )}

                <span className="hvh-kicker">{judulSampul}</span>
                <p className="hvh-arabic-blessing" lang="ar" dir="rtl">
                  الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ
                </p>
                <p className="hvh-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="hvh-opening-copy">
                  {kataPembuka ? (
                    kataPembuka
                  ) : (
                    <>
                      Dengan memanjatkan puji syukur kehadirat Allah SWT atas segala rahmat dan
                      karunia-Nya, kami bermaksud menyelenggarakan{" "}
                      <strong>{labelAcara.toLowerCase()}</strong>:
                    </>
                  )}
                </p>

                <h1 className="hvh-hero-title">{namaUtama}</h1>
                <div className="hvh-hero-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="hvh-hero-note">{catatanSyukuran}</p>
                ) : null}
                <HarvestWheatDividerSvg className="hvh-deco-divider" />

                {/* Hitung Mundur Menuju Hari Acara */}
                {showCountdown ? (
                  <div className="hvh-countdown-grid" aria-label="Hitung mundur hari acara">
                    <div className="hvh-countdown-box">
                      <span className="hvh-countdown-num">{countdown.days}</span>
                      <span className="hvh-countdown-lbl">Hari</span>
                    </div>
                    <div className="hvh-countdown-box">
                      <span className="hvh-countdown-num">{countdown.hours}</span>
                      <span className="hvh-countdown-lbl">Jam</span>
                    </div>
                    <div className="hvh-countdown-box">
                      <span className="hvh-countdown-num">{countdown.mins}</span>
                      <span className="hvh-countdown-lbl">Menit</span>
                    </div>
                    <div className="hvh-countdown-box">
                      <span className="hvh-countdown-num">{countdown.secs}</span>
                      <span className="hvh-countdown-lbl">Detik</span>
                    </div>
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Acara (Custom Harvest & Hearth Icons + Mini Calendar) */}
              <section className="hvh-block">
                <div className="hvh-section-head">
                  <span className="hvh-kicker">{tempatSingkat}</span>
                  <h2 className="hvh-section-title">Waktu &amp; Lokasi Acara</h2>
                  <HarvestWheatDividerSvg className="hvh-deco-divider" />
                </div>

                <div className="hvh-event-grid">
                  <div className="hvh-info-list">
                    <div className="hvh-info-row">
                      <span className="hvh-info-dot" aria-hidden="true">
                        <HarvestDateIconSvg className="hvh-info-svg" />
                      </span>
                      <div>
                        <span className="hvh-info-label">Hari &amp; Tanggal</span>
                        <span className="hvh-info-val">
                          {hariAcara}, {tanggalAcara}
                        </span>
                      </div>
                    </div>
                    <div className="hvh-info-row">
                      <span className="hvh-info-dot" aria-hidden="true">
                        <HarvestTimeIconSvg className="hvh-info-svg" />
                      </span>
                      <div>
                        <span className="hvh-info-label">Waktu Pelaksanaan</span>
                        <span className="hvh-info-val">{timeDisplay}</span>
                      </div>
                    </div>
                    <div className="hvh-info-row">
                      <span className="hvh-info-dot" aria-hidden="true">
                        <HarvestLocationIconSvg className="hvh-info-svg" />
                      </span>
                      <div>
                        <span className="hvh-info-label">Tempat Acara</span>
                        <span className="hvh-info-val">{lokasi}</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Calendar */}
                  <div className="hvh-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="hvh-cal-month">{calendarData.monthYear}</div>
                    <div className="hvh-cal-grid">
                      {["M", "S", "S", "R", "K", "J", "S"].map((dow, i) => (
                        <span key={i} className="hvh-cal-dow">
                          {dow}
                        </span>
                      ))}
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`hvh-cal-day${
                            day === calendarData.highlightDay ? " is-today" : ""
                          }`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="hvh-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="hvh-btn-primary"
                  >
                    <span>Lihat Lokasi di Google Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="hvh-btn-secondary"
                  >
                    <span>Simpan ke Kalender</span>
                  </a>
                </div>
              </section>

              {/* Tausiyah / Pengisi Acara / Hiburan (Optional) */}
              {showHiburan && hiburan ? (
                <section className="hvh-block hvh-hiburan-box">
                  <span className="hvh-kicker">Tausiyah &amp; Pengisi Acara</span>
                  <div className="hvh-hiburan-name">&ldquo; {hiburan} &rdquo;</div>
                </section>
              ) : null}

              {/* Dokumentasi Keluarga (Optional) */}
              {showGallery ? (
                <HarvestHearthGallery
                  spec={gridSpec}
                  items={galleryItems}
                  previewMode={previewMode}
                />
              ) : null}

              {/* Susunan Acara (Optional) */}
              {showRundown ? (
                <section className="hvh-block">
                  <div className="hvh-section-head">
                    <span className="hvh-kicker">Rangkaian Acara Syukuran</span>
                    <h2 className="hvh-section-title">Susunan Acara</h2>
                    <HarvestWheatDividerSvg className="hvh-deco-divider" />
                  </div>
                  <div className="hvh-rundown-list">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="hvh-rundown-item">
                        {item.time ? <span className="hvh-rundown-time">{item.time} WIB</span> : null}
                        <div className="hvh-rundown-title">{item.title}</div>
                        {item.desc ? <p className="hvh-rundown-desc">{item.desc}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Dresscode Tamu (Optional) */}
              {showDresscode ? (
                <section className="hvh-block">
                  <div className="hvh-section-head">
                    <span className="hvh-kicker">Nuansa Busana Tamu</span>
                    <h2 className="hvh-section-title">Dresscode</h2>
                    <HarvestWheatDividerSvg className="hvh-deco-divider" />
                  </div>
                  <div className="hvh-swatches" aria-label="Palet warna busana">
                    {dresscodeSwatches.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        className="hvh-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="hvh-dress-note">{dresscodeNote}</p>
                </section>
              ) : null}

              {/* Penutup Salam & Tuan Rumah */}
              <section className="hvh-block hvh-hosts-closing">
                <p className="hvh-honor-copy">{footerText}</p>
                <p className="hvh-salam" style={{ marginTop: 10 }}>
                  Wassalamu&apos;alaikum Wr. Wb.
                </p>
                <div className={`hvh-hosts-grid${hostList.length === 1 ? " is-single" : ""}`}>
                  {hostList.map((host, idx) => (
                    <div key={idx} className="hvh-host-card">
                      <strong className="hvh-host-name">{host.nama}</strong>
                      {host.keterangan ? (
                        <span className="hvh-host-desc">{host.keterangan}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="hvh-sekeluarga">{sekeluarga}</div>
              </section>

              <div className="hvh-nav-row">
                <button
                  type="button"
                  className="hvh-nav-btn"
                  onClick={() => handleSwitchSection("family")}
                >
                  <span>Keluarga, Doa &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ============================================================
               SECTION 3: KELUARGA, TURUT MENGUNDANG, AYAT SYUKUR, AMPLOP & RSVP
               ============================================================ */
            <article
              key="section-family"
              className={`hvh-sheet${
                turnAnim === "out-next"
                  ? " is-turning-out-next"
                  : turnAnim === "out-prev"
                    ? " is-turning-out-prev"
                    : ""
              }`}
            >
              <section className="hvh-block" style={{ marginTop: 0 }}>
                <div className="hvh-section-head">
                  <span className="hvh-kicker">Keluarga Besar &amp; Doa Syukur</span>
                  <h2 className="hvh-section-title">
                    {showTurutMengundang ? "Turut Mengundang & Keluarga" : "Tuan Rumah"}
                  </h2>
                  <HarvestWheatDividerSvg className="hvh-deco-divider" />
                </div>

                <div className={`hvh-family-cols${showTurutMengundang ? "" : " is-single"}`}>
                  {showTurutMengundang ? (
                    <div className="hvh-turut-card">
                      <h3 className="hvh-sub-heading">Turut Mengundang</h3>
                      <ol className="hvh-turut-ol">
                        {turutList.map((item, idx) => (
                          <li key={idx}>
                            {item.startsWith(`${idx + 1}.`) ? item : `${idx + 1}. ${item}`}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}

                  <div className="hvh-berbahagia-card">
                    <h3 className="hvh-sub-heading">Tuan Rumah</h3>
                    <div className="hvh-berbahagia-list">
                      {hostList.map((host, idx) => (
                        <div key={idx} className="hvh-berbahagia-item">
                          <strong>{host.nama}</strong>
                          {host.keterangan ? <p>{host.keterangan}</p> : null}
                        </div>
                      ))}
                    </div>
                    <div className="hvh-family-rule" />
                    <p className="hvh-family-address">{alamatKeluarga}</p>
                  </div>
                </div>

                <blockquote className="hvh-verse">&ldquo; {ayat} &rdquo;</blockquote>
              </section>

              {showAmplop ? (
                <section className="hvh-block">
                  <div className="hvh-section-head">
                    <span className="hvh-kicker">Tanda Kasih &amp; Doa</span>
                    <h2 className="hvh-section-title">Amplop Digital</h2>
                    <HarvestWheatDividerSvg className="hvh-deco-divider" />
                  </div>
                  <div className="hvh-account-grid">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      const isCopied = copiedId === accKey;
                      return (
                        <div key={accKey} className="hvh-account-card">
                          <div>
                            <div className="hvh-account-bank">{acc.label}</div>
                            <div className="hvh-account-no">{acc.no}</div>
                            <div className="hvh-account-name">a.n. {acc.name}</div>
                          </div>
                          <button
                            type="button"
                            className={`hvh-copy-btn${isCopied ? " is-copied" : ""}`}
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
              <section className="hvh-rsvp-section">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/harvest-hearth-wax-seal.png"
                  alt="Segel Lilin Ikatan Gandum & Bulan Sabit"
                  className="hvh-rsvp-seal"
                />
                <div className="hvh-section-head">
                  <span className="hvh-kicker">Alhamdulillah · Konfirmasi Kehadiran</span>
                  <h2 className="hvh-section-title">Doa &amp; RSVP</h2>
                  <HarvestWheatDividerSvg className="hvh-deco-divider" />
                </div>

                {rsvpSubmitted ? (
                  <div className="hvh-rsvp-done">
                    <h4>Jazakumullahu Khairan, {rsvpName || guestName}</h4>
                    <p>
                      Terima kasih atas konfirmasi kehadiran serta untaian doa terbaik untuk acara{" "}
                      <strong>{namaUtama}</strong>. Semoga Allah SWT membalas dengan keberkahan berlipat.
                    </p>
                  </div>
                ) : (
                  <form className="hvh-form" onSubmit={handleRsvpSubmit}>
                    <div className="hvh-field">
                      <label htmlFor="hvh-rsvp-name" className="hvh-field-label">
                        Nama Lengkap
                      </label>
                      <input
                        id="hvh-rsvp-name"
                        type="text"
                        className="hvh-input"
                        placeholder="Tuliskan nama lengkap Anda"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="hvh-field">
                      <span className="hvh-field-label">Konfirmasi Kehadiran</span>
                      <div className="hvh-attend-row">
                        <button
                          type="button"
                          className={`hvh-attend-btn${rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(true)}
                        >
                          ✓ Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          className={`hvh-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                          onClick={() => setRsvpHadir(false)}
                        >
                          Maaf Berhalangan
                        </button>
                      </div>
                    </div>

                    <div className="hvh-field">
                      <label htmlFor="hvh-rsvp-msg" className="hvh-field-label">
                        Ucapan &amp; Doa Syukur
                      </label>
                      <textarea
                        id="hvh-rsvp-msg"
                        rows={3}
                        className="hvh-textarea"
                        placeholder="Tuliskan ucapan syukur dan doa terbaik untuk tuan rumah..."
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
                      className="hvh-submit-btn"
                      disabled={rsvpSubmitting}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Doa & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              <div className="hvh-nav-row">
                <button
                  type="button"
                  className="hvh-nav-btn is-secondary"
                  onClick={() => handleSwitchSection("event")}
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Acara &amp; Doa</span>
                </button>
              </div>

              <footer className="hvh-closing">
                <p className="hvh-closing-text">
                  Terima kasih atas kehadiran dan do&apos;a restu Bapak/Ibu/Saudara/i
                </p>
                <div className="hvh-closing-host">
                  {namaTuanRumah} · {sekeluarga}
                </div>
              </footer>
            </article>
          )}

          {/* Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav className="hvh-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`hvh-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
              onClick={() => handleSwitchSection("event")}
            >
              Acara &amp; Doa
            </button>
            <button
              type="button"
              className={`hvh-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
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
