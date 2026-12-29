"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingKeratonGold } from "@/themes/shared/FallingKeratonGold";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { KeratonGebyokOverlay } from "./KeratonGebyokOverlay";
import {
  KeratonAkadIconSvg,
  KeratonCornerUkiranSvg,
  KeratonKawungDividerSvg,
  KeratonMustakaCrestSvg,
  KeratonPendopoIconSvg,
  KeratonRobyongLampSvg,
  KeratonRoyalSealSvg,
  KeratonSokoGuruPillarSvg,
} from "./KeratonOrnamentsSvg";
import "./keraton-heritage.css";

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
    title: "Awal Perjumpaan",
    desc: "Takdir mempertemukan dua langkah dalam harmoni yang hangat, menumbuhkan rasa saling menghormati, ketulusan, dan keyakinan hati.",
    img: "/images/keraton-heritage/kh-pendopo-hall.jpg",
  },
  {
    time: "2022",
    title: "Menapaki Kebersamaan",
    desc: "Setiap musim kami jalani dalam doa, tutur santun, dan kebersamaan hangat yang merekatkan kedua keluarga.",
    img: "/images/keraton-heritage/kh-gamelan-pavilion.jpg",
  },
  {
    time: "2025",
    title: "Prosesi Lamaran",
    desc: "Di hadapan sesepuh dan keluarga besar tercinta, kami memohon restu luhur untuk mengikat janji menuju pelaminan.",
    img: "/images/keraton-heritage/kh-keraton-courtyard.jpg",
  },
  {
    time: "2026",
    title: "Pahargyan Pernikahan",
    desc: "Dengan memohon rahmat Tuhan Yang Maha Esa, kami merayakan penyatuan dua hati dalam ikatan suci pernikahan yang penuh berkah.",
    img: "/images/keraton-heritage/kh-tamansari-pool.jpg",
  },
];

const DEFAULT_ACCOUNTS: AccountItem[] = [
  {
    id: "bca",
    type: "bank",
    label: "Bank Central Asia (BCA)",
    no: "1234 5678 90",
    name: "Rama Kusuma",
  },
  {
    id: "mandiri",
    type: "bank",
    label: "Bank Mandiri",
    no: "0987 6543 21",
    name: "Shinta Dewi",
  },
];

