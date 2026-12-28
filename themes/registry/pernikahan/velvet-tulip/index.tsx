"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingTulipPetals } from "@/themes/shared/FallingTulipPetals";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  VelvetAkadIconSvg,
  VelvetBoiseriePillarSvg,
  VelvetChandelierSvg,
  VelvetCornerBoiserieSvg,
  VelvetReceptionIconSvg,
  VelvetSalonCrestSvg,
  VelvetTulipDividerSvg,
  VelvetTulipSealSvg,
} from "./VelvetTulipOrnamentsSvg";
import { VelvetTulipSalonOverlay } from "./VelvetTulipSalonOverlay";
import "./velvet-tulip.css";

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
    title: "Awal Pertemuan",
    desc: "Sebuah perjumpaan hangat di antara nuansa bunga dan percakapan tulus yang perlahan menumbuhkan rasa nyaman.",
    img: "/images/velvet-tulip/vt-paris-salon.jpg",
  },
  {
    time: "2022",
    title: "Merangkai Cerita",
    desc: "Setiap musim kami jalani dengan saling menjaga, berbagi doa, dan menguatkan komitmen bersama keluarga tercinta.",
    img: "/images/velvet-tulip/vt-courtyard-terrace.jpg",
  },
  {
    time: "2025",
    title: "Khithbah & Lamaran",
    desc: "Di hadapan kedua orang tua dan keluarga besar, kami memohon doa restu untuk melangkah menuju ikatan suci pernikahan.",
    img: "/images/velvet-tulip/vt-tulip-orangery.jpg",
  },
  {
    time: "2026",
    title: "Hari Pernikahan",
    desc: "Dengan memohon rahmat dan ridho Allah SWT, kami merayakan penyatuan dua hati dalam ikatan kasih yang abadi.",
    img: "/images/velvet-tulip/vt-tulip-meadow.jpg",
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
    url: "/images/velvet-tulip/vt-paris-salon.jpg",
    caption: "Salon Haussmann Paris & Lengkungan Tulip Pagi",
  },
  {
    url: "/images/velvet-tulip/vt-tulip-orangery.jpg",
    caption: "Paviliun Orangerie & Hamparan Taman Tulip Fajar",
  },
  {
    url: "/images/velvet-tulip/vt-courtyard-terrace.jpg",
    caption: "Teras Balkon Paris & Pintu Kaca Sutra Blush",
  },
  {
    url: "/images/velvet-tulip/vt-tulip-meadow.jpg",
    caption: "Kebun Tulip Beludru & Rotunda Batu Klasik",
  },
  {
    url: "/images/velvet-tulip/vt-linen-ledge.jpg",
    caption: "Detail Tulip Dusty-Pink & Pita Sutra Beludru",
  },
  {
    url: "/images/velvet-tulip-editorial-cover.jpg",
    caption: "Kemewahan Lembut Atelier Tulipe Paris",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#FBF8F1", "#DFB4BC", "#844351", "#C2A064", "#738B67"];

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

  const judulSampul = dj.judul_sampul || "THE WEDDING OF";
  const akadJam = formatEventTime(dj.akad_jam || data?.jam, "Pukul 09.00 WIB");
  const akadLokasi =
    dj.akad_lokasi || data?.lokasi || "Atelier Tulipe Salon & Orangerie, Jakarta";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 11.00 WIB");
  const resepsiLokasi =
    dj.resepsi_lokasi || data?.lokasi || "Le Salon de Velours Ballroom, Jakarta";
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
        : "Putra pertama dari Bapak Hendra Wijaya & Ibu Ratna Dewi";
  const brideParents =
    orangBerbahagiaList[1]?.nama
      ? `Putri dari pasangan ${orangBerbahagiaList[1].nama}`
      : "Putri kedua dari Bapak Suryadi Pratama & Ibu Larasati";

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
    dj.dresscode_note || "Warm Ivory, Dusty Pink, Velvet Mauve, Champagne Gold & Sage";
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
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Parisian Velvet Tulip Waltz";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "",
  });
  const coverHeroSrc = resolvedCoverPhoto.src || "/images/velvet-tulip/vt-paris-salon.jpg";
  const isCustomCoverPhoto = Boolean(resolvedCoverPhoto.src);

  // Living Salon Opening & 2-Section State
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

  // Top Velvet Rose & Champagne Progress Bar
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
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-vt-reveal]"));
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
        "theme-velvet-tulip",
        previewMode ? "is-preview" : "",
        effectiveShowCover ? "is-cover-view" : "is-content-view",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* 60 FPS Falling Velvet Tulip Petals Canvas */}
      <FallingTulipPetals burstKey={burstKey} />

      {/* Background Music Player */}
      {musikUrl && showMusik && !previewMode && (isOpen || openingActive) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* 4-Stage Full-Bleed Living Salon Opening Overlay */}
      <VelvetTulipSalonOverlay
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
          COVER: 1-SCREEN (100dvh) LIVING PARISIAN SALON STAGE
         ===================================================================== */}
      {effectiveShowCover ? (
        <section className={`vt-cover-viewport${isOpening ? " is-opening" : ""}`}>
          <div className="vt-cover-frame">
            {/* Layer 1: Sunlit Parisian Haussmann Bridal Salon World */}
            <div className="vt-cover-world">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverHeroSrc}
                alt=""
                className={`vt-cover-world-img${isCustomCoverPhoto ? " is-custom-photo" : ""}`}
              />
              <div className="vt-cover-world-scrim" />
              <div className="vt-cover-sun-aura" />
            </div>

            {/* Layer 2: Cream & Champagne Boiserie Flanking Pilasters */}
            <VelvetBoiseriePillarSvg side="left" className="vt-cover-pillar is-left" />
            <VelvetBoiseriePillarSvg side="right" className="vt-cover-pillar is-right" />

            {/* Layer 3: Boiserie Tulip Arch Crown + Hanging Crystal Chandelier */}
            <div className="vt-cover-arch-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/velvet-tulip/vt-salon-arch.png"
                alt=""
                className="vt-cover-arch-img"
              />
              <VelvetChandelierSvg className="vt-cover-chandelier-svg" />
            </div>

            {/* Layer 4: Twin Living Fluted Limestone Tulip Urns */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/velvet-tulip/vt-tulip-urn-left.png"
              alt=""
              className="vt-cover-urn is-left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/velvet-tulip/vt-tulip-urn-right.png"
              alt=""
              className="vt-cover-urn is-right"
            />

            {/* Layer 5: Grounded Foreground Cream Limestone & Tulip Balustrade */}
            <div className="vt-cover-ledge">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/velvet-tulip/vt-linen-ledge.jpg"
                alt=""
                className="vt-cover-ledge-img"
              />
            </div>

            {/* Layer 6: Centered Warm Ivory Cotton & Dusty-Rose Couture Plaque */}
            <div className="vt-cover-content">
              <div className="vt-cover-plaque">
                <VelvetCornerBoiserieSvg corner="tl" className="vt-corner-svg is-tl" />
                <VelvetCornerBoiserieSvg corner="tr" className="vt-corner-svg is-tr" />
                <VelvetCornerBoiserieSvg corner="bl" className="vt-corner-svg is-bl" />
                <VelvetCornerBoiserieSvg corner="br" className="vt-corner-svg is-br" />

                <div className="vt-cover-seal-badge">
                  <VelvetTulipSealSvg className="vt-cover-seal-svg" monogram={monogram} />
                </div>

                <p className="vt-cover-kicker">{judulSampul}</p>
                <h1 className="vt-cover-couple">{coupleDisplay}</h1>
                <p className="vt-cover-date">{fullDateLabel}</p>

                {/* Consistent Twin-Column Schedule Strip */}
                <div className="vt-cover-sched">
                  <div className="vt-cover-sched-col">
                    <span className="vt-cover-sched-lbl">AKAD NIKAH</span>
                    <span className="vt-cover-sched-time">{akadJam}</span>
                  </div>
                  <span className="vt-cover-sched-sep" aria-hidden="true" />
                  <div className="vt-cover-sched-col">
                    <span className="vt-cover-sched-lbl">RESEPSI</span>
                    <span className="vt-cover-sched-time">{resepsiJam}</span>
                  </div>
                </div>

                <div className="vt-cover-guest-box">
                  <span className="vt-cover-guest-lbl">Kepada Yth. Bapak/Ibu/Saudara/i</span>
                  <strong className="vt-cover-guest-name">{guestName}</strong>
                </div>

                <button
                  type="button"
                  className="vt-open-btn"
                  onClick={handleOpenDoors}
                  disabled={isOpening}
                >
                  <span className="vt-open-btn-icon" aria-hidden="true">❀</span>
                  <span>Buka Undangan</span>
                  <span className="vt-open-btn-icon" aria-hidden="true">❀</span>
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
        <main className="vt-main-shell" ref={mainRef}>
          {/* Top Velvet Mauve & Champagne Progress Bar */}
          {!previewMode && (
            <div className="vt-progress-track" aria-hidden="true">
              <div className="vt-progress-fill" ref={progressBarRef} />
            </div>
          )}

          <div className="vt-folio-column">
            {effectiveSection === 2 ? (
              /* =============================================================
                 SECTION 1: ACARA & KISAH
                 ============================================================= */
              <div className="vt-section-stack" key="sec-acara">
                {/* 1. GRAND LIVING TULIP ORANGERIE HERO STAGE */}
                <section className="vt-hero-stage" data-vt-reveal="fade-up">
                  <div className="vt-hero-vista">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/velvet-tulip/vt-tulip-orangery.jpg"
                      alt="Paviliun Orangerie & Taman Tulip Paris"
                      className="vt-hero-vista-img"
                    />
                    <div className="vt-hero-vista-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/velvet-tulip/vt-salon-arch.png"
                      alt=""
                      className="vt-hero-arch-img"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/velvet-tulip/vt-tulip-urn-left.png"
                      alt=""
                      className="vt-hero-urn is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/velvet-tulip/vt-tulip-urn-right.png"
                      alt=""
                      className="vt-hero-urn is-right"
                    />
                  </div>

                  <div className="vt-hero-body">
                    <VelvetSalonCrestSvg className="vt-crest-svg" />
                    <span className="vt-eyebrow">{judulSampul}</span>
                    <h2 className="vt-hero-couple">{coupleDisplay}</h2>
                    <div className="vt-hero-date-pill">{dateCode}</div>
                    <p className="vt-hero-subdate">{fullDateLabel}</p>

                    {showCountdown && (
                      <div className="vt-countdown-grid" aria-label="Hitung mundur acara">
                        {[
                          { val: countdown.days, lbl: "Hari" },
                          { val: countdown.hours, lbl: "Jam" },
                          { val: countdown.minutes, lbl: "Menit" },
                          { val: countdown.seconds, lbl: "Detik" },
                        ].map((item) => (
                          <div className="vt-cd-box" key={item.lbl}>
                            <span className="vt-cd-num">
                              {String(item.val).padStart(2, "0")}
                            </span>
                            <span className="vt-cd-lbl">{item.lbl}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                {/* 2. SALAM PEMBUKA & AYAT SUCI */}
                <section className="vt-ivory-card vt-quote-card" data-vt-reveal="fade-up">
                  <VelvetCornerBoiserieSvg corner="tl" className="vt-corner-svg is-tl" />
                  <VelvetCornerBoiserieSvg corner="tr" className="vt-corner-svg is-tr" />
                  <VelvetCornerBoiserieSvg corner="bl" className="vt-corner-svg is-bl" />
                  <VelvetCornerBoiserieSvg corner="br" className="vt-corner-svg is-br" />

                  <p className="vt-salam-arabic">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</p>
                  <p className="vt-salam-latin">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                  <VelvetTulipDividerSvg className="vt-divider-svg" />
                  <blockquote className="vt-verse-quote">
                    &ldquo;Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan
                    untukmu pasangan-pasangan dari jenismu sendiri, supaya kamu cenderung dan
                    merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan
                    sayang.&rdquo;
                  </blockquote>
                  <p className="vt-verse-source">— QS. Ar-Rum : 21 —</p>
                </section>

                {/* 3. MEMPELAI BERBAHAGIA */}
                <section className="vt-ivory-card" data-vt-reveal="fade-up">
                  <VelvetCornerBoiserieSvg corner="tl" className="vt-corner-svg is-tl" />
                  <VelvetCornerBoiserieSvg corner="tr" className="vt-corner-svg is-tr" />
                  <VelvetCornerBoiserieSvg corner="bl" className="vt-corner-svg is-bl" />
                  <VelvetCornerBoiserieSvg corner="br" className="vt-corner-svg is-br" />

                  <div className="vt-sec-head">
                    <span className="vt-eyebrow">MEMPELAI BERBAHAGIA</span>
                    <h3 className="vt-sec-title">Pasangan Pengantin</h3>
                    <VelvetTulipDividerSvg className="vt-divider-svg" />
                  </div>

                  <div className="vt-couple-stack">
                    {/* Mempelai Pria */}
                    <article className="vt-person-card" data-vt-reveal="slide-left">
                      <div className="vt-portrait-frame">
                        {fotoPria ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={fotoPria} alt={coupleParts.first} className="vt-portrait-img" />
                        ) : (
                          <div className="vt-portrait-monogram">
                            <VelvetTulipSealSvg
                              className="vt-portrait-seal-svg"
                              monogram={firstInitial}
                            />
                          </div>
                        )}
                      </div>
                      <span className="vt-person-role">Mempelai Pria</span>
                      <h4 className="vt-person-name">{coupleParts.first}</h4>
                      <p className="vt-person-parents">{groomParents}</p>
                    </article>

                    <div className="vt-couple-amp" aria-hidden="true">
                      <span>&amp;</span>
                    </div>

                    {/* Mempelai Wanita */}
                    <article className="vt-person-card" data-vt-reveal="slide-right">
                      <div className="vt-portrait-frame">
                        {fotoWanita ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={fotoWanita}
                            alt={coupleParts.second}
                            className="vt-portrait-img"
                          />
                        ) : (
                          <div className="vt-portrait-monogram">
                            <VelvetTulipSealSvg
                              className="vt-portrait-seal-svg"
                              monogram={secondInitial}
                            />
                          </div>
                        )}
                      </div>
                      <span className="vt-person-role">Mempelai Wanita</span>
                      <h4 className="vt-person-name">{coupleParts.second}</h4>
                      <p className="vt-person-parents">{brideParents}</p>
                    </article>
                  </div>
                </section>

                {/* 4. SCENIC INTERLUDE: PARISIAN COURTYARD TERRACE + RANGKAIAN ACARA */}
                <section className="vt-ivory-card vt-events-card" data-vt-reveal="fade-up">
                  <VelvetCornerBoiserieSvg corner="tl" className="vt-corner-svg is-tl" />
                  <VelvetCornerBoiserieSvg corner="tr" className="vt-corner-svg is-tr" />
                  <VelvetCornerBoiserieSvg corner="bl" className="vt-corner-svg is-bl" />
                  <VelvetCornerBoiserieSvg corner="br" className="vt-corner-svg is-br" />

                  <div className="vt-scenic-banner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/velvet-tulip/vt-courtyard-terrace.jpg"
                      alt="Teras Balkon Salon Paris"
                      className="vt-scenic-banner-img"
                    />
                    <div className="vt-scenic-banner-fade" />
                  </div>

                  <div className="vt-sec-head">
                    <span className="vt-eyebrow">RANGKAIAN ACARA</span>
                    <h3 className="vt-sec-title">Jadwal &amp; Lokasi</h3>
                    <p className="vt-sec-sub">{fullDateLabel}</p>
                    <VelvetTulipDividerSvg className="vt-divider-svg" />
                  </div>

                  <div className="vt-events-grid">
                    <div className="vt-event-box" data-vt-reveal="slide-left">
                      <div className="vt-event-icon-ring">
                        <VelvetAkadIconSvg className="vt-event-icon-svg" />
                      </div>
                      <h4 className="vt-event-title">Akad Nikah</h4>
                      <p className="vt-event-date">{fullDateLabel}</p>
                      <p className="vt-event-time">{akadJam}</p>
                      <p className="vt-event-loc">{akadLokasi}</p>
                    </div>

                    <div className="vt-event-box" data-vt-reveal="slide-right">
                      <div className="vt-event-icon-ring">
                        <VelvetReceptionIconSvg className="vt-event-icon-svg" />
                      </div>
                      <h4 className="vt-event-title">Resepsi Pernikahan</h4>
                      <p className="vt-event-date">{fullDateLabel}</p>
                      <p className="vt-event-time">{resepsiJam}</p>
                      <p className="vt-event-loc">{resepsiLokasi}</p>
                    </div>
                  </div>

                  <div className="vt-event-actions">
                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="vt-btn-velvet"
                    >
                      Simpan ke Kalender
                    </a>
                    {showMaps && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="vt-btn-outline"
                      >
                        Buka Google Maps
                      </a>
                    )}
                  </div>

                  {/* Couture Dress Code Palette */}
                  <div className="vt-dresscode-box" data-vt-reveal="fade-up">
                    <span className="vt-eyebrow">DRESS CODE</span>
                    <p className="vt-dresscode-note">{dresscodeNote}</p>
                    <div className="vt-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="vt-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                </section>

                {/* 5. KISAH CINTA */}
                {timelineItems.length > 0 && (
                  <section className="vt-ivory-card" data-vt-reveal="fade-up">
                    <VelvetCornerBoiserieSvg corner="tl" className="vt-corner-svg is-tl" />
                    <VelvetCornerBoiserieSvg corner="tr" className="vt-corner-svg is-tr" />
                    <VelvetCornerBoiserieSvg corner="bl" className="vt-corner-svg is-bl" />
                    <VelvetCornerBoiserieSvg corner="br" className="vt-corner-svg is-br" />

                    <div className="vt-sec-head">
                      <span className="vt-eyebrow">NOTRE HISTOIRE</span>
                      <h3 className="vt-sec-title">Kisah Cinta Kami</h3>
                      <VelvetTulipDividerSvg className="vt-divider-svg" />
                    </div>

                    <div className="vt-timeline-list">
                      {timelineItems.map((item, idx) => (
                        <article
                          key={`${item.title}-${idx}`}
                          className="vt-story-card"
                          data-vt-reveal={idx % 2 === 0 ? "slide-left" : "slide-right"}
                        >
                          {item.img && (
                            <div className="vt-story-media">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={item.img} alt={item.title} className="vt-story-img" />
                              <div className="vt-story-media-fade" />
                            </div>
                          )}
                          <div className="vt-story-body">
                            {item.time && <span className="vt-story-year">{item.time}</span>}
                            <h4 className="vt-story-title">{item.title}</h4>
                            <p className="vt-story-desc">{item.desc}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* 6. GALERI POTRET + LIGHTBOX */}
                {showGaleri && galleryItems.length > 0 && (
                  <section className="vt-ivory-card" data-vt-reveal="fade-up">
                    <VelvetCornerBoiserieSvg corner="tl" className="vt-corner-svg is-tl" />
                    <VelvetCornerBoiserieSvg corner="tr" className="vt-corner-svg is-tr" />
                    <VelvetCornerBoiserieSvg corner="bl" className="vt-corner-svg is-bl" />
                    <VelvetCornerBoiserieSvg corner="br" className="vt-corner-svg is-br" />

                    <div className="vt-sec-head">
                      <span className="vt-eyebrow">GALERIE COUTURE</span>
                      <h3 className="vt-sec-title">Galeri Momen</h3>
                      <VelvetTulipDividerSvg className="vt-divider-svg" />
                    </div>

                    <div className="vt-gallery-grid">
                      {galleryItems.map((item, idx) => (
                        <button
                          key={`${item.url}-${idx}`}
                          type="button"
                          className={`vt-gallery-tile${idx === 0 ? " is-featured" : ""}`}
                          onClick={() => setLightboxIdx(idx)}
                          data-vt-reveal="scale-in"
                          aria-label={item.caption || `Buka foto galeri ${idx + 1}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.url}
                            alt={item.caption || `Galeri ${idx + 1}`}
                            className="vt-gallery-img"
                            loading="lazy"
                          />
                          <div className="vt-gallery-overlay">
                            <span className="vt-gallery-cap">
                              {item.caption || `Momen ${idx + 1}`}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* 7. NEXT SECTION BRIDGE */}
                <div className="vt-next-bridge" data-vt-reveal="fade-up">
                  <button
                    type="button"
                    className="vt-btn-velvet is-wide"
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
              <div className="vt-section-stack" key="sec-amplop">
                {/* 1. TURUT MENGUNDANG (TAMU KEHORMATAN — PALING ATAS DI SECTION 2) */}
                {turutMengundangList.length > 0 && (
                  <section
                    className="vt-ivory-card vt-turut-section"
                    data-vt-reveal="fade-up"
                    aria-label="Turut Mengundang"
                  >
                    <div className="vt-sec-head">
                      <span className="vt-eyebrow">TAMU KEHORMATAN</span>
                      <h3 className="vt-sec-title">Turut Mengundang</h3>
                      <VelvetTulipDividerSvg className="vt-divider-svg" />
                    </div>
                    <div className="vt-turut-box">
                      <ul className="vt-turut-list">
                        {turutMengundangList.map((item, idx) => (
                          <li key={`${item}-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </section>
                )}

                {/* 2. CONSISTENT GRATITUDE WELCOME CARD + TULIP MEADOW STAGE */}
                <section className="vt-ivory-card vt-gratitude-card" data-vt-reveal="fade-up">
                  <VelvetCornerBoiserieSvg corner="tl" className="vt-corner-svg is-tl" />
                  <VelvetCornerBoiserieSvg corner="tr" className="vt-corner-svg is-tr" />
                  <VelvetCornerBoiserieSvg corner="bl" className="vt-corner-svg is-bl" />
                  <VelvetCornerBoiserieSvg corner="br" className="vt-corner-svg is-br" />

                  <div className="vt-gratitude-stage">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/velvet-tulip/vt-tulip-meadow.jpg"
                      alt="Kebun Tulip Beludru & Rotunda"
                      className="vt-gratitude-bg-img"
                    />
                    <div className="vt-gratitude-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/velvet-tulip/vt-tulip-urn-left.png"
                      alt=""
                      className="vt-gratitude-urn is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/velvet-tulip/vt-tulip-urn-right.png"
                      alt=""
                      className="vt-gratitude-urn is-right"
                    />
                    <div className="vt-gratitude-seal">
                      <VelvetTulipSealSvg className="vt-gratitude-seal-svg" monogram={monogram} />
                    </div>
                  </div>

                  <div className="vt-gratitude-copy">
                    <span className="vt-eyebrow">DOA RESTU &amp; KEHADIRAN</span>
                    <p className="vt-gratitude-quote">
                      &ldquo;Merupakan kehormatan &amp; kebahagiaan bagi kami apabila
                      Bapak/Ibu/Saudara/i berkenan hadir memberikan doa restu.&rdquo;
                    </p>
                    <VelvetTulipDividerSvg className="vt-divider-svg" />
                  </div>
                </section>

                {/* 2. AMPLOP DIGITAL */}
                {showAmplop && (
                  <section className="vt-ivory-card" data-vt-reveal="fade-up">
                    <VelvetCornerBoiserieSvg corner="tl" className="vt-corner-svg is-tl" />
                    <VelvetCornerBoiserieSvg corner="tr" className="vt-corner-svg is-tr" />
                    <VelvetCornerBoiserieSvg corner="bl" className="vt-corner-svg is-bl" />
                    <VelvetCornerBoiserieSvg corner="br" className="vt-corner-svg is-br" />

                    <div className="vt-sec-head">
                      <span className="vt-eyebrow">TANDA KASIH</span>
                      <h3 className="vt-sec-title">Amplop Digital</h3>
                      <p className="vt-sec-sub">
                        Doa restu Anda merupakan karunia terindah bagi kami. Namun apabila
                        berkenan memberikan tanda kasih, dapat disalurkan melalui rekening berikut:
                      </p>
                      <VelvetTulipDividerSvg className="vt-divider-svg" />
                    </div>

                    <div className="vt-accounts-list">
                      {accounts.map((acc, idx) => {
                        const accKey = acc.id || `${acc.label}-${idx}`;
                        const isCopied = copiedId === accKey;
                        return (
                          <div className="vt-account-card" key={accKey} data-vt-reveal="scale-in">
                            <div className="vt-account-top">
                              <span className="vt-account-bank">{acc.label}</span>
                              <span className="vt-account-chip">
                                {acc.type === "wallet" ? "E-WALLET" : "TRANSFER BANK"}
                              </span>
                            </div>
                            <div className="vt-account-number">{acc.no}</div>
                            <div className="vt-account-bottom">
                              <span className="vt-account-holder">a.n. {acc.name}</span>
                              <button
                                type="button"
                                className={`vt-copy-btn${isCopied ? " is-copied" : ""}`}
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
                  <section className="vt-ivory-card" data-vt-reveal="fade-up">
                    <VelvetCornerBoiserieSvg corner="tl" className="vt-corner-svg is-tl" />
                    <VelvetCornerBoiserieSvg corner="tr" className="vt-corner-svg is-tr" />
                    <VelvetCornerBoiserieSvg corner="bl" className="vt-corner-svg is-bl" />
                    <VelvetCornerBoiserieSvg corner="br" className="vt-corner-svg is-br" />

                    <div className="vt-sec-head">
                      <span className="vt-eyebrow">RESERVASI &amp; DOA</span>
                      <h3 className="vt-sec-title">RSVP &amp; Doa Restu</h3>
                      <p className="vt-sec-sub">
                        Konfirmasikan kehadiran Bapak/Ibu/Saudara/i beserta doa terbaik untuk kedua
                        mempelai.
                      </p>
                      <VelvetTulipDividerSvg className="vt-divider-svg" />
                    </div>

                    <form className="vt-rsvp-form" onSubmit={handleRsvpSubmit}>
                      <div className="vt-field">
                        <label htmlFor="vt-rsvp-nama" className="vt-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="vt-rsvp-nama"
                          type="text"
                          className="vt-input"
                          placeholder="Tuliskan nama Anda"
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          required
                        />
                      </div>

                      <div className="vt-field">
                        <span className="vt-label">Konfirmasi Kehadiran</span>
                        <div className="vt-status-row">
                          {[
                            { key: "hadir" as const, label: "Hadir" },
                            { key: "tidak" as const, label: "Tidak Hadir" },
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              type="button"
                              className={`vt-status-btn${rsvpStatus === opt.key ? " is-active" : ""}`}
                              onClick={() => setRsvpStatus(opt.key)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {rsvpStatus === "hadir" && (
                        <div className="vt-field">
                          <label htmlFor="vt-rsvp-jumlah" className="vt-label">
                            Jumlah Tamu
                          </label>
                          <select
                            id="vt-rsvp-jumlah"
                            className="vt-input"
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

                      <div className="vt-field">
                        <label htmlFor="vt-rsvp-ucapan" className="vt-label">
                          Ucapan &amp; Doa Restu
                        </label>
                        <textarea
                          id="vt-rsvp-ucapan"
                          className="vt-textarea"
                          rows={4}
                          placeholder="Tuliskan ucapan selamat & doa terbaik untuk mempelai..."
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                        />
                      </div>

                      {rsvpError && <p className="vt-form-msg is-error">{rsvpError}</p>}
                      {rsvpSuccess && <p className="vt-form-msg is-success">{rsvpSuccess}</p>}

                      <button
                        type="submit"
                        className="vt-btn-velvet is-wide"
                        disabled={rsvpLoading}
                      >
                        {rsvpLoading ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi & Doa"}
                      </button>
                    </form>
                  </section>
                )}

                {/* 5. TERIMA KASIH -> KAMI YANG BERBAHAGIA -> GRAND CLOSING STAGE */}
                <footer className="vt-closing-footer" data-vt-reveal="fade-up" aria-label="Terima Kasih">
                  <div className="vt-ivory-card vt-closing-text-card">
                    <VelvetCornerBoiserieSvg corner="tl" className="vt-corner-svg is-tl" />
                    <VelvetCornerBoiserieSvg corner="tr" className="vt-corner-svg is-tr" />
                    <VelvetCornerBoiserieSvg corner="bl" className="vt-corner-svg is-bl" />
                    <VelvetCornerBoiserieSvg corner="br" className="vt-corner-svg is-br" />

                    <VelvetSalonCrestSvg className="vt-crest-svg" />
                    <h2 className="vt-closing-script">Terima Kasih</h2>
                    <p className="vt-closing-text">{footerText}</p>

                    <div className="vt-closing-sig">
                      <span className="vt-closing-family-lbl">{sekeluarga}</span>
                      <h3 className="vt-closing-couple">{coupleDisplay}</h3>
                      <div className="vt-closing-date">{dateCode}</div>
                      <p className="vt-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </p>
                      {alamatKeluarga && <p className="vt-closing-addr">{alamatKeluarga}</p>}
                    </div>
                  </div>

                  {/* Grand Living Closing Parisian Salon Proscenium Stage */}
                  <div className="vt-closing-theater" data-vt-reveal="scale-in">
                    <div className="vt-closing-arch-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/velvet-tulip/vt-salon-arch.png"
                        alt=""
                        aria-hidden="true"
                        className="vt-closing-arch-crown"
                      />
                    </div>

                    <div className="vt-closing-window">
                      <VelvetBoiseriePillarSvg side="left" className="vt-closing-pillar is-left" />
                      <VelvetBoiseriePillarSvg side="right" className="vt-closing-pillar is-right" />

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/velvet-tulip/vt-paris-salon.jpg"
                        alt="Salon Haussmann Velvet Tulip"
                        className="vt-closing-bg-img"
                      />
                      <div className="vt-closing-window-scrim" />
                      <VelvetChandelierSvg className="vt-closing-chandelier" />

                      <div className="vt-closing-trio" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/velvet-tulip/vt-tulip-urn-left.png"
                          alt=""
                          className="vt-closing-urn is-left"
                        />
                        <VelvetTulipSealSvg
                          className="vt-closing-seal-svg"
                          monogram={monogram}
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/velvet-tulip/vt-tulip-urn-right.png"
                          alt=""
                          className="vt-closing-urn is-right"
                        />
                      </div>
                    </div>

                    <div className="vt-closing-ledge">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/velvet-tulip/vt-linen-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="vt-closing-ledge-img"
                      />
                    </div>
                  </div>

                  {/* Closing Parisian Proverb & Back Button */}
                  <div className="vt-closing-proverb" data-vt-reveal="fade-up">
                    <VelvetTulipSealSvg className="vt-proverb-seal" monogram={monogram} />
                    <p>
                      &ldquo;Comme une tulipe en velours — notre amour fleurit avec douceur et
                      grâce.&rdquo;
                    </p>
                    <button
                      type="button"
                      className="vt-btn-outline"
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
          <nav className="vt-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              className={`vt-nav-btn${effectiveSection === 2 ? " is-active" : ""}`}
              onClick={() => handleGoSection(2)}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              className={`vt-nav-btn${effectiveSection === 3 ? " is-active" : ""}`}
              onClick={() => handleGoSection(3)}
            >
              Amplop &amp; Ucapan
            </button>
          </nav>

          {/* FULL-SCREEN GALLERY LIGHTBOX */}
          {lightboxIdx !== null && galleryItems[lightboxIdx] && (
            <div
              className="vt-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label="Pratinjau foto galeri"
              onClick={() => setLightboxIdx(null)}
            >
              <div className="vt-lightbox-inner" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="vt-lightbox-close"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Tutup galeri"
                >
                  ✕
                </button>
                {galleryItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="vt-lightbox-nav is-prev"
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
                      className="vt-lightbox-nav is-next"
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
                  className="vt-lightbox-img"
                />
                {galleryItems[lightboxIdx].caption && (
                  <p className="vt-lightbox-caption">{galleryItems[lightboxIdx].caption}</p>
                )}
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
