"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingButtercupPetals } from "@/themes/shared/FallingButtercupPetals";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { ButtercupGlasshouseOverlay } from "./ButtercupGlasshouseOverlay";
import {
  ButtercupAkadIconSvg,
  ButtercupBranchDividerSvg,
  ButtercupConservatoryCrestSvg,
  ButtercupGardenLampSvg,
  ButtercupReceptionIconSvg,
  ButtercupSagePillarSvg,
  ButtercupWaxSealSvg,
} from "./ButtercupOrnamentsSvg";
import "./buttercup-garden.css";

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
    desc: "Sebuah perjumpaan sederhana di pagi yang cerah, menumbuhkan rasa hangat, tawa tulus, dan saling memahami.",
    img: "/images/buttercup-garden/bg-meadow-dawn.jpg",
  },
  {
    time: "2022",
    title: "Bertumbuh Bersama",
    desc: "Seperti bunga liar yang mekar di padang mentari, kebersamaan kami tumbuh dalam doa dan restu keluarga.",
    img: "/images/buttercup-garden/bg-garden-pergola.jpg",
  },
  {
    time: "2025",
    title: "Khitbah & Lamaran",
    desc: "Di hadapan kedua orang tua dan keluarga besar tercinta, kami memohon doa restu untuk melangkah ke pelaminan.",
    img: "/images/buttercup-garden/bg-english-orangery.jpg",
  },
  {
    time: "2026",
    title: "Hari Pernikahan",
    desc: "Dengan memohon rahmat dan ridho Allah SWT, kami menyatukan dua hati dalam ikatan suci yang abadi.",
    img: "/images/buttercup-garden/bg-meadow-gazebo.jpg",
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
    url: "/images/buttercup-garden/bg-meadow-dawn.jpg",
    caption: "Lorong Taman Orangerie & Hamparan Bunga Buttercup",
  },
  {
    url: "/images/buttercup-garden/bg-english-orangery.jpg",
    caption: "Paviliun Orangerie Inggris di Cahaya Pagi",
  },
  {
    url: "/images/buttercup-garden/bg-garden-pergola.jpg",
    caption: "Pergola Taman Mawar Kuning & Tangga Batu Cotswold",
  },
  {
    url: "/images/buttercup-garden/bg-meadow-gazebo.jpg",
    caption: "Rotunda Padang Bunga & Lentera Taman Senja",
  },
  {
    url: "/images/buttercup-garden/bg-cotswold-ledge.jpg",
    caption: "Detail Batu Cotswold, Buttercup & Chamomile",
  },
  {
    url: "/images/buttercup-garden-editorial-cover.jpg",
    caption: "Suasana Hangat Taman Buttercup Garden",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#FBF8EF", "#F6DF96", "#82967A", "#5C523C"];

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

export default function ButtercupGardenTheme({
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
    dj.akad_lokasi || data?.lokasi || "Buttercup Orangery Pavilion, Bandung";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 11.00 WIB");
  const resepsiLokasi =
    dj.resepsi_lokasi || data?.lokasi || "Sunlit Meadow Conservatory, Bandung";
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
        : "Putra pertama dari Bapak Hendra Wijaya & Ibu Ratna";
  const brideParents =
    orangBerbahagiaList[1]?.nama
      ? `Putri dari pasangan ${orangBerbahagiaList[1].nama}`
      : "Putri kedua dari Bapak Suryadi & Ibu Lestari";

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
    dj.dresscode_note || "Warm Ivory, Butter Yellow, English Sage & Warm Olive";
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
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Morning Meadow Serenade";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "",
  });

  // Living Orangery Opening & 2-Section State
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

  // Top Sage & Buttercup Reading Progress Bar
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
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-bg-reveal]"));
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
        "theme-buttercup-garden",
        previewMode ? "is-preview" : "",
        effectiveShowCover ? "is-cover-view" : "is-content-view",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* 60 FPS Falling Buttercup Petals Canvas */}
      <FallingButtercupPetals burstKey={burstKey} />

      {/* Background Music Player */}
      {musikUrl && showMusik && !previewMode && (isOpen || openingActive) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* 4-Stage Full-Bleed Living Orangery Opening Overlay */}
      <ButtercupGlasshouseOverlay
        active={openingActive}
        contained={previewMode}
        photoSrc="/images/buttercup-garden/bg-meadow-dawn.jpg"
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
          COVER: 1-SCREEN (100dvh) FROSTED ORANGERY THEATER (LIKE VERDANT / ROYAL AMETHYST)
         ===================================================================== */}
      {effectiveShowCover ? (
        <main className="bg-cover-viewport" aria-label="Sampul Undangan Buttercup Garden">
          <div className={`bg-cover-shell${isOpening ? " is-opening" : ""}`}>
            <div
              className="bg-cover-theater"
              onClick={handleOpenDoors}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenDoors();
                }
              }}
              aria-label="Ketuk rumah kaca Buttercup Garden untuk membuka undangan"
            >
              {/* Top Sage-Green English Orangery Fanlight Arch Crown */}
              <div className="bg-cover-arch-top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/buttercup-garden/bg-orangery-crown.png"
                  alt=""
                  aria-hidden="true"
                  className="bg-cover-arch-img"
                />
              </div>

              {/* Luminous Frosted Butter-Ivory Herbarium Screen flanked by Sage Timber Mullions */}
              <div className="bg-cover-stage-body">
                <ButtercupSagePillarSvg side="left" className="bg-cover-mullion is-left" />
                <ButtercupSagePillarSvg side="right" className="bg-cover-mullion is-right" />

                <div className="bg-frost-screen">
                  {/* Soft sunlit Orangery Meadow breathing behind frosted glass */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/buttercup-garden/bg-meadow-dawn.jpg"
                    alt=""
                    aria-hidden="true"
                    className="bg-frost-bg-ghost"
                  />
                  <div className="bg-frost-lamp-glow" aria-hidden="true" />

                  {/* Living Hanging Brass Garden Lantern */}
                  <ButtercupGardenLampSvg className="bg-cover-lamp" />

                  {/* Optional Admin Custom Couple Photo Medallion */}
                  {resolvedCoverPhoto.hasCustomPhoto && resolvedCoverPhoto.src ? (
                    <div className="bg-frost-custom-frame">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolvedCoverPhoto.src}
                        alt={`Foto ${coupleDisplay}`}
                        className="bg-frost-custom-img"
                      />
                    </div>
                  ) : null}

                  {/* Couple Typography & Full Schedule Strip directly on Frosted Herbarium Glass */}
                  <div className="bg-frost-copy">
                    <div className="bg-frost-monogram" aria-hidden="true">
                      ✿ BUTTERCUP GARDEN ✿
                    </div>
                    <div className="bg-frost-kicker">{judulSampul}</div>
                    <h1 className="bg-frost-couple">{coupleDisplay}</h1>
                    <div className="bg-frost-date">{fullDateLabel}</div>

                    <div className="bg-frost-sched">
                      <div className="bg-frost-sched-col">
                        <span className="bg-frost-sched-lbl">AKAD NIKAH</span>
                        <span className="bg-frost-sched-time">{akadJam}</span>
                      </div>
                      <span className="bg-frost-sched-div" aria-hidden="true" />
                      <div className="bg-frost-sched-col">
                        <span className="bg-frost-sched-lbl">RESEPSI</span>
                        <span className="bg-frost-sched-time">{resepsiJam}</span>
                      </div>
                    </div>
                  </div>

                  {/* Twin Cotswold Buttercup Pillars & Central Wax Seal */}
                  <div className="bg-cover-pillars" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/buttercup-garden/bg-flower-pillar-left.png"
                      alt=""
                      className="bg-cover-pillar-img is-left"
                    />
                    <ButtercupWaxSealSvg className="bg-cover-seal" monogram={monogram} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/buttercup-garden/bg-flower-pillar-right.png"
                      alt=""
                      className="bg-cover-pillar-img is-right"
                    />
                  </div>
                </div>
              </div>

              {/* Grounded Sunlit Cotswold Limestone & Buttercup Ledge */}
              <div className="bg-cover-ledge">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/buttercup-garden/bg-cotswold-ledge.jpg"
                  alt=""
                  aria-hidden="true"
                  className="bg-ledge-img"
                />
              </div>
            </div>

            {/* Bottom Floating Warm Ivory Guest Card (Matches Verdant Minimalist / Royal Amethyst) */}
            <div className="bg-guest-card">
              <span className="bg-guest-label">KEPADA YTH.</span>
              <div className="bg-guest-name">{guestName}</div>
              <button
                type="button"
                className="bg-open-btn"
                onClick={handleOpenDoors}
                disabled={isOpening}
              >
                <span aria-hidden="true">✉</span>
                <span>{isOpening ? "Membuka Taman..." : "Buka Undangan"}</span>
              </button>
            </div>
          </div>
        </main>
      ) : (
        /* ===================================================================
           MAIN INVITATION CONTENT — ONE CONTINUOUS SEAMLESS FOLIO SHEET
           Section 2 (index 2): Acara & Kisah
           Section 3 (index 3): Amplop & Ucapan
           =================================================================== */
        <main className="bg-main-shell" ref={mainRef}>
          {/* Top Sage & Meadow Gold Reading Progress Bar */}
          {!previewMode && (
            <div className="bg-progress-track" aria-hidden="true">
              <div className="bg-progress-fill" ref={progressBarRef} />
            </div>
          )}

          <div className="bg-folio-column">
            {effectiveSection === 2 ? (
              /* =============================================================
                 SECTION 1: ACARA & KISAH
                 ============================================================= */
              <div className="bg-section-stack" key="sec-acara">
                {/* 1. GRAND LIVING ENGLISH ORANGERY HERO STAGE */}
                <section className="bg-hero-stage" data-bg-reveal="fade-up">
                  <div className="bg-hero-arch-top">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/buttercup-garden/bg-orangery-crown.png"
                      alt=""
                      aria-hidden="true"
                      className="bg-hero-arch-img"
                    />
                  </div>
                  <div className="bg-hero-vista">
                    <ButtercupSagePillarSvg side="left" className="bg-hero-mullion is-left" />
                    <ButtercupSagePillarSvg side="right" className="bg-hero-mullion is-right" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/buttercup-garden/bg-english-orangery.jpg"
                      alt="Paviliun Orangerie Inggris & Padang Buttercup"
                      className="bg-hero-vista-img"
                    />
                    <div className="bg-hero-vista-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/buttercup-garden/bg-flower-pillar-left.png"
                      alt=""
                      className="bg-hero-pillar is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/buttercup-garden/bg-flower-pillar-right.png"
                      alt=""
                      className="bg-hero-pillar is-right"
                    />
                  </div>

                  <div className="bg-hero-body">
                    <ButtercupConservatoryCrestSvg className="bg-crest-svg" />
                    <span className="bg-eyebrow">{judulSampul}</span>
                    <h2 className="bg-hero-couple">{coupleDisplay}</h2>
                    <div className="bg-hero-date-pill">{dateCode}</div>
                    <p className="bg-hero-subdate">{fullDateLabel}</p>

                    {showCountdown && (
                      <div className="bg-countdown-grid" aria-label="Hitung mundur acara">
                        {[
                          { val: countdown.days, lbl: "Hari" },
                          { val: countdown.hours, lbl: "Jam" },
                          { val: countdown.minutes, lbl: "Menit" },
                          { val: countdown.seconds, lbl: "Detik" },
                        ].map((item) => (
                          <div className="bg-cd-box" key={item.lbl}>
                            <span className="bg-cd-num">
                              {String(item.val).padStart(2, "0")}
                            </span>
                            <span className="bg-cd-lbl">{item.lbl}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                {/* 2. SALAM PEMBUKA & AYAT SUCI */}
                <section className="bg-ivory-section bg-quote-card" data-bg-reveal="fade-up">
                  <p className="bg-salam-arabic">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</p>
                  <p className="bg-salam-latin">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                  <ButtercupBranchDividerSvg className="bg-divider-svg" />
                  <blockquote className="bg-verse-quote">
                    &ldquo;Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan
                    untukmu pasangan-pasangan dari jenismu sendiri, supaya kamu cenderung dan
                    merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan
                    sayang.&rdquo;
                  </blockquote>
                  <p className="bg-verse-source">— QS. Ar-Rum : 21 —</p>
                </section>

                {/* 3. MEMPELAI BERBAHAGIA */}
                <section className="bg-ivory-section" data-bg-reveal="fade-up">
                  <div className="bg-sec-head">
                    <span className="bg-eyebrow">MEMPELAI BERBAHAGIA</span>
                    <h3 className="bg-sec-title">Pasangan Pengantin</h3>
                    <ButtercupBranchDividerSvg className="bg-divider-svg" />
                  </div>

                  <div className="bg-couple-stack">
                    {/* Mempelai Pria */}
                    <article className="bg-person-card" data-bg-reveal="slide-left">
                      <div className="bg-portrait-frame">
                        {fotoPria ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={fotoPria} alt={coupleParts.first} className="bg-portrait-img" />
                        ) : (
                          <div className="bg-portrait-monogram">
                            <ButtercupWaxSealSvg
                              className="bg-portrait-seal-svg"
                              monogram={firstInitial}
                            />
                          </div>
                        )}
                      </div>
                      <span className="bg-person-role">Mempelai Pria</span>
                      <h4 className="bg-person-name">{coupleParts.first}</h4>
                      <p className="bg-person-parents">{groomParents}</p>
                    </article>

                    <div className="bg-couple-amp" aria-hidden="true">
                      <span>&amp;</span>
                    </div>

                    {/* Mempelai Wanita */}
                    <article className="bg-person-card" data-bg-reveal="slide-right">
                      <div className="bg-portrait-frame">
                        {fotoWanita ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={fotoWanita}
                            alt={coupleParts.second}
                            className="bg-portrait-img"
                          />
                        ) : (
                          <div className="bg-portrait-monogram">
                            <ButtercupWaxSealSvg
                              className="bg-portrait-seal-svg"
                              monogram={secondInitial}
                            />
                          </div>
                        )}
                      </div>
                      <span className="bg-person-role">Mempelai Wanita</span>
                      <h4 className="bg-person-name">{coupleParts.second}</h4>
                      <p className="bg-person-parents">{brideParents}</p>
                    </article>
                  </div>
                </section>

                {/* 4. SCENIC INTERLUDE: GARDEN PERGOLA TERRACE + RANGKAIAN ACARA */}
                <section className="bg-ivory-section bg-events-section" data-bg-reveal="fade-up">
                  <div className="bg-scenic-banner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/buttercup-garden/bg-garden-pergola.jpg"
                      alt="Pergola Taman & Tangga Batu Cotswold"
                      className="bg-scenic-banner-img"
                    />
                    <div className="bg-scenic-banner-fade" />
                  </div>

                  <div className="bg-sec-head">
                    <span className="bg-eyebrow">RANGKAIAN ACARA</span>
                    <h3 className="bg-sec-title">Jadwal &amp; Lokasi</h3>
                    <p className="bg-sec-sub">{fullDateLabel}</p>
                    <ButtercupBranchDividerSvg className="bg-divider-svg" />
                  </div>

                  <div className="bg-events-grid">
                    <div className="bg-event-box" data-bg-reveal="slide-left">
                      <div className="bg-event-icon-ring">
                        <ButtercupAkadIconSvg className="bg-event-icon-svg" />
                      </div>
                      <h4 className="bg-event-title">Akad Nikah</h4>
                      <p className="bg-event-date">{fullDateLabel}</p>
                      <p className="bg-event-time">{akadJam}</p>
                      <p className="bg-event-loc">{akadLokasi}</p>
                    </div>

                    <div className="bg-event-box" data-bg-reveal="slide-right">
                      <div className="bg-event-icon-ring">
                        <ButtercupReceptionIconSvg className="bg-event-icon-svg" />
                      </div>
                      <h4 className="bg-event-title">Resepsi Pernikahan</h4>
                      <p className="bg-event-date">{fullDateLabel}</p>
                      <p className="bg-event-time">{resepsiJam}</p>
                      <p className="bg-event-loc">{resepsiLokasi}</p>
                    </div>
                  </div>

                  <div className="bg-event-actions">
                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-btn-sage"
                    >
                      Simpan ke Kalender
                    </a>
                    {showMaps && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-btn-outline"
                      >
                        Buka Google Maps
                      </a>
                    )}
                  </div>

                  {/* Botanical Dress Code Palette */}
                  <div className="bg-dresscode-box" data-bg-reveal="fade-up">
                    <span className="bg-eyebrow">DRESS CODE</span>
                    <p className="bg-dresscode-note">{dresscodeNote}</p>
                    <div className="bg-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="bg-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                </section>

                {/* 5. KISAH CINTA */}
                {timelineItems.length > 0 && (
                  <section className="bg-ivory-section" data-bg-reveal="fade-up">
                    <div className="bg-sec-head">
                      <span className="bg-eyebrow">MEADOW JOURNAL</span>
                      <h3 className="bg-sec-title">Kisah Cinta Kami</h3>
                      <ButtercupBranchDividerSvg className="bg-divider-svg" />
                    </div>

                    <div className="bg-timeline-list">
                      {timelineItems.map((item, idx) => (
                        <article
                          key={`${item.title}-${idx}`}
                          className="bg-story-card"
                          data-bg-reveal={idx % 2 === 0 ? "slide-left" : "slide-right"}
                        >
                          {item.img && (
                            <div className="bg-story-media">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={item.img} alt={item.title} className="bg-story-img" />
                              <div className="bg-story-media-fade" />
                            </div>
                          )}
                          <div className="bg-story-body">
                            {item.time && <span className="bg-story-year">{item.time}</span>}
                            <h4 className="bg-story-title">{item.title}</h4>
                            <p className="bg-story-desc">{item.desc}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* 6. GALERI POTRET + LIGHTBOX */}
                {showGaleri && galleryItems.length > 0 && (
                  <section className="bg-ivory-section" data-bg-reveal="fade-up">
                    <div className="bg-sec-head">
                      <span className="bg-eyebrow">HERBARIUM PORTRAITS</span>
                      <h3 className="bg-sec-title">Galeri Momen</h3>
                      <ButtercupBranchDividerSvg className="bg-divider-svg" />
                    </div>

                    <div className="bg-gallery-grid">
                      {galleryItems.map((item, idx) => (
                        <button
                          key={`${item.url}-${idx}`}
                          type="button"
                          className={`bg-gallery-tile${idx === 0 ? " is-featured" : ""}`}
                          onClick={() => setLightboxIdx(idx)}
                          data-bg-reveal="scale-in"
                          aria-label={item.caption || `Buka foto galeri ${idx + 1}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.url}
                            alt={item.caption || `Galeri ${idx + 1}`}
                            className="bg-gallery-img"
                            loading="lazy"
                          />
                          <div className="bg-gallery-overlay">
                            <span className="bg-gallery-cap">
                              {item.caption || `Momen ${idx + 1}`}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* 7. NEXT SECTION BRIDGE */}
                <div className="bg-next-bridge" data-bg-reveal="fade-up">
                  <button
                    type="button"
                    className="bg-btn-sage is-wide"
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
              <div className="bg-section-stack" key="sec-amplop">
                {/* 1. TURUT MENGUNDANG (TAMU KEHORMATAN — PALING ATAS DI SECTION 2) */}
                {turutMengundangList.length > 0 && (
                  <section
                    className="bg-ivory-section bg-turut-section"
                    data-bg-reveal="fade-up"
                    aria-label="Turut Mengundang"
                  >
                    <div className="bg-sec-head">
                      <span className="bg-eyebrow">TAMU KEHORMATAN</span>
                      <h3 className="bg-sec-title">Turut Mengundang</h3>
                      <ButtercupBranchDividerSvg className="bg-divider-svg" />
                    </div>
                    <div className="bg-turut-box">
                      <ul className="bg-turut-list">
                        {turutMengundangList.map((item, idx) => (
                          <li key={`${item}-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </section>
                )}

                {/* 2. CONSISTENT GRATITUDE WELCOME CARD + MEADOW GAZEBO STAGE */}
                <section className="bg-ivory-section bg-gratitude-section" data-bg-reveal="fade-up">
                  <div className="bg-gratitude-stage">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/buttercup-garden/bg-meadow-gazebo.jpg"
                      alt="Paviliun Padang Buttercup & Lentera"
                      className="bg-gratitude-bg-img"
                    />
                    <div className="bg-gratitude-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/buttercup-garden/bg-flower-pillar-left.png"
                      alt=""
                      className="bg-gratitude-pillar is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/buttercup-garden/bg-flower-pillar-right.png"
                      alt=""
                      className="bg-gratitude-pillar is-right"
                    />
                    <div className="bg-gratitude-seal">
                      <ButtercupWaxSealSvg
                        className="bg-gratitude-seal-svg"
                        monogram={monogram}
                      />
                    </div>
                  </div>

                  <div className="bg-gratitude-copy">
                    <span className="bg-eyebrow">DOA RESTU &amp; KEHADIRAN</span>
                    <p className="bg-gratitude-quote">
                      &ldquo;Merupakan kehormatan &amp; kebahagiaan bagi kami apabila
                      Bapak/Ibu/Saudara/i berkenan hadir memberikan doa restu.&rdquo;
                    </p>
                    <ButtercupBranchDividerSvg className="bg-divider-svg" />
                  </div>
                </section>

                {/* 2. AMPLOP DIGITAL */}
                {showAmplop && (
                  <section className="bg-ivory-section" data-bg-reveal="fade-up">
                    <div className="bg-sec-head">
                      <span className="bg-eyebrow">TANDA KASIH</span>
                      <h3 className="bg-sec-title">Amplop Digital</h3>
                      <p className="bg-sec-sub">
                        Doa restu Anda merupakan karunia terindah bagi kami. Namun apabila
                        berkenan memberikan tanda kasih, dapat disalurkan melalui rekening berikut:
                      </p>
                      <ButtercupBranchDividerSvg className="bg-divider-svg" />
                    </div>

                    <div className="bg-accounts-list">
                      {accounts.map((acc, idx) => {
                        const accKey = acc.id || `${acc.label}-${idx}`;
                        const isCopied = copiedId === accKey;
                        return (
                          <div className="bg-account-card" key={accKey} data-bg-reveal="scale-in">
                            <div className="bg-account-top">
                              <span className="bg-account-bank">{acc.label}</span>
                              <span className="bg-account-chip">
                                {acc.type === "wallet" ? "E-WALLET" : "TRANSFER BANK"}
                              </span>
                            </div>
                            <div className="bg-account-number">{acc.no}</div>
                            <div className="bg-account-bottom">
                              <span className="bg-account-holder">a.n. {acc.name}</span>
                              <button
                                type="button"
                                className={`bg-copy-btn${isCopied ? " is-copied" : ""}`}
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
                  <section className="bg-ivory-section" data-bg-reveal="fade-up">
                    <div className="bg-sec-head">
                      <span className="bg-eyebrow">RESERVASI &amp; DOA</span>
                      <h3 className="bg-sec-title">RSVP &amp; Doa Restu</h3>
                      <p className="bg-sec-sub">
                        Konfirmasikan kehadiran Bapak/Ibu/Saudara/i beserta doa terbaik untuk kedua
                        mempelai.
                      </p>
                      <ButtercupBranchDividerSvg className="bg-divider-svg" />
                    </div>

                    <form className="bg-rsvp-form" onSubmit={handleRsvpSubmit}>
                      <div className="bg-field">
                        <label htmlFor="bg-rsvp-nama" className="bg-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="bg-rsvp-nama"
                          type="text"
                          className="bg-input"
                          placeholder="Tuliskan nama Anda"
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          required
                        />
                      </div>

                      <div className="bg-field">
                        <span className="bg-label">Konfirmasi Kehadiran</span>
                        <div className="bg-status-row">
                          {[
                            { key: "hadir" as const, label: "Hadir" },
                            { key: "tidak" as const, label: "Tidak Hadir" },
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              type="button"
                              className={`bg-status-btn${rsvpStatus === opt.key ? " is-active" : ""}`}
                              onClick={() => setRsvpStatus(opt.key)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {rsvpStatus === "hadir" && (
                        <div className="bg-field">
                          <label htmlFor="bg-rsvp-jumlah" className="bg-label">
                            Jumlah Tamu
                          </label>
                          <select
                            id="bg-rsvp-jumlah"
                            className="bg-input"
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

                      <div className="bg-field">
                        <label htmlFor="bg-rsvp-ucapan" className="bg-label">
                          Ucapan &amp; Doa Restu
                        </label>
                        <textarea
                          id="bg-rsvp-ucapan"
                          className="bg-textarea"
                          rows={4}
                          placeholder="Tuliskan ucapan selamat & doa terbaik untuk mempelai..."
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                        />
                      </div>

                      {rsvpError && <p className="bg-form-msg is-error">{rsvpError}</p>}
                      {rsvpSuccess && <p className="bg-form-msg is-success">{rsvpSuccess}</p>}

                      <button
                        type="submit"
                        className="bg-btn-sage is-wide"
                        disabled={rsvpLoading}
                      >
                        {rsvpLoading ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi & Doa"}
                      </button>
                    </form>
                  </section>
                )}

                {/* 5. TERIMA KASIH -> KAMI YANG BERBAHAGIA -> GRAND CLOSING STAGE */}
                <footer className="bg-closing-footer" data-bg-reveal="fade-up" aria-label="Terima Kasih">
                  <div className="bg-ivory-section bg-closing-text-card">
                    <ButtercupConservatoryCrestSvg className="bg-crest-svg" />
                    <h2 className="bg-closing-script">Terima Kasih</h2>
                    <p className="bg-closing-text">{footerText}</p>

                    <div className="bg-closing-sig">
                      <span className="bg-closing-family-lbl">{sekeluarga}</span>
                      <h3 className="bg-closing-couple">{coupleDisplay}</h3>
                      <div className="bg-closing-date">{dateCode}</div>
                      <p className="bg-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </p>
                      {alamatKeluarga && <p className="bg-closing-addr">{alamatKeluarga}</p>}
                    </div>
                  </div>

                  {/* Grand Living Closing English Orangery Proscenium Stage */}
                  <div className="bg-closing-theater" data-bg-reveal="scale-in">
                    <div className="bg-closing-arch-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/buttercup-garden/bg-orangery-crown.png"
                        alt=""
                        aria-hidden="true"
                        className="bg-closing-arch-crown"
                      />
                    </div>

                    <div className="bg-closing-window">
                      <ButtercupSagePillarSvg side="left" className="bg-closing-mullion is-left" />
                      <ButtercupSagePillarSvg side="right" className="bg-closing-mullion is-right" />

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/buttercup-garden/bg-meadow-dawn.jpg"
                        alt="Taman Orangerie Buttercup Garden"
                        className="bg-closing-bg-img"
                      />
                      <div className="bg-closing-window-scrim" />
                      <ButtercupGardenLampSvg className="bg-closing-lamp" />

                      <div className="bg-closing-trio" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/buttercup-garden/bg-flower-pillar-left.png"
                          alt=""
                          className="bg-closing-pillar is-left"
                        />
                        <ButtercupWaxSealSvg
                          className="bg-closing-seal-svg"
                          monogram={monogram}
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/buttercup-garden/bg-flower-pillar-right.png"
                          alt=""
                          className="bg-closing-pillar is-right"
                        />
                      </div>
                    </div>

                    <div className="bg-closing-ledge">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/buttercup-garden/bg-cotswold-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="bg-closing-ledge-img"
                      />
                    </div>
                  </div>

                  {/* Closing Botanical Proverb & Back Button */}
                  <div className="bg-closing-proverb" data-bg-reveal="fade-up">
                    <ButtercupWaxSealSvg className="bg-proverb-seal" monogram={monogram} />
                    <p>
                      &ldquo;Where golden buttercups meet morning sun — may our love bloom in
                      warmth forever.&rdquo;
                    </p>
                    <button
                      type="button"
                      className="bg-btn-outline"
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
          <nav className="bg-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              className={`bg-nav-btn${effectiveSection === 2 ? " is-active" : ""}`}
              onClick={() => handleGoSection(2)}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              className={`bg-nav-btn${effectiveSection === 3 ? " is-active" : ""}`}
              onClick={() => handleGoSection(3)}
            >
              Amplop &amp; Ucapan
            </button>
          </nav>

          {/* FULL-SCREEN GALLERY LIGHTBOX */}
          {lightboxIdx !== null && galleryItems[lightboxIdx] && (
            <div
              className="bg-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label="Pratinjau foto galeri"
              onClick={() => setLightboxIdx(null)}
            >
              <div className="bg-lightbox-inner" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="bg-lightbox-close"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Tutup galeri"
                >
                  ✕
                </button>
                {galleryItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="bg-lightbox-nav is-prev"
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
                      className="bg-lightbox-nav is-next"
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
                  className="bg-lightbox-img"
                />
                {galleryItems[lightboxIdx].caption && (
                  <p className="bg-lightbox-caption">{galleryItems[lightboxIdx].caption}</p>
                )}
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
