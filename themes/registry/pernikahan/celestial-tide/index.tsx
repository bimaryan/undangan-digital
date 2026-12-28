"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingCelestialTide } from "@/themes/shared/FallingCelestialTide";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../../reuni/locationMeta";
import {
  CelestialAkadIconSvg,
  CelestialAstrolabeBandSvg,
  CelestialCompassDividerSvg,
  CelestialCompassPinSvg,
  CelestialObservatoryCrestSvg,
  CelestialResepsiIconSvg,
} from "./CelestialOrnamentsSvg";
import { CelestialTideGallery } from "./CelestialTideGallery";
import {
  CelestialTideOverlay,
  type CelestialOriginRect,
} from "./CelestialTideOverlay";
import "./celestial-tide.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Ananda & Amira" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Ananda & Amira" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Ananda & Amira" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#13263e", "#d8b262", "#f6f1e6", "#5f82ad", "#faf9f5"];

const SWATCH_NAMES: Record<string, string> = {
  "#13263e": "Midnight Navy",
  "#d8b262": "Celestial Gold",
  "#f6f1e6": "Warm Ivory",
  "#5f82ad": "Dusty Blue",
  "#faf9f5": "Pearl White",
};

const DEFAULT_TIMELINE = [
  {
    time: "2022",
    title: "Di Bawah Bintang Pertama",
    desc: "Takdir mempertemukan dua jiwa yang tenang, bagai bintang yang menuntun arah pulang.",
  },
  {
    time: "2025",
    title: "Ikatan Lamaran",
    desc: "Di hadapan kedua keluarga tercinta, kami mengikat janji setia untuk berlayar bersama.",
  },
  {
    time: "2026",
    title: "Hari Pernikahan",
    desc: "Dengan memohon rahmat dan ridho Allah SWT, kami menyatukan dua hati dalam ikatan suci.",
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

function splitCoupleName(raw?: string) {
  const clean = (raw || "").trim();
  if (!clean) return { first: "Ananda", second: "Amira" };
  const explicitParts = clean
    .split(/\s*(?:&|\+|\/|,|\s-\s|\bdan\b|\band\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (explicitParts.length >= 2) {
    return { first: explicitParts[0], second: explicitParts.slice(1).join(" & ") };
  }
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return { first: words[0], second: words.slice(1).join(" ") };
  }
  return { first: clean, second: "" };
}

function getSwatchLabel(hex: string, idx: number): string {
  const hit = SWATCH_NAMES[hex.trim().toLowerCase()];
  if (hit) return hit;
  return `Palet ${idx + 1}`;
}

/** Lambang Monogram Kerajaan Perisai Ganda & Ranting Emas (Floral & Coral Shield Crest) */
function CoralShieldMonogram({
  firstInitial,
  secondInitial,
  compact = false,
}: {
  firstInitial: string;
  secondInitial: string;
  compact?: boolean;
}) {
  const uid = React.useId().replace(/:/g, "");
  const gradId = `ct-shield-gold-${uid}`;

  return (
    <div className={`ct-monogram${compact ? " is-compact" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 156 124" className="ct-monogram-svg">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f7e2a4" />
            <stop offset="50%" stopColor="#d8b262" />
            <stop offset="100%" stopColor="#9c7830" />
          </linearGradient>
        </defs>

        <path
          d="M46 98 C28 92 18 76 18 52 C18 38 24 28 32 22"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.3"
        />
        <path
          d="M110 98 C128 92 138 76 138 52 C138 38 132 28 124 22"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.3"
        />
        <g fill="rgba(216, 178, 98, 0.45)" stroke={`url(#${gradId})`} strokeWidth="0.9">
          <ellipse cx="18" cy="64" rx="7" ry="3" transform="rotate(-35 18 64)" />
          <ellipse cx="22" cy="46" rx="6.5" ry="2.8" transform="rotate(-18 22 46)" />
          <ellipse cx="30" cy="82" rx="7" ry="3" transform="rotate(-55 30 82)" />
          <ellipse cx="138" cy="64" rx="7" ry="3" transform="rotate(35 138 64)" />
          <ellipse cx="134" cy="46" rx="6.5" ry="2.8" transform="rotate(18 134 46)" />
          <ellipse cx="126" cy="82" rx="7" ry="3" transform="rotate(55 126 82)" />
        </g>

        <path
          d="M 46 18 Q 78 10 110 18 L 116 26 L 116 74 Q 116 100 78 114 Q 40 100 40 74 L 40 26 Z"
          fill="rgba(16, 33, 56, 0.85)"
          stroke={`url(#${gradId})`}
          strokeWidth="1.7"
        />
        <path
          d="M 50 23 Q 78 16 106 23 L 110 29 L 110 72 Q 110 94 78 107 Q 46 94 46 72 L 46 29 Z"
          fill="none"
          stroke="rgba(243, 217, 151, 0.65)"
          strokeWidth="0.95"
        />
        <path
          d="M78 4 L80 9.5 L85.5 11.5 L80 13.5 L78 19 L76 13.5 L70.5 11.5 L76 9.5 Z"
          fill={`url(#${gradId})`}
        />
      </svg>

      <div className="ct-monogram-letters">
        <span className="ct-mono-l">{firstInitial}</span>
        <span className="ct-mono-amp">&amp;</span>
        <span className="ct-mono-r">{secondInitial}</span>
      </div>
    </div>
  );
}

export default function CelestialTideTheme({
  data,
  guest: initialGuest,
  previewMode = false,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps) {
  const searchParams = useSearchParams();
  const guestFromUrl = previewMode ? null : searchParams.get("to");
  const guest = (guestFromUrl || initialGuest || "Tamu Undangan").trim();

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [isOpening, setIsOpening] = useState(false);
  const [doorsActive, setDoorsActive] = useState(false);
  const [originRect, setOriginRect] = useState<CelestialOriginRect | null>(null);
  const [section, setSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [burstKey, setBurstKey] = useState(0);
  const archRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [countdown, setCountdown] = useState({ days: "00", hours: "00", mins: "00", secs: "00" });
  const [selectedAccIdx, setSelectedAccIdx] = useState(0);
  const [copiedAcc, setCopiedAcc] = useState(false);

  const [rsvpNama, setRsvpNama] = useState(guest === "Tamu Undangan" ? "" : guest);
  const [rsvpHadir, setRsvpHadir] = useState<"Hadir" | "Berhalangan">("Hadir");
  const [rsvpUcapan, setRsvpUcapan] = useState("");
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpMsg, setRsvpMsg] = useState<string | null>(null);

  const effectiveShowCover = previewMode ? (previewSection ?? 1) === 1 : !isOpen;
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : section;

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
  const akadJam = formatEventTime(dj.akad_jam, "Pukul 09.00 WIB");
  const akadLokasi = dj.akad_lokasi || data?.lokasi || "Masjid Raya Al-Barkah";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 11.00 - 14.00 WIB");
  const resepsiLokasi = dj.resepsi_lokasi || data?.lokasi || "Glasshouse Pavilion Garden";
  const mapsUrl = data?.maps_url || "https://maps.google.com/?q=Jakarta";

  // Dynamic location & coordinates strictly derived from admin inputs (ZERO hardcoded cities!)
  const regionLabel = extractLocationRegion(
    dj.resepsi_lokasi || dj.akad_lokasi,
    data?.lokasi,
    "MOONLIT PAVILION"
  );
  const parsedCoords = extractCoordsFromMapsUrl(data?.maps_url);
  const celestialMeta = parsedCoords || cal.monthYear;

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
    dj.dresscode_note || "Midnight Navy, Metallic Gold, Ivory, Dusty Blue & Pearl White";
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Celestial Nocturne";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({
        days: String(days).padStart(2, "0"),
        hours: String(hours).padStart(2, "0"),
        mins: String(mins).padStart(2, "0"),
        secs: String(secs).padStart(2, "0"),
      });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [eventTargetMs]);

  // 1. Choreographed Scroll-Triggered Reveal Observer ("Tidal Horizon Swell & Celestial Orbit")
  useEffect(() => {
    if (effectiveShowCover) return;
    const container = mainRef.current;
    if (!container) return;

    // Guarantee top=0 instantly on slide switch (overriding global html { scroll-behavior: smooth })
    if (!previewMode && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }

    const nodes = Array.from(container.querySelectorAll<HTMLElement>("[data-ct-reveal]"));
    if (nodes.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      nodes.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    nodes.forEach((el) => el.classList.remove("is-revealed"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    let raf1 = 0;
    let raf2 = 0;
    let foldTimer = 0;

    raf1 = window.requestAnimationFrame(() => {
      if (!previewMode && window.scrollY > 2) {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      }
      raf2 = window.requestAnimationFrame(() => {
        nodes.forEach((el) => observer.observe(el));

        foldTimer = window.setTimeout(() => {
          const vh = window.innerHeight || 800;
          nodes.forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.top >= -20 && r.top < vh * 0.74 && r.bottom > 0) {
              el.classList.add("is-revealed");
              observer.unobserve(el);
            }
          });
        }, 70);
      });
    });

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (foldTimer) window.clearTimeout(foldTimer);
      observer.disconnect();
    };
  }, [effectiveShowCover, effectiveSection, previewMode]);

  // 2. Smooth 60 FPS Midnight-Gold Starlight Scroll Progress Thread (cached maxScroll)
  useEffect(() => {
    if (effectiveShowCover) return;
    let raf = 0;
    let maxScroll = 1;

    const recalcMaxScroll = () => {
      const docEl = document.documentElement;
      maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    };

    const updateProgress = () => {
      raf = 0;
      const bar = progressBarRef.current;
      if (bar) {
        const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateProgress);
    };

    const onResize = () => {
      recalcMaxScroll();
      onScroll();
    };

    recalcMaxScroll();
    updateProgress();

    let ro: ResizeObserver | null = null;
    if (mainRef.current && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(onResize);
      ro.observe(mainRef.current);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [effectiveShowCover, effectiveSection]);

  const handleOpenDoors = () => {
    if (doorsActive) return;
    const rect = archRef.current?.getBoundingClientRect();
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
    setBurstKey((k) => k + 1);
    setDoorsActive(true);
  };

  const handleDoorsPeak = useCallback(() => {
    setIsOpen(true);
    setIsOpening(false);
    setSection(2);
    if (previewMode) {
      onPreviewSectionChange?.(2);
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [previewMode, onPreviewSectionChange]);

  const handleDoorsComplete = useCallback(() => {
    setDoorsActive(false);
    setIsOpening(false);
  }, []);

  const goSection = (next: 2 | 3) => {
    if (!previewMode && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
    setSection(next);
    onPreviewSectionChange?.(next);
  };

  const activeAccount = accounts[selectedAccIdx] || accounts[0];
  const handleCopyAccount = async () => {
    if (!activeAccount?.no) return;
    try {
      await navigator.clipboard.writeText(activeAccount.no.replace(/\s+/g, ""));
      setCopiedAcc(true);
      window.setTimeout(() => setCopiedAcc(false), 2000);
    } catch {
      setCopiedAcc(false);
    }
  };

  const handleSubmitRsvp = async (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpNama.trim() || !rsvpUcapan.trim()) {
      setRsvpMsg("Mohon lengkapi nama tamu dan ucapan doa restu terlebih dahulu.");
      return;
    }
    if (previewMode) {
      setRsvpMsg("Terima kasih, konfirmasi & doa Anda telah tercatat.");
      setRsvpUcapan("");
      return;
    }
    setRsvpLoading(true);
    setRsvpMsg(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data?.slug || "celestial-tide",
          nama: rsvpNama.trim(),
          hadir: rsvpHadir,
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim ucapan");
      setRsvpMsg("Terima kasih, konfirmasi & doa Anda telah tercatat.");
      setRsvpUcapan("");
    } catch {
      setRsvpMsg("Gagal mengirim ucapan. Silakan coba beberapa saat lagi.");
    } finally {
      setRsvpLoading(false);
    }
  };

  const waConfirmUrl = `https://wa.me/?text=${encodeURIComponent(
    `Assalamu'alaikum, saya ingin mengonfirmasi pengiriman tanda kasih untuk pernikahan ${coupleDisplay}.`
  )}`;

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "/images/celestial-tide-editorial-cover.jpg",
  });
  const coverPhotoSrc = resolvedCoverPhoto.src || "/images/celestial-tide-editorial-cover.jpg";

  return (
    <div className={`theme-celestial-tide${previewMode ? " is-preview" : ""}`}>
      <FallingCelestialTide
        count={previewMode ? 12 : 20}
        contained={previewMode}
        burstKey={burstKey}
      />

      {/* Signature Celestial Tide Living Cover Opening — Astrolabe Alignment & Moonlit Tide */}
      <CelestialTideOverlay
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

      {showMusik && musikUrl && !previewMode && (isOpen || doorsActive) ? (
        <MusicPlayer
          src={musikUrl}
          title={musikJudul}
          startTime={musikStart}
          endTime={musikEnd}
        />
      ) : null}

      {/* =============================================================
          SECTION 1: MIDNIGHT OCEAN STAR-CHART & MOONLIT PAVILION COVER
          ============================================================= */}
      {effectiveShowCover ? (
        <main className="ct-cover-stage" aria-label="Sampul Undangan Celestial Tide">
          <div className={`ct-atlas-wrap${isOpening ? " is-opening" : ""}`}>
            <section className="ct-atlas-frame">
              <div className="ct-atlas-inner">
                {/* Top Dynamic Star-Chart Header */}
                <div className="ct-atlas-topbar">
                  <span className="ct-atlas-pill">
                    <span className="ct-atlas-moon" aria-hidden="true">
                      ☽
                    </span>
                    {regionLabel}
                  </span>
                  <span className="ct-atlas-meta">{celestialMeta}</span>
                </div>

                {/* Arched Cover Photo: Admin Couple Photo or Built-In Moonlit Oceanfront Pavilion Artwork */}
                <div
                  ref={archRef}
                  className="ct-arch-window"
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
                  aria-label="Ketuk gerbang paviliun tepi laut untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverPhotoSrc}
                    alt={
                      resolvedCoverPhoto.hasCustomPhoto
                        ? `Foto Mempelai ${coupleDisplay}`
                        : "Paviliun Pernikahan Tepi Laut Malam Berbintang Celestial Tide"
                    }
                    className="ct-arch-photo"
                    style={
                      resolvedCoverPhoto.hasCustomPhoto
                        ? { objectPosition: "center 24%" }
                        : undefined
                    }
                  />
                  <div className="ct-arch-vignette" aria-hidden="true" />
                  <div className="ct-arch-filigree" aria-hidden="true" />
                  <div className="ct-moon-sheen" aria-hidden="true" />
                  {!resolvedCoverPhoto.hasCustomPhoto ? (
                    <>
                      <span className="ct-cover-moon-glow" aria-hidden="true" />
                      <span className="ct-cover-star is-s1" aria-hidden="true" />
                      <span className="ct-cover-star is-s2" aria-hidden="true" />
                      <span className="ct-cover-star is-s3" aria-hidden="true" />
                      <span className="ct-cover-star is-s4" aria-hidden="true" />
                      <span className="ct-cover-tide-shimmer" aria-hidden="true" />
                      <span className="ct-cover-lantern is-left" aria-hidden="true" />
                      <span className="ct-cover-lantern is-right" aria-hidden="true" />
                    </>
                  ) : null}
                </div>

                {/* Split Frosted Vellum Constellation Astrolabe Band + Antique Gold Sea-Fan Wax Seal */}
                <div className="ct-sash-wrap">
                  <div className="ct-vellum-half is-left" aria-hidden="true">
                    <CelestialAstrolabeBandSvg className="ct-vellum-svg" />
                  </div>
                  <div className="ct-vellum-half is-right" aria-hidden="true">
                    <CelestialAstrolabeBandSvg className="ct-vellum-svg" />
                  </div>
                  <button
                    type="button"
                    className={`ct-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenDoors}
                    aria-label="Ketuk segel lilin emas kipas laut untuk membuka gerbang samudra"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/celestial-tide-seal.png"
                      alt="Segel Lilin Emas Kipas Laut"
                      className="ct-seal-img"
                    />
                  </button>
                </div>

                {/* Gilded Wedding Title & Maritime Schedule Summary */}
                <div className="ct-atlas-copy">
                  <div className="ct-cover-kicker">{judulSampul}</div>
                  <h1 className="ct-cover-couple">{coupleDisplay}</h1>
                  <div className="ct-cover-date">
                    {hariAcara}, {tanggalAcara}
                  </div>
                  <CelestialCompassDividerSvg className="ct-cover-divider" />

                  <div className="ct-cover-sched-strip">
                    <div className="ct-cover-sched-col">
                      <span className="ct-cover-sched-lbl">AKAD NIKAH</span>
                      <span className="ct-cover-sched-time">{akadJam}</span>
                    </div>
                    <span className="ct-cover-sched-div" aria-hidden="true" />
                    <div className="ct-cover-sched-col">
                      <span className="ct-cover-sched-lbl">RESEPSI</span>
                      <span className="ct-cover-sched-time">{resepsiJam}</span>
                    </div>
                  </div>
                </div>

                {/* Ivory Deckle-Edge Hanging Guest Plaque & Open Pavilion CTA */}
                <div className="ct-cover-footer">
                  <div className="ct-guest-tag">
                    <span className="ct-guest-tag-eyelet" aria-hidden="true" />
                    <span className="ct-guest-kicker">Kepada Yth. Bapak / Ibu / Saudara/i</span>
                    <span className="ct-guest-name">{guest}</span>
                  </div>

                  <button
                    type="button"
                    className="ct-cover-open-btn"
                    onClick={handleOpenDoors}
                    disabled={isOpening}
                  >
                    <span>{isOpening ? "Membuka Gerbang Samudra..." : "Buka Undangan"}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <span className="ct-cover-hint">
                    Ketuk segel lilin emas kipas laut atau tombol di atas untuk memasuki paviliun
                  </span>
                </div>
              </div>
            </section>
          </div>
        </main>
      ) : (
        /* =============================================================
           MAIN INVITATION: SECTION 2 (ACARA & KISAH) & SECTION 3 (RSVP)
           ============================================================= */
        <main ref={mainRef} className="ct-main">
          {/* Delicate Celestial-Gold & Periwinkle Starlight Top Scroll Progress Ribbon */}
          {!previewMode ? (
            <div className="ct-scroll-progress-track" aria-hidden="true">
              <div ref={progressBarRef} className="ct-scroll-progress-bar" />
            </div>
          ) : null}

          <div className="ct-folio-stage">
            <article className="ct-folio" aria-label="Lembar Undangan Celestial Tide">
              <div className="ct-folio-inner-rule" aria-hidden="true" />

              {/* Subtle 4 Marine Botanical + Pearl Corner Accents */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/celestial-tide-corner.png"
                alt=""
                aria-hidden="true"
                className="ct-corner-marine is-tl"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/celestial-tide-corner.png"
                alt=""
                aria-hidden="true"
                className="ct-corner-marine is-tr"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/celestial-tide-corner.png"
                alt=""
                aria-hidden="true"
                className="ct-corner-marine is-bl"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/celestial-tide-corner.png"
                alt=""
                aria-hidden="true"
                className="ct-corner-marine is-br"
              />

              <div key={effectiveSection} className="ct-folio-inner">
                {effectiveSection === 2 ? (
                  <>
                    {/* 1. CELESTIAL OBSERVATORY HERO CHAPTER */}
                    <section className="ct-chapter ct-chapter-hero" aria-label="Kartu Utama Celestial Tide">
                      <div className="ct-hero-topmeta" data-ct-reveal="compass-draw" data-ct-delay="1">
                        <span>{regionLabel}</span>
                        <span>{celestialMeta}</span>
                      </div>

                      <div data-ct-reveal="astrolabe-orbit" data-ct-delay="1">
                        <CelestialObservatoryCrestSvg className="ct-hero-crest" />
                      </div>

                      <div
                        className="ct-hero-pavilion-arch"
                        data-ct-reveal="horizon-swell"
                        data-ct-delay="2"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/celestial-tide-editorial-cover.jpg"
                          alt="Paviliun Pernikahan Tepi Laut Celestial Tide"
                          className="ct-hero-pavilion-img"
                        />
                      </div>

                      <div data-ct-reveal="astrolabe-orbit" data-ct-delay="3">
                        <CoralShieldMonogram
                          firstInitial={firstInitial}
                          secondInitial={secondInitial}
                          compact
                        />
                      </div>

                      <p className="ct-hero-kicker" data-ct-reveal="tide-float" data-ct-delay="3">
                        {judulSampul}
                      </p>
                      <h1 className="ct-hero-couple" data-ct-reveal="tide-float" data-ct-delay="4">
                        {coupleDisplay}
                      </h1>

                      <p className="ct-hero-date" data-ct-reveal="tide-float">
                        {hariAcara}, {tanggalAcara}
                      </p>

                      <p className="ct-hero-intro" data-ct-reveal="tide-float">
                        {data?.ayat ||
                          "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i pada perayaan pernikahan kami:"}
                      </p>

                      {/* Dual-Column Divided Gold-Framed Event Summary Box */}
                      <div className="ct-hero-events-box" data-ct-reveal="horizon-swell">
                        <span className="ct-box-corner tl" aria-hidden="true" />
                        <span className="ct-box-corner tr" aria-hidden="true" />
                        <span className="ct-box-corner bl" aria-hidden="true" />
                        <span className="ct-box-corner br" aria-hidden="true" />
                        <div className="ct-hero-ev-col">
                          <div className="ct-hero-ev-title">AKAD NIKAH</div>
                          <div className="ct-hero-ev-time">{akadJam}</div>
                          <div className="ct-hero-ev-loc">{akadLokasi}</div>
                        </div>
                        <div className="ct-hero-ev-divider" aria-hidden="true" />
                        <div className="ct-hero-ev-col">
                          <div className="ct-hero-ev-title">RESEPSI</div>
                          <div className="ct-hero-ev-time">{resepsiJam}</div>
                          <div className="ct-hero-ev-loc">{resepsiLokasi}</div>
                        </div>
                      </div>

                      {/* Astrolabe Monthly Calendar */}
                      <div className="ct-mini-cal" data-ct-reveal="star-cal">
                        <div className="ct-mini-cal-month">{cal.monthYear}</div>
                        <div className="ct-mini-cal-grid">
                          {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
                            <span key={`dow-${idx}`} className="ct-mini-cal-dow">
                              {d}
                            </span>
                          ))}
                          {cal.cells.map((day, idx) => (
                            <span
                              key={`cell-${idx}`}
                              className={`ct-mini-cal-day${
                                day === cal.highlightDay ? " is-highlight" : ""
                              }`}
                            >
                              {day ?? ""}
                            </span>
                          ))}
                        </div>
                      </div>

                      <p className="ct-hero-closing" data-ct-reveal="tide-float">
                        Kami yang berbahagia, Keluarga Kedua Mempelai
                      </p>
                    </section>

                    {/* 2. CELESTIAL COUNTDOWN */}
                    {showCountdown ? (
                      <section
                        className="ct-countdown-band"
                        aria-label="Hitung Mundur Hari Bahagia"
                        data-ct-reveal="tide-countdown"
                      >
                        <div className="ct-sec-kicker">Menuju Hari Bahagia</div>
                        <div className="ct-countdown-strip">
                          <div className="ct-cd-cell">
                            <div className="ct-cd-num">{countdown.days}</div>
                            <div className="ct-cd-label">Hari</div>
                          </div>
                          <div className="ct-cd-cell">
                            <div className="ct-cd-num">{countdown.hours}</div>
                            <div className="ct-cd-label">Jam</div>
                          </div>
                          <div className="ct-cd-cell">
                            <div className="ct-cd-num">{countdown.mins}</div>
                            <div className="ct-cd-label">Menit</div>
                          </div>
                          <div className="ct-cd-cell">
                            <div className="ct-cd-num">{countdown.secs}</div>
                            <div className="ct-cd-label">Detik</div>
                          </div>
                        </div>
                      </section>
                    ) : (
                      <div className="ct-chapter-sep" data-ct-reveal="compass-draw" aria-hidden="true">
                        <CelestialCompassDividerSvg className="ct-sep-svg" />
                      </div>
                    )}

                    {/* 3. PROFIL MEMPELAI */}
                    <section className="ct-chapter" aria-label="Profil Mempelai">
                      <div className="ct-sec-head" data-ct-reveal="tide-float">
                        <div className="ct-sec-kicker">Assalamu&apos;alaikum Wr. Wb.</div>
                        <h2 className="ct-sec-title">Mempelai Berbahagia</h2>
                      </div>

                      <div className="ct-couple-spread">
                        <div className="ct-person" data-ct-reveal="constellation-left">
                          <div className="ct-person-arch">
                            {fotoPria ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={fotoPria}
                                alt={`Foto ${coupleParts.first}`}
                                className="ct-person-avatar"
                              />
                            ) : (
                              <div className="ct-person-placeholder">{firstInitial}</div>
                            )}
                          </div>
                          <span className="ct-person-role">Mempelai Pria</span>
                          <h3 className="ct-person-name">{coupleParts.first}</h3>
                          <p className="ct-person-parents">{groomParents}</p>
                        </div>

                        <div
                          className="ct-couple-amp-center"
                          data-ct-reveal="astrolabe-orbit"
                          aria-hidden="true"
                        >
                          &amp;
                        </div>

                        <div className="ct-person" data-ct-reveal="constellation-right">
                          <div className="ct-person-arch">
                            {fotoWanita ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={fotoWanita}
                                alt={`Foto ${coupleParts.second || coupleParts.first}`}
                                className="ct-person-avatar"
                              />
                            ) : (
                              <div className="ct-person-placeholder">{secondInitial}</div>
                            )}
                          </div>
                          <span className="ct-person-role">Mempelai Wanita</span>
                          <h3 className="ct-person-name">
                            {coupleParts.second || coupleParts.first}
                          </h3>
                          <p className="ct-person-parents">{brideParents}</p>
                        </div>
                      </div>
                    </section>

                    <div className="ct-chapter-sep" data-ct-reveal="compass-draw" aria-hidden="true">
                      <CelestialCompassDividerSvg className="ct-sep-svg" />
                    </div>

                    {/* 4. KARTU DETAILS KUBAH LENGKUNG IVORY + BESPOKE CELESTIAL SVG ICONS */}
                    <section className="ct-chapter" aria-label="Detail Acara dan Lokasi">
                      <div className="ct-ivory-details-arch" data-ct-reveal="horizon-swell">
                        <div className="ct-details-script">Details</div>
                        <div className="ct-details-kicker">Rangkaian Acara &amp; Lokasi</div>

                        <div className="ct-details-grid">
                          <div className="ct-details-col" data-ct-reveal="constellation-left">
                            <span className="ct-details-badge" aria-hidden="true">
                              <CelestialAkadIconSvg className="ct-details-svg" />
                            </span>
                            <span className="ct-details-tag">Ijab Qabul</span>
                            <h3 className="ct-details-title">Akad Nikah</h3>
                            <div className="ct-details-meta">
                              {hariAcara}, {tanggalAcara}
                            </div>
                            <div className="ct-details-meta is-time">{akadJam}</div>
                            <p className="ct-details-addr">{akadLokasi}</p>
                          </div>

                          <div className="ct-details-vline" aria-hidden="true" />

                          <div className="ct-details-col" data-ct-reveal="constellation-right">
                            <span className="ct-details-badge" aria-hidden="true">
                              <CelestialResepsiIconSvg className="ct-details-svg" />
                            </span>
                            <span className="ct-details-tag">Ocean Gala</span>
                            <h3 className="ct-details-title">Resepsi</h3>
                            <div className="ct-details-meta">
                              {hariAcara}, {tanggalAcara}
                            </div>
                            <div className="ct-details-meta is-time">{resepsiJam}</div>
                            <p className="ct-details-addr">{resepsiLokasi}</p>
                          </div>
                        </div>

                        {showMaps ? (
                          <div className="ct-details-map" data-ct-reveal="tide-float">
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ct-btn-navy"
                            >
                              <CelestialCompassPinSvg className="ct-btn-pin-svg" />
                              <span>Lihat Lokasi di Google Maps ↗</span>
                            </a>
                          </div>
                        ) : null}

                        <div className="ct-details-dresscode" data-ct-reveal="tide-float">
                          <div className="ct-details-dc-label">Dresscode</div>
                          <p className="ct-details-dc-text">{dresscodeNote}</p>
                          <div
                            className="ct-swatches"
                            aria-label="Palet warna dresscode"
                            data-ct-reveal="pearl-swatches"
                          >
                            {dresscodeSwatches.map((hex, idx) => (
                              <div key={`sw-${idx}`} className="ct-swatch-chip">
                                <span
                                  className="ct-swatch"
                                  style={{ backgroundColor: hex }}
                                  title={hex}
                                />
                                <span className="ct-swatch-lbl">{getSwatchLabel(hex, idx)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </section>

                    <div className="ct-chapter-sep" data-ct-reveal="compass-draw" aria-hidden="true">
                      <CelestialCompassDividerSvg className="ct-sep-svg" />
                    </div>

                    {/* 5. VELLUM CONSTELLATION CARD — KISAH CINTA */}
                    <section className="ct-chapter" aria-label="Kisah Cinta">
                      <div className="ct-vellum-story-card" data-ct-reveal="tide-float">
                        <span className="ct-vellum-eyelet-top" aria-hidden="true" />
                        <div className="ct-sec-head">
                          <div className="ct-sec-kicker">Rasi Perjalanan Hati</div>
                          <h2 className="ct-sec-title">Kisah Cinta Kami</h2>
                        </div>

                        <div className="ct-story-stem">
                          {timelineItems.map((item, idx) => (
                            <div
                              key={`tl-${idx}`}
                              className="ct-stem-item"
                              data-ct-reveal="constellation-node"
                              style={{ transitionDelay: `${0.06 + idx * 0.08}s` }}
                            >
                              <span className="ct-stem-dot" aria-hidden="true" />
                              <div className="ct-stem-year">{item.time}</div>
                              <div className="ct-stem-title">{item.title}</div>
                              <div className="ct-stem-desc">{item.desc}</div>
                            </div>
                          ))}
                        </div>

                        <svg
                          viewBox="0 0 320 26"
                          className="ct-vellum-wave-foot"
                          aria-hidden="true"
                        >
                          <path
                            d="M6 16 Q42 4 82 16 T160 16 T238 16 T314 14"
                            stroke="#d8b262"
                            strokeWidth="1.2"
                            fill="none"
                            opacity="0.72"
                          />
                          <path
                            d="M14 22 Q54 11 94 22 T174 22 T254 22 T310 20"
                            stroke="#d8b262"
                            strokeWidth="0.85"
                            fill="none"
                            opacity="0.48"
                          />
                        </svg>
                      </div>
                    </section>

                    {/* 6. BESPOKE 8-PHOTO CELESTIAL TIDE GALLERY (100% Preserved!) */}
                    {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                      <>
                        <div className="ct-chapter-sep" data-ct-reveal="compass-draw" aria-hidden="true">
                          <CelestialCompassDividerSvg className="ct-sep-svg" />
                        </div>
                        <section className="ct-chapter" aria-label="Galeri Foto Prewedding">
                          <div className="ct-sec-head" data-ct-reveal="tide-float">
                            <div className="ct-sec-kicker">{gridSpec.galleryKicker}</div>
                            <h2 className="ct-sec-title">{gridSpec.galleryTitle}</h2>
                          </div>

                          <div data-ct-reveal="horizon-swell">
                            <CelestialTideGallery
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
                          </div>
                        </section>
                      </>
                    ) : null}

                    {/* 7. KAMI YANG BERBAHAGIA */}
                    {orangBerbahagiaList.length > 0 || alamatKeluarga ? (
                      <>
                        <div className="ct-chapter-sep" data-ct-reveal="compass-draw" aria-hidden="true">
                          <CelestialCompassDividerSvg className="ct-sep-svg" />
                        </div>
                        <section className="ct-chapter" aria-label="Kami yang Berbahagia">
                          <div className="ct-sec-head" data-ct-reveal="tide-float">
                            <div className="ct-sec-kicker">Keluarga Tuan Rumah</div>
                            <h2 className="ct-sec-title">Kami yang Berbahagia</h2>
                          </div>
                          <div className="ct-family-list" data-ct-reveal="tide-float">
                            {orangBerbahagiaList.map((p, idx) => (
                              <div key={`host-${idx}`}>
                                {p.nama ? <div className="ct-family-name">{p.nama}</div> : null}
                                {p.keterangan ? (
                                  <div className="ct-family-desc">{p.keterangan}</div>
                                ) : null}
                              </div>
                            ))}
                            {sekeluarga ? (
                              <div className="ct-family-sub">{sekeluarga}</div>
                            ) : null}
                            {alamatKeluarga ? (
                              <p className="ct-family-addr">{alamatKeluarga}</p>
                            ) : null}
                          </div>
                        </section>
                      </>
                    ) : null}

                    <div className="ct-nav-bar" data-ct-reveal="tide-float">
                      <button
                        type="button"
                        className="ct-btn ct-btn-gold"
                        onClick={() => goSection(3)}
                      >
                        Amplop Digital &amp; Ucapan →
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* SECTION 3: CELESTIAL GUESTBOOK MASTHEAD + TURUT + THANK-YOU + AMPLOP + RSVP */}
                    <header className="ct-rsvp-masthead" data-ct-reveal="astrolabe-orbit" data-ct-delay="1">
                      <div className="ct-hero-topmeta">
                        <span>{regionLabel}</span>
                        <span>GUESTBOOK &amp; GIFT</span>
                      </div>
                      <CelestialObservatoryCrestSvg className="ct-hero-crest" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/celestial-tide-seal.png"
                        alt="Segel Lilin Emas Kipas Laut"
                        className="ct-rsvp-seal"
                      />
                      <h2 className="ct-rsvp-masthead-title">Doa Restu &amp; Tanda Kasih</h2>
                    </header>

                    {/* TURUT MENGUNDANG */}
                    {turutMengundangList.length > 0 ? (
                      <>
                        <section className="ct-chapter" aria-label="Turut Mengundang">
                          <div className="ct-sec-head" data-ct-reveal="tide-float">
                            <div className="ct-sec-kicker">Keluarga Besar</div>
                            <h2 className="ct-sec-title">Turut Mengundang</h2>
                          </div>
                          <ol
                            className="ct-turut-list"
                            data-ct-reveal="turut-stars"
                            style={{
                              listStyle: "decimal",
                              paddingLeft: 22,
                              textAlign: "left",
                            }}
                          >
                            {turutMengundangList.map((nama, idx) => (
                              <li
                                key={`tm-${idx}`}
                                style={{ transitionDelay: `${0.06 + idx * 0.065}s` }}
                              >
                                {nama}
                              </li>
                            ))}
                          </ol>
                        </section>
                        <div className="ct-chapter-sep" data-ct-reveal="compass-draw" aria-hidden="true">
                          <CelestialCompassDividerSvg className="ct-sep-svg" />
                        </div>
                      </>
                    ) : null}

                    {/* Kartu Lipat Ucapan Terima Kasih Ivory + Delphinium Corner */}
                    <div className="ct-thankyou-card" data-ct-reveal="thankyou-tide" data-ct-delay="2">
                      <div className="ct-thankyou-inner">
                        <div className="ct-thankyou-kicker">THANK YOU NOTE</div>
                        <h3 className="ct-thankyou-title">{coupleDisplay}</h3>
                        <p className="ct-thankyou-text">
                          Merupakan suatu kehormatan &amp; kebahagiaan bagi kami apabila
                          Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
                        </p>
                      </div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/celestial-tide-delphinium.png"
                        alt=""
                        aria-hidden="true"
                        className="ct-thankyou-flora"
                      />
                    </div>

                    {/* AMPLOP DIGITAL */}
                    {showAmplop ? (
                      <section className="ct-chapter" aria-label="Amplop Digital">
                        <div className="ct-sec-head" data-ct-reveal="tide-float">
                          <div className="ct-sec-kicker">Tanda Kasih</div>
                          <h2 className="ct-sec-title">Amplop Digital</h2>
                        </div>

                        <p className="ct-gift-intro" data-ct-reveal="tide-float">
                          Doa restu Anda adalah anugerah terindah bagi kami. Apabila ingin
                          mengirimkan tanda kasih, dapat disalurkan melalui rekening berikut:
                        </p>

                        <div
                          className="ct-acc-pills"
                          role="tablist"
                          aria-label="Pilih rekening"
                          data-ct-reveal="pills-wave"
                        >
                          {accounts.map((acc, idx) => (
                            <button
                              key={`${acc.label}-${idx}`}
                              type="button"
                              role="tab"
                              aria-selected={idx === selectedAccIdx}
                              className={`ct-acc-pill${idx === selectedAccIdx ? " is-active" : ""}`}
                              onClick={() => {
                                setSelectedAccIdx(idx);
                                setCopiedAcc(false);
                              }}
                            >
                              {acc.label}
                            </button>
                          ))}
                        </div>

                        {activeAccount ? (
                          <div className="ct-gift-panel" data-ct-reveal="starlight-panel">
                            <div className="ct-gift-bank">{activeAccount.label}</div>
                            <div className="ct-gift-no">{activeAccount.no}</div>
                            <div className="ct-gift-name">a.n. {activeAccount.name}</div>
                            <div className="ct-gift-actions">
                              <button
                                type="button"
                                className="ct-btn ct-btn-gold"
                                onClick={handleCopyAccount}
                              >
                                {copiedAcc ? "✓ Nomor Rekening Disalin" : "Salin Nomor Rekening"}
                              </button>
                              <a
                                href={waConfirmUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ct-gift-wa"
                              >
                                Konfirmasi via WhatsApp ↗
                              </a>
                            </div>
                          </div>
                        ) : null}
                      </section>
                    ) : null}

                    {/* RSVP */}
                    {showRsvp ? (
                      <>
                        <div className="ct-chapter-sep" data-ct-reveal="compass-draw" aria-hidden="true">
                          <CelestialCompassDividerSvg className="ct-sep-svg" />
                        </div>

                        <section className="ct-chapter" aria-label="Konfirmasi Kehadiran">
                          <div className="ct-sec-head ct-rsvp-head" data-ct-reveal="rsvp-head">
                            <div className="ct-sec-kicker">RSVP &amp; Doa Restu</div>
                            <h2 className="ct-sec-title">Konfirmasi Kehadiran</h2>
                            <span className="ct-rsvp-horizon-rule" aria-hidden="true" />
                          </div>

                          <form
                            className="ct-rsvp-form"
                            data-ct-reveal="rsvp-constellation"
                            onSubmit={handleSubmitRsvp}
                          >
                            <div className="ct-field">
                              <label htmlFor="ct-rsvp-nama">Nama Tamu</label>
                              <input
                                id="ct-rsvp-nama"
                                type="text"
                                value={rsvpNama}
                                onChange={(e) => setRsvpNama(e.target.value)}
                                placeholder="Nama lengkap Anda"
                                required
                              />
                            </div>

                            <div className="ct-rsvp-radios" role="radiogroup" aria-label="Kehadiran">
                              <label className="ct-radio-opt">
                                <input
                                  type="radio"
                                  name="ct-hadir"
                                  value="Hadir"
                                  checked={rsvpHadir === "Hadir"}
                                  onChange={() => setRsvpHadir("Hadir")}
                                />
                                <span>Hadir</span>
                              </label>
                              <label className="ct-radio-opt">
                                <input
                                  type="radio"
                                  name="ct-hadir"
                                  value="Berhalangan"
                                  checked={rsvpHadir === "Berhalangan"}
                                  onChange={() => setRsvpHadir("Berhalangan")}
                                />
                                <span>Berhalangan</span>
                              </label>
                            </div>

                            <div className="ct-field">
                              <label htmlFor="ct-rsvp-ucapan">Ucapan &amp; Doa Restu</label>
                              <textarea
                                id="ct-rsvp-ucapan"
                                value={rsvpUcapan}
                                onChange={(e) => setRsvpUcapan(e.target.value)}
                                placeholder={`Tulis doa terbaik untuk ${coupleDisplay}...`}
                                required
                              />
                            </div>

                            <button
                              type="submit"
                              className="ct-btn ct-btn-gold"
                              disabled={rsvpLoading}
                            >
                              {rsvpLoading ? "Mengirim..." : "Kirim Ucapan ✦"}
                            </button>

                            {rsvpMsg ? <div className="ct-rsvp-status">{rsvpMsg}</div> : null}
                          </form>
                        </section>
                      </>
                    ) : null}

                    <div className="ct-nav-bar" data-ct-reveal="tide-float">
                      <button
                        type="button"
                        className="ct-btn"
                        onClick={() => goSection(2)}
                      >
                        ← Kembali ke Acara &amp; Kisah
                      </button>
                    </div>

                    {/* CLOSING FOOTER */}
                    <footer className="ct-folio-footer" data-ct-reveal="celestial-finale">
                      <div className="ct-footer-compass-wrap">
                        <span className="ct-footer-moon-halo" aria-hidden="true" />
                        <div className="ct-footer-compass-inner">
                          <CelestialCompassDividerSvg className="ct-sep-svg" />
                        </div>
                      </div>
                      <div className="ct-footer-couple">{coupleDisplay}</div>
                      <p className="ct-footer-sub">
                        {dj.footer_text ||
                          "Terima kasih atas kehadiran, kasih sayang, dan doa restu Bapak/Ibu/Saudara/i."}
                      </p>
                    </footer>
                  </>
                )}
              </div>
            </article>

            {/* Sticky Midnight Navy & Celestial Gold Bottom Navigation (NO Back-to-Cover button!) */}
            <nav className="ct-bottom-nav" aria-label="Navigasi halaman undangan">
              <button
                type="button"
                className={`ct-nav-tab${effectiveSection === 2 ? " is-active" : ""}`}
                onClick={() => goSection(2)}
              >
                Acara &amp; Kisah
              </button>
              <button
                type="button"
                className={`ct-nav-tab${effectiveSection === 3 ? " is-active" : ""}`}
                onClick={() => goSection(3)}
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
