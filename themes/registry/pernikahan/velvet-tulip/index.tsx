"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingTulipPetals } from "@/themes/shared/FallingTulipPetals";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../../reuni/locationMeta";
import { VelvetTulipGallery } from "./VelvetTulipGallery";
import {
  VelvetTulipAkadIconSvg,
  VelvetTulipBandSvg,
  VelvetTulipMapPinSvg,
  VelvetTulipReceptionIconSvg,
  VelvetTulipSalonCrestSvg,
} from "./VelvetTulipOrnamentsSvg";
import {
  VelvetTulipSalonOverlay,
  type VelvetTulipOriginRect,
} from "./VelvetTulipSalonOverlay";
import "./velvet-tulip.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Ananda & Amira" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Ananda & Amira" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Ananda & Amira" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#fbf8f1", "#dfb4bc", "#c2a064", "#738b67", "#d8d0c3"];

const SWATCH_NAMES: Record<string, string> = {
  "#fbf8f1": "Warm Ivory",
  "#dfb4bc": "Dusty Pink",
  "#c2a064": "Champagne",
  "#738b67": "Sage Green",
  "#d8d0c3": "Warm Taupe",
};

const DEFAULT_TIMELINE = [
  {
    time: "2022",
    title: "Awal Pertemuan",
    desc: "Sebuah perjumpaan hangat yang perlahan menumbuhkan rasa nyaman dan kepercayaan di antara kami.",
  },
  {
    time: "2025",
    title: "Khithbah & Lamaran",
    desc: "Di hadapan kedua keluarga besar, kami memohon doa restu untuk melangkah bersama menuju jenjang pernikahan.",
  },
  {
    time: "2026",
    title: "Hari Pernikahan",
    desc: "Dengan memohon rahmat dan ridho Allah SWT, kami menyatukan dua hati dalam ikatan suci yang abadi.",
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

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T09:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-12T09:00:00+07:00");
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

function TulipWreathMonogram({
  firstInitial,
  secondInitial,
}: {
  firstInitial: string;
  secondInitial: string;
}) {
  return (
    <div className="vt-monogram-wrap" aria-label={`Monogram ${firstInitial} & ${secondInitial}`}>
      <svg width="46" height="72" viewBox="0 0 46 72" fill="none" aria-hidden="true">
        <path d="M38 66 C13 54 10 24 28 8" stroke="#C2A064" strokeWidth="1.25" strokeLinecap="round" />
        <path
          d="M27 8 C23 4 24 1 28 3 C30 1 33 4 29 8 Z"
          stroke="#C2A064"
          strokeWidth="1"
          fill="rgba(194,160,100,0.16)"
        />
        <ellipse cx="16" cy="22" rx="7" ry="2.6" transform="rotate(-32 16 22)" stroke="#C2A064" strokeWidth="1" fill="rgba(194,160,100,0.12)" />
        <ellipse cx="26" cy="29" rx="6.5" ry="2.4" transform="rotate(28 26 29)" stroke="#C2A064" strokeWidth="1" fill="rgba(194,160,100,0.12)" />
        <ellipse cx="14" cy="39" rx="7.5" ry="2.7" transform="rotate(-10 14 39)" stroke="#C2A064" strokeWidth="1" fill="rgba(194,160,100,0.12)" />
        <ellipse cx="25" cy="48" rx="7" ry="2.6" transform="rotate(38 25 48)" stroke="#C2A064" strokeWidth="1" fill="rgba(194,160,100,0.12)" />
        <ellipse cx="22" cy="59" rx="7" ry="2.5" transform="rotate(22 22 59)" stroke="#C2A064" strokeWidth="1" fill="rgba(194,160,100,0.12)" />
      </svg>

      <div className="vt-monogram-letters">
        <span className="vt-monogram-a">{firstInitial}</span>
        <span className="vt-monogram-amp">&amp;</span>
        <span className="vt-monogram-b">{secondInitial}</span>
      </div>

      <svg
        width="46"
        height="72"
        viewBox="0 0 46 72"
        fill="none"
        style={{ transform: "scaleX(-1)" }}
        aria-hidden="true"
      >
        <path d="M38 66 C13 54 10 24 28 8" stroke="#C2A064" strokeWidth="1.25" strokeLinecap="round" />
        <path
          d="M27 8 C23 4 24 1 28 3 C30 1 33 4 29 8 Z"
          stroke="#C2A064"
          strokeWidth="1"
          fill="rgba(194,160,100,0.16)"
        />
        <ellipse cx="16" cy="22" rx="7" ry="2.6" transform="rotate(-32 16 22)" stroke="#C2A064" strokeWidth="1" fill="rgba(194,160,100,0.12)" />
        <ellipse cx="26" cy="29" rx="6.5" ry="2.4" transform="rotate(28 26 29)" stroke="#C2A064" strokeWidth="1" fill="rgba(194,160,100,0.12)" />
        <ellipse cx="14" cy="39" rx="7.5" ry="2.7" transform="rotate(-10 14 39)" stroke="#C2A064" strokeWidth="1" fill="rgba(194,160,100,0.12)" />
        <ellipse cx="25" cy="48" rx="7" ry="2.6" transform="rotate(38 25 48)" stroke="#C2A064" strokeWidth="1" fill="rgba(194,160,100,0.12)" />
        <ellipse cx="22" cy="59" rx="7" ry="2.5" transform="rotate(22 22 59)" stroke="#C2A064" strokeWidth="1" fill="rgba(194,160,100,0.12)" />
      </svg>
    </div>
  );
}

function TulipSprigMini() {
  return (
    <svg width="24" height="16" viewBox="0 0 24 16" fill="none" aria-hidden="true">
      <path d="M12 14 V5" stroke="#C2A064" strokeWidth="1.1" strokeLinecap="round" />
      <path
        d="M12 7 C9.5 6.5 8.5 3.5 9.5 1.5 C10.8 2.2 11.6 3.5 12 4.5 C12.4 3.5 13.2 2.2 14.5 1.5 C15.5 3.5 14.5 6.5 12 7 Z"
        fill="#DFB4BC"
        stroke="#C2A064"
        strokeWidth="0.9"
      />
      <path d="M12 12 C9 11 7 9.5 6 8" stroke="#738B67" strokeWidth="1" strokeLinecap="round" />
      <path d="M12 12 C15 11 17 9.5 18 8" stroke="#738B67" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export default function VelvetTulipTheme({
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
  const akadJam = dj.akad_jam || "Pukul 09.00 WIB";
  const akadLokasi = dj.akad_lokasi || data?.lokasi || "Masjid Raya Al-Barkah";
  const resepsiJam = dj.resepsi_jam || data?.jam || "Pukul 11.00 - 14.00 WIB";
  const resepsiLokasi = dj.resepsi_lokasi || data?.lokasi || "Glasshouse Pavilion Garden";
  const mapsUrl = data?.maps_url || "https://maps.google.com/?q=Jakarta";

  // 100% Dynamic location metadata derived strictly from admin inputs
  const regionLabel = extractLocationRegion(
    dj.resepsi_lokasi || dj.akad_lokasi,
    data?.lokasi,
    "ATELIER TULIPE"
  );
  const parsedCoords = extractCoordsFromMapsUrl(data?.maps_url);
  const salonMeta = parsedCoords || cal.monthYear;

  const parentInfo = data?.nama_orang_tua || "Putra & Putri Keluarga Tercinta";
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
    dj.dresscode_note || "Putih Gading, Dusty Pink, Champagne Gold, Sage Green & Warm Beige";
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Velvet Romance";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;
  const footerText =
    dj.footer_text ||
    "Merupakan kehormatan & kebahagiaan bagi kami atas kehadiran dan doa restu Anda.";

  // Living Parisian Salon Unribboning Opening State
  const [isOpen, setIsOpen] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [isOpening, setIsOpening] = useState(false);
  const [doorsActive, setDoorsActive] = useState(false);
  const [originRect, setOriginRect] = useState<VelvetTulipOriginRect | null>(null);
  const [activeSection, setActiveSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [petalBurstKey, setPetalBurstKey] = useState(0);
  const cameoRef = useRef<HTMLDivElement | null>(null);

  const effectiveShowCover = previewMode ? (previewSection ?? 1) === 1 : !isOpen;
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : activeSection;

  const handleOpenDoors = () => {
    if (doorsActive) return;
    const rect = cameoRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      setOriginRect({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
    } else {
      setOriginRect(null);
    }
    setIsOpening(true);
    setPetalBurstKey((k) => k + 1);
    setDoorsActive(true);
  };

  const handleDoorsPeak = useCallback(() => {
    setIsOpen(true);
    setIsOpening(false);
    setActiveSection(2);
    if (previewMode) {
      onPreviewSectionChange?.(2);
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [previewMode, onPreviewSectionChange]);

  const handleDoorsComplete = useCallback(() => {
    setDoorsActive(false);
    setIsOpening(false);
  }, []);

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

  // Digital gift tab state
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
      <div className="vt-field">
        <label htmlFor={previewMode ? "vt-prev-nama" : "vt-rsvp-nama"}>Nama Tamu</label>
        <input
          id={previewMode ? "vt-prev-nama" : "vt-rsvp-nama"}
          type="text"
          value={rsvpName}
          onChange={(e) => setRsvpName(e.target.value)}
          placeholder="Nama lengkap Anda"
          required={!previewMode}
        />
      </div>
      <div className="vt-rsvp-radios" role="radiogroup" aria-label="Konfirmasi Kehadiran">
        <label className="vt-radio-opt">
          <input
            type="radio"
            name={previewMode ? "vt-prev-hadir" : "vt-hadir"}
            value="Hadir"
            checked={rsvpHadir === "Hadir"}
            onChange={() => setRsvpHadir("Hadir")}
          />
          <span>Hadir</span>
        </label>
        <label className="vt-radio-opt">
          <input
            type="radio"
            name={previewMode ? "vt-prev-hadir" : "vt-hadir"}
            value="Berhalangan"
            checked={rsvpHadir === "Berhalangan"}
            onChange={() => setRsvpHadir("Berhalangan")}
          />
          <span>Berhalangan</span>
        </label>
      </div>
      <div className="vt-field">
        <label htmlFor={previewMode ? "vt-prev-ucapan" : "vt-rsvp-ucapan"}>
          Ucapan &amp; Doa Restu
        </label>
        <textarea
          id={previewMode ? "vt-prev-ucapan" : "vt-rsvp-ucapan"}
          value={rsvpMsg}
          onChange={(e) => setRsvpMsg(e.target.value)}
          placeholder={`Tulis doa terbaik untuk ${coupleDisplay}...`}
        />
      </div>
      <button
        type={previewMode ? "button" : "submit"}
        onClick={previewMode ? () => handleSubmitRsvp() : undefined}
        disabled={rsvpSending}
        className="vt-btn"
        style={{ width: "100%" }}
      >
        {rsvpSending ? "Mengirim..." : "Kirim Ucapan ✦"}
      </button>
      {rsvpFeedback ? <div className="vt-rsvp-status">{rsvpFeedback}</div> : null}
    </>
  );

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "/images/velvet-tulip-editorial-cover.jpg",
  });
  const coverPhotoSrc = resolvedCoverPhoto.src || "/images/velvet-tulip-editorial-cover.jpg";

  return (
    <div className={`theme-velvet-tulip${previewMode ? " is-preview" : ""}`}>
      <FallingTulipPetals
        contained={previewMode}
        count={previewMode ? 12 : 18}
        burstKey={petalBurstKey}
      />

      {/* Signature Velvet Tulip Living Cover Opening — Parisian Salon Unribboning & Candlelight */}
      <VelvetTulipSalonOverlay
        active={doorsActive}
        contained={previewMode}
        photoSrc={coverPhotoSrc}
        isCustomPhoto={resolvedCoverPhoto.hasCustomPhoto}
        originRect={originRect}
        judulSampul={judulSampul}
        coupleLabel={coupleDisplay}
        tempatSingkat={regionLabel}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {musikUrl && showMusik && !previewMode && (isOpen || doorsActive) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* =============================================================
          SECTION 1: PARISIAN COUTURE DUSTY-ROSE OVAL CAMEO SALON COVER
          ============================================================= */}
      {effectiveShowCover ? (
        <main className="vt-cover-stage" aria-label="Sampul Undangan Velvet Tulip">
          <div className={`vt-atelier-wrap${isOpening ? " is-opening" : ""}`}>
            <section className="vt-atelier-velvet">
              <div className="vt-atelier-card">
                {/* Top Dynamic Parisian Salon Ribbon Header */}
                <div className="vt-atelier-topbar">
                  <span className="vt-atelier-pill">
                    <span className="vt-atelier-dot" aria-hidden="true">
                      ❀
                    </span>
                    {regionLabel}
                  </span>
                  <span className="vt-atelier-meta">{salonMeta}</span>
                </div>

                {/* Romantic Oval Cameo Medallion: Admin Couple Photo or Built-In Parisian Salon Artwork */}
                <div
                  ref={cameoRef}
                  className="vt-cameo-outer"
                  onClick={handleOpenDoors}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleOpenDoors();
                    }
                  }}
                  style={{ cursor: "pointer" }}
                  aria-label="Ketuk bingkai oval salon untuk membuka undangan"
                >
                  <div className="vt-cameo-window">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverPhotoSrc}
                      alt={
                        resolvedCoverPhoto.hasCustomPhoto
                          ? `Foto Mempelai ${coupleDisplay}`
                          : "Salon Pernikahan Paris & Bunga Tulip Beludru Velvet Tulip"
                      }
                      className="vt-cameo-photo"
                      style={
                        resolvedCoverPhoto.hasCustomPhoto
                          ? { objectPosition: "center 24%" }
                          : undefined
                      }
                    />
                    <div className="vt-cameo-vignette" aria-hidden="true" />
                    <div className="vt-cameo-sheen" aria-hidden="true" />
                  </div>
                </div>

                {/* Split Frosted Vellum Tulip & Champagne Sash + Gold Tulip Wax Seal */}
                <div className="vt-sash-wrap">
                  <div className="vt-vellum-half is-left" aria-hidden="true">
                    <VelvetTulipBandSvg className="vt-vellum-svg" />
                  </div>
                  <div className="vt-vellum-half is-right" aria-hidden="true">
                    <VelvetTulipBandSvg className="vt-vellum-svg" />
                  </div>
                  <button
                    type="button"
                    className={`vt-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenDoors}
                    aria-label="Ketuk segel lilin emas motif tulip untuk membuka pintu salon"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/velvet-tulip-seal.png"
                      alt="Segel Lilin Emas Motif Tulip"
                      className="vt-seal-img"
                    />
                  </button>
                </div>

                {/* Mauve Rose & Champagne Gold Salon Typography */}
                <div className="vt-atelier-copy">
                  <div className="vt-cover-kicker">{judulSampul}</div>
                  <h1 className="vt-cover-couple">
                    {coupleParts.first}
                    {coupleParts.second ? (
                      <>
                        <span className="vt-cover-amp">&amp;</span>
                        {coupleParts.second}
                      </>
                    ) : null}
                  </h1>
                  <div className="vt-cover-date">
                    {hariAcara}, {tanggalAcara}
                  </div>
                  <div className="vt-cover-sprig" aria-hidden="true">
                    <span />
                    <TulipSprigMini />
                    <span />
                  </div>

                  <div className="vt-cover-sched-grid">
                    <div className="vt-cover-sched-box">
                      <span className="vt-cover-sched-lbl">AKAD NIKAH</span>
                      <span className="vt-cover-sched-time">{akadJam}</span>
                    </div>
                    <div className="vt-cover-sched-box">
                      <span className="vt-cover-sched-lbl">RESEPSI</span>
                      <span className="vt-cover-sched-time">{resepsiJam}</span>
                    </div>
                  </div>
                </div>

                {/* Dusty Rose Linen Guest Plaque & Open Salon Doors CTA */}
                <div className="vt-cover-footer">
                  <div className="vt-guest-plaque">
                    <span className="vt-guest-kicker">Kepada Yth. Bapak / Ibu / Saudara/i</span>
                    <span className="vt-guest-name">{guestName}</span>
                  </div>

                  <button
                    type="button"
                    className="vt-open-btn"
                    onClick={handleOpenDoors}
                    disabled={isOpening}
                  >
                    <span>{isOpening ? "Membuka Pintu Salon..." : "Buka Undangan"}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <span className="vt-cover-hint">
                    Ketuk segel lilin tulip emas atau tombol di atas untuk memasuki salon pernikahan
                  </span>
                </div>
              </div>
            </section>
          </div>
        </main>
      ) : (
        /* =============================================================
           MAIN INVITATION: UNIFIED IVORY COTTON VELVET TULIP FOLIO
           ============================================================= */
        <main className="vt-main">
          <div className="vt-folio-stage">
            <article className="vt-folio" aria-label="Lembar Undangan Velvet Tulip">
              <div className="vt-gold-outer">
                <span className="vt-notch vt-notch-tl" aria-hidden="true" />
                <span className="vt-notch vt-notch-tr" aria-hidden="true" />
                <span className="vt-notch vt-notch-bl" aria-hidden="true" />
                <span className="vt-notch vt-notch-br" aria-hidden="true" />

                <div className="vt-gold-inner">
                  {effectiveSection === 2 ? (
                    <>
                      {/* 1. HERO CHAPTER WITH PARISIAN OVAL CAMEO SALON VIGNETTE */}
                      <section className="vt-chapter vt-chapter-hero" aria-label="Kartu Utama Undangan">
                        <div className="vt-hero-topmeta">
                          <span>{regionLabel}</span>
                          <span>{salonMeta}</span>
                        </div>

                        <VelvetTulipSalonCrestSvg className="vt-hero-crest" />

                        <div className="vt-hero-cameo-frame">
                          <div className="vt-hero-cameo-inner">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src="/images/velvet-tulip-editorial-cover.jpg"
                              alt="Salon Pernikahan Paris & Bunga Tulip Beludru"
                              className="vt-hero-cameo-img"
                            />
                          </div>
                        </div>

                        <TulipWreathMonogram
                          firstInitial={firstInitial}
                          secondInitial={secondInitial}
                        />

                        <p className="vt-hero-kicker">{judulSampul}</p>
                        <h1 className="vt-hero-couple">
                          {coupleParts.first}
                          {coupleParts.second ? (
                            <>
                              <span className="vt-hero-amp">&amp;</span>
                              {coupleParts.second}
                            </>
                          ) : null}
                        </h1>

                        <p className="vt-hero-date">
                          {hariAcara}, {tanggalAcara}
                        </p>

                        <p className="vt-hero-intro">
                          {data?.ayat ||
                            "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i pada perayaan pernikahan kami:"}
                        </p>

                        {/* Twin Champagne-Gold Geometric Event Boxes */}
                        <div className="vt-hero-boxes">
                          <div className="vt-hero-box">
                            <div className="vt-hero-box-title">AKAD NIKAH</div>
                            <div className="vt-hero-box-time">{akadJam}</div>
                            <div className="vt-hero-box-loc">{akadLokasi}</div>
                          </div>
                          <div className="vt-hero-box">
                            <div className="vt-hero-box-title">RESEPSI</div>
                            <div className="vt-hero-box-time">{resepsiJam}</div>
                            <div className="vt-hero-box-loc">{resepsiLokasi}</div>
                          </div>
                        </div>

                        {/* Minimalist Monthly Calendar */}
                        <div className="vt-mini-cal">
                          <div className="vt-mini-cal-month">{cal.monthYear}</div>
                          <div className="vt-mini-cal-grid">
                            {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
                              <span key={`dow-${idx}`} className="vt-mini-cal-dow">
                                {d}
                              </span>
                            ))}
                            {cal.cells.map((day, idx) => (
                              <span
                                key={`cell-${idx}`}
                                className={`vt-mini-cal-day${
                                  day === cal.highlightDay ? " is-highlight" : ""
                                }`}
                              >
                                {day ?? ""}
                              </span>
                            ))}
                          </div>
                        </div>

                        <p className="vt-hero-closing">
                          Kami yang berbahagia, Keluarga Kedua Mempelai
                        </p>
                      </section>

                      {/* 2. SEAMLESS BLUSH-MIST COUNTDOWN BAND */}
                      {showCountdown ? (
                        <section className="vt-countdown-band" aria-label="Hitung Mundur Hari Bahagia">
                          <div className="vt-sec-kicker">Menuju Hari Bahagia</div>
                          <div className="vt-countdown-strip">
                            <div className="vt-cd-cell">
                              <div className="vt-cd-num">{countdown.days}</div>
                              <div className="vt-cd-label">Hari</div>
                            </div>
                            <div className="vt-cd-cell">
                              <div className="vt-cd-num">{countdown.hours}</div>
                              <div className="vt-cd-label">Jam</div>
                            </div>
                            <div className="vt-cd-cell">
                              <div className="vt-cd-num">{countdown.mins}</div>
                              <div className="vt-cd-label">Menit</div>
                            </div>
                            <div className="vt-cd-cell">
                              <div className="vt-cd-num">{countdown.secs}</div>
                              <div className="vt-cd-label">Detik</div>
                            </div>
                          </div>
                        </section>
                      ) : (
                        <div className="vt-chapter-sep" aria-hidden="true">
                          <span />
                          <TulipSprigMini />
                          <span />
                        </div>
                      )}

                      {/* 3. PROFIL MEMPELAI */}
                      <section className="vt-chapter" aria-label="Profil Mempelai">
                        <div className="vt-sec-head">
                          <div className="vt-sec-kicker">Assalamu&apos;alaikum Wr. Wb.</div>
                          <h2 className="vt-sec-title">Mempelai Berbahagia</h2>
                        </div>

                        <div className="vt-couple-spread">
                          <div className="vt-person">
                            <div className="vt-person-arch">
                              {fotoPria ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={fotoPria}
                                  alt={`Foto ${coupleParts.first}`}
                                  className="vt-person-avatar"
                                />
                              ) : (
                                <div className="vt-person-placeholder">{firstInitial}</div>
                              )}
                            </div>
                            <span className="vt-person-role">Mempelai Pria</span>
                            <h3 className="vt-person-name">{coupleParts.first}</h3>
                            <p className="vt-person-parents">{groomParents}</p>
                          </div>

                          <div className="vt-couple-amp-center" aria-hidden="true">
                            &amp;
                          </div>

                          <div className="vt-person">
                            <div className="vt-person-arch">
                              {fotoWanita ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={fotoWanita}
                                  alt={`Foto ${coupleParts.second || coupleParts.first}`}
                                  className="vt-person-avatar"
                                />
                              ) : (
                                <div className="vt-person-placeholder">{secondInitial}</div>
                              )}
                            </div>
                            <span className="vt-person-role">Mempelai Wanita</span>
                            <h3 className="vt-person-name">
                              {coupleParts.second || coupleParts.first}
                            </h3>
                            <p className="vt-person-parents">{brideParents}</p>
                          </div>
                        </div>
                      </section>

                      <div className="vt-chapter-sep" aria-hidden="true">
                        <span />
                        <TulipSprigMini />
                        <span />
                      </div>

                      {/* 4. DETAIL ACARA & DRESSCODE WITH BESPOKE MAUVE-GOLD SVG BADGES */}
                      <section className="vt-chapter" aria-label="Detail Acara dan Lokasi">
                        <div className="vt-sec-head">
                          <div className="vt-sec-kicker">Rangkaian Acara</div>
                          <h2 className="vt-sec-title">Akad &amp; Resepsi</h2>
                        </div>

                        <div className="vt-events-editorial">
                          <div className="vt-event-col">
                            <span className="vt-event-badge" aria-hidden="true">
                              <VelvetTulipAkadIconSvg className="vt-event-svg" />
                            </span>
                            <div className="vt-event-tag">Ijab Qabul</div>
                            <h3 className="vt-event-title">Akad Nikah</h3>
                            <div className="vt-event-meta">
                              {hariAcara}, {tanggalAcara}
                            </div>
                            <div className="vt-event-meta">{akadJam}</div>
                            <p className="vt-event-addr">{akadLokasi}</p>
                          </div>

                          <div className="vt-events-vline" aria-hidden="true" />

                          <div className="vt-event-col">
                            <span className="vt-event-badge" aria-hidden="true">
                              <VelvetTulipReceptionIconSvg className="vt-event-svg" />
                            </span>
                            <div className="vt-event-tag">Walimatul Ursy</div>
                            <h3 className="vt-event-title">Resepsi Pernikahan</h3>
                            <div className="vt-event-meta">
                              {hariAcara}, {tanggalAcara}
                            </div>
                            <div className="vt-event-meta">{resepsiJam}</div>
                            <p className="vt-event-addr">{resepsiLokasi}</p>
                          </div>
                        </div>

                        {showMaps ? (
                          <div className="vt-map-action">
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="vt-btn"
                            >
                              <VelvetTulipMapPinSvg className="vt-btn-pin-svg" />
                              <span>Lihat Lokasi di Google Maps ↗</span>
                            </a>
                          </div>
                        ) : null}

                        <div className="vt-dresscode-strip">
                          <div className="vt-dresscode-title">Dresscode</div>
                          <p className="vt-dresscode-text">{dresscodeNote}</p>
                          <div className="vt-swatches" aria-label="Palet warna dresscode">
                            {dresscodeSwatches.map((hex, idx) => (
                              <div key={`sw-${idx}`} className="vt-swatch-chip">
                                <span
                                  className="vt-swatch"
                                  style={{ backgroundColor: hex }}
                                  title={hex}
                                />
                                <span className="vt-swatch-lbl">{getSwatchLabel(hex, idx)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </section>

                      <div className="vt-chapter-sep" aria-hidden="true">
                        <span />
                        <TulipSprigMini />
                        <span />
                      </div>

                      {/* 5. KISAH CINTA */}
                      <section className="vt-chapter" aria-label="Kisah Cinta">
                        <div className="vt-sec-head">
                          <div className="vt-sec-kicker">Our Love Story</div>
                          <h2 className="vt-sec-title">Kisah Perjalanan Kami</h2>
                        </div>

                        <div className="vt-story-stem">
                          {timelineItems.map((item, idx) => (
                            <div key={`tl-${idx}`} className="vt-stem-item">
                              <span className="vt-stem-dot" aria-hidden="true" />
                              <div className="vt-stem-year">{item.time}</div>
                              <div className="vt-stem-title">{item.title}</div>
                              <div className="vt-stem-desc">{item.desc}</div>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* 6. BESPOKE 8-PHOTO VELVET TULIP FILMSTRIP & DECKLE GALLERY (100% Preserved!) */}
                      {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                        <>
                          <div className="vt-chapter-sep" aria-hidden="true">
                            <span />
                            <TulipSprigMini />
                            <span />
                          </div>
                          <section className="vt-chapter" aria-label="Galeri Foto Prewedding">
                            <div className="vt-sec-head">
                              <div className="vt-sec-kicker">{gridSpec.galleryKicker}</div>
                              <h2 className="vt-sec-title">{gridSpec.galleryTitle}</h2>
                            </div>

                            <VelvetTulipGallery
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
                          <div className="vt-chapter-sep" aria-hidden="true">
                            <span />
                            <TulipSprigMini />
                            <span />
                          </div>
                          <section className="vt-chapter" aria-label="Kami yang Berbahagia">
                            <div className="vt-sec-head">
                              <div className="vt-sec-kicker">Keluarga Tuan Rumah</div>
                              <h2 className="vt-sec-title">Kami yang Berbahagia</h2>
                            </div>
                            <div className="vt-family-list">
                              {orangBerbahagiaList.map((p, idx) => (
                                <div key={`host-${idx}`}>
                                  {p.nama ? <div className="vt-family-name">{p.nama}</div> : null}
                                  {p.keterangan ? (
                                    <div className="vt-family-desc">{p.keterangan}</div>
                                  ) : null}
                                </div>
                              ))}
                              {sekeluarga ? (
                                <div className="vt-family-sub">{sekeluarga}</div>
                              ) : null}
                              {alamatKeluarga ? (
                                <p className="vt-family-addr">{alamatKeluarga}</p>
                              ) : null}
                            </div>
                          </section>
                        </>
                      ) : null}

                      <div className="vt-chapter-sep" aria-hidden="true">
                        <span />
                        <TulipSprigMini />
                        <span />
                      </div>
                      <div className="vt-nav-bar">
                        <button
                          type="button"
                          onClick={() => handleGoSection(3)}
                          className="vt-btn"
                        >
                          Lanjut ke RSVP &amp; Amplop →
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* SECTION 3: PARISIAN SALON GUESTBOOK MASTHEAD + TURUT + AMPLOP + RSVP */}
                      <header className="vt-rsvp-masthead">
                        <div className="vt-hero-topmeta">
                          <span>{regionLabel}</span>
                          <span>SALON GUESTBOOK</span>
                        </div>
                        <VelvetTulipSalonCrestSvg className="vt-hero-crest" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/velvet-tulip-seal.png"
                          alt="Segel Lilin Emas Motif Tulip"
                          className="vt-rsvp-seal"
                        />
                        <h2 className="vt-rsvp-masthead-title">Doa Restu &amp; Tanda Kasih</h2>
                      </header>

                      {/* TURUT MENGUNDANG */}
                      {turutMengundangList.length > 0 ? (
                        <>
                          <section className="vt-chapter" aria-label="Turut Mengundang">
                            <div className="vt-sec-head">
                              <div className="vt-sec-kicker">Keluarga Besar</div>
                              <h2 className="vt-sec-title">Turut Mengundang</h2>
                            </div>
                            <ol className="vt-turut-list">
                              {turutMengundangList.map((item, idx) => (
                                <li key={`tm-${idx}`}>{item}</li>
                              ))}
                            </ol>
                          </section>
                          <div className="vt-chapter-sep" aria-hidden="true">
                            <span />
                            <TulipSprigMini />
                            <span />
                          </div>
                        </>
                      ) : null}

                      {/* AMPLOP DIGITAL */}
                      {showAmplop && safeActiveAcc ? (
                        <section className="vt-chapter" aria-label="Amplop Digital">
                          <div className="vt-sec-head">
                            <div className="vt-sec-kicker">Tanda Kasih</div>
                            <h2 className="vt-sec-title">Amplop Digital</h2>
                          </div>
                          <p className="vt-gift-intro">
                            Doa restu Bapak/Ibu/Saudara/i merupakan karunia terindah bagi kami. Namun
                            jika berkenan memberikan tanda kasih, dapat disalurkan melalui rekening
                            berikut:
                          </p>

                          {accounts.length > 1 ? (
                            <div className="vt-acc-tabs" role="tablist" aria-label="Pilih rekening">
                              {accounts.map((acc, idx) => (
                                <button
                                  key={acc.id || `${acc.label}-${idx}`}
                                  type="button"
                                  role="tab"
                                  aria-selected={idx === activeAccIdx}
                                  className={`vt-acc-tab${idx === activeAccIdx ? " is-active" : ""}`}
                                  onClick={() => setActiveAccIdx(idx)}
                                >
                                  {acc.label}
                                </button>
                              ))}
                            </div>
                          ) : null}

                          <div className="vt-gift-card">
                            <div className="vt-gift-type">
                              {safeActiveAcc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                            </div>
                            <div className="vt-gift-bank">
                              {safeActiveAcc.type === "wallet"
                                ? safeActiveAcc.label
                                : `Bank ${safeActiveAcc.label}`}
                            </div>
                            <div className="vt-gift-no">{safeActiveAcc.no}</div>
                            <div className="vt-gift-name">a.n. {safeActiveAcc.name}</div>
                            <div className="vt-gift-actions">
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyAccount(
                                    safeActiveAcc.id || `${safeActiveAcc.label}-${activeAccIdx}`,
                                    safeActiveAcc.no
                                  )
                                }
                                className="vt-btn vt-btn-ivory"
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
                                className="vt-gift-wa"
                              >
                                Konfirmasi Bukti Transfer via WhatsApp ↗
                              </a>
                            </div>
                          </div>
                        </section>
                      ) : null}

                      {showAmplop && showRsvp ? (
                        <div className="vt-chapter-sep" aria-hidden="true">
                          <span />
                          <TulipSprigMini />
                          <span />
                        </div>
                      ) : null}

                      {/* KONFIRMASI KEHADIRAN */}
                      {showRsvp ? (
                        <section className="vt-chapter" aria-label="Konfirmasi Kehadiran">
                          <div className="vt-sec-head">
                            <div className="vt-sec-kicker">Konfirmasi Kehadiran</div>
                            <h2 className="vt-sec-title">RSVP &amp; Doa Restu</h2>
                          </div>

                          {previewMode ? (
                            <div className="vt-rsvp-form">{rsvpFields}</div>
                          ) : (
                            <form className="vt-rsvp-form" onSubmit={handleSubmitRsvp}>
                              {rsvpFields}
                            </form>
                          )}
                        </section>
                      ) : null}

                      <div className="vt-nav-bar">
                        <button
                          type="button"
                          onClick={() => handleGoSection(2)}
                          className="vt-btn vt-btn-outline"
                        >
                          ← Kembali ke Acara &amp; Kisah
                        </button>
                      </div>

                      {/* CLOSING FOOTER */}
                      <div className="vt-chapter-sep" aria-hidden="true">
                        <span />
                        <TulipSprigMini />
                        <span />
                      </div>
                      <footer className="vt-folio-footer">
                        <TulipWreathMonogram
                          firstInitial={firstInitial}
                          secondInitial={secondInitial}
                        />
                        <div className="vt-footer-couple">{coupleDisplay}</div>
                        <p className="vt-footer-sub">{footerText}</p>
                      </footer>
                    </>
                  )}
                </div>
              </div>
            </article>

            {/* Sticky Mauve Rose & Champagne Gold Bottom Navigation (NO Back-to-Cover button!) */}
            <nav className="vt-bottom-nav" aria-label="Navigasi halaman undangan">
              <button
                type="button"
                className={`vt-nav-tab${effectiveSection === 2 ? " is-active" : ""}`}
                onClick={() => handleGoSection(2)}
              >
                Acara &amp; Kisah
              </button>
              <button
                type="button"
                className={`vt-nav-tab${effectiveSection === 3 ? " is-active" : ""}`}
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
