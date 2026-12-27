"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingVersaillesGold } from "@/themes/shared/FallingVersaillesGold";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import {
  resolveWeddingCoverPhoto,
  WeddingCoverBlank,
} from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../../reuni/locationMeta";
import { VersaillesGallery } from "./VersaillesGallery";
import {
  VersaillesAkadIconSvg,
  VersaillesBaroqueBandSvg,
  VersaillesChandelierIconSvg,
  VersaillesMapPinSvg,
  VersaillesPalaceCrestSvg,
} from "./VersaillesOrnamentsSvg";
import { VersaillesPalaceOverlay } from "./VersaillesPalaceOverlay";
import "./versailles-gold.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Ananda & Amira" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Ananda & Amira" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Ananda & Amira" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#111215", "#d9b258", "#f8f4ea", "#556b4d"];

const SWATCH_NAMES: Record<string, string> = {
  "#111215": "Jet Black",
  "#d9b258": "24K Gold",
  "#f8f4ea": "Pure Ivory",
  "#556b4d": "Royal Sage",
};

const DEFAULT_TIMELINE = [
  {
    time: "2022",
    title: "Pertemuan Pertama",
    desc: "Sebuah perjumpaan anggun yang menumbuhkan ketulusan, rasa hormat, dan keyakinan hati.",
  },
  {
    time: "2025",
    title: "Momen Lamaran",
    desc: "Di hadapan keluarga tercinta, kami mengikat janji mulia untuk melangkah bersama menuju ikatan suci.",
  },
  {
    time: "2026",
    title: "Resepsi Kerajaan",
    desc: "Dengan memohon rahmat Allah SWT, kami merayakan penyatuan dua hati dalam ikatan pernikahan.",
  },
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
    return `Pukul ${sqlTime[1].padStart(2, "0")}.${sqlTime[2]} WIB`;
  }
  return trimmed;
}

function BaroqueCartoucheBox({
  title,
  time,
  location,
}: {
  title: string;
  time: string;
  location: string;
}) {
  const uid = React.useId().replace(/:/g, "");
  const gradId = `vg-cart-gold-${uid}`;

  return (
    <div className="vg-cartouche-box">
      <svg
        className="vg-cart-crest is-top"
        width="104"
        height="20"
        viewBox="0 0 104 20"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8e5aa" />
            <stop offset="50%" stopColor="#d9b258" />
            <stop offset="100%" stopColor="#9c752b" />
          </linearGradient>
        </defs>
        <path
          d="M6 16 C18 16 24 10 34 11 C40 11.5 44 6 52 2 C60 6 64 11.5 70 11 C80 10 86 16 98 16"
          stroke={`url(#${gradId})`}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M26 16 C34 16 40 9 52 6.5 C64 9 70 16 78 16"
          fill="#15161a"
          stroke={`url(#${gradId})`}
          strokeWidth="1.2"
        />
        <path d="M52 2 L55.5 7.5 L52 11.5 L48.5 7.5 Z" fill={`url(#${gradId})`} />
        <circle cx="34" cy="12" r="1.7" fill="#f5de9b" />
        <circle cx="70" cy="12" r="1.7" fill="#f5de9b" />
      </svg>

      <svg
        className="vg-cart-crest is-bottom"
        width="104"
        height="20"
        viewBox="0 0 104 20"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${gradId}-b`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8e5aa" />
            <stop offset="50%" stopColor="#d9b258" />
            <stop offset="100%" stopColor="#9c752b" />
          </linearGradient>
        </defs>
        <path
          d="M6 4 C18 4 24 10 34 9 C40 8.5 44 14 52 18 C60 14 64 8.5 70 9 C80 10 86 4 98 4"
          stroke={`url(#${gradId}-b)`}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M26 4 C34 4 40 11 52 13.5 C64 11 70 4 78 4"
          fill="#15161a"
          stroke={`url(#${gradId}-b)`}
          strokeWidth="1.2"
        />
        <path d="M52 18 L55.5 12.5 L52 8.5 L48.5 12.5 Z" fill={`url(#${gradId}-b)`} />
        <circle cx="34" cy="8" r="1.7" fill="#f5de9b" />
        <circle cx="70" cy="8" r="1.7" fill="#f5de9b" />
      </svg>

      {(["tl", "tr", "bl", "br"] as const).map((pos) => (
        <svg
          key={pos}
          className={`vg-cart-corner is-${pos}`}
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${gradId}-${pos}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f8e5aa" />
              <stop offset="55%" stopColor="#d9b258" />
              <stop offset="100%" stopColor="#9c752b" />
            </linearGradient>
          </defs>
          <path
            d="M2 16 C2 7 7 2 16 2 M4 21 C4 12 7 9 12 7 C9 7 7 5 7 2 M21 4 C12 4 9 7 7 12"
            stroke={`url(#${gradId}-${pos})`}
            strokeWidth="1.45"
            strokeLinecap="round"
          />
          <circle cx="5.5" cy="5.5" r="1.8" fill="#f5de9b" />
        </svg>
      ))}

      <div className="vg-cartouche-title">{title}</div>
      <span className="vg-cartouche-rule" aria-hidden="true" />
      <div className="vg-cartouche-time">{time}</div>
      <div className="vg-cartouche-loc">{location}</div>
    </div>
  );
}

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T17:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-12T17:00:00+07:00");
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
    year,
    fullDate: `${highlightDay} ${MONTH_NAMES_ID[month].charAt(0)}${MONTH_NAMES_ID[month].slice(1).toLowerCase()} ${year}`,
    highlightDay,
    cells,
  };
}