const DEFAULT_DEMO_GALLERY = [
  {
    url: "/images/keraton-heritage/kh-pendopo-hall.jpg",
    caption: "Pendopo Agung Joglo & Lampu Robyong Kuningan",
  },
  {
    url: "/images/keraton-heritage/kh-keraton-courtyard.jpg",
    caption: "Gerbang Regol & Pelataran Keraton di Waktu Senja",
  },
  {
    url: "/images/keraton-heritage/kh-gamelan-pavilion.jpg",
    caption: "Bangsal Kencana, Gebyok Prada & Gamelan Keraton",
  },
  {
    url: "/images/keraton-heritage/kh-tamansari-pool.jpg",
    caption: "Taman Sari & Kolam Keraton Bertabur Melati Malam",
  },
  {
    url: "/images/keraton-heritage/kh-teak-ledge.jpg",
    caption: "Ukiran Kawung Prada Jati & Ronce Melati",
  },
  {
    url: "/images/keraton-heritage-editorial-cover.jpg",
    caption: "Keagungan Pahargyan Adat Keraton Jawa",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#231209", "#5C351E", "#D9AE56", "#F8EBD0"];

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
  const text = (raw || "Rama & Shinta").trim();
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
  return { first: text || "Rama", second: "Shinta" };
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

export default function KeratonHeritageTheme({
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

  const coupleDisplay = (data?.nama_anak || "Rama & Shinta").trim();
  const coupleParts = splitCoupleName(coupleDisplay);
  const firstInitial = (coupleParts.first.charAt(0) || "R").toUpperCase();
  const secondInitial = (coupleParts.second.charAt(0) || "S").toUpperCase();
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

  const judulSampul = dj.judul_sampul || "PAHARGYAN PERNIKAHAN";
  const akadJam = formatEventTime(dj.akad_jam || data?.jam, "Pukul 09.00 WIB");
  const akadLokasi =
    dj.akad_lokasi || data?.lokasi || "Pendopo Agung Keraton, Yogyakarta";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 11.00 WIB");
  const resepsiLokasi =
    dj.resepsi_lokasi || data?.lokasi || "Bangsal Kencana Keraton, Yogyakarta";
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
        : "Putra pertama dari Bapak Suryo Kusumo & Ibu Endang Lestari";
  const brideParents =
    orangBerbahagiaList[1]?.nama
      ? `Putri dari pasangan ${orangBerbahagiaList[1].nama}`
      : "Putri kedua dari Bapak Prabu Wibowo & Ibu Sekar Arum";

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
    dj.dresscode_note || "Sogan Espresso, Kayu Jati, Emas Prada & Putih Melati";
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
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Gending Pahargyan Keraton";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "",
  });
  const coverHeroSrc = resolvedCoverPhoto.src || "/images/keraton-heritage/kh-pendopo-hall.jpg";
  const isCustomCoverPhoto = Boolean(resolvedCoverPhoto.src);

  // Living Gebyok Opening & 2-Section State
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

  // Top Prada Gold Progress Bar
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
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-kh-reveal]"));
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
        `Matur nuwun, ${nama}. Konfirmasi kehadiran Anda telah tercatat (mode pratinjau).`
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
        `Matur nuwun, ${nama}. Konfirmasi kehadiran & doa restu Anda telah kami terima.`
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
        "theme-keraton-heritage",
        previewMode ? "is-preview" : "",
        effectiveShowCover ? "is-cover-view" : "is-content-view",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* 60 FPS Offscreen-Sprite Prada Gold & Melati Particles */}
      <FallingKeratonGold burstKey={burstKey} />

      {/* Background Music Player */}
      {musikUrl && showMusik && !previewMode && (isOpen || openingActive) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* 4-Stage Full-Bleed Living Pendopo Agung Opening Overlay */}
      <KeratonGebyokOverlay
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
          COVER: 1-SCREEN (100dvh) LIVING PENDOPO AGUNG STAGE
         ===================================================================== */}
      {effectiveShowCover ? (
        <section className={`kh-cover-viewport${isOpening ? " is-opening" : ""}`}>
          <div className="kh-cover-frame">
            {/* Layer 1: Living Pendopo Agung Joglo World (or Custom Cover Portrait) */}
            <div className="kh-cover-world">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverHeroSrc}
                alt=""
                className={`kh-cover-world-img${isCustomCoverPhoto ? " is-custom-photo" : ""}`}
              />
              <div className="kh-cover-world-scrim" />
              <div className="kh-cover-robyong-aura" />
            </div>

            {/* Layer 2: Carved Teakwood Soko Guru Flanking Pilasters */}
            <KeratonSokoGuruPillarSvg side="left" className="kh-cover-soko is-left" />
            <KeratonSokoGuruPillarSvg side="right" className="kh-cover-soko is-right" />

            {/* Layer 3: Carved Gebyok Prada & Ronce Melati Crown + Hanging Brass Robyong */}
            <div className="kh-cover-crown-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/keraton-heritage/kh-gebyok-crown.png"
                alt=""
                className="kh-cover-crown-img"
              />
              <KeratonRobyongLampSvg className="kh-cover-lamp-svg" />
            </div>

            {/* Layer 4: Twin Living Kembar Mayang & Bokor Kuningan Pillars */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage/kh-kembar-mayang-left.png"
              alt=""
              className="kh-cover-kembar is-left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage/kh-kembar-mayang-right.png"
              alt=""
              className="kh-cover-kembar is-right"
            />

            {/* Layer 5: Grounded Foreground Carved Teak Kawung Prada Ledge */}
            <div className="kh-cover-ledge">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/keraton-heritage/kh-teak-ledge.jpg"
                alt=""
                className="kh-cover-ledge-img"
              />
            </div>

            {/* Layer 6: Centered Sogan Espresso & 24K Prada Gold Royal Plaque */}
            <div className="kh-cover-content">
              <div className="kh-cover-plaque">
                <KeratonCornerUkiranSvg corner="tl" className="kh-corner-svg is-tl" />
                <KeratonCornerUkiranSvg corner="tr" className="kh-corner-svg is-tr" />
                <KeratonCornerUkiranSvg corner="bl" className="kh-corner-svg is-bl" />
                <KeratonCornerUkiranSvg corner="br" className="kh-corner-svg is-br" />

                <div className="kh-cover-seal-badge">
                  <KeratonRoyalSealSvg className="kh-cover-seal-svg" monogram={monogram} />
                </div>

                <p className="kh-cover-kicker">{judulSampul}</p>
                <h1 className="kh-cover-couple">{coupleDisplay}</h1>
                <p className="kh-cover-date">{fullDateLabel}</p>

                {/* Consistent Twin-Column Schedule Strip */}
                <div className="kh-cover-sched">
                  <div className="kh-cover-sched-col">
                    <span className="kh-cover-sched-lbl">AKAD NIKAH</span>
                    <span className="kh-cover-sched-time">{akadJam}</span>
                  </div>
                  <span className="kh-cover-sched-sep" aria-hidden="true" />
                  <div className="kh-cover-sched-col">
                    <span className="kh-cover-sched-lbl">RESEPSI</span>
                    <span className="kh-cover-sched-time">{resepsiJam}</span>
                  </div>
                </div>

                <div className="kh-cover-guest-box">
                  <span className="kh-cover-guest-lbl">Kepada Yth. Bapak/Ibu/Saudara/i</span>
                  <strong className="kh-cover-guest-name">{guestName}</strong>
                </div>

                <button
                  type="button"
                  className="kh-open-btn"
                  onClick={handleOpenDoors}
                  disabled={isOpening}
                >
                  <span className="kh-open-btn-icon" aria-hidden="true">✦</span>
                  <span>Buka Undangan</span>
                  <span className="kh-open-btn-icon" aria-hidden="true">✦</span>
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
        <main className="kh-main-shell" ref={mainRef}>
          {/* Top Prada Gold Reading Progress Bar */}
          {!previewMode && (
            <div className="kh-progress-track" aria-hidden="true">
              <div className="kh-progress-fill" ref={progressBarRef} />
            </div>
          )}

          <div className="kh-folio-column">
            {effectiveSection === 2 ? (
              /* =============================================================
                 SECTION 1: ACARA & KISAH
                 ============================================================= */
              <div className="kh-section-stack" key="sec-acara">
                {/* 1. GRAND LIVING REGOL & PENDOPO HERO STAGE */}
                <section className="kh-hero-stage" data-kh-reveal="fade-up">
                  <div className="kh-hero-vista">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/keraton-heritage/kh-keraton-courtyard.jpg"
                      alt="Gerbang Regol & Pendopo Keraton"
                      className="kh-hero-vista-img"
                    />
                    <div className="kh-hero-vista-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/keraton-heritage/kh-gebyok-crown.png"
                      alt=""
                      className="kh-hero-crown-img"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/keraton-heritage/kh-kembar-mayang-left.png"
                      alt=""
                      className="kh-hero-kembar is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/keraton-heritage/kh-kembar-mayang-right.png"
                      alt=""
                      className="kh-hero-kembar is-right"
                    />
                  </div>

                  <div className="kh-hero-body">
                    <KeratonMustakaCrestSvg className="kh-crest-svg" />
                    <span className="kh-eyebrow">{judulSampul}</span>
                    <h2 className="kh-hero-couple">{coupleDisplay}</h2>
                    <div className="kh-hero-date-pill">{dateCode}</div>
                    <p className="kh-hero-subdate">{fullDateLabel}</p>

                    {showCountdown && (
                      <div className="kh-countdown-grid" aria-label="Hitung mundur acara">
                        {[
                          { val: countdown.days, lbl: "Hari" },
                          { val: countdown.hours, lbl: "Jam" },
                          { val: countdown.minutes, lbl: "Menit" },
                          { val: countdown.seconds, lbl: "Detik" },
                        ].map((item) => (
                          <div className="kh-cd-box" key={item.lbl}>
                            <span className="kh-cd-num">
                              {String(item.val).padStart(2, "0")}
                            </span>
                            <span className="kh-cd-lbl">{item.lbl}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                {/* 2. SALAM PEMBUKA & AYAT SUCI */}
                <section className="kh-sogan-card kh-quote-card" data-kh-reveal="fade-up">
                  <KeratonCornerUkiranSvg corner="tl" className="kh-corner-svg is-tl" />
                  <KeratonCornerUkiranSvg corner="tr" className="kh-corner-svg is-tr" />
                  <KeratonCornerUkiranSvg corner="bl" className="kh-corner-svg is-bl" />
                  <KeratonCornerUkiranSvg corner="br" className="kh-corner-svg is-br" />

                  <p className="kh-salam-arabic">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</p>
                  <p className="kh-salam-latin">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                  <KeratonKawungDividerSvg className="kh-divider-svg" />
                  <blockquote className="kh-verse-quote">
                    &ldquo;Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan
                    untukmu pasangan-pasangan dari jenismu sendiri, supaya kamu cenderung dan
                    merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan
                    sayang.&rdquo;
                  </blockquote>
                  <p className="kh-verse-source">— QS. Ar-Rum : 21 —</p>
                </section>

                {/* 3. MEMPELAI BERBAHAGIA */}
                <section className="kh-sogan-card" data-kh-reveal="fade-up">
                  <KeratonCornerUkiranSvg corner="tl" className="kh-corner-svg is-tl" />
                  <KeratonCornerUkiranSvg corner="tr" className="kh-corner-svg is-tr" />
                  <KeratonCornerUkiranSvg corner="bl" className="kh-corner-svg is-bl" />
                  <KeratonCornerUkiranSvg corner="br" className="kh-corner-svg is-br" />

                  <div className="kh-sec-head">
                    <span className="kh-eyebrow">MEMPELAI BERBAHAGIA</span>
                    <h3 className="kh-sec-title">Pasangan Pengantin</h3>
                    <KeratonKawungDividerSvg className="kh-divider-svg" />
                  </div>

                  <div className="kh-couple-stack">
                    {/* Mempelai Pria */}
                    <article className="kh-person-card" data-kh-reveal="slide-left">
                      <div className="kh-portrait-frame">
                        {fotoPria ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={fotoPria} alt={coupleParts.first} className="kh-portrait-img" />
                        ) : (
                          <div className="kh-portrait-monogram">
                            <KeratonRoyalSealSvg
                              className="kh-portrait-seal-svg"
                              monogram={firstInitial}
                            />
                          </div>
                        )}
                      </div>
                      <span className="kh-person-role">Mempelai Pria</span>
                      <h4 className="kh-person-name">{coupleParts.first}</h4>
                      <p className="kh-person-parents">{groomParents}</p>
                    </article>

                    <div className="kh-couple-amp" aria-hidden="true">
                      <span>&amp;</span>
                    </div>

                    {/* Mempelai Wanita */}
                    <article className="kh-person-card" data-kh-reveal="slide-right">
                      <div className="kh-portrait-frame">
                        {fotoWanita ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={fotoWanita}
                            alt={coupleParts.second}
                            className="kh-portrait-img"
                          />
                        ) : (
                          <div className="kh-portrait-monogram">
                            <KeratonRoyalSealSvg
                              className="kh-portrait-seal-svg"
                              monogram={secondInitial}
                            />
                          </div>
                        )}
                      </div>
                      <span className="kh-person-role">Mempelai Wanita</span>
                      <h4 className="kh-person-name">{coupleParts.second}</h4>
                      <p className="kh-person-parents">{brideParents}</p>
                    </article>
                  </div>
                </section>

                {/* 4. SCENIC INTERLUDE: BANGSAL KENCANA & GAMELAN + RANGKAIAN ACARA */}
                <section className="kh-sogan-card kh-events-card" data-kh-reveal="fade-up">
                  <KeratonCornerUkiranSvg corner="tl" className="kh-corner-svg is-tl" />
                  <KeratonCornerUkiranSvg corner="tr" className="kh-corner-svg is-tr" />
                  <KeratonCornerUkiranSvg corner="bl" className="kh-corner-svg is-bl" />
                  <KeratonCornerUkiranSvg corner="br" className="kh-corner-svg is-br" />

                  <div className="kh-scenic-banner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/keraton-heritage/kh-gamelan-pavilion.jpg"
                      alt="Bangsal Kencana & Gamelan Keraton"
                      className="kh-scenic-banner-img"
                    />
                    <div className="kh-scenic-banner-fade" />
                  </div>

                  <div className="kh-sec-head">
                    <span className="kh-eyebrow">RANGKAIAN PAHARGYAN</span>
                    <h3 className="kh-sec-title">Jadwal &amp; Lokasi</h3>
                    <p className="kh-sec-sub">{fullDateLabel}</p>
                    <KeratonKawungDividerSvg className="kh-divider-svg" />
                  </div>

                  <div className="kh-events-grid">
                    <div className="kh-event-box" data-kh-reveal="slide-left">
                      <div className="kh-event-icon-ring">
                        <KeratonAkadIconSvg className="kh-event-icon-svg" />
                      </div>
                      <h4 className="kh-event-title">Akad Nikah</h4>
                      <p className="kh-event-date">{fullDateLabel}</p>
                      <p className="kh-event-time">{akadJam}</p>
                      <p className="kh-event-loc">{akadLokasi}</p>
                    </div>

                    <div className="kh-event-box" data-kh-reveal="slide-right">
                      <div className="kh-event-icon-ring">
                        <KeratonPendopoIconSvg className="kh-event-icon-svg" />
                      </div>
                      <h4 className="kh-event-title">Pahargyan Resepsi</h4>
                      <p className="kh-event-date">{fullDateLabel}</p>
                      <p className="kh-event-time">{resepsiJam}</p>
                      <p className="kh-event-loc">{resepsiLokasi}</p>
                    </div>
                  </div>

                  <div className="kh-event-actions">
                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="kh-btn-prada"
                    >
                      Simpan ke Kalender
                    </a>
                    {showMaps && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="kh-btn-outline"
                      >
                        Buka Google Maps
                      </a>
                    )}
                  </div>

                  {/* Busana / Dress Code Palette */}
                  <div className="kh-dresscode-box" data-kh-reveal="fade-up">
                    <span className="kh-eyebrow">DRESS CODE &amp; BUSANA</span>
                    <p className="kh-dresscode-note">{dresscodeNote}</p>
                    <div className="kh-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="kh-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                </section>

                {/* 5. KISAH CINTA */}
                {timelineItems.length > 0 && (
                  <section className="kh-sogan-card" data-kh-reveal="fade-up">
                    <KeratonCornerUkiranSvg corner="tl" className="kh-corner-svg is-tl" />
                    <KeratonCornerUkiranSvg corner="tr" className="kh-corner-svg is-tr" />
                    <KeratonCornerUkiranSvg corner="bl" className="kh-corner-svg is-bl" />
                    <KeratonCornerUkiranSvg corner="br" className="kh-corner-svg is-br" />

                    <div className="kh-sec-head">
                      <span className="kh-eyebrow">JEJAK HARMONI</span>
                      <h3 className="kh-sec-title">Kisah Cinta Kami</h3>
                      <KeratonKawungDividerSvg className="kh-divider-svg" />
                    </div>

                    <div className="kh-timeline-list">
                      {timelineItems.map((item, idx) => (
                        <article
                          key={`${item.title}-${idx}`}
                          className="kh-story-card"
                          data-kh-reveal={idx % 2 === 0 ? "slide-left" : "slide-right"}
                        >
                          {item.img && (
                            <div className="kh-story-media">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={item.img} alt={item.title} className="kh-story-img" />
                              <div className="kh-story-media-fade" />
                            </div>
                          )}
                          <div className="kh-story-body">
                            {item.time && <span className="kh-story-year">{item.time}</span>}
                            <h4 className="kh-story-title">{item.title}</h4>
                            <p className="kh-story-desc">{item.desc}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* 6. GALERI POTRET KERATON + LIGHTBOX */}
                {showGaleri && galleryItems.length > 0 && (
                  <section className="kh-sogan-card" data-kh-reveal="fade-up">
                    <KeratonCornerUkiranSvg corner="tl" className="kh-corner-svg is-tl" />
                    <KeratonCornerUkiranSvg corner="tr" className="kh-corner-svg is-tr" />
                    <KeratonCornerUkiranSvg corner="bl" className="kh-corner-svg is-bl" />
                    <KeratonCornerUkiranSvg corner="br" className="kh-corner-svg is-br" />

                    <div className="kh-sec-head">
                      <span className="kh-eyebrow">GALERI ABADI</span>
                      <h3 className="kh-sec-title">Momen Bahagia</h3>
                      <KeratonKawungDividerSvg className="kh-divider-svg" />
                    </div>

                    <div className="kh-gallery-grid">
                      {galleryItems.map((item, idx) => (
                        <button
                          key={`${item.url}-${idx}`}
                          type="button"
                          className={`kh-gallery-tile${idx === 0 ? " is-featured" : ""}`}
                          onClick={() => setLightboxIdx(idx)}
                          data-kh-reveal="scale-in"
                          aria-label={item.caption || `Buka foto galeri ${idx + 1}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.url}
                            alt={item.caption || `Galeri ${idx + 1}`}
                            className="kh-gallery-img"
                            loading="lazy"
                          />
                          <div className="kh-gallery-overlay">
                            <span className="kh-gallery-cap">
                              {item.caption || `Momen ${idx + 1}`}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* 7. NEXT SECTION BRIDGE */}
                <div className="kh-next-bridge" data-kh-reveal="fade-up">
                  <button
                    type="button"
                    className="kh-btn-prada is-wide"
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
              <div className="kh-section-stack" key="sec-amplop">
                {/* 1. TURUT MENGUNDANG (TAMU KEHORMATAN — PALING ATAS DI SECTION 2) */}
                {turutMengundangList.length > 0 && (
                  <section
                    className="kh-sogan-card kh-turut-section"
                    data-kh-reveal="fade-up"
                    aria-label="Turut Mengundang"
                  >
                    <div className="kh-sec-head">
                      <span className="kh-eyebrow">TAMU KEHORMATAN</span>
                      <h3 className="kh-sec-title">Turut Mengundang</h3>
                      <KeratonKawungDividerSvg className="kh-divider-svg" />
                    </div>
                    <div className="kh-turut-box">
                      <ul className="kh-turut-list">
                        {turutMengundangList.map((item, idx) => (
                          <li key={`${item}-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </section>
                )}

                {/* 2. CONSISTENT GRATITUDE WELCOME CARD + TAMAN SARI NOCTURNAL STAGE */}
                <section className="kh-sogan-card kh-gratitude-card" data-kh-reveal="fade-up">
                  <KeratonCornerUkiranSvg corner="tl" className="kh-corner-svg is-tl" />
                  <KeratonCornerUkiranSvg corner="tr" className="kh-corner-svg is-tr" />
                  <KeratonCornerUkiranSvg corner="bl" className="kh-corner-svg is-bl" />
                  <KeratonCornerUkiranSvg corner="br" className="kh-corner-svg is-br" />

                  <div className="kh-gratitude-stage">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/keraton-heritage/kh-tamansari-pool.jpg"
                      alt="Taman Sari Keraton Malam"
                      className="kh-gratitude-bg-img"
                    />
                    <div className="kh-gratitude-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/keraton-heritage/kh-kembar-mayang-left.png"
                      alt=""
                      className="kh-gratitude-kembar is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/keraton-heritage/kh-kembar-mayang-right.png"
                      alt=""
                      className="kh-gratitude-kembar is-right"
                    />
                    <div className="kh-gratitude-seal">
                      <KeratonRoyalSealSvg className="kh-gratitude-seal-svg" monogram={monogram} />
                    </div>
                  </div>

                  <div className="kh-gratitude-copy">
                    <span className="kh-eyebrow">DOA RESTU &amp; KEHADIRAN</span>
                    <p className="kh-gratitude-quote">
                      &ldquo;Merupakan kehormatan &amp; kebahagiaan bagi kami apabila
                      Bapak/Ibu/Saudara/i berkenan hadir memberikan doa restu.&rdquo;
                    </p>
                    <KeratonKawungDividerSvg className="kh-divider-svg" />
                  </div>
                </section>

                {/* 2. AMPLOP DIGITAL */}
                {showAmplop && (
                  <section className="kh-sogan-card" data-kh-reveal="fade-up">
                    <KeratonCornerUkiranSvg corner="tl" className="kh-corner-svg is-tl" />
                    <KeratonCornerUkiranSvg corner="tr" className="kh-corner-svg is-tr" />
                    <KeratonCornerUkiranSvg corner="bl" className="kh-corner-svg is-bl" />
                    <KeratonCornerUkiranSvg corner="br" className="kh-corner-svg is-br" />

                    <div className="kh-sec-head">
                      <span className="kh-eyebrow">TANDA KASIH</span>
                      <h3 className="kh-sec-title">Amplop Digital</h3>
                      <p className="kh-sec-sub">
                        Doa restu Anda merupakan karunia terindah bagi kami. Namun apabila
                        berkenan memberikan tanda kasih, dapat disalurkan melalui rekening berikut:
                      </p>
                      <KeratonKawungDividerSvg className="kh-divider-svg" />
                    </div>

                    <div className="kh-accounts-list">
                      {accounts.map((acc, idx) => {
                        const accKey = acc.id || `${acc.label}-${idx}`;
                        const isCopied = copiedId === accKey;
                        return (
                          <div className="kh-account-card" key={accKey} data-kh-reveal="scale-in">
                            <div className="kh-account-top">
                              <span className="kh-account-bank">{acc.label}</span>
                              <span className="kh-account-chip">
                                {acc.type === "wallet" ? "E-WALLET" : "TRANSFER BANK"}
                              </span>
                            </div>
                            <div className="kh-account-number">{acc.no}</div>
                            <div className="kh-account-bottom">
                              <span className="kh-account-holder">a.n. {acc.name}</span>
                              <button
                                type="button"
                                className={`kh-copy-btn${isCopied ? " is-copied" : ""}`}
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
                  <section className="kh-sogan-card" data-kh-reveal="fade-up">
                    <KeratonCornerUkiranSvg corner="tl" className="kh-corner-svg is-tl" />
                    <KeratonCornerUkiranSvg corner="tr" className="kh-corner-svg is-tr" />
                    <KeratonCornerUkiranSvg corner="bl" className="kh-corner-svg is-bl" />
                    <KeratonCornerUkiranSvg corner="br" className="kh-corner-svg is-br" />

                    <div className="kh-sec-head">
                      <span className="kh-eyebrow">KONFIRMASI &amp; PANGESTU</span>
                      <h3 className="kh-sec-title">RSVP &amp; Doa Restu</h3>
                      <p className="kh-sec-sub">
                        Konfirmasikan kehadiran Bapak/Ibu/Saudara/i beserta doa terbaik untuk kedua
                        mempelai.
                      </p>
                      <KeratonKawungDividerSvg className="kh-divider-svg" />
                    </div>

                    <form className="kh-rsvp-form" onSubmit={handleRsvpSubmit}>
                      <div className="kh-field">
                        <label htmlFor="kh-rsvp-nama" className="kh-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="kh-rsvp-nama"
                          type="text"
                          className="kh-input"
                          placeholder="Tuliskan nama Anda"
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          required
                        />
                      </div>

                      <div className="kh-field">
                        <span className="kh-label">Konfirmasi Kehadiran</span>
                        <div className="kh-status-row">
                          {[
                            { key: "hadir" as const, label: "Hadir" },
                            { key: "tidak" as const, label: "Tidak Hadir" },
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              type="button"
                              className={`kh-status-btn${rsvpStatus === opt.key ? " is-active" : ""}`}
                              onClick={() => setRsvpStatus(opt.key)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {rsvpStatus === "hadir" && (
                        <div className="kh-field">
                          <label htmlFor="kh-rsvp-jumlah" className="kh-label">
                            Jumlah Tamu
                          </label>
                          <select
                            id="kh-rsvp-jumlah"
                            className="kh-input"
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

                      <div className="kh-field">
                        <label htmlFor="kh-rsvp-ucapan" className="kh-label">
                          Ucapan &amp; Doa Restu
                        </label>
                        <textarea
                          id="kh-rsvp-ucapan"
                          className="kh-textarea"
                          rows={4}
                          placeholder="Tuliskan ucapan selamat & doa terbaik untuk mempelai..."
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                        />
                      </div>

                      {rsvpError && <p className="kh-form-msg is-error">{rsvpError}</p>}
                      {rsvpSuccess && <p className="kh-form-msg is-success">{rsvpSuccess}</p>}

                      <button
                        type="submit"
                        className="kh-btn-prada is-wide"
                        disabled={rsvpLoading}
                      >
                        {rsvpLoading ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi & Doa"}
                      </button>
                    </form>
                  </section>
                )}

                {/* 5. MATUR NUWUN -> KAMI YANG BERBAHAGIA -> GRAND CLOSING STAGE */}
                <footer className="kh-closing-footer" data-kh-reveal="fade-up" aria-label="Matur Nuwun">
                  <div className="kh-sogan-card kh-closing-text-card">
                    <KeratonCornerUkiranSvg corner="tl" className="kh-corner-svg is-tl" />
                    <KeratonCornerUkiranSvg corner="tr" className="kh-corner-svg is-tr" />
                    <KeratonCornerUkiranSvg corner="bl" className="kh-corner-svg is-bl" />
                    <KeratonCornerUkiranSvg corner="br" className="kh-corner-svg is-br" />

                    <KeratonMustakaCrestSvg className="kh-crest-svg" />
                    <h2 className="kh-closing-script">Matur Nuwun</h2>
                    <p className="kh-closing-text">{footerText}</p>

                    <div className="kh-closing-sig">
                      <span className="kh-closing-family-lbl">{sekeluarga}</span>
                      <h3 className="kh-closing-couple">{coupleDisplay}</h3>
                      <div className="kh-closing-date">{dateCode}</div>
                      <p className="kh-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </p>
                      {alamatKeluarga && <p className="kh-closing-addr">{alamatKeluarga}</p>}
                    </div>
                  </div>

                  {/* Grand Living Closing Pendopo Agung Proscenium Stage */}
                  <div className="kh-closing-theater" data-kh-reveal="scale-in">
                    <div className="kh-closing-crown-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/keraton-heritage/kh-gebyok-crown.png"
                        alt=""
                        aria-hidden="true"
                        className="kh-closing-crown-img"
                      />
                    </div>

                    <div className="kh-closing-window">
                      <KeratonSokoGuruPillarSvg side="left" className="kh-closing-soko is-left" />
                      <KeratonSokoGuruPillarSvg side="right" className="kh-closing-soko is-right" />

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/keraton-heritage/kh-pendopo-hall.jpg"
                        alt="Pendopo Agung Keraton Heritage"
                        className="kh-closing-bg-img"
                      />
                      <div className="kh-closing-window-scrim" />
                      <KeratonRobyongLampSvg className="kh-closing-lamp" />

                      <div className="kh-closing-trio" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/keraton-heritage/kh-kembar-mayang-left.png"
                          alt=""
                          className="kh-closing-kembar is-left"
                        />
                        <KeratonRoyalSealSvg
                          className="kh-closing-seal-svg"
                          monogram={monogram}
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/keraton-heritage/kh-kembar-mayang-right.png"
                          alt=""
                          className="kh-closing-kembar is-right"
                        />
                      </div>
                    </div>

                    <div className="kh-closing-ledge">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/keraton-heritage/kh-teak-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="kh-closing-ledge-img"
                      />
                    </div>
                  </div>

                  {/* Closing Javanese Proverb & Back Button */}
                  <div className="kh-closing-proverb" data-kh-reveal="fade-up">
                    <KeratonRoyalSealSvg className="kh-proverb-seal" monogram={monogram} />
                    <p>
                      &ldquo;Memayu hayuning kaluwarga — mugi tansah pinaringan rahayu lan bagya
                      mulya.&rdquo;
                    </p>
                    <button
                      type="button"
                      className="kh-btn-outline"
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
          <nav className="kh-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              className={`kh-nav-btn${effectiveSection === 2 ? " is-active" : ""}`}
              onClick={() => handleGoSection(2)}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              className={`kh-nav-btn${effectiveSection === 3 ? " is-active" : ""}`}
              onClick={() => handleGoSection(3)}
            >
              Amplop &amp; Ucapan
            </button>
          </nav>

          {/* FULL-SCREEN GALLERY LIGHTBOX */}
          {lightboxIdx !== null && galleryItems[lightboxIdx] && (
            <div
              className="kh-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label="Pratinjau foto galeri"
              onClick={() => setLightboxIdx(null)}
            >
              <div className="kh-lightbox-inner" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="kh-lightbox-close"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Tutup galeri"
                >
                  ✕
                </button>
                {galleryItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="kh-lightbox-nav is-prev"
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
                      className="kh-lightbox-nav is-next"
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
                  className="kh-lightbox-img"
                />
                {galleryItems[lightboxIdx].caption && (
                  <p className="kh-lightbox-caption">{galleryItems[lightboxIdx].caption}</p>
                )}
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
