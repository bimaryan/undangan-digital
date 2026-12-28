"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingVersaillesGold } from "@/themes/shared/FallingVersaillesGold";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  VersaillesAkadIconSvg,
  VersaillesBaroqueDividerSvg,
  VersaillesChandelierIconSvg,
  VersaillesChandelierPendantSvg,
  VersaillesCornerFiligreeSvg,
  VersaillesGildedPillarSvg,
  VersaillesPalaceCrestSvg,
  VersaillesSunKingSealSvg,
} from "./VersaillesOrnamentsSvg";
import { VersaillesPalaceOverlay } from "./VersaillesPalaceOverlay";
import "./versailles-gold.css";

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DAY_NAMES_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const DEFAULT_TIMELINE = [
  {
    time: "2020",
    title: "Pertemuan Pertama",
    desc: "Sebuah perjumpaan anggun yang menumbuhkan ketulusan, rasa hormat, dan keyakinan hati untuk melangkah bersama.",
    img: "/images/versailles-gold/vg-hall-of-mirrors.jpg",
  },
  {
    time: "2022",
    title: "Merajut Kebersamaan",
    desc: "Setiap musim kami jalani dengan saling menguatkan, berdoa dalam hening, serta menumbuhkan kehangatan di antara kedua keluarga.",
    img: "/images/versailles-gold/vg-grand-staircase.jpg",
  },
  {
    time: "2025",
    title: "Momen Lamaran",
    desc: "Di hadapan keluarga tercinta, kami mengikat janji mulia untuk menuju pelaminan dengan restu dan keberkahan.",
    img: "/images/versailles-gold/vg-palace-courtyard.jpg",
  },
  {
    time: "2026",
    title: "Hari Bahagia",
    desc: "Dengan memohon rahmat dan ridho Allah SWT, kami merayakan penyatuan dua hati dalam ikatan suci pernikahan.",
    img: "/images/versailles-gold/vg-royal-fountain.jpg",
  },
];

const DEFAULT_ACCOUNTS: AccountItem[] = [
  {
    id: "bca",
    type: "bank",
    label: "Bank Central Asia (BCA)",
    no: "1234 5678 90",
    name: "Ananda Pratama",
  },
  {
    id: "mandiri",
    type: "bank",
    label: "Bank Mandiri",
    no: "0987 6543 21",
    name: "Amira Putri",
  },
];