function splitCoupleName(raw?: string): { first: string; second: string } {
  const text = (raw || "Ananda & Amira").trim();
  const explicitParts = text
    .split(/\s*(?:&|\+|\/|,|\s-\s|\bdan\b|\band\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (explicitParts.length >= 2) {
    return { first: explicitParts[0], second: explicitParts.slice(1).join(" & ") };
  }
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return { first: words[0], second: words.slice(1).join(" ") };
  }
  return { first: text || "Ananda", second: "" };
}

function getSwatchLabel(hex: string, idx: number): string {
  const hit = SWATCH_NAMES[hex.trim().toLowerCase()];
  if (hit) return hit;
  return `Palet ${idx + 1}`;
}

function BaroqueLaurelMini() {
  return (
    <svg width="34" height="16" viewBox="0 0 34 16" fill="none" aria-hidden="true">
      <path
        d="M2 8 C8 12 13 12 17 8 C21 12 26 12 32 8"
        stroke="#D9B258"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <ellipse cx="9" cy="6.5" rx="3.4" ry="1.5" transform="rotate(-18 9 6.5)" fill="#F5DE9B" opacity="0.82" />
      <ellipse cx="25" cy="6.5" rx="3.4" ry="1.5" transform="rotate(18 25 6.5)" fill="#F5DE9B" opacity="0.82" />
      <circle cx="17" cy="8" r="2.2" fill="#D9B258" />
    </svg>
  );
}

function RoyalCrestMedallion({
  firstInitial,
  secondInitial,
  compact = false,
}: {
  firstInitial: string;
  secondInitial: string;
  compact?: boolean;
}) {
  return (
    <div
      className="vg-crest-wrap"
      style={compact ? { width: 156, marginBottom: 8 } : undefined}
      aria-label={`Royal Crest Monogram ${firstInitial} & ${secondInitial}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/versailles-gold-crest.png"
        alt=""
        aria-hidden="true"
        className="vg-crest-img"
      />
      <div className="vg-crest-initials">
        <span className="vg-crest-a">{firstInitial}</span>
        <span className="vg-crest-amp">&amp;</span>
        <span className="vg-crest-b">{secondInitial}</span>
      </div>
    </div>
  );
}

export default function VersaillesGoldTheme({
  data,
  guest: guestProp,
  previewMode = false,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps) {
  const searchParams = useSearchParams();
  const queryGuest = previewMode ? null : searchParams.get("to");
  const guestName = (guestProp || queryGuest || "Tamu Undangan").trim();

  const dj = data?.data_json || {};
  const categoryId: CategoryId = (data?.kategori || dj.kategori || "pernikahan") as CategoryId;
  const layoutId = typeof dj.layout_id === "string" ? dj.layout_id : "editorial";
  const gridSpec = getCategoryGridSpec(categoryId, layoutId);

  const features = Array.isArray(dj.fitur) ? dj.fitur : null;
  const hasFeature = (key: string) => (features ? features.includes(key) : true);
  const showMusik = !dj.musik_disabled && hasFeature("musik");
  const showGaleri = hasFeature("galeri");
  const showRsvp = hasFeature("rsvp");
  const showAmplop = hasFeature("amplop");
  const showMaps = hasFeature("maps");
  const showCountdown = hasFeature("countdown");

  const coupleParts = splitCoupleName(data?.nama_anak);
  const coupleDisplay = coupleParts.second
    ? `${coupleParts.first} & ${coupleParts.second}`
    : coupleParts.first;
  const firstInitial = (coupleParts.first.charAt(0) || "A").toUpperCase();
  const secondInitial = (coupleParts.second.charAt(0) || firstInitial).toUpperCase();

  const eventDate = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDate.getTime();
  const cal = buildCalendarMonth(eventDate);

  const judulSampul = dj.judul_sampul || "THE WEDDING OF";
  const hariAcara = dj.hari_acara || "Minggu";
  const tanggalAcara = dj.tanggal_acara || cal.fullDate;
  const akadJam = formatEventTime(dj.akad_jam, "Pukul 17.00 WIB");
  const akadLokasi = dj.akad_lokasi || data?.lokasi || "Masjid Raya Al-Barkah";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 19.00 WIB");
  const resepsiLokasi = dj.resepsi_lokasi || data?.lokasi || "Grand Ballroom, The Ritz-Carlton";
  const mapsUrl = data?.maps_url || "https://maps.google.com/?q=The+Ritz-Carlton+Jakarta";

  // 100% Dynamic location metadata derived strictly from admin inputs
  const regionLabel = extractLocationRegion(
    dj.resepsi_lokasi || dj.akad_lokasi,
    data?.lokasi,
    "PALAIS ROYAL"
  );
  const parsedCoords = extractCoordsFromMapsUrl(data?.maps_url);
  const palaceMeta = parsedCoords || cal.monthYear;

  const parentInfo = data?.nama_orang_tua || "Putra & Putri Keluarga Besar Tercinta";
  const orangBerbahagiaList = Array.isArray(data?.orang_berbahagia)
    ? data.orang_berbahagia.filter((p) => (p?.nama || "").trim() || (p?.keterangan || "").trim())
    : [];
  const alamatKeluarga = (dj.alamat_keluarga || "").trim();
  const sekeluarga = (dj.sekeluarga || "").trim();
  const turutMengundangList = Array.isArray(data?.turut_mengundang)
    ? data.turut_mengundang.map((s) => String(s || "").trim()).filter(Boolean)
    : [];
  const groomParents = orangBerbahagiaList[0]?.keterangan || parentInfo;
  const brideParents = orangBerbahagiaList[1]?.keterangan || parentInfo;

  const fotoPria = typeof dj.foto_mempelai_pria === "string" ? dj.foto_mempelai_pria : "";
  const fotoWanita = typeof dj.foto_mempelai_wanita === "string" ? dj.foto_mempelai_wanita : "";

  const galleryItems = Array.isArray(dj.gallery)
    ? dj.gallery.map((g) => ({
        url: typeof g?.url === "string" ? g.url : "",
        caption: typeof g?.caption === "string" ? g.caption : "",
      }))
    : [];

  const timelineItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_TIMELINE;

  const dresscodeNote =
    dj.dresscode_note || "Black Tie, Metallic 24K Gold, Pure Ivory & Deep Sage Green";
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const accounts =
    Array.isArray(data?.rekening) && data.rekening.length > 0
      ? data.rekening
      : DEFAULT_ACCOUNTS.map((acc) => ({ ...acc, name: coupleDisplay }));

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Versailles Waltz";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;
  const footerText =
    dj.footer_text ||
    "Merupakan kehormatan & kebahagiaan bagi kami atas kehadiran dan doa restu Anda.";

  // HD 3D Hinged Palace Doors state
  const [isOpen, setIsOpen] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [isOpening, setIsOpening] = useState(false);
  const [doorsActive, setDoorsActive] = useState(false);
  const [activeSection, setActiveSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [goldBurstKey, setGoldBurstKey] = useState(0);

  const effectiveShowCover = previewMode ? (previewSection ?? 1) === 1 : !isOpen;
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : activeSection;

  const handleOpenDoors = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || isOpen) return;
    setIsOpening(true);
    setGoldBurstKey((k) => k + 1);
    setDoorsActive(true);
  };

  const handleDoorsPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    setActiveSection(2);
    onPreviewSectionChange?.(2);
    if (!previewMode) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  };

  const handleDoorsComplete = () => {
    setDoorsActive(false);
  };

  const handleGoSection = (nextSec: 2 | 3) => {
    if (previewMode && onPreviewSectionChange) {
      onPreviewSectionChange(nextSec);
    } else {
      setActiveSection(nextSec);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Live countdown timer
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, mins, secs });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [eventTargetMs]);

  // Tabbed digital gift card state
  const [activeAccIdx, setActiveAccIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const safeActiveAcc = accounts[Math.min(activeAccIdx, accounts.length - 1)] || accounts[0];

  const handleCopyAccount = async (key: string, no: string) => {
    try {
      await navigator.clipboard.writeText(no.replace(/\s+/g, ""));
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // RSVP form state
  const [rsvpName, setRsvpName] = useState(guestName === "Tamu Undangan" ? "" : guestName);
  const [rsvpHadir, setRsvpHadir] = useState<"Hadir" | "Berhalangan">("Hadir");
  const [rsvpMsg, setRsvpMsg] = useState("");
  const [rsvpFeedback, setRsvpFeedback] = useState<string | null>(null);
  const [rsvpSending, setRsvpSending] = useState(false);

  const handleSubmitRsvp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpFeedback("Mohon isi nama Anda terlebih dahulu.");
      return;
    }
    if (previewMode || !data?.slug) {
      setRsvpFeedback("Terima kasih, konfirmasi & doa Anda telah tercatat.");
      setRsvpMsg("");
      return;
    }

    setRsvpSending(true);
    setRsvpFeedback(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          nama: cleanName,
          hadir: rsvpHadir,
          ucapan: rsvpMsg.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim RSVP");
      setRsvpFeedback("Terima kasih, konfirmasi & doa Anda telah tercatat.");
      setRsvpMsg("");
    } catch {
      setRsvpFeedback("Maaf, terjadi kendala saat mengirim konfirmasi. Silakan coba lagi.");
    } finally {
      setRsvpSending(false);
    }
  };

  const rsvpFields = (
    <>
      <div className="vg-field">
        <label htmlFor={previewMode ? "vg-prev-nama" : "vg-rsvp-nama"}>Nama Tamu</label>
        <input
          id={previewMode ? "vg-prev-nama" : "vg-rsvp-nama"}
          type="text"
          value={rsvpName}
          onChange={(e) => setRsvpName(e.target.value)}
          placeholder="Nama lengkap Anda"
          required={!previewMode}
        />
      </div>
      <div className="vg-rsvp-radios" role="radiogroup" aria-label="Konfirmasi Kehadiran">
        <label className="vg-radio-opt">
          <input
            type="radio"
            name={previewMode ? "vg-prev-hadir" : "vg-hadir"}
            value="Hadir"
            checked={rsvpHadir === "Hadir"}
            onChange={() => setRsvpHadir("Hadir")}
          />
          <span>Hadir</span>
        </label>
        <label className="vg-radio-opt">
          <input
            type="radio"
            name={previewMode ? "vg-prev-hadir" : "vg-hadir"}
            value="Berhalangan"
            checked={rsvpHadir === "Berhalangan"}
            onChange={() => setRsvpHadir("Berhalangan")}
          />
          <span>Berhalangan</span>
        </label>
      </div>
      <div className="vg-field">
        <label htmlFor={previewMode ? "vg-prev-ucapan" : "vg-rsvp-ucapan"}>
          Ucapan &amp; Doa Restu
        </label>
        <textarea
          id={previewMode ? "vg-prev-ucapan" : "vg-rsvp-ucapan"}
          value={rsvpMsg}
          onChange={(e) => setRsvpMsg(e.target.value)}
          placeholder={`Tulis doa terbaik untuk ${coupleDisplay}...`}
        />
      </div>
      <button
        type={previewMode ? "button" : "submit"}
        onClick={previewMode ? () => handleSubmitRsvp() : undefined}
        disabled={rsvpSending}
        className="vg-btn"
        style={{ width: "100%" }}
      >
        {rsvpSending ? "Mengirim..." : "Kirim Ucapan ✦"}
      </button>
      {rsvpFeedback ? <div className="vg-rsvp-status">{rsvpFeedback}</div> : null}
    </>
  );

  return (
    <div className={`theme-versailles-gold${previewMode ? " is-preview" : ""}`}>
      <FallingVersaillesGold
        contained={previewMode}
        count={previewMode ? 12 : 20}
        burstKey={goldBurstKey}
      />

      {/* Cinema-Grade HD 3D Hinged Jet-Black & 24K Gold Versailles Palace Double Doors */}
      <VersaillesPalaceOverlay
        active={doorsActive}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {musikUrl && showMusik && !previewMode && !effectiveShowCover ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* =============================================================
          SECTION 1: JET-BLACK VELVET & 24K GOLD PALACE CHANCELLERY COVER
          ============================================================= */}
      {effectiveShowCover ? (
        <main className="vg-cover-stage" aria-label="Sampul Undangan Versailles Gold">
          <div className={`vg-chancellery-wrap${isOpening ? " is-opening" : ""}`}>
            <section className="vg-chancellery-damask">
              <div className="vg-chancellery-velvet">
                {/* 4 Baroque 24K Gold Corner Filigrees */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/versailles-gold-corner.png" alt="" aria-hidden="true" className="vg-cov-corner is-tl" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/versailles-gold-corner.png" alt="" aria-hidden="true" className="vg-cov-corner is-tr" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/versailles-gold-corner.png" alt="" aria-hidden="true" className="vg-cov-corner is-bl" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/versailles-gold-corner.png" alt="" aria-hidden="true" className="vg-cov-corner is-br" />

                {/* Top Dynamic Royal Palace Header */}
                <div className="vg-chancellery-topbar">
                  <span className="vg-royal-pill">
                    <span aria-hidden="true">♛</span>
                    {regionLabel}
                  </span>
                  <span className="vg-royal-meta">{palaceMeta}</span>
                </div>

                {/* Chamfered Octagonal Royal Mirror Frame: Demo Photo or Admin Couple Photo (Blank if empty on live wedding) */}
                <div className="vg-mirror-bezel">
                  <div className="vg-mirror-window">
                    {(() => {
                      const coverPhoto = resolveWeddingCoverPhoto({
                        data,
                        previewMode,
                        demoSrc: "/images/versailles-gold-editorial-cover.jpg",
                      });
                      if (coverPhoto.src) {
                        return (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={coverPhoto.src}
                              alt={
                                coverPhoto.hasCustomPhoto
                                  ? `Foto Mempelai ${coupleDisplay}`
                                  : "Hall of Mirrors Istana Versailles Gold"
                              }
                              className="vg-mirror-photo"
                              style={
                                coverPhoto.hasCustomPhoto
                                  ? { objectPosition: "center 24%" }
                                  : undefined
                              }
                            />
                            <div className="vg-mirror-vignette" aria-hidden="true" />
                            <div className="vg-mirror-sheen" aria-hidden="true" />
                          </>
                        );
                      }
                      return (
                        <WeddingCoverBlank
                          bg="linear-gradient(160deg, #1B1712 0%, #100D09 100%)"
                          ink="#F3E5C5"
                          accent="#D4AF62"
                        />
                      );
                    })()}
                  </div>
                </div>

                {/* Split 24K Gold Baroque Damask Ribbon Sash + Royal Crest Wax Seal */}
                <div className="vg-sash-wrap">
                  <div className="vg-vellum-half is-left" aria-hidden="true">
                    <VersaillesBaroqueBandSvg className="vg-vellum-svg" />
                  </div>
                  <div className="vg-vellum-half is-right" aria-hidden="true">
                    <VersaillesBaroqueBandSvg className="vg-vellum-svg" />
                  </div>
                  <button
                    type="button"
                    className={`vg-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenDoors}
                    aria-label="Ketuk segel lilin lambang kerajaan emas untuk membuka gerbang istana"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/versailles-gold-seal.png"
                      alt="Segel Lilin Emas Lambang Kerajaan"
                      className="vg-seal-img"
                    />
                  </button>
                </div>

                {/* 24K Gold Foil Wedding Typography & Royal Schedule Strip */}
                <div className="vg-chancellery-copy">
                  <div className="vg-cover-kicker">{judulSampul}</div>
                  <h1 className="vg-cover-couple">{coupleDisplay}</h1>
                  <div className="vg-cover-date">
                    {hariAcara}, {tanggalAcara}
                  </div>
                  <div className="vg-cover-laurel" aria-hidden="true">
                    <span />
                    <BaroqueLaurelMini />
                    <span />
                  </div>

                  <div className="vg-cover-sched-strip">
                    <div className="vg-cover-sched-col">
                      <span className="vg-cover-sched-lbl">AKAD NIKAH</span>
                      <span className="vg-cover-sched-time">{akadJam}</span>
                    </div>
                    <span className="vg-cover-sched-div" aria-hidden="true" />
                    <div className="vg-cover-sched-col">
                      <span className="vg-cover-sched-lbl">RESEPSI</span>
                      <span className="vg-cover-sched-time">{resepsiJam}</span>
                    </div>
                  </div>
                </div>

                {/* Royal Velvet Guest Plaque & Open Palace Doors CTA */}
                <div className="vg-cover-footer">
                  <div className="vg-guest-plaque">
                    <span className="vg-guest-kicker">Kepada Yth. Bapak / Ibu / Saudara/i</span>
                    <span className="vg-guest-name">{guestName}</span>
                  </div>

                  <button
                    type="button"
                    className="vg-open-btn"
                    onClick={handleOpenDoors}
                    disabled={isOpening}
                  >
                    <span>{isOpening ? "Membuka Gerbang Istana..." : "Buka Gerbang Istana"}</span>
                    <span aria-hidden="true">✦</span>
                  </button>
                  <span className="vg-cover-hint">
                    Ketuk segel lilin kerajaan emas atau tombol di atas untuk memasuki istana
                  </span>
                </div>
              </div>
            </section>
          </div>
        </main>
      ) : (
        /* =============================================================
           MAIN INVITATION: UNIFIED JET-BLACK 24K BAROQUE FOLIO
           ============================================================= */
        <main className="vg-main">
          <div className="vg-folio-stage">
            <article className="vg-folio" aria-label="Lembar Undangan Versailles Gold">
              {/* Seamless 9-slice 3D Baroque 24K Gold Foil Frame */}
              <div className="vg-baroque-frame" aria-hidden="true" />

              <div className="vg-folio-inner">
                {effectiveSection === 2 ? (
                  <>
                    {/* 1. ROYAL HALL OF MIRRORS HERO CHAPTER */}
                    <section className="vg-chapter vg-chapter-hero" aria-label="Kartu Utama Versailles">
                      <div className="vg-hero-topmeta">
                        <span>{regionLabel}</span>
                        <span>{palaceMeta}</span>
                      </div>

                      <VersaillesPalaceCrestSvg className="vg-hero-crest" />

                      <div className="vg-hero-mirror-frame">
                        <div className="vg-hero-mirror-inner">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/images/versailles-gold-editorial-cover.jpg"
                            alt="Hall of Mirrors Istana Versailles Gold"
                            className="vg-hero-mirror-img"
                          />
                        </div>
                      </div>

                      <RoyalCrestMedallion
                        firstInitial={firstInitial}
                        secondInitial={secondInitial}
                        compact
                      />

                      <p className="vg-hero-kicker">{judulSampul}</p>
                      <h1 className="vg-hero-couple">{coupleDisplay}</h1>

                      <p className="vg-hero-date">
                        {hariAcara}, {tanggalAcara}
                      </p>

                      <p className="vg-hero-intro">
                        {data?.ayat ||
                          "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i pada perayaan pernikahan kami:"}
                      </p>

                      {/* Twin Crisp Vector Baroque Cartouche Event Frames */}
                      <div className="vg-cartouche-grid">
                        <BaroqueCartoucheBox
                          title="AKAD NIKAH"
                          time={akadJam}
                          location={akadLokasi}
                        />
                        <BaroqueCartoucheBox
                          title="RESEPSI"
                          time={resepsiJam}
                          location={resepsiLokasi}
                        />
                      </div>

                      {/* Monthly Calendar */}
                      <div className="vg-mini-cal">
                        <div className="vg-mini-cal-month">{cal.monthYear}</div>
                        <div className="vg-mini-cal-grid">
                          {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
                            <span key={`dow-${idx}`} className="vg-mini-cal-dow">
                              {d}
                            </span>
                          ))}
                          {cal.cells.map((day, idx) => (
                            <span
                              key={`cell-${idx}`}
                              className={`vg-mini-cal-day${
                                day === cal.highlightDay ? " is-highlight" : ""
                              }`}
                            >
                              {day ?? ""}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="vg-chapter-sep" style={{ maxWidth: 160 }} aria-hidden="true">
                        <span />
                        <BaroqueLaurelMini />
                        <span />
                      </div>

                      <p className="vg-hero-closing">
                        Kami yang berbahagia, Keluarga Kedua Mempelai
                      </p>
                    </section>

                    {/* 2. SEAMLESS 24K GOLD COUNTDOWN BAND */}
                    {showCountdown ? (
                      <section className="vg-countdown-band" aria-label="Hitung Mundur Hari Bahagia">
                        <div className="vg-sec-kicker">Menuju Hari Bahagia</div>
                        <div className="vg-countdown-strip">
                          <div className="vg-cd-cell">
                            <div className="vg-cd-num">{countdown.days}</div>
                            <div className="vg-cd-label">Hari</div>
                          </div>
                          <div className="vg-cd-cell">
                            <div className="vg-cd-num">{countdown.hours}</div>
                            <div className="vg-cd-label">Jam</div>
                          </div>
                          <div className="vg-cd-cell">
                            <div className="vg-cd-num">{countdown.mins}</div>
                            <div className="vg-cd-label">Menit</div>
                          </div>
                          <div className="vg-cd-cell">
                            <div className="vg-cd-num">{countdown.secs}</div>
                            <div className="vg-cd-label">Detik</div>
                          </div>
                        </div>
                      </section>
                    ) : (
                      <div className="vg-chapter-sep" aria-hidden="true">
                        <span />
                        <BaroqueLaurelMini />
                        <span />
                      </div>
                    )}

                    {/* 3. PROFIL MEMPELAI */}
                    <section className="vg-chapter" aria-label="Profil Mempelai">
                      <div className="vg-sec-head">
                        <div className="vg-sec-kicker">Assalamu&apos;alaikum Wr. Wb.</div>
                        <h2 className="vg-sec-title">Mempelai Berbahagia</h2>
                      </div>

                      <div className="vg-couple-spread">
                        <div className="vg-person">
                          <div className="vg-person-arch">
                            {fotoPria ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={fotoPria}
                                alt={`Foto ${coupleParts.first}`}
                                className="vg-person-avatar"
                              />
                            ) : (
                              <div className="vg-person-placeholder">{firstInitial}</div>
                            )}
                          </div>
                          <span className="vg-person-role">Mempelai Pria</span>
                          <h3 className="vg-person-name">{coupleParts.first}</h3>
                          <p className="vg-person-parents">{groomParents}</p>
                        </div>

                        <div className="vg-couple-amp-center" aria-hidden="true">
                          &amp;
                        </div>

                        <div className="vg-person">
                          <div className="vg-person-arch">
                            {fotoWanita ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={fotoWanita}
                                alt={`Foto ${coupleParts.second || coupleParts.first}`}
                                className="vg-person-avatar"
                              />
                            ) : (
                              <div className="vg-person-placeholder">{secondInitial}</div>
                            )}
                          </div>
                          <span className="vg-person-role">Mempelai Wanita</span>
                          <h3 className="vg-person-name">
                            {coupleParts.second || coupleParts.first}
                          </h3>
                          <p className="vg-person-parents">{brideParents}</p>
                        </div>
                      </div>
                    </section>

                    <div className="vg-chapter-sep" aria-hidden="true">
                      <span />
                      <BaroqueLaurelMini />
                      <span />
                    </div>

                    {/* 4. DETAIL ACARA & DRESSCODE WITH BESPOKE ROYAL BAROQUE SVG BADGES */}
                    <section className="vg-chapter" aria-label="Detail Acara dan Lokasi">
                      <div className="vg-sec-head">
                        <div className="vg-sec-kicker">Rangkaian Acara</div>
                        <h2 className="vg-sec-title">Akad &amp; Resepsi</h2>
                      </div>

                      <div className="vg-events-editorial">
                        <div className="vg-event-col">
                          <span className="vg-event-badge" aria-hidden="true">
                            <VersaillesAkadIconSvg className="vg-event-svg" />
                          </span>
                          <div className="vg-event-tag">Ijab Qabul</div>
                          <h3 className="vg-event-title">Akad Nikah</h3>
                          <div className="vg-event-meta">
                            {hariAcara}, {tanggalAcara}
                          </div>
                          <div className="vg-event-meta">{akadJam}</div>
                          <p className="vg-event-addr">{akadLokasi}</p>
                        </div>

                        <div className="vg-events-vline" aria-hidden="true" />

                        <div className="vg-event-col">
                          <span className="vg-event-badge" aria-hidden="true">
                            <VersaillesChandelierIconSvg className="vg-event-svg" />
                          </span>
                          <div className="vg-event-tag">Royal Reception</div>
                          <h3 className="vg-event-title">Resepsi Pernikahan</h3>
                          <div className="vg-event-meta">
                            {hariAcara}, {tanggalAcara}
                          </div>
                          <div className="vg-event-meta">{resepsiJam}</div>
                          <p className="vg-event-addr">{resepsiLokasi}</p>
                        </div>
                      </div>

                      {showMaps ? (
                        <div className="vg-map-action">
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="vg-btn"
                          >
                            <VersaillesMapPinSvg className="vg-btn-pin-svg" />
                            <span>Lihat Lokasi di Google Maps ↗</span>
                          </a>
                        </div>
                      ) : null}

                      <div className="vg-dresscode-strip">
                        <div className="vg-dresscode-title">Dresscode</div>
                        <p className="vg-dresscode-text">{dresscodeNote}</p>
                        <div className="vg-swatches" aria-label="Palet warna dresscode">
                          {dresscodeSwatches.map((hex, idx) => (
                            <div key={`sw-${idx}`} className="vg-swatch-chip">
                              <span
                                className="vg-swatch"
                                style={{ backgroundColor: hex }}
                                title={hex}
                              />
                              <span className="vg-swatch-lbl">{getSwatchLabel(hex, idx)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>

                    <div className="vg-chapter-sep" aria-hidden="true">
                      <span />
                      <BaroqueLaurelMini />
                      <span />
                    </div>

                    {/* 5. KISAH CINTA */}
                    <section className="vg-chapter" aria-label="Kisah Cinta">
                      <div className="vg-sec-head">
                        <div className="vg-sec-kicker">Our Royal Chronicle</div>
                        <h2 className="vg-sec-title">Kisah Perjalanan Kami</h2>
                      </div>

                      <div className="vg-story-stem">
                        {timelineItems.map((item, idx) => (
                          <div key={`tl-${idx}`} className="vg-stem-item">
                            <span className="vg-stem-dot" aria-hidden="true" />
                            <div className="vg-stem-year">{item.time}</div>
                            <div className="vg-stem-title">{item.title}</div>
                            <div className="vg-stem-desc">{item.desc}</div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* 6. BESPOKE 8-PHOTO VERSAILLES PALACE SALON GALLERY (100% Preserved!) */}
                    {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                      <>
                        <div className="vg-chapter-sep" aria-hidden="true">
                          <span />
                          <BaroqueLaurelMini />
                          <span />
                        </div>
                        <section className="vg-chapter" aria-label="Galeri Foto Prewedding">
                          <div className="vg-sec-head">
                            <div className="vg-sec-kicker">{gridSpec.galleryKicker}</div>
                            <h2 className="vg-sec-title">{gridSpec.galleryTitle}</h2>
                          </div>

                          <VersaillesGallery
                            items={galleryItems}
                            coupleDisplay={coupleDisplay}
                            weddingYear={String(eventDate.getFullYear())}
                            maxSlots={
                              layoutId === "ringkas"
                                ? Math.min(2, gridSpec.gallerySlotCount || 2)
                                : 8
                            }
                            previewMode={previewMode}
                          />
                        </section>
                      </>
                    ) : null}

                    {/* 7. KAMI YANG BERBAHAGIA */}
                    {orangBerbahagiaList.length > 0 || alamatKeluarga ? (
                      <>
                        <div className="vg-chapter-sep" aria-hidden="true">
                          <span />
                          <BaroqueLaurelMini />
                          <span />
                        </div>
                        <section className="vg-chapter" aria-label="Kami yang Berbahagia">
                          <div className="vg-sec-head">
                            <div className="vg-sec-kicker">Keluarga Tuan Rumah</div>
                            <h2 className="vg-sec-title">Kami yang Berbahagia</h2>
                          </div>
                          <div className="vg-family-list">
                            {orangBerbahagiaList.map((p, idx) => (
                              <div key={`host-${idx}`}>
                                {p.nama ? <div className="vg-family-name">{p.nama}</div> : null}
                                {p.keterangan ? (
                                  <div className="vg-family-desc">{p.keterangan}</div>
                                ) : null}
                              </div>
                            ))}
                            {sekeluarga ? (
                              <div className="vg-family-sub">{sekeluarga}</div>
                            ) : null}
                            {alamatKeluarga ? (
                              <p className="vg-family-addr">{alamatKeluarga}</p>
                            ) : null}
                          </div>
                        </section>
                      </>
                    ) : null}

                    <div className="vg-chapter-sep" aria-hidden="true">
                      <span />
                      <BaroqueLaurelMini />
                      <span />
                    </div>
                    <div className="vg-nav-bar">
                      <button
                        type="button"
                        onClick={() => handleGoSection(3)}
                        className="vg-btn"
                      >
                        Lanjut ke RSVP &amp; Amplop →
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* SECTION 3: ROYAL GUESTBOOK MASTHEAD + TURUT + AMPLOP + RSVP */}
                    <header className="vg-rsvp-masthead">
                      <div className="vg-hero-topmeta">
                        <span>{regionLabel}</span>
                        <span>ROYAL GUESTBOOK</span>
                      </div>
                      <VersaillesPalaceCrestSvg className="vg-hero-crest" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/versailles-gold-seal.png"
                        alt="Segel Lilin Emas Lambang Kerajaan"
                        className="vg-rsvp-seal"
                      />
                      <h2 className="vg-rsvp-masthead-title">Doa Restu &amp; Tanda Kasih</h2>
                    </header>

                    {/* TURUT MENGUNDANG */}
                    {turutMengundangList.length > 0 ? (
                      <>
                        <section className="vg-chapter" aria-label="Turut Mengundang">
                          <div className="vg-sec-head">
                            <div className="vg-sec-kicker">Keluarga Besar</div>
                            <h2 className="vg-sec-title">Turut Mengundang</h2>
                          </div>
                          <ol className="vg-turut-list">
                            {turutMengundangList.map((item, idx) => (
                              <li key={`tm-${idx}`}>{item}</li>
                            ))}
                          </ol>
                        </section>
                        <div className="vg-chapter-sep" aria-hidden="true">
                          <span />
                          <BaroqueLaurelMini />
                          <span />
                        </div>
                      </>
                    ) : null}

                    {/* AMPLOP DIGITAL */}
                    {showAmplop && safeActiveAcc ? (
                      <section className="vg-chapter" aria-label="Amplop Digital">
                        <div className="vg-sec-head">
                          <div className="vg-sec-kicker">Tanda Kasih</div>
                          <h2 className="vg-sec-title">Amplop Digital</h2>
                        </div>
                        <p className="vg-gift-intro">
                          Doa restu Bapak/Ibu/Saudara/i merupakan karunia terindah bagi kami. Namun
                          jika berkenan memberikan tanda kasih, dapat disalurkan melalui rekening
                          berikut:
                        </p>

                        {accounts.length > 1 ? (
                          <div className="vg-acc-tabs" role="tablist" aria-label="Pilih rekening">
                            {accounts.map((acc, idx) => (
                              <button
                                key={acc.id || `${acc.label}-${idx}`}
                                type="button"
                                role="tab"
                                aria-selected={idx === activeAccIdx}
                                className={`vg-acc-tab${idx === activeAccIdx ? " is-active" : ""}`}
                                onClick={() => setActiveAccIdx(idx)}
                              >
                                {acc.label}
                              </button>
                            ))}
                          </div>
                        ) : null}

                        <div className="vg-gift-card">
                          <div className="vg-gift-type">
                            {safeActiveAcc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                          </div>
                          <div className="vg-gift-bank">
                            {safeActiveAcc.type === "wallet"
                              ? safeActiveAcc.label
                              : `Bank ${safeActiveAcc.label}`}
                          </div>
                          <div className="vg-gift-no">{safeActiveAcc.no}</div>
                          <div className="vg-gift-name">a.n. {safeActiveAcc.name}</div>
                          <div className="vg-gift-actions">
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyAccount(
                                  safeActiveAcc.id || `${safeActiveAcc.label}-${activeAccIdx}`,
                                  safeActiveAcc.no
                                )
                              }
                              className="vg-btn"
                              style={{ width: "100%" }}
                            >
                              {copiedId ===
                              (safeActiveAcc.id || `${safeActiveAcc.label}-${activeAccIdx}`)
                                ? "Nomor Tersalin ✓"
                                : "Salin Nomor Rekening"}
                            </button>
                            <a
                              href={`https://wa.me/?text=${encodeURIComponent(
                                `Halo ${coupleDisplay}, saya ${guestName} ingin mengonfirmasi tanda kasih ke ${safeActiveAcc.label} (${safeActiveAcc.no}). Selamat berbahagia!`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="vg-gift-wa"
                            >
                              Konfirmasi Bukti Transfer via WhatsApp ↗
                            </a>
                          </div>
                        </div>
                      </section>
                    ) : null}

                    {showAmplop && showRsvp ? (
                      <div className="vg-chapter-sep" aria-hidden="true">
                        <span />
                        <BaroqueLaurelMini />
                        <span />
                      </div>
                    ) : null}

                    {/* KONFIRMASI KEHADIRAN */}
                    {showRsvp ? (
                      <section className="vg-chapter" aria-label="Konfirmasi Kehadiran">
                        <div className="vg-sec-head">
                          <div className="vg-sec-kicker">Konfirmasi Kehadiran</div>
                          <h2 className="vg-sec-title">RSVP &amp; Doa Restu</h2>
                        </div>

                        {previewMode ? (
                          <div className="vg-rsvp-form">{rsvpFields}</div>
                        ) : (
                          <form className="vg-rsvp-form" onSubmit={handleSubmitRsvp}>
                            {rsvpFields}
                          </form>
                        )}
                      </section>
                    ) : null}

                    <div className="vg-nav-bar">
                      <button
                        type="button"
                        onClick={() => handleGoSection(2)}
                        className="vg-btn vg-btn-outline"
                      >
                        ← Kembali ke Acara &amp; Kisah
                      </button>
                    </div>

                    {/* ROYAL CREST CLOSING FOOTER */}
                    <div className="vg-chapter-sep" aria-hidden="true">
                      <span />
                      <BaroqueLaurelMini />
                      <span />
                    </div>
                    <footer className="vg-folio-footer">
                      <RoyalCrestMedallion
                        firstInitial={firstInitial}
                        secondInitial={secondInitial}
                        compact
                      />
                      <div className="vg-footer-couple">{coupleDisplay}</div>
                      <p className="vg-footer-sub">{footerText}</p>
                    </footer>
                  </>
                )}
              </div>
            </article>

            {/* Sticky Jet-Black & 24K Gold Bottom Navigation (NO Back-to-Cover button!) */}
            <nav className="vg-bottom-nav" aria-label="Navigasi halaman undangan">
              <button
                type="button"
                className={`vg-nav-tab${effectiveSection === 2 ? " is-active" : ""}`}
                onClick={() => handleGoSection(2)}
              >
                Acara &amp; Kisah
              </button>
              <button
                type="button"
                className={`vg-nav-tab${effectiveSection === 3 ? " is-active" : ""}`}
                onClick={() => handleGoSection(3)}
              >
                Amplop &amp; RSVP
              </button>
            </nav>
          </div>
        </main>
      )}
    </div>
  );
}
