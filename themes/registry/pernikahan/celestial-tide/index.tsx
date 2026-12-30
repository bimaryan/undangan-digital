"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingCelestialTide } from "@/themes/shared/FallingCelestialTide";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  CelestialAkadIconSvg,
  CelestialAstrolabeSealSvg,
  CelestialCompassDividerSvg,
  CelestialCornerSvg,
  CelestialLanternPendantSvg,
  CelestialObservatoryCrestSvg,
  CelestialObservatoryPillarSvg,
  CelestialResepsiIconSvg,
} from "./CelestialOrnamentsSvg";
import { CelestialTideOverlay } from "./CelestialTideOverlay";
import "./celestial-tide.css";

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
    title: "Di Bawah Bintang Pertama",
    desc: "Takdir mempertemukan dua jiwa yang tenang, bagai rasi bintang yang menuntun arah pulang melintasi malam.",
    img: "/images/celestial-tide/ct-moonlit-pavilion.jpg",
  },
  {
    time: "2022",
    title: "Berlayar Bersama",
    desc: "Setiap pasang surut kami lalui dalam doa, kepercayaan, serta hangatnya dukungan kedua keluarga tercinta.",
    img: "/images/celestial-tide/ct-starlight-terrace.jpg",
  },
  {
    time: "2025",
    title: "Ikatan Lamaran",
    desc: "Di hadapan kedua orang tua dan keluarga besar, kami mengikat janji setia untuk melangkah menuju pernikahan.",
    img: "/images/celestial-tide/ct-cliffside-observatory.jpg",
  },
  {
    time: "2026",
    title: "Hari Pernikahan",
    desc: "Dengan memohon rahmat dan ridho Allah SWT, kami merayakan penyatuan dua hati dalam ikatan suci yang abadi.",
    img: "/images/celestial-tide/ct-moonlit-cove.jpg",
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
    url: "/images/celestial-tide/ct-moonlit-pavilion.jpg",
    caption: "Paviliun Samudra di Bawah Bulan Sabit & Bintang",
  },
  {
    url: "/images/celestial-tide/ct-cliffside-observatory.jpg",
    caption: "Istana Tebing Samudra & Kubah Observatorium Malam",
  },
  {
    url: "/images/celestial-tide/ct-starlight-terrace.jpg",
    caption: "Teras Marmer Infinity & Pantulan Cahaya Bintang",
  },
  {
    url: "/images/celestial-tide/ct-moonlit-cove.jpg",
    caption: "Rotunda Teluk Bulan & Lentera Tepi Laut",
  },
  {
    url: "/images/celestial-tide/ct-marble-ledge.jpg",
    caption: "Detail Marmer Biru Malam, Kompas Emas & Mutiara",
  },
  {
    url: "/images/celestial-tide-editorial-cover.jpg",
    caption: "Kemegahan Malam Berbintang Celestial Tide",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#13263E", "#D8B262", "#F6F1E6", "#5F82AD", "#FAF9F5"];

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

export default function CelestialTideTheme({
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
    dj.akad_lokasi || data?.lokasi || "Celestial Seaside Pavilion, Bali";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 11.00 WIB");
  const resepsiLokasi =
    dj.resepsi_lokasi || data?.lokasi || "Starlight Ocean Terrace, Bali";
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
        : "Putra pertama dari Bapak Hendra Wijaya & Ibu Kartika";
  const brideParents =
    orangBerbahagiaList[1]?.nama
      ? `Putri dari pasangan ${orangBerbahagiaList[1].nama}`
      : "Putri kedua dari Bapak Pratama Putra & Ibu Maharani";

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
    dj.dresscode_note || "Midnight Navy, Celestial Gold, Dusty Blue & Pearl Ivory";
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
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Moonlit Celestial Nocturne";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "",
  });
  const coverHeroSrc = resolvedCoverPhoto.src || "/images/celestial-tide/ct-moonlit-pavilion.jpg";
  const isCustomCoverPhoto = Boolean(resolvedCoverPhoto.src);

  // Living Observatory Opening & 2-Section State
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

  // Top Celestial Gold Progress Bar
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
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-ct-reveal]"));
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
        "theme-celestial-tide",
        previewMode ? "is-preview" : "",
        effectiveShowCover ? "is-cover-view" : "is-content-view",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* 60 FPS Starlight & Pearl Dust Particles Canvas */}
      <FallingCelestialTide burstKey={burstKey} />

      {/* Background Music Player */}
      {musikUrl && showMusik && !previewMode && (isOpen || openingActive) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* 4-Stage Full-Bleed Living Observatory Opening Overlay */}
      <CelestialTideOverlay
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
          COVER: 1-SCREEN (100dvh) LIVING MOONLIT PAVILION STAGE
         ===================================================================== */}
      {effectiveShowCover ? (
        <section className={`ct-cover-viewport${isOpening ? " is-opening" : ""}`}>
          <div className="ct-cover-frame">
            {/* Layer 1: Living Moonlit Seaside Pavilion World */}
            <div className="ct-cover-world">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverHeroSrc}
                alt=""
                className={`ct-cover-world-img${isCustomCoverPhoto ? " is-custom-photo" : ""}`}
              />
              <div className="ct-cover-world-scrim" />
              <div className="ct-cover-moon-aura" />
            </div>

            {/* Layer 2: Midnight-Navy & Gold Observatory Flanking Pilasters */}
            <CelestialObservatoryPillarSvg side="left" className="ct-cover-pillar is-left" />
            <CelestialObservatoryPillarSvg side="right" className="ct-cover-pillar is-right" />

            {/* Layer 3: Astrolabe & Pearl Arch Crown + Hanging Brass Star-Lantern */}
            <div className="ct-cover-arch-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/celestial-tide/ct-astrolabe-arch.png"
                alt=""
                className="ct-cover-arch-img"
              />
              <CelestialLanternPendantSvg className="ct-cover-pendant-svg" />
            </div>

            {/* Layer 4: Twin Living Fluted Marble Lantern & Delphinium Pillars */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/celestial-tide/ct-lantern-pillar-left.png"
              alt=""
              className="ct-cover-lantern is-left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/celestial-tide/ct-lantern-pillar-right.png"
              alt=""
              className="ct-cover-lantern is-right"
            />

            {/* Layer 5: Grounded Foreground Midnight-Navy Marble Compass Ledge */}
            <div className="ct-cover-ledge">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/celestial-tide/ct-marble-ledge.jpg"
                alt=""
                className="ct-cover-ledge-img"
              />
            </div>

            {/* Layer 6: Centered Deep Midnight-Navy & Celestial Gold Plaque */}
            <div className="ct-cover-content">
              <div className="ct-cover-plaque">
                <CelestialCornerSvg corner="tl" className="ct-corner-svg is-tl" />
                <CelestialCornerSvg corner="tr" className="ct-corner-svg is-tr" />
                <CelestialCornerSvg corner="bl" className="ct-corner-svg is-bl" />
                <CelestialCornerSvg corner="br" className="ct-corner-svg is-br" />

                <div className="ct-cover-seal-badge">
                  <CelestialAstrolabeSealSvg className="ct-cover-seal-svg" monogram={monogram} />
                </div>

                <p className="ct-cover-kicker">{judulSampul}</p>
                <h1 className="ct-cover-couple">{coupleDisplay}</h1>
                <p className="ct-cover-date">{fullDateLabel}</p>

                {/* Consistent Twin-Column Schedule Strip */}
                <div className="ct-cover-sched">
                  <div className="ct-cover-sched-col">
                    <span className="ct-cover-sched-lbl">AKAD NIKAH</span>
                    <span className="ct-cover-sched-time">{akadJam}</span>
                  </div>
                  <span className="ct-cover-sched-sep" aria-hidden="true" />
                  <div className="ct-cover-sched-col">
                    <span className="ct-cover-sched-lbl">RESEPSI</span>
                    <span className="ct-cover-sched-time">{resepsiJam}</span>
                  </div>
                </div>

                <div className="ct-cover-guest-box">
                  <span className="ct-cover-guest-lbl">Kepada Yth. Bapak/Ibu/Saudara/i</span>
                  <strong className="ct-cover-guest-name">{guestName}</strong>
                </div>

                <button
                  type="button"
                  className="ct-open-btn"
                  onClick={handleOpenDoors}
                  disabled={isOpening}
                >
                  <span className="ct-open-btn-icon" aria-hidden="true">☽</span>
                  <span>Buka Undangan</span>
                  <span className="ct-open-btn-icon" aria-hidden="true">✦</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* ===================================================================
           MAIN INVITATION CONTENT — ONE CONTINUOUS SEAMLESS FOLIO SHEET
           Section 2 (index 2): Acara & Kisah
           Section 3 (index 3): Amplop & Ucapan
           =================================================================== */
        <main className="ct-main-shell" ref={mainRef}>
          {/* Top Celestial Gold Reading Progress Bar */}
          {!previewMode && (
            <div className="ct-progress-track" aria-hidden="true">
              <div className="ct-progress-fill" ref={progressBarRef} />
            </div>
          )}

          <div className="ct-folio-column">
            {effectiveSection === 2 ? (
              /* =============================================================
                 SECTION 1: ACARA & KISAH
                 ============================================================= */
              <div className="ct-section-stack" key="sec-acara">
                {/* 1. GRAND LIVING CLIFFSIDE OBSERVATORY HERO STAGE */}
                <section className="ct-hero-stage" data-ct-reveal="fade-up">
                  <div className="ct-hero-vista">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/celestial-tide/ct-cliffside-observatory.jpg"
                      alt="Istana Tebing Samudra & Kubah Observatorium"
                      className="ct-hero-vista-img"
                    />
                    <div className="ct-hero-vista-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/celestial-tide/ct-astrolabe-arch.png"
                      alt=""
                      className="ct-hero-arch-img"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/celestial-tide/ct-lantern-pillar-left.png"
                      alt=""
                      className="ct-hero-lantern is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/celestial-tide/ct-lantern-pillar-right.png"
                      alt=""
                      className="ct-hero-lantern is-right"
                    />
                  </div>

                  <div className="ct-hero-body">
                    <CelestialObservatoryCrestSvg className="ct-crest-svg" />
                    <span className="ct-eyebrow">{judulSampul}</span>
                    <h2 className="ct-hero-couple">{coupleDisplay}</h2>
                    <div className="ct-hero-date-pill">{dateCode}</div>
                    <p className="ct-hero-subdate">{fullDateLabel}</p>

                    {showCountdown && (
                      <div className="ct-countdown-grid" aria-label="Hitung mundur acara">
                        {[
                          { val: countdown.days, lbl: "Hari" },
                          { val: countdown.hours, lbl: "Jam" },
                          { val: countdown.minutes, lbl: "Menit" },
                          { val: countdown.seconds, lbl: "Detik" },
                        ].map((item) => (
                          <div className="ct-cd-box" key={item.lbl}>
                            <span className="ct-cd-num">
                              {String(item.val).padStart(2, "0")}
                            </span>
                            <span className="ct-cd-lbl">{item.lbl}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                {/* 2. SALAM PEMBUKA & AYAT SUCI */}
                <section className="ct-navy-section ct-quote-card" data-ct-reveal="fade-up">
                  <p className="ct-salam-arabic">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</p>
                  <p className="ct-salam-latin">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                  <CelestialCompassDividerSvg className="ct-divider-svg" />
                  <blockquote className="ct-verse-quote">
                    &ldquo;Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan
                    untukmu pasangan-pasangan dari jenismu sendiri, supaya kamu cenderung dan
                    merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan
                    sayang.&rdquo;
                  </blockquote>
                  <p className="ct-verse-source">— QS. Ar-Rum : 21 —</p>
                </section>

                {/* 3. MEMPELAI BERBAHAGIA */}
                <section className="ct-navy-section" data-ct-reveal="fade-up">
                  <div className="ct-sec-head">
                    <span className="ct-eyebrow">MEMPELAI BERBAHAGIA</span>
                    <h3 className="ct-sec-title">Pasangan Pengantin</h3>
                    <CelestialCompassDividerSvg className="ct-divider-svg" />
                  </div>

                  <div className="ct-couple-stack">
                    {/* Mempelai Pria */}
                    <article className="ct-person-card" data-ct-reveal="slide-left">
                      <div className="ct-portrait-frame">
                        {fotoPria ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={fotoPria} alt={coupleParts.first} className="ct-portrait-img" />
                        ) : (
                          <div className="ct-portrait-monogram">
                            <CelestialAstrolabeSealSvg
                              className="ct-portrait-seal-svg"
                              monogram={firstInitial}
                            />
                          </div>
                        )}
                      </div>
                      <span className="ct-person-role">Mempelai Pria</span>
                      <h4 className="ct-person-name">{coupleParts.first}</h4>
                      <p className="ct-person-parents">{groomParents}</p>
                    </article>

                    <div className="ct-couple-amp" aria-hidden="true">
                      <span>&amp;</span>
                    </div>

                    {/* Mempelai Wanita */}
                    <article className="ct-person-card" data-ct-reveal="slide-right">
                      <div className="ct-portrait-frame">
                        {fotoWanita ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={fotoWanita}
                            alt={coupleParts.second}
                            className="ct-portrait-img"
                          />
                        ) : (
                          <div className="ct-portrait-monogram">
                            <CelestialAstrolabeSealSvg
                              className="ct-portrait-seal-svg"
                              monogram={secondInitial}
                            />
                          </div>
                        )}
                      </div>
                      <span className="ct-person-role">Mempelai Wanita</span>
                      <h4 className="ct-person-name">{coupleParts.second}</h4>
                      <p className="ct-person-parents">{brideParents}</p>
                    </article>
                  </div>
                </section>

                {/* 4. SCENIC INTERLUDE: STARLIGHT TERRACE + RANGKAIAN ACARA */}
                <section className="ct-navy-section ct-events-section" data-ct-reveal="fade-up">
                  <div className="ct-scenic-banner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/celestial-tide/ct-starlight-terrace.jpg"
                      alt="Teras Marmer Infinity & Cahaya Bintang"
                      className="ct-scenic-banner-img"
                    />
                    <div className="ct-scenic-banner-fade" />
                  </div>

                  <div className="ct-sec-head">
                    <span className="ct-eyebrow">RANGKAIAN ACARA</span>
                    <h3 className="ct-sec-title">Jadwal &amp; Lokasi</h3>
                    <p className="ct-sec-sub">{fullDateLabel}</p>
                    <CelestialCompassDividerSvg className="ct-divider-svg" />
                  </div>

                  <div className="ct-events-grid">
                    <div className="ct-event-box" data-ct-reveal="slide-left">
                      <div className="ct-event-icon-ring">
                        <CelestialAkadIconSvg className="ct-event-icon-svg" />
                      </div>
                      <h4 className="ct-event-title">Akad Nikah</h4>
                      <p className="ct-event-date">{fullDateLabel}</p>
                      <p className="ct-event-time">{akadJam}</p>
                      <p className="ct-event-loc">{akadLokasi}</p>
                    </div>

                    <div className="ct-event-box" data-ct-reveal="slide-right">
                      <div className="ct-event-icon-ring">
                        <CelestialResepsiIconSvg className="ct-event-icon-svg" />
                      </div>
                      <h4 className="ct-event-title">Resepsi Pernikahan</h4>
                      <p className="ct-event-date">{fullDateLabel}</p>
                      <p className="ct-event-time">{resepsiJam}</p>
                      <p className="ct-event-loc">{resepsiLokasi}</p>
                    </div>
                  </div>

                  <div className="ct-event-actions">
                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ct-btn-gold"
                    >
                      Simpan ke Kalender
                    </a>
                    {showMaps && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ct-btn-outline"
                      >
                        Buka Google Maps
                      </a>
                    )}
                  </div>

                  {/* Celestial Dress Code Palette */}
                  <div className="ct-dresscode-box" data-ct-reveal="fade-up">
                    <span className="ct-eyebrow">DRESS CODE</span>
                    <p className="ct-dresscode-note">{dresscodeNote}</p>
                    <div className="ct-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="ct-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                </section>

                {/* 5. KISAH CINTA */}
                {timelineItems.length > 0 && (
                  <section className="ct-navy-section" data-ct-reveal="fade-up">
                    <div className="ct-sec-head">
                      <span className="ct-eyebrow">STARLIGHT CHRONICLE</span>
                      <h3 className="ct-sec-title">Kisah Cinta Kami</h3>
                      <CelestialCompassDividerSvg className="ct-divider-svg" />
                    </div>

                    <div className="ct-timeline-list">
                      {timelineItems.map((item, idx) => (
                        <article
                          key={`${item.title}-${idx}`}
                          className="ct-story-card"
                          data-ct-reveal={idx % 2 === 0 ? "slide-left" : "slide-right"}
                        >
                          {item.img && (
                            <div className="ct-story-media">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={item.img} alt={item.title} className="ct-story-img" />
                              <div className="ct-story-media-fade" />
                            </div>
                          )}
                          <div className="ct-story-body">
                            {item.time && <span className="ct-story-year">{item.time}</span>}
                            <h4 className="ct-story-title">{item.title}</h4>
                            <p className="ct-story-desc">{item.desc}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* 6. GALERI POTRET + LIGHTBOX */}
                {showGaleri && galleryItems.length > 0 && (
                  <section className="ct-navy-section" data-ct-reveal="fade-up">
                    <div className="ct-sec-head">
                      <span className="ct-eyebrow">ATLAS DES SOUVENIRS</span>
                      <h3 className="ct-sec-title">Galeri Momen</h3>
                      <CelestialCompassDividerSvg className="ct-divider-svg" />
                    </div>

                    <div className="ct-gallery-grid">
                      {galleryItems.map((item, idx) => (
                        <button
                          key={`${item.url}-${idx}`}
                          type="button"
                          className={`ct-gallery-tile${idx === 0 ? " is-featured" : ""}`}
                          onClick={() => setLightboxIdx(idx)}
                          data-ct-reveal="scale-in"
                          aria-label={item.caption || `Buka foto galeri ${idx + 1}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.url}
                            alt={item.caption || `Galeri ${idx + 1}`}
                            className="ct-gallery-img"
                            loading="lazy"
                          />
                          <div className="ct-gallery-overlay">
                            <span className="ct-gallery-cap">
                              {item.caption || `Momen ${idx + 1}`}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* 7. NEXT SECTION BRIDGE */}
                <div className="ct-next-bridge" data-ct-reveal="fade-up">
                  <button
                    type="button"
                    className="ct-btn-gold is-wide"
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
              <div className="ct-section-stack" key="sec-amplop">
                {/* 1. TURUT MENGUNDANG (TAMU KEHORMATAN — PALING ATAS DI SECTION 2) */}
                {turutMengundangList.length > 0 && (
                  <section
                    className="ct-navy-section ct-turut-section"
                    data-ct-reveal="fade-up"
                    aria-label="Turut Mengundang"
                  >
                    <div className="ct-sec-head">
                      <span className="ct-eyebrow">TAMU KEHORMATAN</span>
                      <h3 className="ct-sec-title">Turut Mengundang</h3>
                      <CelestialCompassDividerSvg className="ct-divider-svg" />
                    </div>
                    <div className="ct-turut-box">
                      <ul className="ct-turut-list">
                        {turutMengundangList.map((item, idx) => (
                          <li key={`${item}-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </section>
                )}

                {/* 2. CONSISTENT GRATITUDE WELCOME CARD + MOONLIT COVE STAGE */}
                <section className="ct-navy-section ct-gratitude-section" data-ct-reveal="fade-up">
                  <div className="ct-gratitude-stage">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/celestial-tide/ct-moonlit-cove.jpg"
                      alt="Rotunda Teluk Bulan Malam"
                      className="ct-gratitude-bg-img"
                    />
                    <div className="ct-gratitude-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/celestial-tide/ct-lantern-pillar-left.png"
                      alt=""
                      className="ct-gratitude-lantern is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/celestial-tide/ct-lantern-pillar-right.png"
                      alt=""
                      className="ct-gratitude-lantern is-right"
                    />
                    <div className="ct-gratitude-seal">
                      <CelestialAstrolabeSealSvg
                        className="ct-gratitude-seal-svg"
                        monogram={monogram}
                      />
                    </div>
                  </div>

                  <div className="ct-gratitude-copy">
                    <span className="ct-eyebrow">DOA RESTU &amp; KEHADIRAN</span>
                    <p className="ct-gratitude-quote">
                      &ldquo;Merupakan kehormatan &amp; kebahagiaan bagi kami apabila
                      Bapak/Ibu/Saudara/i berkenan hadir memberikan doa restu.&rdquo;
                    </p>
                    <CelestialCompassDividerSvg className="ct-divider-svg" />
                  </div>
                </section>

                {/* 2. AMPLOP DIGITAL */}
                {showAmplop && (
                  <section className="ct-navy-section" data-ct-reveal="fade-up">
                    <div className="ct-sec-head">
                      <span className="ct-eyebrow">TANDA KASIH</span>
                      <h3 className="ct-sec-title">Amplop Digital</h3>
                      <p className="ct-sec-sub">
                        Doa restu Anda merupakan karunia terindah bagi kami. Namun apabila
                        berkenan memberikan tanda kasih, dapat disalurkan melalui rekening berikut:
                      </p>
                      <CelestialCompassDividerSvg className="ct-divider-svg" />
                    </div>

                    <div className="ct-accounts-list">
                      {accounts.map((acc, idx) => {
                        const accKey = acc.id || `${acc.label}-${idx}`;
                        const isCopied = copiedId === accKey;
                        return (
                          <div className="ct-account-card" key={accKey} data-ct-reveal="scale-in">
                            <div className="ct-account-top">
                              <span className="ct-account-bank">{acc.label}</span>
                              <span className="ct-account-chip">
                                {acc.type === "wallet" ? "E-WALLET" : "TRANSFER BANK"}
                              </span>
                            </div>
                            <div className="ct-account-number">{acc.no}</div>
                            <div className="ct-account-bottom">
                              <span className="ct-account-holder">a.n. {acc.name}</span>
                              <button
                                type="button"
                                className={`ct-copy-btn${isCopied ? " is-copied" : ""}`}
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
                  <section className="ct-navy-section" data-ct-reveal="fade-up">
                    <div className="ct-sec-head">
                      <span className="ct-eyebrow">RESERVASI &amp; DOA</span>
                      <h3 className="ct-sec-title">RSVP &amp; Doa Restu</h3>
                      <p className="ct-sec-sub">
                        Konfirmasikan kehadiran Bapak/Ibu/Saudara/i beserta doa terbaik untuk kedua
                        mempelai.
                      </p>
                      <CelestialCompassDividerSvg className="ct-divider-svg" />
                    </div>

                    <form className="ct-rsvp-form" onSubmit={handleRsvpSubmit}>
                      <div className="ct-field">
                        <label htmlFor="ct-rsvp-nama" className="ct-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="ct-rsvp-nama"
                          type="text"
                          className="ct-input"
                          placeholder="Tuliskan nama Anda"
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          required
                        />
                      </div>

                      <div className="ct-field">
                        <span className="ct-label">Konfirmasi Kehadiran</span>
                        <div className="ct-status-row">
                          {[
                            { key: "hadir" as const, label: "Hadir" },
                            { key: "tidak" as const, label: "Tidak Hadir" },
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              type="button"
                              className={`ct-status-btn${rsvpStatus === opt.key ? " is-active" : ""}`}
                              onClick={() => setRsvpStatus(opt.key)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {rsvpStatus === "hadir" && (
                        <div className="ct-field">
                          <label htmlFor="ct-rsvp-jumlah" className="ct-label">
                            Jumlah Tamu
                          </label>
                          <select
                            id="ct-rsvp-jumlah"
                            className="ct-input"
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

                      <div className="ct-field">
                        <label htmlFor="ct-rsvp-ucapan" className="ct-label">
                          Ucapan &amp; Doa Restu
                        </label>
                        <textarea
                          id="ct-rsvp-ucapan"
                          className="ct-textarea"
                          rows={4}
                          placeholder="Tuliskan ucapan selamat & doa terbaik untuk mempelai..."
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                        />
                      </div>

                      {rsvpError && <p className="ct-form-msg is-error">{rsvpError}</p>}
                      {rsvpSuccess && <p className="ct-form-msg is-success">{rsvpSuccess}</p>}

                      <button
                        type="submit"
                        className="ct-btn-gold is-wide"
                        disabled={rsvpLoading}
                      >
                        {rsvpLoading ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi & Doa"}
                      </button>
                    </form>
                  </section>
                )}

                {/* 5. TERIMA KASIH -> KAMI YANG BERBAHAGIA -> GRAND CLOSING STAGE */}
                <footer className="ct-closing-footer" data-ct-reveal="fade-up" aria-label="Terima Kasih">
                  <div className="ct-navy-section ct-closing-text-card">
                    <CelestialObservatoryCrestSvg className="ct-crest-svg" />
                    <h2 className="ct-closing-script">Terima Kasih</h2>
                    <p className="ct-closing-text">{footerText}</p>

                    <div className="ct-closing-sig">
                      <span className="ct-closing-family-lbl">{sekeluarga}</span>
                      <h3 className="ct-closing-couple">{coupleDisplay}</h3>
                      <div className="ct-closing-date">{dateCode}</div>
                      <p className="ct-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </p>
                      {alamatKeluarga && <p className="ct-closing-addr">{alamatKeluarga}</p>}
                    </div>
                  </div>

                  {/* Grand Living Closing Moonlit Pavilion Proscenium Stage */}
                  <div className="ct-closing-theater" data-ct-reveal="scale-in">
                    <div className="ct-closing-arch-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/celestial-tide/ct-astrolabe-arch.png"
                        alt=""
                        aria-hidden="true"
                        className="ct-closing-arch-crown"
                      />
                    </div>

                    <div className="ct-closing-window">
                      <CelestialObservatoryPillarSvg side="left" className="ct-closing-pillar is-left" />
                      <CelestialObservatoryPillarSvg side="right" className="ct-closing-pillar is-right" />

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/celestial-tide/ct-moonlit-pavilion.jpg"
                        alt="Paviliun Samudra Celestial Tide"
                        className="ct-closing-bg-img"
                      />
                      <div className="ct-closing-window-scrim" />
                      <CelestialLanternPendantSvg className="ct-closing-pendant" />

                      <div className="ct-closing-trio" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/celestial-tide/ct-lantern-pillar-left.png"
                          alt=""
                          className="ct-closing-lantern is-left"
                        />
                        <CelestialAstrolabeSealSvg
                          className="ct-closing-seal-svg"
                          monogram={monogram}
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/celestial-tide/ct-lantern-pillar-right.png"
                          alt=""
                          className="ct-closing-lantern is-right"
                        />
                      </div>
                    </div>

                    <div className="ct-closing-ledge">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/celestial-tide/ct-marble-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="ct-closing-ledge-img"
                      />
                    </div>
                  </div>

                  {/* Closing Celestial Proverb & Back Button */}
                  <div className="ct-closing-proverb" data-ct-reveal="fade-up">
                    <CelestialAstrolabeSealSvg className="ct-proverb-seal" monogram={monogram} />
                    <p>
                      &ldquo;Written in the stars, carried by the tide — our love sails forever
                      under moonlight.&rdquo;
                    </p>
                    <button
                      type="button"
                      className="ct-btn-outline"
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
          <nav className="ct-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              className={`ct-nav-btn${effectiveSection === 2 ? " is-active" : ""}`}
              onClick={() => handleGoSection(2)}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              className={`ct-nav-btn${effectiveSection === 3 ? " is-active" : ""}`}
              onClick={() => handleGoSection(3)}
            >
              Amplop &amp; Ucapan
            </button>
          </nav>

          {/* FULL-SCREEN GALLERY LIGHTBOX */}
          {lightboxIdx !== null && galleryItems[lightboxIdx] && (
            <div
              className="ct-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label="Pratinjau foto galeri"
              onClick={() => setLightboxIdx(null)}
            >
              <div className="ct-lightbox-inner" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="ct-lightbox-close"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Tutup galeri"
                >
                  ✕
                </button>
                {galleryItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="ct-lightbox-nav is-prev"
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
                      className="ct-lightbox-nav is-next"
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
                  className="ct-lightbox-img"
                />
                {galleryItems[lightboxIdx].caption && (
                  <p className="ct-lightbox-caption">{galleryItems[lightboxIdx].caption}</p>
                )}
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
