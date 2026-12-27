"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { FallingScholarMotes } from "./FallingScholarMotes";
import { ScholarGallery } from "./ScholarGallery";
import {
  ScholarAstrolabeCrestSvg,
  ScholarBookDividerSvg,
  ScholarDateIconSvg,
  ScholarLocationIconSvg,
  ScholarTimeIconSvg,
  VellumAlhamdulillahStarBandSvg,
} from "./ScholarOrnamentsSvg";
import {
  ScholarsSanctuaryOverlay,
  type ScholarOriginRect,
} from "./ScholarsSanctuaryOverlay";
import "./scholars-sanctuary.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7189 3340 21", name: "Nadia Rahmawati" },
  { id: "bca", type: "bank", label: "BCA", no: "5214 8802 19", name: "Bpk. H. Rahmat Hidayat" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#163844", "#1C2F40", "#C99A3B", "#FAF6EE", "#6D8576"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.30",
    title: "Penyambutan Tamu & Pembukaan",
    desc: "Registrasi keluarga, dosen, kerabat, serta sahabat di ruang syukuran.",
  },
  {
    time: "10.15",
    title: "Doa Syukur & Sambutan Pencapaian",
    desc: "Memanjatkan Alhamdulillah atas kelulusan serta doa keberkahan langkah ke depan.",
  },
  {
    time: "11.30",
    title: "Foto Bersama & Ramah Tamah",
    desc: "Santap siang bersama dan dokumentasi momen berharga bersama seluruh tamu.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Keluarga Bpk. H. Rahmat Hidayat & Ibu Hj. Lestari",
    keterangan: "Orang Tua · Tuan Rumah\n(Bandung, Jawa Barat)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Sutrisno — Bandung",
  "Keluarga Besar Ibu Hj. Aminah — Yogyakarta",
  "Dosen Pembimbing & Rekan Seperjuangan",
  "Segenap Kerabat & Sahabat Tercinta",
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
  return new Date("2026-07-25T10:00:00+07:00");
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

export default function ScholarsSanctuaryTheme({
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
  const [bookActive, setBookActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<ScholarOriginRect | null>(null);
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

  // Full 5-point Syukuran content fields (ideal for Wisuda, Sidang, Kelulusan, Rumah Baru, Aqiqah, dll.)
  const judulSampul = (dj.judul_sampul || "WALIMATUL SYUKUR").trim();
  const labelAcara = (dj.label_acara || "Syukuran Kelulusan").replace(/:$/, "").trim();
  const namaUtama = (data?.nama_anak || "Nadia Rahmawati, S.Kom.").trim();
  const namaTuanRumah = (
    data?.nama_orang_tua || "Keluarga Bpk. H. Rahmat Hidayat & Ibu Hj. Lestari"
  ).trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();
  const catatanSyukuran = (
    dj.catatan_syukuran || "Tasyakuran Sidang Skripsi & Kelulusan Sarjana"
  ).trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "25 Juli 2026").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Aula Perpustakaan Utama, Bandung").trim();
  const lokasi = (
    data?.lokasi ||
    "Aula Perpustakaan Utama, Jl. Ganesha No. 14, Bandung"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Tausiyah & Do'a Keberkahan Ilmu").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Jl. Ganesha No. 14, Coblong\nBandung, Jawa Barat"
  ).trim();
  const ayat = (
    data?.ayat?.trim() ||
    "Allah akan meninggikan orang-orang yang beriman di antaramu dan orang-orang yang diberi ilmu pengetahuan beberapa derajat. (QS. Al-Mujadilah: 11)"
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk turut memanjatkan doa syukur bersama kami."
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
    dj.dresscode_note || "Midnight Navy, Burnished Gold & Formal Attire"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/scholars-sanctuary-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "SCHOLAR'S SANCTUARY");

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

  const handleOpenBook = () => {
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
    setBookActive(true);
  };

  const handleBookPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleBookComplete = () => {
    setBookActive(false);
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
      : "Alunan Instrumen Klasik & Doa Syukur";

  return (
    <div className={`sch-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Slate Charcoal Stone, Midnight-Teal Linen, Brass Ruler & Eucalyptus Flat-Lay */}
      <div className="sch-backdrop" aria-hidden="true" />

      {/* Gently Drifting Muted Eucalyptus Leaves & Celestial Brass Stars */}
      <FallingScholarMotes density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Living Manuscript Book Rising Upright & Turning One Page Into Invitation */}
      <ScholarsSanctuaryOverlay
        active={bookActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaUtama={namaUtama}
        namaTuanRumah={namaTuanRumah}
        dateDisplay={dateDisplay}
        onDoorsPeak={handleBookPeak}
        onComplete={handleBookComplete}
      />

      {/* Midnight Teal & Burnished Gold Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`sch-teal-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: SCHOLAR'S SANCTUARY SYUKURAN KEEPSAKE FOLIO COVER
          (Zero VIP Pass — Midnight-Teal Celestial Linen Shell + Left Stitched
          Teal Leather Spine, Pearl Ivory Cotton Letter, Sunlit Library & Open
          Book Window, Frosted Vellum "Alhamdulillah" Star Band + Astrolabe Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="sch-cover-stage">
          <section
            className={`sch-folio-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Syukuran Scholar's Sanctuary"
          >
            {/* Signature Left Stitched Midnight-Teal Leather Spine (Syukuran Keepsake Family) */}
            <div className="sch-leather-spine" aria-hidden="true" />

            <div className="sch-folio-card">
              {/* Top Midnight-Teal & Brass Location + Year Ribbon */}
              <div className="sch-folio-topbar">
                <span className="sch-loc-pill">
                  <span className="sch-loc-dot" aria-hidden="true" />
                  <span>{locationBadge}</span>
                </span>
                <span className="sch-year-pill">{eventYear}</span>
              </div>

              {/* Delicate Celestial Brass Astrolabe Crest */}
              <div className="sch-crest-wrap">
                <ScholarAstrolabeCrestSvg className="sch-crest-svg" />
              </div>

              {/* Full-Width Sunlit Islamic Library, Open Book & Astrolabe Arch Window */}
              <div
                ref={archViewportRef}
                className="sch-arch-viewport"
                onClick={handleOpenBook}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenBook();
                  }
                }}
                aria-label="Angkat naskah buku dan buka lembaran undangan Scholar's Sanctuary"
              >
                <div className="sch-arch-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroDisplayPhoto}
                    alt={
                      coverPhoto
                        ? `Foto ${namaUtama}`
                        : "Perpustakaan Islami, Buku Terbuka & Astrolabe Fajar"
                    }
                    className="sch-arch-photo"
                    style={{ objectPosition: coverPhoto ? "center 24%" : "center 58%" }}
                  />
                  <div className="sch-arch-sheen" aria-hidden="true" />
                  <div className="sch-arch-kicker">{judulSampul}</div>
                </div>
              </div>

              {/* Frosted Vellum Belly Band: "Alhamdulillah" + Clickable Gold Astrolabe Wax Seal */}
              <div className="sch-vellum-band">
                <div className="sch-vellum-art" aria-hidden="true">
                  <VellumAlhamdulillahStarBandSvg className="sch-vellum-svg" />
                </div>
                <button
                  type="button"
                  className={`sch-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenBook}
                  aria-label="Ketuk segel lilin astrolabe emas untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/scholars-sanctuary-wax-seal.png"
                    alt="Segel Lilin Astrolabe & Kompas Emas"
                    className="sch-seal-img"
                  />
                </button>
              </div>

              {/* Pearl Ivory Deckle-Edge Cotton Letter Content */}
              <div className="sch-folio-body">
                <h1 className="sch-cover-title">{namaUtama}</h1>
                <div className="sch-cover-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="sch-cover-note">{catatanSyukuran}</p>
                ) : null}

                <ScholarBookDividerSvg className="sch-divider-svg" />

                <div className="sch-cover-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="sch-cover-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="sch-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* High-Contrast Pearl Ivory & Midnight Teal Guest Plaque */}
                <div className="sch-guest-plaque" aria-label="Penerima Undangan">
                  <span className="sch-guest-kicker">KEPADA YTH. BAPAK / IBU / SAUDARA/I</span>
                  <strong className="sch-guest-name">{guestName}</strong>
                  <span className="sch-guest-note">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                {/* Midnight Teal & Burnished Gold Entrance CTA Button */}
                <button
                  type="button"
                  className="sch-open-btn"
                  onClick={handleOpenBook}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Lembaran Buku..." : "Buka Lembaran Syukur"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="sch-cta-caption">
                  Ketuk gambar naskah, segel astrolabe emas, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & DOA) & SECTION 3 (KELUARGA & RSVP)
           ================================================================ */
        <main className="sch-content-shell">
          {effectiveSection === "event" ? (
            <article
              className={`sch-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Detail Acara Syukuran Scholar's Sanctuary"
            >
              {/* Header Section 2 */}
              <header className="sch-sheet-head">
                <ScholarAstrolabeCrestSvg className="sch-sheet-crest" />
                <span className="sch-sheet-arabic">الْحَمْدُ لِلَّهِ</span>
                <span className="sch-sheet-eyebrow">{judulSampul}</span>
                <p className="sch-sheet-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="sch-sheet-intro">
                  {kataPembuka ? (
                    kataPembuka
                  ) : (
                    <>
                      Dengan memanjatkan puji syukur ke hadirat Allah SWT atas segala limpahan
                      rahmat, ilmu, dan karunia-Nya, kami mengundang Bapak/Ibu/Saudara/i untuk
                      menghadiri <strong>{labelAcara.toLowerCase()}</strong> kami:
                    </>
                  )}
                </p>

                <h2 className="sch-sheet-title">{namaUtama}</h2>
                <div className="sch-sheet-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="sch-sheet-note-box">{catatanSyukuran}</p>
                ) : null}

                <ScholarBookDividerSvg className="sch-divider-svg" />

                {/* Optional Acara Photo */}
                {acaraPhoto ? (
                  <div className="sch-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaUtama} className="sch-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="sch-countdown" aria-label="Hitung mundur acara">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="sch-cd-box">
                        <strong className="sch-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="sch-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Acara + Interactive Calendar */}
              <section className="sch-section" aria-label="Waktu dan Lokasi Acara">
                <div className="sch-sec-head">
                  <span className="sch-sec-kicker">{tempatSingkat}</span>
                  <h3 className="sch-sec-title">Waktu &amp; Lokasi Acara</h3>
                </div>

                <div className="sch-event-grid">
                  <div className="sch-info-stack">
                    <div className="sch-info-card">
                      <div className="sch-info-icon">
                        <ScholarDateIconSvg className="sch-info-icon-svg" />
                      </div>
                      <div>
                        <span className="sch-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="sch-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="sch-info-card">
                      <div className="sch-info-icon">
                        <ScholarTimeIconSvg className="sch-info-icon-svg" />
                      </div>
                      <div>
                        <span className="sch-info-lbl">Waktu Pelaksanaan</span>
                        <strong className="sch-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="sch-info-card">
                      <div className="sch-info-icon">
                        <ScholarLocationIconSvg className="sch-info-icon-svg" />
                      </div>
                      <div>
                        <span className="sch-info-lbl">Tempat Acara</span>
                        <strong className="sch-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="sch-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="sch-cal-head">{calendarData.monthYear}</div>
                    <div className="sch-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="sch-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`sch-cal-cell${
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
                <div className="sch-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="sch-btn-primary"
                  >
                    Buka Google Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="sch-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                </div>
              </section>

              {/* Optional Tausiyah / Pengisi Acara / Hiburan */}
              {showHiburan && hiburan ? (
                <section className="sch-section" aria-label="Tausiyah dan Pengisi Acara">
                  <div className="sch-highlight-box">
                    <span className="sch-sec-kicker">Rangkaian Syukuran</span>
                    <strong className="sch-highlight-title">{hiburan}</strong>
                  </div>
                </section>
              ) : null}

              {/* Optional Dresscode */}
              {showDresscode ? (
                <section className="sch-section" aria-label="Panduan Busana">
                  <div className="sch-sec-head">
                    <span className="sch-sec-kicker">Panduan Busana</span>
                    <h3 className="sch-sec-title">Dress Code</h3>
                  </div>
                  <div className="sch-dress-box">
                    <div className="sch-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="sch-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="sch-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Optional Rundown */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="sch-section" aria-label="Susunan Acara">
                  <div className="sch-sec-head">
                    <span className="sch-sec-kicker">Agenda</span>
                    <h3 className="sch-sec-title">Susunan Acara</h3>
                  </div>
                  <div className="sch-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="sch-tl-item">
                        <span className="sch-tl-time">{item.time}</span>
                        <div className="sch-tl-body">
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
                <section className="sch-section" aria-label="Ayat dan Doa Syukur">
                  <blockquote className="sch-quote-box">
                    <p>&ldquo;{ayat}&rdquo;</p>
                  </blockquote>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="sch-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("family")}
                  className="sch-nav-btn"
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
              className={`sch-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Keluarga, Dokumentasi, dan Konfirmasi Kehadiran"
            >
              <header className="sch-sheet-head">
                <span className="sch-sheet-eyebrow">KELUARGA &amp; SILATURAHMI</span>
                <h2 className="sch-sheet-title">Kami yang Berbahagia</h2>
                <ScholarBookDividerSvg className="sch-divider-svg" />
              </header>

              {/* Tuan Rumah & Alamat */}
              <section className="sch-section">
                <div className="sch-hosts-grid">
                  {hostList.map((person, idx) => (
                    <div key={idx} className="sch-host-card">
                      <strong>{person.nama}</strong>
                      {person.keterangan ? (
                        <p className="sch-preline">{person.keterangan}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
                {alamatKeluarga ? (
                  <div className="sch-address-box">
                    <span className="sch-info-lbl">Alamat Kediaman</span>
                    <p className="sch-preline">{alamatKeluarga}</p>
                  </div>
                ) : null}
              </section>

              {/* Turut Mengundang */}
              {showTurutMengundang && turutList.length > 0 ? (
                <section className="sch-section" aria-label="Turut Mengundang">
                  <div className="sch-sec-head">
                    <span className="sch-sec-kicker">Kerabat &amp; Keluarga Besar</span>
                    <h3 className="sch-sec-title">Turut Mengundang</h3>
                  </div>
                  <ul className="sch-turut-list">
                    {turutList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Optional Galeri / Dokumentasi */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <ScholarGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Amplop Digital */}
              {showAmplop && accounts.length > 0 ? (
                <section className="sch-section" aria-label="Tanda Kasih">
                  <div className="sch-sec-head">
                    <span className="sch-sec-kicker">Tanda Kasih</span>
                    <h3 className="sch-sec-title">Amplop Digital</h3>
                  </div>
                  <div className="sch-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="sch-bank-card">
                          <span className="sch-bank-badge">{acc.label}</span>
                          <strong className="sch-bank-no">{acc.no}</strong>
                          <span className="sch-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="sch-copy-btn"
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
              <section className="sch-section" aria-label="Konfirmasi Kehadiran dan Doa">
                <div className="sch-sec-head">
                  <span className="sch-sec-kicker">Konfirmasi Kehadiran</span>
                  <h3 className="sch-sec-title">Doa &amp; RSVP</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="sch-rsvp-done" role="status">
                    <h4>Alhamdulillah, Terima Kasih!</h4>
                    <p>
                      Konfirmasi kehadiran dan untaian doa Anda untuk{" "}
                      <strong>{namaUtama}</strong> telah kami terima.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="sch-rsvp-form">
                    <div className="sch-field">
                      <label htmlFor="sch-rsvp-name">Nama Bapak/Ibu/Saudara/i</label>
                      <input
                        id="sch-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="sch-field">
                      <span>Konfirmasi Kehadiran</span>
                      <div className="sch-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`sch-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`sch-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="sch-field">
                      <label htmlFor="sch-rsvp-msg">Ucapan &amp; Doa</label>
                      <textarea
                        id="sch-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan doa dan ucapan selamat terbaik..."
                      />
                    </div>

                    {rsvpError ? <p className="sch-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="sch-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Ucapan & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="sch-closing">
                <p className="sch-closing-text">{footerText}</p>
                <div className="sch-closing-host">
                  {namaTuanRumah} · {sekeluarga}
                </div>
              </footer>

              {/* Back to Section 2 */}
              <div className="sch-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("event")}
                  className="sch-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Detail Acara</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="sch-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection("event")}
              className={`sch-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
            >
              Acara &amp; Doa
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("family")}
              className={`sch-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
            >
              Keluarga &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