const DEFAULT_DEMO_GALLERY = [
  {
    url: "/images/versailles-gold/vg-hall-of-mirrors.jpg",
    caption: "Galerie des Glaces Berlilin & Anggrek Putih",
  },
  {
    url: "/images/versailles-gold/vg-palace-courtyard.jpg",
    caption: "Fasad Istana Versailles & Grille Royale Senja",
  },
  {
    url: "/images/versailles-gold/vg-grand-staircase.jpg",
    caption: "Tangga Agung Marmer & Lampu Kristal Kembar",
  },
  {
    url: "/images/versailles-gold/vg-royal-fountain.jpg",
    caption: "Air Mancur Emas & Taman Parterre Malam",
  },
  {
    url: "/images/versailles-gold/vg-marble-balustrade.jpg",
    caption: "Detail Marmer Nero Marquina & Ukiran Emas 24K",
  },
  {
    url: "/images/versailles-gold-editorial-cover.jpg",
    caption: "Kemegahan Ruang Pesta Kerajaan Versailles",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#111215", "#D9B258", "#F8F4EA", "#556B4D"];

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T09:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-12-12T09:00:00+07:00");
}

function formatEventTime(raw?: string, fallback = "Pukul 09.00 WIB"): string {
  const clean = (raw || "").trim();
  if (!clean) return fallback;
  const hhmm = clean.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (hhmm) {
    return `Pukul ${hhmm[1].padStart(2, "0")}.${hhmm[2]} WIB`;
  }
  return clean;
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
  return { first: text || "Ananda", second: "Amira" };
}

function formatGoogleCalendarUrl(title: string, dateObj: Date, location: string, details: string) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const y = dateObj.getFullYear();
  const m = pad(dateObj.getMonth() + 1);
  const d = pad(dateObj.getDate());
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${y}${m}${d}T090000/${y}${m}${d}T140000`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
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
  const showCountdown = hasFeature("countdown");
  const showMaps = hasFeature("maps");
  const showGaleri = hasFeature("galeri");
  const showAmplop = hasFeature("amplop");
  const showRsvp = hasFeature("rsvp");

  const coupleDisplay = (data?.nama_anak || "Ananda & Amira").trim();
  const coupleParts = splitCoupleName(coupleDisplay);
  const firstInitial = (coupleParts.first.charAt(0) || "A").toUpperCase();
  const secondInitial = (coupleParts.second.charAt(0) || "A").toUpperCase();
  const monogram = `${firstInitial}&${secondInitial}`;

  const eventDate = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDate.getTime();
  const hariAcara = dj.hari_acara || DAY_NAMES_ID[eventDate.getDay()];
  const tanggalAcara =
    dj.tanggal_acara ||
    `${eventDate.getDate()} ${MONTH_NAMES_ID[eventDate.getMonth()]} ${eventDate.getFullYear()}`;
  const fullDateLabel = `${hariAcara}, ${tanggalAcara}`;
  const dateCode = `${String(eventDate.getDate()).padStart(2, "0")} · ${String(
    eventDate.getMonth() + 1
  ).padStart(2, "0")} · ${eventDate.getFullYear()}`;

  const judulSampul = dj.judul_sampul || "THE ROYAL WEDDING OF";
  const akadJam = formatEventTime(dj.akad_jam || data?.jam, "Pukul 09.00 WIB");
  const akadLokasi =
    dj.akad_lokasi || data?.lokasi || "Grand Versailles Ballroom, Jakarta";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 11.00 WIB");
  const resepsiLokasi =
    dj.resepsi_lokasi || data?.lokasi || "Galerie d'Or Crystal Hall, Jakarta";
  const mapsUrl =
    data?.maps_url || `https://maps.google.com/?q=${encodeURIComponent(akadLokasi)}`;

  const orangBerbahagiaList = Array.isArray(data?.orang_berbahagia)
    ? data.orang_berbahagia.filter((p) => p && (p.nama || p.keterangan))
    : [];
  const groomParents =
    orangBerbahagiaList[0]?.nama
      ? `Putra dari pasangan ${orangBerbahagiaList[0].nama}`
      : data?.nama_orang_tua
        ? `Putra dari ${data.nama_orang_tua}`
        : "Putra pertama dari Bapak Wijaya & Ibu Kartika";
  const brideParents =
    orangBerbahagiaList[1]?.nama
      ? `Putri dari pasangan ${orangBerbahagiaList[1].nama}`
      : "Putri kedua dari Bapak Pratama & Ibu Maharani";

  const fotoPria =
    typeof dj.foto_mempelai_pria === "string" && dj.foto_mempelai_pria.trim()
      ? dj.foto_mempelai_pria.trim()
      : "";
  const fotoWanita =
    typeof dj.foto_mempelai_wanita === "string" && dj.foto_mempelai_wanita.trim()
      ? dj.foto_mempelai_wanita.trim()
      : "";

  const turutMengundangList = Array.isArray(data?.turut_mengundang)
    ? data.turut_mengundang.filter(Boolean)
    : [];
  const alamatKeluarga = typeof dj.alamat_keluarga === "string" ? dj.alamat_keluarga.trim() : "";
  const sekeluarga = dj.sekeluarga || "Kami yang Berbahagia";
  const footerText =
    dj.footer_text ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.";

  const dresscodeNote =
    dj.dresscode_note || "Jet Black Velvet, 24K Gold, Pure Ivory & Royal Sage";
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const timelineItems = useMemo(() => {
    if (Array.isArray(dj.timeline) && dj.timeline.length > 0) {
      return dj.timeline.map((t, idx) => ({
        time: t.time || "",
        title: t.title || "",
        desc: t.desc || "",
        img: DEFAULT_TIMELINE[idx % DEFAULT_TIMELINE.length]?.img || "",
      }));
    }
    return DEFAULT_TIMELINE;
  }, [dj.timeline]);

  const galleryItems = useMemo(() => {
    const raw = Array.isArray(dj.gallery)
      ? dj.gallery
          .filter((g) => g && typeof g.url === "string" && g.url.trim())
          .map((g) => ({ url: g.url!.trim(), caption: (g.caption || "").trim() }))
      : [];
    const base = raw.length > 0 ? raw : DEFAULT_DEMO_GALLERY;
    const cap = layoutId === "ringkas" ? Math.min(3, gridSpec.gallerySlotCount || 3) : 6;
    return base.slice(0, Math.max(2, cap));
  }, [dj.gallery, gridSpec.gallerySlotCount, layoutId]);

  const accounts =
    Array.isArray(data?.rekening) && data.rekening.length > 0
      ? data.rekening
      : DEFAULT_ACCOUNTS.map((acc, idx) => ({
          ...acc,
          name: idx === 0 ? coupleParts.first : coupleParts.second || coupleDisplay,
        }));

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul =
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Versailles Nocturne in Gold";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "",
  });
  const coverHeroSrc = resolvedCoverPhoto.src || "/images/versailles-gold/vg-hall-of-mirrors.jpg";
  const isCustomCoverPhoto = Boolean(resolvedCoverPhoto.src);

  // Living Palace Opening & 2-Section State
  const [isOpen, setIsOpen] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [isOpening, setIsOpening] = useState(false);
  const [openingActive, setOpeningActive] = useState(false);
  const [activeSection, setActiveSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [burstKey, setBurstKey] = useState(0);
  const mainRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const effectiveShowCover = previewMode ? (previewSection ?? 1) === 1 : !isOpen;
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : activeSection;

  const handleOpenDoors = () => {
    if (openingActive) return;
    setIsOpening(true);
    setBurstKey((k) => k + 1);
    setOpeningActive(true);
  };

  const handleDoorsPeak = useCallback(() => {
    setIsOpen(true);
    setIsOpening(false);
    setActiveSection(2);
    if (previewMode) {
      onPreviewSectionChange?.(2);
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [previewMode, onPreviewSectionChange]);

  const handleDoorsComplete = useCallback(() => {
    setOpeningActive(false);
    setIsOpening(false);
  }, []);

  const handleGoSection = (nextSec: 2 | 3) => {
    if (previewMode && onPreviewSectionChange) {
      onPreviewSectionChange(nextSec);
    } else {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      }
      setActiveSection(nextSec);
    }
  };

  // Top 24K Gold Progress Bar
  useEffect(() => {
    if (effectiveShowCover || previewMode) return;
    let rafId = 0;
    const updateBar = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${pct.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateBar);
    };
    updateBar();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [effectiveShowCover, effectiveSection, previewMode]);

  // Two-Frame Settled Scroll-Reveal Choreography across Both Sections
  useEffect(() => {
    if (effectiveShowCover) return;
    const root = mainRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-vg-reveal]"));
    if (nodes.length === 0) return;

    if (
      previewMode ||
      (typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) ||
      typeof IntersectionObserver === "undefined"
    ) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    nodes.forEach((n) => n.classList.remove("is-visible"));

    let observer: IntersectionObserver | null = null;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
        );

        nodes.forEach((node) => {
          const rect = node.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
            node.classList.add("is-visible");
          } else {
            observer?.observe(node);
          }
        });
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      observer?.disconnect();
    };
  }, [effectiveShowCover, effectiveSection, previewMode]);

  // Live Countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    if (!showCountdown) return;
    const calc = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      setCountdown({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const id = window.setInterval(calc, 1000);
    return () => window.clearInterval(id);
  }, [eventTargetMs, showCountdown]);

  // Gallery Lightbox
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % galleryItems.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + galleryItems.length) % galleryItems.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, galleryItems.length]);

  // Copy Bank Account State
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const handleCopyAccount = async (id: string, text: string) => {
    const clean = text.replace(/\s+/g, "");
    try {
      await navigator.clipboard.writeText(clean);
    } catch {
      // Fallback
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
  };

  // Clean RSVP Form State (No dummy wishes list)
  const [rsvpNama, setRsvpNama] = useState(
    guestName !== "Tamu Undangan" ? guestName : ""
  );
  const [rsvpStatus, setRsvpStatus] = useState<"hadir" | "tidak">("hadir");
  const [rsvpJumlah, setRsvpJumlah] = useState(1);
  const [rsvpUcapan, setRsvpUcapan] = useState("");
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const handleRsvpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRsvpError(null);
    setRsvpSuccess(null);

    const nama = rsvpNama.trim();
    if (!nama) {
      setRsvpError("Mohon tuliskan nama Bapak/Ibu/Saudara/i terlebih dahulu.");
      return;
    }

    if (previewMode || !data?.slug) {
      setRsvpSuccess(
        `Terima kasih, ${nama}. Konfirmasi kehadiran Anda telah tercatat (mode pratinjau).`
      );
      setRsvpUcapan("");
      return;
    }

    setRsvpLoading(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          nama,
          hadir: rsvpStatus === "hadir" ? "Hadir" : "Berhalangan",
          jumlah: rsvpStatus === "hadir" ? rsvpJumlah : 0,
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || "Gagal mengirim konfirmasi.");
      }
      setRsvpSuccess(
        `Terima kasih, ${nama}. Konfirmasi kehadiran & doa restu Anda telah kami terima.`
      );
      setRsvpUcapan("");
    } catch (err) {
      setRsvpError(
        err instanceof Error ? err.message : "Terjadi kendala saat mengirim konfirmasi."
      );
    } finally {
      setRsvpLoading(false);
    }
  };

  const gcalUrl = formatGoogleCalendarUrl(
    `Pernikahan ${coupleDisplay}`,
    eventDate,
    akadLokasi,
    `Akad Nikah: ${akadJam} (${akadLokasi}) | Resepsi: ${resepsiJam} (${resepsiLokasi})`
  );

  return (
    <div
      className={[
        "theme-versailles-gold",
        previewMode ? "is-preview" : "",
        effectiveShowCover ? "is-cover-view" : "is-content-view",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* 60 FPS Offscreen-Sprite 24K Gold Leaf & Crystal Particles */}
      <FallingVersaillesGold burstKey={burstKey} />

      {/* Background Music Player */}
      {musikUrl && showMusik && !previewMode && (isOpen || openingActive) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* 4-Stage Full-Bleed Living Palace Opening Overlay */}
      <VersaillesPalaceOverlay
        active={openingActive}
        contained={previewMode}
        photoSrc={coverHeroSrc}
        isCustomPhoto={isCustomCoverPhoto}
        monogram={monogram}
        judulSampul={judulSampul}
        coupleDisplay={coupleDisplay}
        dateLabel={fullDateLabel}
        akadJam={akadJam}
        resepsiJam={resepsiJam}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {/* =====================================================================
          COVER: 1-SCREEN (100dvh) LIVING HALL OF MIRRORS STAGE
         ===================================================================== */}
      {effectiveShowCover ? (
        <section className={`vg-cover-viewport${isOpening ? " is-opening" : ""}`}>
          <div className="vg-cover-frame">
            {/* Layer 1: Living Candlelit Hall of Mirrors World (or Custom Cover Portrait) */}
            <div className="vg-cover-world">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverHeroSrc}
                alt=""
                className={`vg-cover-world-img${isCustomCoverPhoto ? " is-custom-photo" : ""}`}
              />
              <div className="vg-cover-world-scrim" />
              <div className="vg-cover-chandelier-aura" />
            </div>

            {/* Layer 2: Gilded Flanking Architectural Pilasters */}
            <VersaillesGildedPillarSvg side="left" className="vg-cover-pillar is-left" />
            <VersaillesGildedPillarSvg side="right" className="vg-cover-pillar is-right" />

            {/* Layer 3: Sun King 24K Gold Baroque Archway Crown + Hanging Chandelier */}
            <div className="vg-cover-arch-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/versailles-gold/vg-arch-crown.png"
                alt=""
                className="vg-cover-arch-img"
              />
              <VersaillesChandelierPendantSvg className="vg-cover-chandelier-svg" />
            </div>

            {/* Layer 4: Twin Living Fluted Marble & 24K Gold Candelabra Pedestals */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/versailles-gold/vg-candelabra-left.png"
              alt=""
              className="vg-cover-candelabra is-left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/versailles-gold/vg-candelabra-right.png"
              alt=""
              className="vg-cover-candelabra is-right"
            />

            {/* Layer 5: Grounded Foreground Nero Marquina Black Marble Balustrade */}
            <div className="vg-cover-balustrade">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/versailles-gold/vg-marble-balustrade.jpg"
                alt=""
                className="vg-cover-balustrade-img"
              />
            </div>

            {/* Layer 6: Centered Jet-Black Velvet & 24K Gold Royal Chancellery Plaque */}
            <div className="vg-cover-content">
              <div className="vg-cover-plaque">
                <VersaillesCornerFiligreeSvg corner="tl" className="vg-corner-svg is-tl" />
                <VersaillesCornerFiligreeSvg corner="tr" className="vg-corner-svg is-tr" />
                <VersaillesCornerFiligreeSvg corner="bl" className="vg-corner-svg is-bl" />
                <VersaillesCornerFiligreeSvg corner="br" className="vg-corner-svg is-br" />

                <div className="vg-cover-seal-badge">
                  <VersaillesSunKingSealSvg className="vg-cover-seal-svg" monogram={monogram} />
                </div>

                <p className="vg-cover-kicker">{judulSampul}</p>
                <h1 className="vg-cover-couple">{coupleDisplay}</h1>
                <p className="vg-cover-date">{fullDateLabel}</p>

                {/* Consistent Twin-Column Schedule Strip */}
                <div className="vg-cover-sched">
                  <div className="vg-cover-sched-col">
                    <span className="vg-cover-sched-lbl">AKAD NIKAH</span>
                    <span className="vg-cover-sched-time">{akadJam}</span>
                  </div>
                  <span className="vg-cover-sched-sep" aria-hidden="true" />
                  <div className="vg-cover-sched-col">
                    <span className="vg-cover-sched-lbl">RESEPSI</span>
                    <span className="vg-cover-sched-time">{resepsiJam}</span>
                  </div>
                </div>

                <div className="vg-cover-guest-box">
                  <span className="vg-cover-guest-lbl">Kepada Yth. Bapak/Ibu/Saudara/i</span>
                  <strong className="vg-cover-guest-name">{guestName}</strong>
                </div>

                <button
                  type="button"
                  className="vg-open-btn"
                  onClick={handleOpenDoors}
                  disabled={isOpening}
                >
                  <span className="vg-open-btn-icon" aria-hidden="true">✦</span>
                  <span>Buka Undangan</span>
                  <span className="vg-open-btn-icon" aria-hidden="true">✦</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* ===================================================================
           MAIN INVITATION CONTENT — 2 CONSISTENT SECTIONS
           Section 2 (index 2): Acara & Kisah
           Section 3 (index 3): Amplop & Ucapan
           =================================================================== */
        <main className="vg-main-shell" ref={mainRef}>
          {/* Top 24K Gold Reading Progress Bar */}
          {!previewMode && (
            <div className="vg-progress-track" aria-hidden="true">
              <div className="vg-progress-fill" ref={progressBarRef} />
            </div>
          )}

          <div className="vg-folio-column">
            {effectiveSection === 2 ? (
              /* =============================================================
                 SECTION 1: ACARA & KISAH
                 ============================================================= */
              <div className="vg-section-stack" key="sec-acara">
                {/* 1. GRAND LIVING PALACE HERO STAGE */}
                <section className="vg-hero-stage" data-vg-reveal="fade-up">
                  <div className="vg-hero-vista">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/versailles-gold/vg-palace-courtyard.jpg"
                      alt="Istana Versailles & Grille Royale"
                      className="vg-hero-vista-img"
                    />
                    <div className="vg-hero-vista-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/versailles-gold/vg-arch-crown.png"
                      alt=""
                      className="vg-hero-arch-img"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/versailles-gold/vg-candelabra-left.png"
                      alt=""
                      className="vg-hero-candelabra is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/versailles-gold/vg-candelabra-right.png"
                      alt=""
                      className="vg-hero-candelabra is-right"
                    />
                  </div>

                  <div className="vg-hero-body">
                    <VersaillesPalaceCrestSvg className="vg-crest-svg" />
                    <span className="vg-eyebrow">{judulSampul}</span>
                    <h2 className="vg-hero-couple">{coupleDisplay}</h2>
                    <div className="vg-hero-date-pill">{dateCode}</div>
                    <p className="vg-hero-subdate">{fullDateLabel}</p>

                    {showCountdown && (
                      <div className="vg-countdown-grid" aria-label="Hitung mundur acara">
                        {[
                          { val: countdown.days, lbl: "Hari" },
                          { val: countdown.hours, lbl: "Jam" },
                          { val: countdown.minutes, lbl: "Menit" },
                          { val: countdown.seconds, lbl: "Detik" },
                        ].map((item) => (
                          <div className="vg-cd-box" key={item.lbl}>
                            <span className="vg-cd-num">
                              {String(item.val).padStart(2, "0")}
                            </span>
                            <span className="vg-cd-lbl">{item.lbl}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                {/* 2. SALAM PEMBUKA & AYAT SUCI */}
                <section className="vg-velvet-card vg-quote-card" data-vg-reveal="fade-up">
                  <VersaillesCornerFiligreeSvg corner="tl" className="vg-corner-svg is-tl" />
                  <VersaillesCornerFiligreeSvg corner="tr" className="vg-corner-svg is-tr" />
                  <VersaillesCornerFiligreeSvg corner="bl" className="vg-corner-svg is-bl" />
                  <VersaillesCornerFiligreeSvg corner="br" className="vg-corner-svg is-br" />

                  <p className="vg-salam-arabic">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</p>
                  <p className="vg-salam-latin">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                  <VersaillesBaroqueDividerSvg className="vg-divider-svg" />
                  <blockquote className="vg-verse-quote">
                    &ldquo;Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan
                    untukmu pasangan-pasangan dari jenismu sendiri, supaya kamu cenderung dan
                    merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan
                    sayang.&rdquo;
                  </blockquote>
                  <p className="vg-verse-source">— QS. Ar-Rum : 21 —</p>
                </section>

                {/* 3. MEMPELAI BERBAHAGIA */}
                <section className="vg-velvet-card" data-vg-reveal="fade-up">
                  <VersaillesCornerFiligreeSvg corner="tl" className="vg-corner-svg is-tl" />
                  <VersaillesCornerFiligreeSvg corner="tr" className="vg-corner-svg is-tr" />
                  <VersaillesCornerFiligreeSvg corner="bl" className="vg-corner-svg is-bl" />
                  <VersaillesCornerFiligreeSvg corner="br" className="vg-corner-svg is-br" />

                  <div className="vg-sec-head">
                    <span className="vg-eyebrow">MEMPELAI BERBAHAGIA</span>
                    <h3 className="vg-sec-title">Pasangan Pengantin</h3>
                    <VersaillesBaroqueDividerSvg className="vg-divider-svg" />
                  </div>

                  <div className="vg-couple-stack">
                    {/* Mempelai Pria */}
                    <article className="vg-person-card" data-vg-reveal="slide-left">
                      <div className="vg-portrait-frame">
                        {fotoPria ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={fotoPria} alt={coupleParts.first} className="vg-portrait-img" />
                        ) : (
                          <div className="vg-portrait-monogram">
                            <VersaillesSunKingSealSvg
                              className="vg-portrait-seal-svg"
                              monogram={firstInitial}
                            />
                          </div>
                        )}
                      </div>
                      <span className="vg-person-role">Mempelai Pria</span>
                      <h4 className="vg-person-name">{coupleParts.first}</h4>
                      <p className="vg-person-parents">{groomParents}</p>
                    </article>

                    <div className="vg-couple-amp" aria-hidden="true">
                      <span>&amp;</span>
                    </div>

                    {/* Mempelai Wanita */}
                    <article className="vg-person-card" data-vg-reveal="slide-right">
                      <div className="vg-portrait-frame">
                        {fotoWanita ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={fotoWanita}
                            alt={coupleParts.second}
                            className="vg-portrait-img"
                          />
                        ) : (
                          <div className="vg-portrait-monogram">
                            <VersaillesSunKingSealSvg
                              className="vg-portrait-seal-svg"
                              monogram={secondInitial}
                            />
                          </div>
                        )}
                      </div>
                      <span className="vg-person-role">Mempelai Wanita</span>
                      <h4 className="vg-person-name">{coupleParts.second}</h4>
                      <p className="vg-person-parents">{brideParents}</p>
                    </article>
                  </div>
                </section>

                {/* 4. SCENIC INTERLUDE: GRAND MARBLE STAIRCASE + RANGKAIAN ACARA */}
                <section className="vg-velvet-card vg-events-card" data-vg-reveal="fade-up">
                  <VersaillesCornerFiligreeSvg corner="tl" className="vg-corner-svg is-tl" />
                  <VersaillesCornerFiligreeSvg corner="tr" className="vg-corner-svg is-tr" />
                  <VersaillesCornerFiligreeSvg corner="bl" className="vg-corner-svg is-bl" />
                  <VersaillesCornerFiligreeSvg corner="br" className="vg-corner-svg is-br" />

                  <div className="vg-scenic-banner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/versailles-gold/vg-grand-staircase.jpg"
                      alt="Tangga Agung Istana Versailles"
                      className="vg-scenic-banner-img"
                    />
                    <div className="vg-scenic-banner-fade" />
                  </div>

                  <div className="vg-sec-head">
                    <span className="vg-eyebrow">RANGKAIAN ACARA</span>
                    <h3 className="vg-sec-title">Jadwal &amp; Lokasi</h3>
                    <p className="vg-sec-sub">{fullDateLabel}</p>
                    <VersaillesBaroqueDividerSvg className="vg-divider-svg" />
                  </div>

                  <div className="vg-events-grid">
                    <div className="vg-event-box" data-vg-reveal="slide-left">
                      <div className="vg-event-icon-ring">
                        <VersaillesAkadIconSvg className="vg-event-icon-svg" />
                      </div>
                      <h4 className="vg-event-title">Akad Nikah</h4>
                      <p className="vg-event-date">{fullDateLabel}</p>
                      <p className="vg-event-time">{akadJam}</p>
                      <p className="vg-event-loc">{akadLokasi}</p>
                    </div>

                    <div className="vg-event-box" data-vg-reveal="slide-right">
                      <div className="vg-event-icon-ring">
                        <VersaillesChandelierIconSvg className="vg-event-icon-svg" />
                      </div>
                      <h4 className="vg-event-title">Resepsi Pernikahan</h4>
                      <p className="vg-event-date">{fullDateLabel}</p>
                      <p className="vg-event-time">{resepsiJam}</p>
                      <p className="vg-event-loc">{resepsiLokasi}</p>
                    </div>
                  </div>

                  <div className="vg-event-actions">
                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="vg-btn-gold"
                    >
                      Simpan ke Kalender
                    </a>
                    {showMaps && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="vg-btn-outline"
                      >
                        Buka Google Maps
                      </a>
                    )}
                  </div>

                  {/* Royal Dress Code Palette */}
                  <div className="vg-dresscode-box" data-vg-reveal="fade-up">
                    <span className="vg-eyebrow">DRESS CODE</span>
                    <p className="vg-dresscode-note">{dresscodeNote}</p>
                    <div className="vg-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="vg-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                </section>

                {/* 5. KISAH CINTA */}
                {timelineItems.length > 0 && (
                  <section className="vg-velvet-card" data-vg-reveal="fade-up">
                    <VersaillesCornerFiligreeSvg corner="tl" className="vg-corner-svg is-tl" />
                    <VersaillesCornerFiligreeSvg corner="tr" className="vg-corner-svg is-tr" />
                    <VersaillesCornerFiligreeSvg corner="bl" className="vg-corner-svg is-bl" />
                    <VersaillesCornerFiligreeSvg corner="br" className="vg-corner-svg is-br" />

                    <div className="vg-sec-head">
                      <span className="vg-eyebrow">ROYAL CHRONICLE</span>
                      <h3 className="vg-sec-title">Kisah Cinta Kami</h3>
                      <VersaillesBaroqueDividerSvg className="vg-divider-svg" />
                    </div>

                    <div className="vg-timeline-list">
                      {timelineItems.map((item, idx) => (
                        <article
                          key={`${item.title}-${idx}`}
                          className="vg-story-card"
                          data-vg-reveal={idx % 2 === 0 ? "slide-left" : "slide-right"}
                        >
                          {item.img && (
                            <div className="vg-story-media">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={item.img} alt={item.title} className="vg-story-img" />
                              <div className="vg-story-media-fade" />
                            </div>
                          )}
                          <div className="vg-story-body">
                            {item.time && <span className="vg-story-year">{item.time}</span>}
                            <h4 className="vg-story-title">{item.title}</h4>
                            <p className="vg-story-desc">{item.desc}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* 6. GALERI POTRET ISTANA + LIGHTBOX */}
                {showGaleri && galleryItems.length > 0 && (
                  <section className="vg-velvet-card" data-vg-reveal="fade-up">
                    <VersaillesCornerFiligreeSvg corner="tl" className="vg-corner-svg is-tl" />
                    <VersaillesCornerFiligreeSvg corner="tr" className="vg-corner-svg is-tr" />
                    <VersaillesCornerFiligreeSvg corner="bl" className="vg-corner-svg is-bl" />
                    <VersaillesCornerFiligreeSvg corner="br" className="vg-corner-svg is-br" />

                    <div className="vg-sec-head">
                      <span className="vg-eyebrow">GALERIE DES PORTRAITS</span>
                      <h3 className="vg-sec-title">Galeri Momen</h3>
                      <VersaillesBaroqueDividerSvg className="vg-divider-svg" />
                    </div>

                    <div className="vg-gallery-grid">
                      {galleryItems.map((item, idx) => (
                        <button
                          key={`${item.url}-${idx}`}
                          type="button"
                          className={`vg-gallery-tile${idx === 0 ? " is-featured" : ""}`}
                          onClick={() => setLightboxIdx(idx)}
                          data-vg-reveal="scale-in"
                          aria-label={item.caption || `Buka foto galeri ${idx + 1}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.url}
                            alt={item.caption || `Galeri ${idx + 1}`}
                            className="vg-gallery-img"
                            loading="lazy"
                          />
                          <div className="vg-gallery-overlay">
                            <span className="vg-gallery-cap">
                              {item.caption || `Momen ${idx + 1}`}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* 7. NEXT SECTION BRIDGE */}
                <div className="vg-next-bridge" data-vg-reveal="fade-up">
                  <button
                    type="button"
                    className="vg-btn-gold is-wide"
                    onClick={() => handleGoSection(3)}
                  >
                    Lanjut ke Amplop Digital &amp; Ucapan →
                  </button>
                </div>
              </div>
            ) : (
              /* =============================================================
                 SECTION 2: AMPLOP & UCAPAN
                 ============================================================= */
              <div className="vg-section-stack" key="sec-amplop">
                {/* 1. TURUT MENGUNDANG (TAMU KEHORMATAN — PALING ATAS DI SECTION 2) */}
                {turutMengundangList.length > 0 && (
                  <section
                    className="vg-velvet-card vg-turut-section"
                    data-vg-reveal="fade-up"
                    aria-label="Turut Mengundang"
                  >
                    <div className="vg-sec-head">
                      <span className="vg-eyebrow">TAMU KEHORMATAN</span>
                      <h3 className="vg-sec-title">Turut Mengundang</h3>
                      <VersaillesBaroqueDividerSvg className="vg-divider-svg" />
                    </div>
                    <div className="vg-turut-box">
                      <ul className="vg-turut-list">
                        {turutMengundangList.map((item, idx) => (
                          <li key={`${item}-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </section>
                )}

                {/* 2. CONSISTENT GRATITUDE WELCOME CARD + NOCTURNAL FOUNTAIN STAGE */}
                <section className="vg-velvet-card vg-gratitude-card" data-vg-reveal="fade-up">
                  <VersaillesCornerFiligreeSvg corner="tl" className="vg-corner-svg is-tl" />
                  <VersaillesCornerFiligreeSvg corner="tr" className="vg-corner-svg is-tr" />
                  <VersaillesCornerFiligreeSvg corner="bl" className="vg-corner-svg is-bl" />
                  <VersaillesCornerFiligreeSvg corner="br" className="vg-corner-svg is-br" />

                  <div className="vg-gratitude-stage">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/versailles-gold/vg-royal-fountain.jpg"
                      alt="Air Mancur Istana Versailles Malam"
                      className="vg-gratitude-bg-img"
                    />
                    <div className="vg-gratitude-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/versailles-gold/vg-candelabra-left.png"
                      alt=""
                      className="vg-gratitude-candelabra is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/versailles-gold/vg-candelabra-right.png"
                      alt=""
                      className="vg-gratitude-candelabra is-right"
                    />
                    <div className="vg-gratitude-seal">
                      <VersaillesSunKingSealSvg className="vg-gratitude-seal-svg" monogram={monogram} />
                    </div>
                  </div>

                  <div className="vg-gratitude-copy">
                    <span className="vg-eyebrow">DOA RESTU &amp; KEHADIRAN</span>
                    <p className="vg-gratitude-quote">
                      &ldquo;Merupakan kehormatan &amp; kebahagiaan bagi kami apabila
                      Bapak/Ibu/Saudara/i berkenan hadir memberikan doa restu.&rdquo;
                    </p>
                    <VersaillesBaroqueDividerSvg className="vg-divider-svg" />
                  </div>
                </section>

                {/* 2. AMPLOP DIGITAL */}
                {showAmplop && (
                  <section className="vg-velvet-card" data-vg-reveal="fade-up">
                    <VersaillesCornerFiligreeSvg corner="tl" className="vg-corner-svg is-tl" />
                    <VersaillesCornerFiligreeSvg corner="tr" className="vg-corner-svg is-tr" />
                    <VersaillesCornerFiligreeSvg corner="bl" className="vg-corner-svg is-bl" />
                    <VersaillesCornerFiligreeSvg corner="br" className="vg-corner-svg is-br" />

                    <div className="vg-sec-head">
                      <span className="vg-eyebrow">TANDA KASIH</span>
                      <h3 className="vg-sec-title">Amplop Digital</h3>
                      <p className="vg-sec-sub">
                        Doa restu Anda merupakan karunia terindah bagi kami. Namun apabila
                        berkenan memberikan tanda kasih, dapat disalurkan melalui rekening berikut:
                      </p>
                      <VersaillesBaroqueDividerSvg className="vg-divider-svg" />
                    </div>

                    <div className="vg-accounts-list">
                      {accounts.map((acc, idx) => {
                        const accKey = acc.id || `${acc.label}-${idx}`;
                        const isCopied = copiedId === accKey;
                        return (
                          <div className="vg-account-card" key={accKey} data-vg-reveal="scale-in">
                            <div className="vg-account-top">
                              <span className="vg-account-bank">{acc.label}</span>
                              <span className="vg-account-chip">
                                {acc.type === "wallet" ? "E-WALLET" : "TRANSFER BANK"}
                              </span>
                            </div>
                            <div className="vg-account-number">{acc.no}</div>
                            <div className="vg-account-bottom">
                              <span className="vg-account-holder">a.n. {acc.name}</span>
                              <button
                                type="button"
                                className={`vg-copy-btn${isCopied ? " is-copied" : ""}`}
                                onClick={() => handleCopyAccount(accKey, acc.no)}
                              >
                                {isCopied ? "✓ Tersalin" : "Salin Nomor"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* 3. KONFIRMASI KEHADIRAN & DOA RESTU (CLEAN RSVP FORM ONLY — NO DUMMY WISHES) */}
                {showRsvp && (
                  <section className="vg-velvet-card" data-vg-reveal="fade-up">
                    <VersaillesCornerFiligreeSvg corner="tl" className="vg-corner-svg is-tl" />
                    <VersaillesCornerFiligreeSvg corner="tr" className="vg-corner-svg is-tr" />
                    <VersaillesCornerFiligreeSvg corner="bl" className="vg-corner-svg is-bl" />
                    <VersaillesCornerFiligreeSvg corner="br" className="vg-corner-svg is-br" />

                    <div className="vg-sec-head">
                      <span className="vg-eyebrow">RESERVASI &amp; DOA</span>
                      <h3 className="vg-sec-title">RSVP &amp; Doa Restu</h3>
                      <p className="vg-sec-sub">
                        Konfirmasikan kehadiran Bapak/Ibu/Saudara/i beserta doa terbaik untuk kedua
                        mempelai.
                      </p>
                      <VersaillesBaroqueDividerSvg className="vg-divider-svg" />
                    </div>

                    <form className="vg-rsvp-form" onSubmit={handleRsvpSubmit}>
                      <div className="vg-field">
                        <label htmlFor="vg-rsvp-nama" className="vg-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="vg-rsvp-nama"
                          type="text"
                          className="vg-input"
                          placeholder="Tuliskan nama Anda"
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          required
                        />
                      </div>

                      <div className="vg-field">
                        <span className="vg-label">Konfirmasi Kehadiran</span>
                        <div className="vg-status-row">
                          {[
                            { key: "hadir" as const, label: "Hadir" },
                            { key: "tidak" as const, label: "Tidak Hadir" },
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              type="button"
                              className={`vg-status-btn${rsvpStatus === opt.key ? " is-active" : ""}`}
                              onClick={() => setRsvpStatus(opt.key)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {rsvpStatus === "hadir" && (
                        <div className="vg-field">
                          <label htmlFor="vg-rsvp-jumlah" className="vg-label">
                            Jumlah Tamu
                          </label>
                          <select
                            id="vg-rsvp-jumlah"
                            className="vg-input"
                            value={rsvpJumlah}
                            onChange={(e) => setRsvpJumlah(Number(e.target.value))}
                          >
                            {[1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n} Orang
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="vg-field">
                        <label htmlFor="vg-rsvp-ucapan" className="vg-label">
                          Ucapan &amp; Doa Restu
                        </label>
                        <textarea
                          id="vg-rsvp-ucapan"
                          className="vg-textarea"
                          rows={4}
                          placeholder="Tuliskan ucapan selamat & doa terbaik untuk mempelai..."
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                        />
                      </div>

                      {rsvpError && <p className="vg-form-msg is-error">{rsvpError}</p>}
                      {rsvpSuccess && <p className="vg-form-msg is-success">{rsvpSuccess}</p>}

                      <button
                        type="submit"
                        className="vg-btn-gold is-wide"
                        disabled={rsvpLoading}
                      >
                        {rsvpLoading ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi & Doa"}
                      </button>
                    </form>
                  </section>
                )}

                {/* 5. TERIMA KASIH -> KAMI YANG BERBAHAGIA -> GRAND CLOSING STAGE */}
                <footer className="vg-closing-footer" data-vg-reveal="fade-up" aria-label="Terima Kasih">
                  <div className="vg-velvet-card vg-closing-text-card">
                    <VersaillesCornerFiligreeSvg corner="tl" className="vg-corner-svg is-tl" />
                    <VersaillesCornerFiligreeSvg corner="tr" className="vg-corner-svg is-tr" />
                    <VersaillesCornerFiligreeSvg corner="bl" className="vg-corner-svg is-bl" />
                    <VersaillesCornerFiligreeSvg corner="br" className="vg-corner-svg is-br" />

                    <VersaillesPalaceCrestSvg className="vg-crest-svg" />
                    <h2 className="vg-closing-script">Terima Kasih</h2>
                    <p className="vg-closing-text">{footerText}</p>

                    <div className="vg-closing-sig">
                      <span className="vg-closing-family-lbl">{sekeluarga}</span>
                      <h3 className="vg-closing-couple">{coupleDisplay}</h3>
                      <div className="vg-closing-date">{dateCode}</div>
                      <p className="vg-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </p>
                      {alamatKeluarga && <p className="vg-closing-addr">{alamatKeluarga}</p>}
                    </div>
                  </div>

                  {/* Grand Living Closing Palace Proscenium Stage (Arch + Pilasters + Hall + Candelabras + Balustrade) */}
                  <div className="vg-closing-theater" data-vg-reveal="scale-in">
                    <div className="vg-closing-arch-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/versailles-gold/vg-arch-crown.png"
                        alt=""
                        aria-hidden="true"
                        className="vg-closing-arch-crown"
                      />
                    </div>

                    <div className="vg-closing-window">
                      <VersaillesGildedPillarSvg side="left" className="vg-closing-pillar is-left" />
                      <VersaillesGildedPillarSvg side="right" className="vg-closing-pillar is-right" />

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/versailles-gold/vg-hall-of-mirrors.jpg"
                        alt="Galerie des Glaces Versailles Gold"
                        className="vg-closing-bg-img"
                      />
                      <div className="vg-closing-window-scrim" />
                      <VersaillesChandelierPendantSvg className="vg-closing-chandelier" />

                      <div className="vg-closing-trio" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/versailles-gold/vg-candelabra-left.png"
                          alt=""
                          className="vg-closing-candelabra is-left"
                        />
                        <VersaillesSunKingSealSvg
                          className="vg-closing-seal-svg"
                          monogram={monogram}
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/versailles-gold/vg-candelabra-right.png"
                          alt=""
                          className="vg-closing-candelabra is-right"
                        />
                      </div>
                    </div>

                    <div className="vg-closing-balustrade">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/versailles-gold/vg-marble-balustrade.jpg"
                        alt=""
                        aria-hidden="true"
                        className="vg-closing-balustrade-img"
                      />
                    </div>
                  </div>

                  {/* Closing Poetic Quote & Back Button */}
                  <div className="vg-closing-proverb" data-vg-reveal="fade-up">
                    <VersaillesSunKingSealSvg className="vg-proverb-seal" monogram={monogram} />
                    <p>
                      &ldquo;Sous les lustres d&apos;or — que notre amour brille pour
                      l&apos;éternité.&rdquo;
                    </p>
                    <button
                      type="button"
                      className="vg-btn-outline"
                      onClick={() => handleGoSection(2)}
                    >
                      ← Kembali ke Acara &amp; Kisah
                    </button>
                  </div>
                </footer>
              </div>
            )}
          </div>

          {/* STICKY OPAQUE 2-TAB BOTTOM NAVIGATION (NO BACK-TO-COVER, NO BACKDROP-FILTER OVER CANVAS) */}
          <nav className="vg-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              className={`vg-nav-btn${effectiveSection === 2 ? " is-active" : ""}`}
              onClick={() => handleGoSection(2)}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              className={`vg-nav-btn${effectiveSection === 3 ? " is-active" : ""}`}
              onClick={() => handleGoSection(3)}
            >
              Amplop &amp; Ucapan
            </button>
          </nav>

          {/* FULL-SCREEN GALLERY LIGHTBOX */}
          {lightboxIdx !== null && galleryItems[lightboxIdx] && (
            <div
              className="vg-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label="Pratinjau foto galeri"
              onClick={() => setLightboxIdx(null)}
            >
              <div className="vg-lightbox-inner" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="vg-lightbox-close"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Tutup galeri"
                >
                  ✕
                </button>
                {galleryItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="vg-lightbox-nav is-prev"
                      onClick={() =>
                        setLightboxIdx(
                          (lightboxIdx - 1 + galleryItems.length) % galleryItems.length
                        )
                      }
                      aria-label="Foto sebelumnya"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="vg-lightbox-nav is-next"
                      onClick={() => setLightboxIdx((lightboxIdx + 1) % galleryItems.length)}
                      aria-label="Foto berikutnya"
                    >
                      ›
                    </button>
                  </>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={galleryItems[lightboxIdx].url}
                  alt={galleryItems[lightboxIdx].caption || "Galeri Pernikahan"}
                  className="vg-lightbox-img"
                />
                {galleryItems[lightboxIdx].caption && (
                  <p className="vg-lightbox-caption">{galleryItems[lightboxIdx].caption}</p>
                )}
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
