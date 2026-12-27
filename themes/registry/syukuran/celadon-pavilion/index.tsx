"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { CeladonGallery } from "./CeladonGallery";
import {
  CeladonBridgeDividerSvg,
  CeladonDateIconSvg,
  CeladonLocationIconSvg,
  CeladonLotusCrestSvg,
  CeladonTimeIconSvg,
  VellumAlhamdulillahLotusBandSvg,
} from "./CeladonOrnamentsSvg";
import {
  CeladonPavilionOverlay,
  type CeladonOriginRect,
} from "./CeladonPavilionOverlay";
import { FallingCeladonMotes } from "./FallingCeladonMotes";
import "./celadon-pavilion.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7144 9201 38", name: "Dr. Irfan Hakim" },
  { id: "bca", type: "bank", label: "BCA", no: "5280 4173 92", name: "dr. Annisa Putri" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#6E8D7F", "#D9D7D0", "#C5A25A", "#EED2C3", "#FBF9F4"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.30",
    title: "Penyambutan & Silaturahmi",
    desc: "Kehadiran keluarga besar, sahabat, serta kerabat di paviliun taman teratai.",
  },
  {
    time: "10.15",
    title: "Pembacaan Doa & Tasyakuran",
    desc: "Memanjatkan Alhamdulillah atas ketenangan, kesehatan, dan keberkahan keluarga.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah & Santap Siang",
    desc: "Menikmati hidangan syukuran bersama dalam suasana teduh penuh kekeluargaan.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Keluarga Besar Dr. Irfan Hakim & dr. Annisa",
    keterangan: "Tuan Rumah · Penyelenggara Syukuran\n(Bogor, Jawa Barat)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Ahmad Hakim — Bogor",
  "Keluarga Besar Bpk. H. Darmawan — Jakarta",
  "Rekan Sejawat & Sahabat Tercinta",
  "Segenap Kerabat & Tetangga Terdekat",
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
  return new Date("2027-08-08T10:00:00+07:00");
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

export default function CeladonPavilionTheme({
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
  const [folioActive, setFolioActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<CeladonOriginRect | null>(null);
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

  // Full 5-point Syukuran content fields (flexible for Silaturahmi, Rumah Baru, Wisuda, Aqiqah, dll.)
  const judulSampul = (dj.judul_sampul || "WALIMATUL SYUKUR").trim();
  const labelAcara = (dj.label_acara || "Syukuran Ketenangan & Silaturahmi")
    .replace(/:$/, "")
    .trim();
  const namaUtama = (data?.nama_anak || "Keluarga Besar Dr. Irfan Hakim & dr. Annisa").trim();
  const namaTuanRumah = (data?.nama_orang_tua || "Tasyakuran & Silaturahmi Keluarga").trim();
  const sekeluarga = (dj.sekeluarga || "Sekeluarga").trim();
  const catatanSyukuran = (
    dj.catatan_syukuran || "Syukuran Ketenangan, Kesehatan & Silaturahmi Keluarga"
  ).trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Ahad").trim();
  const tanggalAcara = (dj.tanggal_acara || "8 Agustus 2027").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 10.00 WIB s/d Selesai");
  const tempatSingkat = (dj.tempat_singkat || "Paviliun Teratai, Griya Tentrem, Bogor").trim();
  const lokasi = (
    data?.lokasi ||
    "Paviliun Teratai, Griya Tentrem, Jl. Pajajaran Indah No. 18, Bogor"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hiburan = (data?.hiburan || "Tausiyah Ketenangan Hati & Doa Bersama").trim();
  const alamatKeluarga = (
    dj.alamat_keluarga || "Griya Tentrem, Jl. Pajajaran Indah No. 18\nBogor, Jawa Barat"
  ).trim();
  const ayat = (
    data?.ayat?.trim() ||
    "Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram. (QS. Ar-Ra'd: 28)"
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk bersilaturahmi serta memanjatkan doa syukur bersama kami."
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
    dj.dresscode_note || "Celadon Jade, Mist Grey & Pale Cream"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/celadon-pavilion-editorial-cover.jpg?v=2";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "CELADON PAVILION");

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

  const handleOpenPavilion = () => {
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
    setFolioActive(true);
  };

  const handleFolioPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleFolioComplete = () => {
    setFolioActive(false);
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
      : "Alunan Teduh Paviliun & Doa Syukur";

  return (
    <div className={`cdp-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Mist-Grey Porcelain, Celadon Silk Runner, Lotus Blossoms & Celadon-Gold Pen */}
      <div className="cdp-backdrop" aria-hidden="true" />

      {/* Gently Drifting Lotus White & Soft Peach-Blush Petals + Celadon Willow Leaves */}
      <FallingCeladonMotes density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: 3D Tri-Fold Cotton Folio Unfolding + Living Pavilion & Lotus Pond */}
      <CeladonPavilionOverlay
        active={folioActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaUtama={namaUtama}
        namaTuanRumah={namaTuanRumah}
        dateDisplay={dateDisplay}
        onDoorsPeak={handleFolioPeak}
        onComplete={handleFolioComplete}
      />

      {/* Celadon Jade & Pale Gold Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`cdp-jade-veil${veilActive ? " is-sweeping" : ""}`}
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
          SECTION 1: CELADON PAVILION SYUKURAN KEEPSAKE FOLIO COVER
          (Zero Silaturahmi/VIP Pass — Celadon Jade Silk & Lotus Lattice Shell,
          Left Stitched Celadon Spine, Ivory Cotton Letter, Wooden Pavilion &
          Lotus Pond Window, Frosted Vellum "Alhamdulillah" Band + Lotus Seal)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="cdp-cover-stage">
          <section
            className={`cdp-folio-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Syukuran Celadon Pavilion"
          >
            {/* Signature Left Stitched Celadon Jade Spine (Syukuran Keepsake Family) */}
            <div className="cdp-jade-spine" aria-hidden="true" />

            <div className="cdp-folio-card">
              {/* Top Celadon Jade & Pale Gold Location + Year Ribbon */}
              <div className="cdp-folio-topbar">
                <span className="cdp-loc-pill">
                  <span className="cdp-loc-dot" aria-hidden="true" />
                  <span>{locationBadge}</span>
                </span>
                <span className="cdp-year-pill">{eventYear}</span>
              </div>

              {/* Delicate Pale-Gold Lotus Blossom Crest */}
              <div className="cdp-crest-wrap">
                <CeladonLotusCrestSvg className="cdp-crest-svg" />
              </div>

              {/* Full-Width Wooden Pavilion, Arched Footbridge & Lotus Pond Arch Window */}
              <div
                ref={archViewportRef}
                className="cdp-arch-viewport"
                onClick={handleOpenPavilion}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenPavilion();
                  }
                }}
                aria-label="Bentangkan folio lipat tiga dan hidupkan paviliun teratai Celadon Pavilion"
              >
                <div className="cdp-arch-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroDisplayPhoto}
                    alt={
                      coverPhoto
                        ? `Foto ${namaUtama}`
                        : "Paviliun Kayu, Jembatan Lengkung & Kolam Teratai Celadon Pavilion"
                    }
                    className="cdp-arch-photo"
                    style={{ objectPosition: coverPhoto ? "center 24%" : "center 56%" }}
                  />
                  <div className="cdp-arch-sheen" aria-hidden="true" />
                  <div className="cdp-arch-kicker">{judulSampul}</div>
                </div>
              </div>

              {/* Frosted Vellum Belly Band: "Alhamdulillah" + Clickable Pale-Gold Lotus Wax Seal */}
              <div className="cdp-vellum-band">
                <div className="cdp-vellum-art" aria-hidden="true">
                  <VellumAlhamdulillahLotusBandSvg className="cdp-vellum-svg" />
                </div>
                <button
                  type="button"
                  className={`cdp-seal-btn${isOpening ? " is-unsealing" : ""}`}
                  onClick={handleOpenPavilion}
                  aria-label="Ketuk segel lilin teratai emas untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/celadon-pavilion-wax-seal.png"
                    alt="Segel Lilin Teratai & Bulan Sabit Emas"
                    className="cdp-seal-img"
                  />
                </button>
              </div>

              {/* Ivory Cotton Deckle-Edge Letter Content */}
              <div className="cdp-folio-body">
                <h1 className="cdp-cover-title">{namaUtama}</h1>
                <div className="cdp-cover-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="cdp-cover-note">{catatanSyukuran}</p>
                ) : null}

                <CeladonBridgeDividerSvg className="cdp-divider-svg" />

                <div className="cdp-cover-datetime">
                  {dateDisplay} · {timeDisplay.replace(/\s*s\/d\s*Selesai/i, "")}
                </div>
                <div className="cdp-cover-venue">{tempatSingkat}</div>
                {showDresscode ? (
                  <div className="cdp-cover-dress">Dress Code: {dresscodeNote}</div>
                ) : null}

                {/* High-Contrast Soft Peach-Blush & Ivory Cotton Guest Plaque */}
                <div className="cdp-guest-plaque" aria-label="Penerima Undangan">
                  <span className="cdp-guest-kicker">KEPADA YTH. BAPAK / IBU / SAUDARA/I</span>
                  <strong className="cdp-guest-name">{guestName}</strong>
                  <span className="cdp-guest-note">
                    Mohon maaf apabila ada kesalahan dalam penulisan nama/gelar
                  </span>
                </div>

                {/* Celadon Jade & Pale Gold Entrance CTA Button */}
                <button
                  type="button"
                  className="cdp-open-btn"
                  onClick={handleOpenPavilion}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membentangkan Folio..." : "Buka Paviliun Syukur"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="cdp-cta-caption">
                  Ketuk gambar paviliun, segel teratai emas, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (ACARA & DOA) & SECTION 3 (KELUARGA & RSVP)
           ================================================================ */
        <main className="cdp-content-shell">
          {effectiveSection === "event" ? (
            <article
              className={`cdp-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Detail Acara Syukuran Celadon Pavilion"
            >
              {/* Header Section 2 */}
              <header className="cdp-sheet-head">
                <CeladonLotusCrestSvg className="cdp-sheet-crest" />
                <span className="cdp-sheet-arabic">الْحَمْدُ لِلَّهِ</span>
                <span className="cdp-sheet-eyebrow">{judulSampul}</span>
                <p className="cdp-sheet-salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="cdp-sheet-intro">
                  {kataPembuka ? (
                    kataPembuka
                  ) : (
                    <>
                      Dengan memanjatkan puji syukur ke hadirat Allah SWT atas segala limpahan
                      rahmat, ketenangan, dan keberkahan-Nya, kami mengundang Bapak/Ibu/Saudara/i
                      untuk menghadiri <strong>{labelAcara.toLowerCase()}</strong> kami:
                    </>
                  )}
                </p>

                <h2 className="cdp-sheet-title">{namaUtama}</h2>
                <div className="cdp-sheet-host">{namaTuanRumah}</div>
                {catatanSyukuran ? (
                  <p className="cdp-sheet-note-box">{catatanSyukuran}</p>
                ) : null}

                <CeladonBridgeDividerSvg className="cdp-divider-svg" />

                {/* Optional Acara Photo */}
                {acaraPhoto ? (
                  <div className="cdp-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaUtama} className="cdp-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="cdp-countdown" aria-label="Hitung mundur acara">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="cdp-cd-box">
                        <strong className="cdp-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="cdp-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Acara + Interactive Calendar */}
              <section className="cdp-section" aria-label="Waktu dan Lokasi Acara">
                <div className="cdp-sec-head">
                  <span className="cdp-sec-kicker">{tempatSingkat}</span>
                  <h3 className="cdp-sec-title">Waktu &amp; Lokasi Acara</h3>
                </div>

                <div className="cdp-event-grid">
                  <div className="cdp-info-stack">
                    <div className="cdp-info-card">
                      <div className="cdp-info-icon">
                        <CeladonDateIconSvg className="cdp-info-icon-svg" />
                      </div>
                      <div>
                        <span className="cdp-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="cdp-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="cdp-info-card">
                      <div className="cdp-info-icon">
                        <CeladonTimeIconSvg className="cdp-info-icon-svg" />
                      </div>
                      <div>
                        <span className="cdp-info-lbl">Waktu Pelaksanaan</span>
                        <strong className="cdp-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="cdp-info-card">
                      <div className="cdp-info-icon">
                        <CeladonLocationIconSvg className="cdp-info-icon-svg" />
                      </div>
                      <div>
                        <span className="cdp-info-lbl">Tempat Acara</span>
                        <strong className="cdp-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="cdp-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="cdp-cal-head">{calendarData.monthYear}</div>
                    <div className="cdp-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="cdp-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`cdp-cal-cell${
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
                <div className="cdp-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="cdp-btn-primary"
                  >
                    Buka Google Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="cdp-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                </div>
              </section>

              {/* Optional Tausiyah / Pengisi Acara / Hiburan */}
              {showHiburan && hiburan ? (
                <section className="cdp-section" aria-label="Tausiyah dan Pengisi Acara">
                  <div className="cdp-highlight-box">
                    <span className="cdp-sec-kicker">Rangkaian Syukuran</span>
                    <strong className="cdp-highlight-title">{hiburan}</strong>
                  </div>
                </section>
              ) : null}

              {/* Optional Dresscode */}
              {showDresscode ? (
                <section className="cdp-section" aria-label="Panduan Busana">
                  <div className="cdp-sec-head">
                    <span className="cdp-sec-kicker">Panduan Busana</span>
                    <h3 className="cdp-sec-title">Dress Code</h3>
                  </div>
                  <div className="cdp-dress-box">
                    <div className="cdp-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="cdp-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="cdp-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Optional Rundown */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="cdp-section" aria-label="Susunan Acara">
                  <div className="cdp-sec-head">
                    <span className="cdp-sec-kicker">Agenda</span>
                    <h3 className="cdp-sec-title">Susunan Acara</h3>
                  </div>
                  <div className="cdp-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="cdp-tl-item">
                        <span className="cdp-tl-time">{item.time}</span>
                        <div className="cdp-tl-body">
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
                <section className="cdp-section" aria-label="Ayat dan Doa Syukur">
                  <blockquote className="cdp-quote-box">
                    <p>&ldquo;{ayat}&rdquo;</p>
                  </blockquote>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="cdp-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("family")}
                  className="cdp-nav-btn"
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
              className={`cdp-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Keluarga, Dokumentasi, dan Konfirmasi Kehadiran"
            >
              <header className="cdp-sheet-head">
                <span className="cdp-sheet-eyebrow">KELUARGA &amp; SILATURAHMI</span>
                <h2 className="cdp-sheet-title">Kami yang Berbahagia</h2>
                <CeladonBridgeDividerSvg className="cdp-divider-svg" />
              </header>

              {/* Tuan Rumah & Alamat */}
              <section className="cdp-section">
                <div className="cdp-hosts-grid">
                  {hostList.map((person, idx) => (
                    <div key={idx} className="cdp-host-card">
                      <strong>{person.nama}</strong>
                      {person.keterangan ? (
                        <p className="cdp-preline">{person.keterangan}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
                {alamatKeluarga ? (
                  <div className="cdp-address-box">
                    <span className="cdp-info-lbl">Alamat Kediaman</span>
                    <p className="cdp-preline">{alamatKeluarga}</p>
                  </div>
                ) : null}
              </section>

              {/* Turut Mengundang */}
              {showTurutMengundang && turutList.length > 0 ? (
                <section className="cdp-section" aria-label="Turut Mengundang">
                  <div className="cdp-sec-head">
                    <span className="cdp-sec-kicker">Kerabat &amp; Keluarga Besar</span>
                    <h3 className="cdp-sec-title">Turut Mengundang</h3>
                  </div>
                  <ul className="cdp-turut-list">
                    {turutList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Optional Galeri / Dokumentasi */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <CeladonGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Amplop Digital */}
              {showAmplop && accounts.length > 0 ? (
                <section className="cdp-section" aria-label="Tanda Kasih">
                  <div className="cdp-sec-head">
                    <span className="cdp-sec-kicker">Tanda Kasih</span>
                    <h3 className="cdp-sec-title">Amplop Digital</h3>
                  </div>
                  <div className="cdp-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="cdp-bank-card">
                          <span className="cdp-bank-badge">{acc.label}</span>
                          <strong className="cdp-bank-no">{acc.no}</strong>
                          <span className="cdp-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="cdp-copy-btn"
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
              <section className="cdp-section" aria-label="Konfirmasi Kehadiran dan Doa">
                <div className="cdp-sec-head">
                  <span className="cdp-sec-kicker">Konfirmasi Kehadiran</span>
                  <h3 className="cdp-sec-title">Doa &amp; RSVP</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="cdp-rsvp-done" role="status">
                    <h4>Alhamdulillah, Terima Kasih!</h4>
                    <p>
                      Konfirmasi kehadiran dan untaian doa Anda untuk{" "}
                      <strong>{namaUtama}</strong> telah kami terima.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="cdp-rsvp-form">
                    <div className="cdp-field">
                      <label htmlFor="cdp-rsvp-name">Nama Bapak/Ibu/Saudara/i</label>
                      <input
                        id="cdp-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="cdp-field">
                      <span>Konfirmasi Kehadiran</span>
                      <div className="cdp-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`cdp-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Insya Allah Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`cdp-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="cdp-field">
                      <label htmlFor="cdp-rsvp-msg">Ucapan &amp; Doa</label>
                      <textarea
                        id="cdp-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Tuliskan doa dan ucapan hangat terbaik..."
                      />
                    </div>

                    {rsvpError ? <p className="cdp-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="cdp-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Kirim Ucapan & Konfirmasi"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="cdp-closing">
                <p className="cdp-closing-text">{footerText}</p>
                <div className="cdp-closing-host">
                  {namaTuanRumah} · {sekeluarga}
                </div>
              </footer>

              {/* Back to Section 2 */}
              <div className="cdp-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("event")}
                  className="cdp-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Detail Acara</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="cdp-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection("event")}
              className={`cdp-nav-tab${effectiveSection === "event" ? " is-active" : ""}`}
            >
              Acara &amp; Doa
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("family")}
              className={`cdp-nav-tab${effectiveSection === "family" ? " is-active" : ""}`}
            >
              Keluarga &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
