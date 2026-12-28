"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingButtercupPetals } from "@/themes/shared/FallingButtercupPetals";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { extractCoordsFromMapsUrl, extractLocationRegion } from "../../reuni/locationMeta";
import { ButtercupGallery } from "./ButtercupGallery";
import {
  ButtercupGlasshouseOverlay,
  type ButtercupOriginRect,
} from "./ButtercupGlasshouseOverlay";
import {
  ButtercupAkadIconSvg,
  ButtercupConservatoryCrestSvg,
  ButtercupMapPinSvg,
  ButtercupReceptionIconSvg,
  ButtercupWildflowerBandSvg,
} from "./ButtercupOrnamentsSvg";
import "./buttercup-garden.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Ananda & Amira" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Ananda & Amira" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Ananda & Amira" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#fbf8ef", "#f6df96", "#82967a", "#5c523c"];

const SWATCH_NAMES: Record<string, string> = {
  "#fbf8ef": "Warm Ivory",
  "#f6df96": "Butter Yellow",
  "#82967a": "Sage Green",
  "#5c523c": "Warm Olive",
  "#d9b45a": "Meadow Gold",
};

const DEFAULT_TIMELINE = [
  {
    time: "2022",
    title: "Awal Pertemuan",
    desc: "Sebuah perjumpaan sederhana di pagi yang cerah, menumbuhkan rasa hangat dan saling memahami.",
  },
  {
    time: "2025",
    title: "Khitbah & Lamaran",
    desc: "Di hadapan kedua keluarga besar tercinta, kami memohon doa restu untuk melangkah menuju ikatan suci.",
  },
  {
    time: "2026",
    title: "Hari Pernikahan",
    desc: "Dengan memohon rahmat dan ridho Allah SWT, kami menyatukan dua hati dalam ikatan pernikahan yang abadi.",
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

/** Karangan bunga buttercup & daun sage melingkari inisial mempelai */
function ButtercupCrestMonogram({
  firstInitial,
  secondInitial,
  compact = false,
}: {
  firstInitial: string;
  secondInitial: string;
  compact?: boolean;
}) {
  return (
    <div className={`bg-monogram${compact ? " is-compact" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 140 132" className="bg-monogram-svg">
        <path
          d="M68 114 C40 109 22 86 24 58 C25 38 36 22 52 14"
          fill="none"
          stroke="#b8a16b"
          strokeWidth="1.2"
        />
        <path
          d="M72 114 C100 109 118 86 116 58 C115 38 104 22 88 14"
          fill="none"
          stroke="#b8a16b"
          strokeWidth="1.2"
        />
        <path
          d="M54 118 L86 110 M86 118 L54 110"
          fill="none"
          stroke="#b8a16b"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <g fill="rgba(130, 150, 122, 0.28)" stroke="#82967a" strokeWidth="0.9">
          <ellipse cx="26" cy="76" rx="6" ry="2.8" transform="rotate(-38 26 76)" />
          <ellipse cx="20" cy="59" rx="6" ry="2.8" transform="rotate(-14 20 59)" />
          <ellipse cx="27" cy="40" rx="5.5" ry="2.6" transform="rotate(20 27 40)" />
          <ellipse cx="40" cy="24" rx="5" ry="2.5" transform="rotate(42 40 24)" />
          <ellipse cx="38" cy="94" rx="6" ry="2.8" transform="rotate(-58 38 94)" />
        </g>
        <g fill="rgba(130, 150, 122, 0.28)" stroke="#82967a" strokeWidth="0.9">
          <ellipse cx="114" cy="76" rx="6" ry="2.8" transform="rotate(38 114 76)" />
          <ellipse cx="120" cy="59" rx="6" ry="2.8" transform="rotate(14 120 59)" />
          <ellipse cx="113" cy="40" rx="5.5" ry="2.6" transform="rotate(-20 113 40)" />
          <ellipse cx="100" cy="24" rx="5" ry="2.5" transform="rotate(-42 100 24)" />
          <ellipse cx="102" cy="94" rx="6" ry="2.8" transform="rotate(58 102 94)" />
        </g>
        <circle cx="52" cy="14" r="3.4" fill="#f3d67d" stroke="#c7a552" strokeWidth="0.7" />
        <circle cx="88" cy="14" r="3.4" fill="#f3d67d" stroke="#c7a552" strokeWidth="0.7" />
        <circle cx="24" cy="68" r="2.6" fill="#f6df96" />
        <circle cx="116" cy="68" r="2.6" fill="#f6df96" />
      </svg>
      <div className="bg-monogram-letters">
        <span className="bg-mono-l">{firstInitial}</span>
        <span className="bg-mono-amp">&amp;</span>
        <span className="bg-mono-r">{secondInitial}</span>
      </div>
    </div>
  );
}

/** Pemisah antar-bab tipis bermotif bunga buttercup & tangkai sage */
function ButtercupSprigMini() {
  return (
    <svg width="46" height="18" viewBox="0 0 46 18" fill="none" aria-hidden="true">
      <path d="M5 10 Q14 7 23 10 Q32 13 41 10" stroke="#82967a" strokeWidth="1" />
      <ellipse cx="13" cy="8.5" rx="4.2" ry="1.8" transform="rotate(-22 13 8.5)" fill="rgba(130,150,122,0.42)" />
      <ellipse cx="33" cy="11.5" rx="4.2" ry="1.8" transform="rotate(22 33 11.5)" fill="rgba(130,150,122,0.42)" />
      <circle cx="23" cy="9" r="3.2" fill="#f3d67d" stroke="#c4a65a" strokeWidth="0.9" />
      <circle cx="23" cy="9" r="1.2" fill="#9c7e35" />
    </svg>
  );
}

/** Bingkai Berlekuk (Notched / Scalloped Garden Box) tajam berbasis vektor untuk Akad & Resepsi */
function ScallopedEventCard({
  title,
  time,
  location,
}: {
  title: string;
  time: string;
  location: string;
}) {
  return (
    <div className="bg-event-box">
      <span className="bg-event-notch tl" aria-hidden="true" />
      <span className="bg-event-notch tr" aria-hidden="true" />
      <span className="bg-event-notch bl" aria-hidden="true" />
      <span className="bg-event-notch br" aria-hidden="true" />
      <div className="bg-event-box-title">{title}</div>
      <span className="bg-event-box-rule" aria-hidden="true" />
      <div className="bg-event-box-time">{time}</div>
      <div className="bg-event-box-loc">{location}</div>
    </div>
  );
}

export default function ButtercupGardenTheme({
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
  const [originRect, setOriginRect] = useState<ButtercupOriginRect | null>(null);
  const [section, setSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [burstKey, setBurstKey] = useState(0);
  const matRef = useRef<HTMLDivElement | null>(null);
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

  // 100% Dynamic location metadata derived strictly from admin inputs
  const regionLabel = extractLocationRegion(
    dj.resepsi_lokasi || dj.akad_lokasi,
    data?.lokasi,
    "BOTANICAL GARDEN"
  );
  const parsedCoords = extractCoordsFromMapsUrl(data?.maps_url);
  const gardenMeta = parsedCoords || cal.monthYear;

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
    dj.dresscode_note || "Putih Gading, Kuning Mentega (Butter Yellow), Hijau Sage & Warm Olive";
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Buttercup Garden Waltz";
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

  // 1. Choreographed Scroll-Triggered Reveal Observer ("Botanical Postcard & Meadow Breeze Spring")
  useEffect(() => {
    if (effectiveShowCover) return;
    const container = mainRef.current;
    if (!container) return;

    // Guarantee top=0 instantly on slide switch (overriding global html { scroll-behavior: smooth })
    if (!previewMode && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }

    const nodes = Array.from(container.querySelectorAll<HTMLElement>("[data-bg-reveal]"));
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

  // 2. Smooth 60 FPS Sage-Buttercup Top Scroll Progress Thread (cached maxScroll)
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
    const rect = matRef.current?.getBoundingClientRect();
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
          slug: data?.slug || "buttercup-garden",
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
    demoSrc: "/images/buttercup-garden-editorial-cover.jpg",
  });
  const coverPhotoSrc = resolvedCoverPhoto.src || "/images/buttercup-garden-editorial-cover.jpg";

  return (
    <div className={`theme-buttercup-garden${previewMode ? " is-preview" : ""}`}>
      <FallingButtercupPetals
        count={previewMode ? 10 : 18}
        contained={previewMode}
        burstKey={burstKey}
      />

      {/* Signature Buttercup Garden Living Cover Opening — Herbarium & Sunlit Orangery Meadow */}
      <ButtercupGlasshouseOverlay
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
          SECTION 1: SUNLIT BUTTER-YELLOW HERBARIUM & CONSERVATORY COVER
          ============================================================= */}
      {effectiveShowCover ? (
        <main className="bg-cover-stage" aria-label="Sampul Undangan Buttercup Garden">
          <div className={`bg-herbarium-wrap${isOpening ? " is-opening" : ""}`}>
            <section className="bg-herbarium-frame">
              <div className="bg-herbarium-sheet">
                {/* Top Vintage Botanical Stamp Bar */}
                <div className="bg-herbarium-topbar">
                  <span className="bg-stamp-pill">
                    <span className="bg-stamp-dot" aria-hidden="true">
                      ✿
                    </span>
                    {regionLabel}
                  </span>
                  <span className="bg-stamp-meta">{gardenMeta}</span>
                </div>

                {/* Rectangular Conservatory Garden Frame: Admin Couple Photo or Built-In English Orangery Artwork */}
                <div
                  ref={matRef}
                  className="bg-conservatory-mat"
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
                  aria-label="Ketuk jendela taman rumah kaca untuk membuka undangan"
                >
                  <div className="bg-conservatory-window">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverPhotoSrc}
                      alt={
                        resolvedCoverPhoto.hasCustomPhoto
                          ? `Foto Mempelai ${coupleDisplay}`
                          : "Rumah Kaca Inggris & Taman Bunga Buttercup Garden"
                      }
                      className="bg-conservatory-photo"
                      style={
                        resolvedCoverPhoto.hasCustomPhoto
                          ? { objectPosition: "center 24%" }
                          : undefined
                      }
                    />
                    <div className="bg-conservatory-sheen" aria-hidden="true" />
                    {!resolvedCoverPhoto.hasCustomPhoto ? (
                      <>
                        <span className="bg-cover-sunbeam" aria-hidden="true" />
                        <span className="bg-cover-dome-glow" aria-hidden="true" />
                        <span className="bg-cover-door-glow" aria-hidden="true" />
                        <span className="bg-cover-pollen is-p1" aria-hidden="true" />
                        <span className="bg-cover-pollen is-p2" aria-hidden="true" />
                        <span className="bg-cover-pollen is-p3" aria-hidden="true" />
                      </>
                    ) : null}
                  </div>
                </div>

                {/* Split Frosted Vellum Wildflower Sash + Sage-Green Leaf Wax Seal */}
                <div className="bg-sash-wrap">
                  <div className="bg-vellum-half is-left" aria-hidden="true">
                    <ButtercupWildflowerBandSvg className="bg-vellum-svg" />
                  </div>
                  <div className="bg-vellum-half is-right" aria-hidden="true">
                    <ButtercupWildflowerBandSvg className="bg-vellum-svg" />
                  </div>
                  <button
                    type="button"
                    className={`bg-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenDoors}
                    aria-label="Ketuk segel lilin daun hijau sage untuk membuka pintu rumah kaca"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/buttercup-garden-seal.png"
                      alt="Segel Lilin Daun Hijau Sage"
                      className="bg-seal-img"
                    />
                  </button>
                </div>

                {/* Warm Olive & Buttercup Typography */}
                <div className="bg-herbarium-copy">
                  <div className="bg-cover-kicker">{judulSampul}</div>
                  <h1 className="bg-cover-couple">{coupleDisplay}</h1>
                  <div className="bg-cover-date">
                    {hariAcara}, {tanggalAcara}
                  </div>
                  <div className="bg-cover-sprig" aria-hidden="true">
                    <span />
                    <ButtercupSprigMini />
                    <span />
                  </div>

                  <div className="bg-cover-sched-grid">
                    <div className="bg-cover-sched-box">
                      <span className="bg-cover-sched-lbl">AKAD NIKAH</span>
                      <span className="bg-cover-sched-time">{akadJam}</span>
                    </div>
                    <div className="bg-cover-sched-box">
                      <span className="bg-cover-sched-lbl">RESEPSI</span>
                      <span className="bg-cover-sched-time">{resepsiJam}</span>
                    </div>
                  </div>
                </div>

                {/* Vintage Postage Guest Plaque & Open Conservatory CTA */}
                <div className="bg-cover-footer">
                  <div className="bg-guest-plaque">
                    <span className="bg-guest-kicker">Kepada Yth. Bapak / Ibu / Saudara/i</span>
                    <span className="bg-guest-name">{guest}</span>
                  </div>

                  <button
                    type="button"
                    className="bg-cover-open-btn"
                    onClick={handleOpenDoors}
                    disabled={isOpening}
                  >
                    <span>{isOpening ? "Membuka Pintu Rumah Kaca..." : "Buka Undangan"}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <span className="bg-cover-hint">
                    Ketuk segel lilin hijau sage atau tombol di atas untuk memasuki taman kaca
                  </span>
                </div>
              </div>
            </section>
          </div>
        </main>
      ) : (
        /* =============================================================
           MAIN INVITATION: UNIFIED IVORY DECKLE-EDGE BUTTERCUP FOLIO
           ============================================================= */
        <main ref={mainRef} className="bg-main">
          {/* Delicate Sage-Green & Butter-Yellow Top Scroll Progress Thread */}
          {!previewMode ? (
            <div className="bg-scroll-progress-track" aria-hidden="true">
              <div ref={progressBarRef} className="bg-scroll-progress-bar" />
            </div>
          ) : null}

          <div className="bg-folio-stage">
            <article className="bg-folio" aria-label="Lembar Undangan Buttercup Garden">
              <div className="bg-folio-border-outer" aria-hidden="true" />
              <div className="bg-folio-border-inner" aria-hidden="true" />

              {/* 4 Watercolor Buttercup Rose Corners */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/buttercup-garden-corner.png"
                alt=""
                aria-hidden="true"
                className="bg-corner-flora is-tl"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/buttercup-garden-corner.png"
                alt=""
                aria-hidden="true"
                className="bg-corner-flora is-tr"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/buttercup-garden-corner.png"
                alt=""
                aria-hidden="true"
                className="bg-corner-flora is-bl"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/buttercup-garden-corner.png"
                alt=""
                aria-hidden="true"
                className="bg-corner-flora is-br"
              />

              <div key={effectiveSection} className="bg-folio-inner">
                {effectiveSection === 2 ? (
                  <>
                    {/* 1. HERO CHAPTER WITH ENGLISH CONSERVATORY VIGNETTE */}
                    <section
                      className="bg-chapter bg-chapter-hero"
                      aria-label="Kartu Utama Buttercup Garden"
                    >
                      <div className="bg-hero-topmeta" data-bg-reveal="sprig-grow" data-bg-delay="1">
                        <span>{regionLabel}</span>
                        <span>{gardenMeta}</span>
                      </div>

                      <div data-bg-reveal="meadow-bloom" data-bg-delay="1">
                        <ButtercupConservatoryCrestSvg className="bg-hero-crest" />
                      </div>

                      <div
                        className="bg-hero-conservatory-frame"
                        data-bg-reveal="postcard-drop"
                        data-bg-delay="2"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/buttercup-garden-editorial-cover.jpg"
                          alt="Rumah Kaca Inggris & Taman Buttercup Garden"
                          className="bg-hero-conservatory-img"
                        />
                      </div>

                      <div data-bg-reveal="meadow-bloom" data-bg-delay="3">
                        <ButtercupCrestMonogram
                          firstInitial={firstInitial}
                          secondInitial={secondInitial}
                          compact
                        />
                      </div>

                      <p className="bg-hero-kicker" data-bg-reveal="breeze-rise" data-bg-delay="3">
                        {judulSampul}
                      </p>
                      <h1 className="bg-hero-couple" data-bg-reveal="breeze-rise" data-bg-delay="4">
                        {coupleDisplay}
                      </h1>

                      <p className="bg-hero-date" data-bg-reveal="breeze-rise">
                        {hariAcara}, {tanggalAcara}
                      </p>

                      <p className="bg-hero-intro" data-bg-reveal="breeze-rise">
                        {data?.ayat ||
                          "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i pada perayaan pernikahan kami:"}
                      </p>

                      {/* Twin Scalloped / Notched Event Frames */}
                      <div className="bg-events-hero-grid">
                        <div data-bg-reveal="postcard-drop">
                          <ScallopedEventCard
                            title="AKAD NIKAH"
                            time={akadJam}
                            location={akadLokasi}
                          />
                        </div>
                        <div data-bg-reveal="postcard-drop" data-bg-delay="2">
                          <ScallopedEventCard
                            title="RESEPSI"
                            time={resepsiJam}
                            location={resepsiLokasi}
                          />
                        </div>
                      </div>

                      {/* Monthly Calendar */}
                      <div className="bg-mini-cal" data-bg-reveal="garden-cal">
                        <div className="bg-mini-cal-month">{cal.monthYear}</div>
                        <div className="bg-mini-cal-grid">
                          {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
                            <span key={`dow-${idx}`} className="bg-mini-cal-dow">
                              {d}
                            </span>
                          ))}
                          {cal.cells.map((day, idx) => (
                            <span
                              key={`cell-${idx}`}
                              className={`bg-mini-cal-day${
                                day === cal.highlightDay ? " is-highlight" : ""
                              }`}
                            >
                              {day ?? ""}
                            </span>
                          ))}
                        </div>
                      </div>

                      <p className="bg-hero-closing" data-bg-reveal="breeze-rise">
                        Kami yang berbahagia, Keluarga Kedua Mempelai
                      </p>
                    </section>

                    {/* 2. COUNTDOWN */}
                    {showCountdown ? (
                      <section
                        className="bg-countdown-band"
                        aria-label="Hitung Mundur Hari Bahagia"
                        data-bg-reveal="sunbeam-countdown"
                      >
                        <div className="bg-sec-kicker">Menuju Hari Bahagia</div>
                        <div className="bg-countdown-strip">
                          <div className="bg-cd-cell">
                            <div className="bg-cd-num">{countdown.days}</div>
                            <div className="bg-cd-label">Hari</div>
                          </div>
                          <div className="bg-cd-cell">
                            <div className="bg-cd-num">{countdown.hours}</div>
                            <div className="bg-cd-label">Jam</div>
                          </div>
                          <div className="bg-cd-cell">
                            <div className="bg-cd-num">{countdown.mins}</div>
                            <div className="bg-cd-label">Menit</div>
                          </div>
                          <div className="bg-cd-cell">
                            <div className="bg-cd-num">{countdown.secs}</div>
                            <div className="bg-cd-label">Detik</div>
                          </div>
                        </div>
                      </section>
                    ) : (
                      <div className="bg-chapter-sep" data-bg-reveal="sprig-grow" aria-hidden="true">
                        <span />
                        <ButtercupSprigMini />
                        <span />
                      </div>
                    )}

                    {/* 3. PROFIL MEMPELAI */}
                    <section className="bg-chapter" aria-label="Profil Mempelai">
                      <div className="bg-sec-head" data-bg-reveal="breeze-rise">
                        <div className="bg-sec-kicker">Assalamu&apos;alaikum Wr. Wb.</div>
                        <h2 className="bg-sec-title">Mempelai Berbahagia</h2>
                      </div>

                      <div className="bg-couple-spread">
                        <div className="bg-person" data-bg-reveal="petal-left">
                          <div className="bg-person-arch">
                            {fotoPria ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={fotoPria}
                                alt={`Foto ${coupleParts.first}`}
                                className="bg-person-avatar"
                              />
                            ) : (
                              <div className="bg-person-placeholder">{firstInitial}</div>
                            )}
                          </div>
                          <span className="bg-person-role">Mempelai Pria</span>
                          <h3 className="bg-person-name">{coupleParts.first}</h3>
                          <p className="bg-person-parents">{groomParents}</p>
                        </div>

                        <div
                          className="bg-couple-amp-center"
                          data-bg-reveal="meadow-bloom"
                          aria-hidden="true"
                        >
                          &amp;
                        </div>

                        <div className="bg-person" data-bg-reveal="petal-right">
                          <div className="bg-person-arch">
                            {fotoWanita ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={fotoWanita}
                                alt={`Foto ${coupleParts.second || coupleParts.first}`}
                                className="bg-person-avatar"
                              />
                            ) : (
                              <div className="bg-person-placeholder">{secondInitial}</div>
                            )}
                          </div>
                          <span className="bg-person-role">Mempelai Wanita</span>
                          <h3 className="bg-person-name">
                            {coupleParts.second || coupleParts.first}
                          </h3>
                          <p className="bg-person-parents">{brideParents}</p>
                        </div>
                      </div>
                    </section>

                    <div className="bg-chapter-sep" data-bg-reveal="sprig-grow" aria-hidden="true">
                      <span />
                      <ButtercupSprigMini />
                      <span />
                    </div>

                    {/* 4. DETAIL ACARA & DRESSCODE WITH BESPOKE BOTANICAL SVG BADGES */}
                    <section className="bg-chapter" aria-label="Detail Acara dan Lokasi">
                      <div className="bg-sec-head" data-bg-reveal="breeze-rise">
                        <div className="bg-sec-kicker">Rangkaian Acara</div>
                        <h2 className="bg-sec-title">Akad &amp; Resepsi</h2>
                      </div>

                      <div className="bg-events-editorial">
                        <div className="bg-event-col" data-bg-reveal="petal-left">
                          <span className="bg-event-badge" aria-hidden="true">
                            <ButtercupAkadIconSvg className="bg-event-svg" />
                          </span>
                          <div className="bg-event-tag">Ijab Qabul</div>
                          <h3 className="bg-event-title">Akad Nikah</h3>
                          <div className="bg-event-meta">
                            {hariAcara}, {tanggalAcara}
                          </div>
                          <div className="bg-event-meta">{akadJam}</div>
                          <p className="bg-event-addr">{akadLokasi}</p>
                        </div>

                        <div className="bg-events-vline" aria-hidden="true" />

                        <div className="bg-event-col" data-bg-reveal="petal-right">
                          <span className="bg-event-badge" aria-hidden="true">
                            <ButtercupReceptionIconSvg className="bg-event-svg" />
                          </span>
                          <div className="bg-event-tag">Garden Reception</div>
                          <h3 className="bg-event-title">Resepsi Pernikahan</h3>
                          <div className="bg-event-meta">
                            {hariAcara}, {tanggalAcara}
                          </div>
                          <div className="bg-event-meta">{resepsiJam}</div>
                          <p className="bg-event-addr">{resepsiLokasi}</p>
                        </div>
                      </div>

                      {showMaps ? (
                        <div className="bg-map-action" data-bg-reveal="breeze-rise">
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-btn"
                          >
                            <ButtercupMapPinSvg className="bg-btn-pin-svg" />
                            <span>Lihat Lokasi di Google Maps ↗</span>
                          </a>
                        </div>
                      ) : null}

                      <div className="bg-dresscode-strip" data-bg-reveal="breeze-rise">
                        <div className="bg-dresscode-title">Dresscode</div>
                        <p className="bg-dresscode-text">{dresscodeNote}</p>
                        <div
                          className="bg-swatches"
                          aria-label="Palet warna dresscode"
                          data-bg-reveal="wildflower-swatches"
                        >
                          {dresscodeSwatches.map((hex, idx) => (
                            <div key={`sw-${idx}`} className="bg-swatch-chip">
                              <span
                                className="bg-swatch"
                                style={{ backgroundColor: hex }}
                                title={hex}
                              />
                              <span className="bg-swatch-lbl">{getSwatchLabel(hex, idx)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>

                    <div className="bg-chapter-sep" data-bg-reveal="sprig-grow" aria-hidden="true">
                      <span />
                      <ButtercupSprigMini />
                      <span />
                    </div>

                    {/* 5. KISAH CINTA */}
                    <section className="bg-chapter" aria-label="Kisah Cinta">
                      <div className="bg-sec-head" data-bg-reveal="breeze-rise">
                        <div className="bg-sec-kicker">Perjalanan Hati</div>
                        <h2 className="bg-sec-title">Kisah Cinta Kami</h2>
                      </div>

                      <div className="bg-story-stem">
                        {timelineItems.map((item, idx) => (
                          <div
                            key={`tl-${idx}`}
                            className="bg-stem-item"
                            data-bg-reveal="vine-stem"
                            style={{ transitionDelay: `${0.06 + idx * 0.08}s` }}
                          >
                            <span className="bg-stem-dot" aria-hidden="true" />
                            <div className="bg-stem-year">{item.time}</div>
                            <div className="bg-stem-title">{item.title}</div>
                            <div className="bg-stem-desc">{item.desc}</div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* 6. BESPOKE 8-PHOTO BUTTERCUP GARDEN PREWEDDING GALLERY (100% Preserved!) */}
                    {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                      <>
                        <div className="bg-chapter-sep" data-bg-reveal="sprig-grow" aria-hidden="true">
                          <span />
                          <ButtercupSprigMini />
                          <span />
                        </div>
                        <section className="bg-chapter" aria-label="Galeri Foto Prewedding">
                          <div className="bg-sec-head" data-bg-reveal="breeze-rise">
                            <div className="bg-sec-kicker">{gridSpec.galleryKicker}</div>
                            <h2 className="bg-sec-title">{gridSpec.galleryTitle}</h2>
                          </div>

                          <div data-bg-reveal="postcard-drop">
                            <ButtercupGallery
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
                        <div className="bg-chapter-sep" data-bg-reveal="sprig-grow" aria-hidden="true">
                          <span />
                          <ButtercupSprigMini />
                          <span />
                        </div>
                        <section className="bg-chapter" aria-label="Kami yang Berbahagia">
                          <div className="bg-sec-head" data-bg-reveal="breeze-rise">
                            <div className="bg-sec-kicker">Keluarga Tuan Rumah</div>
                            <h2 className="bg-sec-title">Kami yang Berbahagia</h2>
                          </div>
                          <div className="bg-family-list" data-bg-reveal="breeze-rise">
                            {orangBerbahagiaList.map((p, idx) => (
                              <div key={`host-${idx}`}>
                                {p.nama ? <div className="bg-family-name">{p.nama}</div> : null}
                                {p.keterangan ? (
                                  <div className="bg-family-desc">{p.keterangan}</div>
                                ) : null}
                              </div>
                            ))}
                            {sekeluarga ? (
                              <div className="bg-family-sub">{sekeluarga}</div>
                            ) : null}
                            {alamatKeluarga ? (
                              <p className="bg-family-addr">{alamatKeluarga}</p>
                            ) : null}
                          </div>
                        </section>
                      </>
                    ) : null}

                    <div className="bg-nav-bar" data-bg-reveal="breeze-rise">
                      <button
                        type="button"
                        className="bg-btn bg-btn-solid"
                        onClick={() => goSection(3)}
                      >
                        Amplop Digital &amp; Ucapan →
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* SECTION 3: BOTANICAL GUESTBOOK MASTHEAD + TURUT + BOUQUET + AMPLOP + RSVP */}
                    <header className="bg-rsvp-masthead" data-bg-reveal="meadow-bloom" data-bg-delay="1">
                      <div className="bg-hero-topmeta">
                        <span>{regionLabel}</span>
                        <span>GUESTBOOK &amp; GIFT</span>
                      </div>
                      <ButtercupConservatoryCrestSvg className="bg-hero-crest" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/buttercup-garden-seal.png"
                        alt="Segel Lilin Daun Hijau Sage"
                        className="bg-rsvp-seal"
                      />
                      <h2 className="bg-rsvp-masthead-title">Doa Restu &amp; Tanda Kasih</h2>
                    </header>

                    {/* TURUT MENGUNDANG */}
                    {turutMengundangList.length > 0 ? (
                      <>
                        <section className="bg-chapter" aria-label="Turut Mengundang">
                          <div className="bg-sec-head" data-bg-reveal="breeze-rise">
                            <div className="bg-sec-kicker">Keluarga Besar</div>
                            <h2 className="bg-sec-title">Turut Mengundang</h2>
                          </div>
                          <ol
                            className="bg-turut-list"
                            data-bg-reveal="turut-sprout"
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
                        <div className="bg-chapter-sep" data-bg-reveal="sprig-grow" aria-hidden="true">
                          <span />
                          <ButtercupSprigMini />
                          <span />
                        </div>
                      </>
                    ) : null}

                    {/* Ilustrasi Buket Bunga Kuning Liar & Pita di Kartu Belakang */}
                    <div className="bg-back-bouquet-card" data-bg-reveal="bouquet-bloom" data-bg-delay="2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/buttercup-garden-bouquet.png"
                        alt="Ilustrasi buket bunga kuning liar berpita Buttercup Garden"
                        className="bg-back-bouquet-img"
                      />
                      <p className="bg-back-bouquet-note">
                        Merupakan kehormatan &amp; kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
                        berkenan hadir memberikan doa restu.
                      </p>
                    </div>

                    {/* AMPLOP DIGITAL */}
                    {showAmplop ? (
                      <section className="bg-chapter" aria-label="Amplop Digital">
                        <div className="bg-sec-head" data-bg-reveal="breeze-rise">
                          <div className="bg-sec-kicker">Tanda Kasih</div>
                          <h2 className="bg-sec-title">Amplop Digital</h2>
                        </div>

                        <p className="bg-gift-intro" data-bg-reveal="breeze-rise">
                          Doa restu Anda merupakan karunia terindah bagi kami. Namun apabila ingin
                          memberikan tanda kasih, dapat disalurkan melalui rekening berikut:
                        </p>

                        <div
                          className="bg-acc-pills"
                          role="tablist"
                          aria-label="Pilih rekening"
                          data-bg-reveal="pills-bloom"
                        >
                          {accounts.map((acc, idx) => (
                            <button
                              key={`${acc.label}-${idx}`}
                              type="button"
                              role="tab"
                              aria-selected={idx === selectedAccIdx}
                              className={`bg-acc-pill${idx === selectedAccIdx ? " is-active" : ""}`}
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
                          <div className="bg-gift-panel" data-bg-reveal="sunshine-panel">
                            <div className="bg-gift-bank">{activeAccount.label}</div>
                            <div className="bg-gift-no">{activeAccount.no}</div>
                            <div className="bg-gift-name">a.n. {activeAccount.name}</div>
                            <div className="bg-gift-actions">
                              <button
                                type="button"
                                className="bg-btn bg-btn-solid"
                                onClick={handleCopyAccount}
                              >
                                {copiedAcc ? "✓ Nomor Rekening Disalin" : "Salin Nomor Rekening"}
                              </button>
                              <a
                                href={waConfirmUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-gift-wa"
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
                        <div className="bg-chapter-sep" data-bg-reveal="sprig-grow" aria-hidden="true">
                          <span />
                          <ButtercupSprigMini />
                          <span />
                        </div>

                        <section className="bg-chapter" aria-label="Konfirmasi Kehadiran">
                          <div className="bg-sec-head bg-rsvp-head" data-bg-reveal="rsvp-head">
                            <div className="bg-sec-kicker">RSVP &amp; Doa Restu</div>
                            <h2 className="bg-sec-title">Konfirmasi Kehadiran</h2>
                            <span className="bg-rsvp-meadow-rule" aria-hidden="true" />
                          </div>

                          <form
                            className="bg-rsvp-form"
                            data-bg-reveal="rsvp-postcard"
                            onSubmit={handleSubmitRsvp}
                          >
                            <div className="bg-field">
                              <label htmlFor="bg-rsvp-nama">Nama Tamu</label>
                              <input
                                id="bg-rsvp-nama"
                                type="text"
                                value={rsvpNama}
                                onChange={(e) => setRsvpNama(e.target.value)}
                                placeholder="Nama lengkap Anda"
                                required
                              />
                            </div>

                            <div className="bg-rsvp-radios" role="radiogroup" aria-label="Kehadiran">
                              <label className="bg-radio-opt">
                                <input
                                  type="radio"
                                  name="bg-hadir"
                                  value="Hadir"
                                  checked={rsvpHadir === "Hadir"}
                                  onChange={() => setRsvpHadir("Hadir")}
                                />
                                <span>Hadir</span>
                              </label>
                              <label className="bg-radio-opt">
                                <input
                                  type="radio"
                                  name="bg-hadir"
                                  value="Berhalangan"
                                  checked={rsvpHadir === "Berhalangan"}
                                  onChange={() => setRsvpHadir("Berhalangan")}
                                />
                                <span>Berhalangan</span>
                              </label>
                            </div>

                            <div className="bg-field">
                              <label htmlFor="bg-rsvp-ucapan">Ucapan &amp; Doa Restu</label>
                              <textarea
                                id="bg-rsvp-ucapan"
                                value={rsvpUcapan}
                                onChange={(e) => setRsvpUcapan(e.target.value)}
                                placeholder={`Tulis doa terbaik untuk ${coupleDisplay}...`}
                                required
                              />
                            </div>

                            <button
                              type="submit"
                              className="bg-btn bg-btn-solid"
                              disabled={rsvpLoading}
                            >
                              {rsvpLoading ? "Mengirim..." : "Kirim Ucapan ✿"}
                            </button>

                            {rsvpMsg ? <div className="bg-rsvp-status">{rsvpMsg}</div> : null}
                          </form>
                        </section>
                      </>
                    ) : null}

                    <div className="bg-nav-bar" data-bg-reveal="breeze-rise">
                      <button
                        type="button"
                        className="bg-btn"
                        onClick={() => goSection(2)}
                      >
                        ← Kembali ke Acara &amp; Kisah
                      </button>
                    </div>

                    {/* CLOSING FOOTER */}
                    <footer className="bg-folio-footer" data-bg-reveal="meadow-finale">
                      <div className="bg-footer-sprig-wrap">
                        <span className="bg-footer-sun-halo" aria-hidden="true" />
                        <div className="bg-footer-sprig-inner">
                          <ButtercupSprigMini />
                        </div>
                      </div>
                      <div className="bg-footer-couple">{coupleDisplay}</div>
                      <p className="bg-footer-sub">
                        {dj.footer_text ||
                          "Terima kasih atas kehadiran, kasih sayang, dan doa restu Bapak/Ibu/Saudara/i."}
                      </p>
                    </footer>
                  </>
                )}
              </div>
            </article>

            {/* Sticky Sage Green & Butter Yellow Bottom Navigation (NO Back-to-Cover button!) */}
            <nav className="bg-bottom-nav" aria-label="Navigasi halaman undangan">
              <button
                type="button"
                className={`bg-nav-tab${effectiveSection === 2 ? " is-active" : ""}`}
                onClick={() => goSection(2)}
              >
                Acara &amp; Kisah
              </button>
              <button
                type="button"
                className={`bg-nav-tab${effectiveSection === 3 ? " is-active" : ""}`}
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
