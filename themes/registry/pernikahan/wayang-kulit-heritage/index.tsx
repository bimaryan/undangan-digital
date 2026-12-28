"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingWayangEmbers } from "@/themes/shared/FallingWayangEmbers";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  BatikSoganRailSvg,
  BlencongLampSvg,
  BranchDoveDividerSvg,
  GebyokCarvedPillar,
  KeratonLanternSvg,
  KerisBladeEdgeSvg,
  PerkututDoveSvg,
  RonceanMelatiSideSvg,
  RonceanMelatiValanceSvg,
  SigerCrownCrestSvg,
  TopMelatiArchSvg,
} from "./WayangOrnaments";
import { WayangStageOverlay } from "./WayangStageOverlay";
import "./wayang-kulit-heritage.css";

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
    time: "2019",
    title: "Ketemu Pertama",
    desc: "Berawal dari pertemuan sederhana di pelataran seni Yogyakarta, percakapan hangat menumbuhkan benih persahabatan dan rasa saling memahami.",
    img: "/images/wayang-kulit/pendopo-dawn.jpg",
  },
  {
    time: "2021",
    title: "Merajut Rasa",
    desc: "Langkah demi langkah kami jalani dengan komitmen, doa, serta dukungan hangat dari keluarga dan sahabat terdekat.",
    img: "/images/wayang-kulit/candi-mist.jpg",
  },
  {
    time: "2025",
    title: "Lamaran & Siraman",
    desc: "Dengan restu kedua orang tua dan keluarga besar, ikatan suci mulai kami rajut dalam khidmat adat Jawa menuju pelaminan.",
    img: "/images/wayang-kulit/sawah-terrace.jpg",
  },
  {
    time: "2026",
    title: "Ijab & Panggih",
    desc: "Hari yang dinantikan pun tiba: bersatu dalam ikatan suci pernikahan adat Jawa untuk menapaki kehidupan baru bersama.",
    img: "/images/wayang-kulit/beringin-terrace.jpg",
  },
];

const DEFAULT_ACCOUNTS: AccountItem[] = [
  {
    id: "bca",
    type: "bank",
    label: "Bank Central Asia (BCA)",
    no: "1234 5678 90",
    name: "Rama Wijaya",
  },
  {
    id: "mandiri",
    type: "bank",
    label: "Bank Mandiri",
    no: "0987 6543 21",
    name: "Shinta Dewi Pertiwi",
  },
];

const DEFAULT_DEMO_GALLERY = [
  {
    url: "/images/wayang-kulit/pendopo-dawn.jpg",
    caption: "Pelataran Pendopo Agung di Cahaya Fajar Keraton",
  },
  {
    url: "/images/wayang-kulit/candi-mist.jpg",
    caption: "Keheningan Candi Prambanan dalam Kabut Pagi",
  },
  {
    url: "/images/wayang-kulit/sawah-terrace.jpg",
    caption: "Hamparan Sawah Terasering & Gazebo Jati Jawa",
  },
  {
    url: "/images/wayang-kulit/beringin-terrace.jpg",
    caption: "Pelataran Batu & Pohon Beringin Keraton",
  },
  {
    url: "/images/keraton-heritage-editorial-cover.jpg",
    caption: "Kemegahan Adat & Ukiran Sogan Keraton",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#5A181F", "#8C5230", "#D4A857", "#F6EFE1"];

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
  const start = `${y}${m}${d}T090000`;
  const end = `${y}${m}${d}T140000`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${start}/${end}`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function WayangKulitHeritageTheme({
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

  const eventDate = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDate.getTime();
  const hariAcara = dj.hari_acara || DAY_NAMES_ID[eventDate.getDay()];
  const tanggalAcara =
    dj.tanggal_acara ||
    `${eventDate.getDate()} ${MONTH_NAMES_ID[eventDate.getMonth()]} ${eventDate.getFullYear()}`;
  const dateCode = `${String(eventDate.getDate()).padStart(2, "0")} · ${String(
    eventDate.getMonth() + 1
  ).padStart(2, "0")} · ${eventDate.getFullYear()}`;

  const judulSampul = dj.judul_sampul || "THE WEDDING OF";
  const akadJam = formatEventTime(dj.akad_jam || data?.jam, "Pukul 09.00 WIB");
  const akadLokasi =
    dj.akad_lokasi || data?.lokasi || "Pendopo Agung Keraton, Yogyakarta";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 11.00 WIB");
  const resepsiLokasi =
    dj.resepsi_lokasi || data?.lokasi || "Gedung Graha Saba Buana, Surakarta";
  const mapsUrl =
    data?.maps_url ||
    `https://maps.google.com/?q=${encodeURIComponent(akadLokasi)}`;

  const orangBerbahagiaList = Array.isArray(data?.orang_berbahagia)
    ? data.orang_berbahagia.filter((p) => p && (p.nama || p.keterangan))
    : [];
  const groomParents =
    orangBerbahagiaList[0]?.nama
      ? `Putra dari pasangan ${orangBerbahagiaList[0].nama}`
      : data?.nama_orang_tua
        ? `Putra dari ${data.nama_orang_tua}`
        : "Putra pertama dari Bapak Prabu Dasarata & Ibu Dewi Kausalya";
  const brideParents =
    orangBerbahagiaList[1]?.nama
      ? `Putri dari pasangan ${orangBerbahagiaList[1].nama}`
      : "Putri kedua dari Bapak Prabu Janaka & Ibu Dewi Sunaina";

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
    dj.dresscode_note || "Batik Sogan, Maroon Keraton, Gading & Emas Antik";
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Gending Jawa Asmaradana";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "",
  });

  // Living Wayang Stage Opening & 2-Section State (Acara & Kisah + Amplop & RSVP)
  const [isOpen, setIsOpen] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [isOpening, setIsOpening] = useState(false);
  const [openingActive, setOpeningActive] = useState(false);
  const [activeSection, setActiveSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [burstKey, setBurstKey] = useState(0);
  const mainRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  // Auto-Scroll Mode (inspired by the reference video's cinematic auto-scroll experience)
  const [autoScroll, setAutoScroll] = useState(false);
  const autoScrollRef = useRef(false);

  const effectiveShowCover = previewMode ? (previewSection ?? 1) === 1 : !isOpen;
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : activeSection;

  const handleOpenStage = () => {
    if (openingActive) return;
    setIsOpening(true);
    setBurstKey((k) => k + 1);
    setOpeningActive(true);
  };

  const handleOpeningPeak = useCallback(() => {
    setIsOpen(true);
    setIsOpening(false);
    setActiveSection(2);
    if (previewMode) {
      onPreviewSectionChange?.(2);
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [previewMode, onPreviewSectionChange]);

  const handleOpeningComplete = useCallback(() => {
    setOpeningActive(false);
    setIsOpening(false);
  }, []);

  const handleGoSection = (nextSec: 2 | 3) => {
    setAutoScroll(false);
    if (previewMode && onPreviewSectionChange) {
      onPreviewSectionChange(nextSec);
    } else {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      }
      setActiveSection(nextSec);
    }
  };

  // Sync autoScrollRef
  useEffect(() => {
    autoScrollRef.current = autoScroll;
  }, [autoScroll]);

  // Smooth Cinematic Auto-Scroll Loop (pauses immediately on any wheel, touch, or pointer drag)
  useEffect(() => {
    if (!autoScroll || effectiveShowCover || previewMode) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let rafId = 0;
    let last = 0;

    const stopAuto = () => {
      setAutoScroll(false);
    };

    const step = (now: number) => {
      if (!autoScrollRef.current) return;
      const dt = last ? Math.min(40, now - last) : 16.67;
      last = now;
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxY - 2) {
        setAutoScroll(false);
        return;
      }
      window.scrollBy({ top: (dt / 16.67) * 1.15, left: 0, behavior: "instant" as ScrollBehavior });
      rafId = window.requestAnimationFrame(step);
    };

    window.addEventListener("wheel", stopAuto, { passive: true });
    window.addEventListener("touchstart", stopAuto, { passive: true });
    window.addEventListener("keydown", stopAuto, { passive: true });
    rafId = window.requestAnimationFrame(step);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", stopAuto);
      window.removeEventListener("touchstart", stopAuto);
      window.removeEventListener("keydown", stopAuto);
    };
  }, [autoScroll, effectiveShowCover, previewMode]);

  // 2-Frame Settled IntersectionObserver for Bespoke Wayang Kulit Scroll Choreography
  useEffect(() => {
    if (effectiveShowCover) return;
    const root = mainRef.current;
    if (!root) return;

    if (!previewMode && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-wk-reveal]"));
    if (targets.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || previewMode || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    let io: IntersectionObserver | null = null;
    let raf1 = 0;
    let raf2 = 0;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        const vh = window.innerHeight || 800;
        io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-revealed");
                io?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.14, rootMargin: "0px 0px -56px 0px" }
        );

        targets.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < vh * 0.78 && rect.bottom > 0) {
            el.classList.add("is-revealed");
          } else {
            io?.observe(el);
          }
        });
      });
    });

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      io?.disconnect();
    };
  }, [effectiveShowCover, effectiveSection, previewMode]);

  // Top Antique Prada Gold Scroll Progress Thread (cached maxScroll)
  useEffect(() => {
    if (effectiveShowCover || previewMode) return;
    const bar = progressBarRef.current;
    if (!bar) return;

    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let rafId = 0;

    const updateBar = () => {
      rafId = 0;
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateBar);
    };

    const recalcMax = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      onScroll();
    };

    updateBar();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", recalcMax, { passive: true });
    const settleTimer = window.setTimeout(recalcMax, 450);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", recalcMax);
    };
  }, [effectiveShowCover, effectiveSection, previewMode]);

  // Live Countdown Timer
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [eventTargetMs]);

  // Gallery Lightbox State
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % galleryItems.length));
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + galleryItems.length) % galleryItems.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, galleryItems.length]);

  // Copy state for Bank & Gift Address
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const handleCopyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // ignore clipboard fallback
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  // RSVP & Guestbook State
  const [rsvpName, setRsvpName] = useState(guestName === "Tamu Undangan" ? "" : guestName);
  const [rsvpHadir, setRsvpHadir] = useState<"Hadir" | "Tidak Hadir">("Hadir");
  const [rsvpMsg, setRsvpMsg] = useState("");
  const [rsvpFeedback, setRsvpFeedback] = useState<string | null>(null);
  const [rsvpSending, setRsvpSending] = useState(false);

  const handleSubmitRsvp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpFeedback("Mohon isi nama lengkap Anda terlebih dahulu.");
      return;
    }

    const cleanMsg = rsvpMsg.trim();
    if (previewMode || !data?.slug) {
      setRsvpFeedback("Matur nuwun, konfirmasi & doa Anda telah tercatat.");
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
          hadir: rsvpHadir === "Hadir" ? "Hadir" : "Berhalangan",
          ucapan: cleanMsg,
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim konfirmasi");
      setRsvpFeedback("Matur nuwun, konfirmasi & doa restu Anda telah tersimpan.");
      setRsvpMsg("");
    } catch {
      setRsvpFeedback("Maaf, terjadi kendala saat mengirim ucapan. Silakan coba kembali.");
    } finally {
      setRsvpSending(false);
    }
  };

  const gcalUrl = formatGoogleCalendarUrl(
    `Pernikahan ${coupleDisplay}`,
    eventDate,
    akadLokasi,
    `Akad Nikah (${akadJam}) & Resepsi (${resepsiJam}) — ${coupleDisplay}`
  );

  return (
    <div className={`theme-wayang-kulit${previewMode ? " is-preview" : ""}`}>
      <FallingWayangEmbers
        contained={previewMode}
        count={previewMode ? 12 : 18}
        burstKey={burstKey}
      />

      {/* Signature 4-Stage Wayang Kulit Kelir Living Stage Dive-In Opening */}
      <WayangStageOverlay
        active={openingActive}
        contained={previewMode}
        judulSampul={judulSampul}
        coupleDisplay={coupleDisplay}
        dateLabel={`${hariAcara}, ${tanggalAcara}`}
        akadJam={akadJam}
        resepsiJam={resepsiJam}
        onOpeningPeak={handleOpeningPeak}
        onComplete={handleOpeningComplete}
      />

      {musikUrl && showMusik && !previewMode && (isOpen || openingActive) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* =================================================================
          SECTION 0: COVER — LIVING WAYANG KULIT KELIR STAGE (FIT 100DVH)
          ================================================================= */}
      {effectiveShowCover ? (
        <main className="wk-cover-viewport" aria-label="Sampul Undangan Wayang Kulit Heritage">
          <div className={`wk-cover-shell${isOpening ? " is-opening" : ""}`}>
            {/* Living Carved Gebyok & Backlit Gading Kelir Theater Stage */}
            <div
              className="wk-cover-theater"
              onClick={handleOpenStage}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenStage();
                }
              }}
              aria-label="Ketuk panggung Wayang Kulit untuk membuka undangan"
            >
              {/* Carved Teak Gebyok Crown & Brass Garuda */}
              <div className="wk-cover-gebyok-top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/wayang-kulit/gebyok-garuda.png"
                  alt=""
                  aria-hidden="true"
                  className="wk-gebyok-crown-img"
                />
                <RonceanMelatiValanceSvg className="wk-melati-valance" />
              </div>

              {/* Open Backlit Gading Kelir Window flanked by Teak Pillars & Swaying Melati */}
              <div className="wk-cover-stage-body">
                <GebyokCarvedPillar side="left" />
                <GebyokCarvedPillar side="right" />
                <RonceanMelatiSideSvg className="wk-melati-side is-left" />
                <RonceanMelatiSideSvg className="wk-melati-side is-right" />

                <div className="wk-kelir-screen">
                  {/* Ambient Blencong Lamplight Glow across the Gading Cotton Kelir */}
                  <div className="wk-kelir-lamp-glow" aria-hidden="true" />

                  {/* Living Hanging Brass Blencong Oil Lamp */}
                  <BlencongLampSvg className="wk-cover-blencong" />

                  {/* Optional Admin Couple Photo Medallion (if custom photo uploaded) */}
                  {resolvedCoverPhoto.hasCustomPhoto && resolvedCoverPhoto.src ? (
                    <div className="wk-kelir-custom-frame">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolvedCoverPhoto.src}
                        alt={`Foto ${coupleDisplay}`}
                        className="wk-kelir-custom-img"
                      />
                    </div>
                  ) : null}

                  {/* Couple Typography & Royal Schedule Strip on the Backlit Kelir */}
                  <div className="wk-kelir-copy">
                    <div className="wk-aksara-jawa" aria-hidden="true">
                      ꦱꦸꦒꦼꦁ ꦫꦮꦸꦃ
                    </div>
                    <div className="wk-kelir-kicker">{judulSampul}</div>
                    <h1 className="wk-kelir-couple">{coupleDisplay}</h1>
                    <div className="wk-kelir-date">
                      {hariAcara}, {tanggalAcara}
                    </div>
                    <div className="wk-kelir-sched">
                      <div className="wk-kelir-sched-col">
                        <span className="wk-kelir-sched-lbl">AKAD NIKAH</span>
                        <span className="wk-kelir-sched-time">{akadJam}</span>
                      </div>
                      <span className="wk-kelir-sched-div" aria-hidden="true" />
                      <div className="wk-kelir-sched-col">
                        <span className="wk-kelir-sched-lbl">RESEPSI</span>
                        <span className="wk-kelir-sched-time">{resepsiJam}</span>
                      </div>
                    </div>
                  </div>

                  {/* Living Shadow-Puppet Wayang Silhouettes Planted on the Kelir */}
                  <div className="wk-cover-puppets" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/wayang-kulit/wayang-rama.png"
                      alt=""
                      className="wk-cover-puppet is-rama"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/keraton-heritage-gunungan.png"
                      alt=""
                      className="wk-cover-gunungan"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/wayang-kulit/wayang-shinta.png"
                      alt=""
                      className="wk-cover-puppet is-shinta"
                    />
                  </div>
                </div>
              </div>

              {/* Stacked Photorealistic Debog Pisang Stage Floor */}
              <div className="wk-cover-debog">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/wayang-kulit/debog-stage.jpg"
                  alt=""
                  aria-hidden="true"
                  className="wk-debog-img"
                />
              </div>
            </div>

            {/* Bottom Floating Gading Guest Card */}
            <div className="wk-guest-card">
              <span className="wk-guest-label">KEPADA YTH.</span>
              <div className="wk-guest-name">{guestName}</div>
              <button
                type="button"
                className="wk-open-btn"
                onClick={handleOpenStage}
                disabled={isOpening}
              >
                <span aria-hidden="true">✉</span>
                <span>{isOpening ? "Membuka Kelir..." : "Buka Undangan"}</span>
              </button>
            </div>
          </div>
        </main>
      ) : (
        /* =================================================================
           MAIN INVITATION: HERITAGE GADING & MAROON SOGAN SCROLL CANVAS
           ================================================================= */
        <main ref={mainRef} className="wk-main">
          {!previewMode ? (
            <div className="wk-scroll-progress-track" aria-hidden="true">
              <div ref={progressBarRef} className="wk-scroll-progress-bar" />
            </div>
          ) : null}

          <article key={effectiveSection} className="wk-scroll-column" aria-label="Undangan Wayang Kulit Heritage">
            {effectiveSection === 2 ? (
              <>
                {/* 1. SALAM PEMBUKA + MISTY CANDI PRAMBANAN PANORAMA */}
                <section className="wk-sec wk-sec-salam" aria-label="Salam Pembuka">
                  <div className="wk-top-melati" data-wk-reveal="melati-drop">
                    <TopMelatiArchSvg className="wk-top-melati-svg" />
                  </div>

                  <div className="wk-sec-pad">
                    <div className="wk-gunungan-badge is-hero" data-wk-reveal="gunungan-rise" data-wk-delay="1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/images/keraton-heritage-gunungan.png" alt="" aria-hidden="true" />
                    </div>

                    <div className="wk-bismillah-ar" data-wk-reveal="kelir-fade" data-wk-delay="2">
                      بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
                    </div>
                    <div className="wk-bismillah-latin" data-wk-reveal="kelir-fade" data-wk-delay="2">
                      BISMILLAHIRRAHMANIRRAHIM
                    </div>
                    <p className="wk-salam-greeting" data-wk-reveal="kelir-fade" data-wk-delay="3">
                      Assalamu&apos;alaikum Warahmatullahi Wabarakatuh
                    </p>
                    <span className="wk-sogan-dot" data-wk-reveal="kelir-fade" data-wk-delay="3" aria-hidden="true" />
                    <p className="wk-salam-body" data-wk-reveal="kelir-fade" data-wk-delay="4">
                      {data?.ayat ||
                        "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri hari bahagia pernikahan putra-putri kami:"}
                    </p>
                  </div>

                  {/* Seamless Photorealistic Candi Prambanan Gading Mist Panorama */}
                  <div className="wk-panorama-band" data-wk-reveal="panorama-veil">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/wayang-kulit/candi-mist.jpg"
                      alt="Candi Prambanan dalam Kabut Pagi"
                      className="wk-panorama-img"
                    />
                  </div>
                </section>

                {/* 2. PASANGAN PENGANTIN + HANGING LANTERNS + WAYANG PEAKING */}
                <section className="wk-sec wk-sec-couple" aria-label="Pasangan Pengantin">
                  <KeratonLanternSvg className="wk-side-lantern is-left" />
                  <KeratonLanternSvg className="wk-side-lantern is-right" />

                  <div className="wk-sec-pad">
                    <div className="wk-sec-head" data-wk-reveal="gunungan-rise">
                      <div className="wk-gunungan-badge">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/images/keraton-heritage-gunungan.png" alt="" aria-hidden="true" />
                      </div>
                      <span className="wk-sec-kicker">KADO PINANGANTEN</span>
                      <h2 className="wk-sec-title">Pasangan Pengantin</h2>
                    </div>

                    {/* Mempelai Wanita */}
                    <div className="wk-person-block">
                      <div className="wk-person-stage" data-wk-reveal="arch-bloom">
                        <div className="wk-person-arch">
                          {fotoWanita ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={fotoWanita}
                              alt={`Foto ${coupleParts.second || coupleParts.first}`}
                              className="wk-person-photo"
                            />
                          ) : (
                            <div className="wk-person-monogram">{secondInitial}</div>
                          )}
                        </div>
                        {/* Standing Wayang Kulit Shinta Peeking beside Bride Arch */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/wayang-kulit/wayang-shinta.png"
                          alt=""
                          aria-hidden="true"
                          className="wk-person-wayang is-right"
                          data-wk-reveal="wayang-peek-right"
                        />
                      </div>

                      <div className="wk-person-info" data-wk-reveal="kelir-fade" data-wk-delay="1">
                        <span className="wk-person-role">CALON PENGANTIN PUTRI</span>
                        <h3 className="wk-person-script">{coupleParts.second || coupleParts.first}</h3>
                        <p className="wk-person-parents">{brideParents}</p>
                      </div>
                    </div>

                    <div className="wk-couple-amp" data-wk-reveal="gunungan-rise" aria-hidden="true">
                      <span />
                      <em>&amp;</em>
                      <span />
                    </div>

                    {/* Mempelai Pria */}
                    <div className="wk-person-block">
                      <div className="wk-person-stage" data-wk-reveal="arch-bloom">
                        {/* Standing Wayang Kulit Rama Peeking beside Groom Arch */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/wayang-kulit/wayang-rama.png"
                          alt=""
                          aria-hidden="true"
                          className="wk-person-wayang is-left"
                          data-wk-reveal="wayang-peek-left"
                        />
                        <div className="wk-person-arch">
                          {fotoPria ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={fotoPria}
                              alt={`Foto ${coupleParts.first}`}
                              className="wk-person-photo"
                            />
                          ) : (
                            <div className="wk-person-monogram">{firstInitial}</div>
                          )}
                        </div>
                      </div>

                      <div className="wk-person-info" data-wk-reveal="kelir-fade" data-wk-delay="1">
                        <span className="wk-person-role">CALON PENGANTIN PUTRA</span>
                        <h3 className="wk-person-script">{coupleParts.first}</h3>
                        <p className="wk-person-parents">{groomParents}</p>
                      </div>
                    </div>
                  </div>

                  {/* Seamless Pendopo Agung Joglo Dawn Transition Panorama */}
                  <div className="wk-panorama-band is-pendopo" data-wk-reveal="panorama-veil">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/wayang-kulit/pendopo-dawn.jpg"
                      alt="Pendopo Agung Keraton Jawa"
                      className="wk-panorama-img"
                    />
                  </div>
                </section>

                {/* 3. KISAH KAMI + PERKUTUT DOVES + VERTICAL BATIK RAIL */}
                <section className="wk-sec wk-sec-story" aria-label="Kisah Kami">
                  <div className="wk-sec-pad">
                    <div className="wk-sec-head is-flanked" data-wk-reveal="gunungan-rise">
                      <PerkututDoveSvg className="wk-flank-dove is-left" />
                      <div className="wk-sec-head-center">
                        <div className="wk-gunungan-badge">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/images/keraton-heritage-gunungan.png" alt="" aria-hidden="true" />
                        </div>
                        <span className="wk-sec-kicker">LAKU TRESNA</span>
                        <h2 className="wk-sec-title">Kisah Kami</h2>
                      </div>
                      <PerkututDoveSvg className="wk-flank-dove is-right" flip />
                    </div>

                    <div className="wk-story-layout">
                      <div className="wk-story-rail" aria-hidden="true">
                        <BatikSoganRailSvg className="wk-story-rail-svg" />
                      </div>

                      <div className="wk-story-cards">
                        {timelineItems.map((item, idx) => (
                          <article
                            key={`story-${idx}`}
                            className="wk-story-card"
                            data-wk-reveal="scroll-card"
                            data-wk-delay={String((idx % 3) + 1)}
                          >
                            {idx === 0 || idx === timelineItems.length - 1 ? (
                              <BranchDoveDividerSvg className="wk-story-branch" />
                            ) : null}
                            {item.img ? (
                              <div className="wk-story-media">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={item.img} alt={item.title} className="wk-story-img" />
                              </div>
                            ) : null}
                            <div className="wk-story-body">
                              <div className="wk-story-year">{item.time}</div>
                              <h3 className="wk-story-title">{item.title}</h3>
                              <p className="wk-story-desc">{item.desc}</p>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* 4. MENUJU HARI BAHAGIA (COUNTDOWN + BERINGIN COURTYARD) */}
                {showCountdown ? (
                  <section className="wk-sec wk-sec-countdown" aria-label="Menuju Hari Bahagia">
                    <div className="wk-sec-pad">
                      <div className="wk-sec-head is-flanked" data-wk-reveal="gunungan-rise">
                        <PerkututDoveSvg className="wk-flank-dove is-left" />
                        <div className="wk-sec-head-center">
                          <div className="wk-gunungan-badge">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/images/keraton-heritage-gunungan.png" alt="" aria-hidden="true" />
                          </div>
                          <span className="wk-sec-kicker">HITUNG MUNDUR</span>
                          <h2 className="wk-sec-title">Menuju Hari Bahagia</h2>
                          <p className="wk-cd-date">
                            {hariAcara}, {tanggalAcara}
                          </p>
                        </div>
                        <PerkututDoveSvg className="wk-flank-dove is-right" flip />
                      </div>

                      <div className="wk-cd-wrap" data-wk-reveal="countdown-cascade">
                        <SigerCrownCrestSvg className="wk-cd-crown" />
                        <div className="wk-cd-grid">
                          <div className="wk-cd-box">
                            <span className="wk-cd-num">{countdown.days}</span>
                            <span className="wk-cd-lbl">HARI</span>
                          </div>
                          <div className="wk-cd-box">
                            <span className="wk-cd-num">{countdown.hours}</span>
                            <span className="wk-cd-lbl">JAM</span>
                          </div>
                          <div className="wk-cd-box">
                            <span className="wk-cd-num">{countdown.mins}</span>
                            <span className="wk-cd-lbl">MENIT</span>
                          </div>
                          <div className="wk-cd-box">
                            <span className="wk-cd-num">{countdown.secs}</span>
                            <span className="wk-cd-lbl">DETIK</span>
                          </div>
                        </div>

                        <a
                          href={gcalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="wk-sogan-pill"
                        >
                          Simpan ke Kalender
                        </a>
                      </div>
                    </div>

                    {/* Symmetrical Ancient Banyan Trees & Stone Palace Terrace Panorama */}
                    <div className="wk-panorama-band is-beringin" data-wk-reveal="panorama-veil">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/wayang-kulit/beringin-terrace.jpg"
                        alt="Pelataran Pohon Beringin Keraton"
                        className="wk-panorama-img"
                      />
                    </div>
                  </section>
                ) : null}

                {/* 5. RANGKAIAN ACARA (AKAD NIKAH & RESEPSI + SIGER CROWNS) */}
                <section className="wk-sec wk-sec-events" aria-label="Rangkaian Acara">
                  <div className="wk-sec-pad">
                    <div className="wk-sec-head" data-wk-reveal="gunungan-rise">
                      <div className="wk-gunungan-badge">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/images/keraton-heritage-gunungan.png" alt="" aria-hidden="true" />
                      </div>
                      <span className="wk-sec-kicker">WEKDAL &amp; PANGGENAN</span>
                      <h2 className="wk-sec-title">Rangkaian Acara</h2>
                    </div>

                    <div className="wk-events-stack">
                      <div className="wk-event-card" data-wk-reveal="event-arch-left">
                        <SigerCrownCrestSvg className="wk-event-crown" />
                        <span className="wk-event-tag">IJAB KABUL</span>
                        <h3 className="wk-event-name">Akad Nikah</h3>
                        <p className="wk-event-date">
                          {hariAcara}, {tanggalAcara}
                        </p>
                        <p className="wk-event-time">{akadJam}</p>
                        <span className="wk-event-rule" aria-hidden="true" />
                        <p className="wk-event-venue">{akadLokasi}</p>
                        {showMaps ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="wk-outline-pill"
                          >
                            Petunjuk Lokasi ↗
                          </a>
                        ) : null}
                      </div>

                      <div className="wk-event-card" data-wk-reveal="event-arch-right">
                        <SigerCrownCrestSvg className="wk-event-crown" />
                        <span className="wk-event-tag">PAHARGYAN</span>
                        <h3 className="wk-event-name">Resepsi</h3>
                        <p className="wk-event-date">
                          {hariAcara}, {tanggalAcara}
                        </p>
                        <p className="wk-event-time">{resepsiJam}</p>
                        <span className="wk-event-rule" aria-hidden="true" />
                        <p className="wk-event-venue">{resepsiLokasi}</p>
                        {showMaps ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="wk-outline-pill"
                          >
                            Petunjuk Lokasi ↗
                          </a>
                        ) : null}
                      </div>
                    </div>

                    {/* Dresscode Heritage Palette Strip */}
                    <div className="wk-dresscode-box" data-wk-reveal="kelir-fade">
                      <span className="wk-sec-kicker">BUSANA TAMU · DRESSCODE</span>
                      <p className="wk-dresscode-note">{dresscodeNote}</p>
                      <div className="wk-swatches">
                        {dresscodeSwatches.map((hex, i) => (
                          <span
                            key={`dc-${i}`}
                            className="wk-swatch"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* 6. GALERI + KERIS EDGES + LIGHTBOX + SAWAH TERASERING PANORAMA */}
                {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                  <section className="wk-sec wk-sec-gallery" aria-label="Galeri Foto">
                    <KerisBladeEdgeSvg className="wk-side-keris is-left" />
                    <KerisBladeEdgeSvg className="wk-side-keris is-right" flip />

                    <div className="wk-sec-pad">
                      <div className="wk-sec-head" data-wk-reveal="gunungan-rise">
                        <div className="wk-gunungan-badge">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/images/keraton-heritage-gunungan.png" alt="" aria-hidden="true" />
                        </div>
                        <span className="wk-sec-kicker">PEPELING KATRESNAN</span>
                        <h2 className="wk-sec-title">Galeri</h2>
                      </div>

                      <div className="wk-gallery-mosaic" data-wk-reveal="gallery-mosaic">
                        {galleryItems.map((item, idx) => (
                          <button
                            key={`gal-${idx}`}
                            type="button"
                            className={`wk-gal-tile${idx === 0 || idx === 3 ? " is-tall" : ""}`}
                            onClick={() => setLightboxIdx(idx)}
                            aria-label={`Lihat foto ${idx + 1}: ${item.caption || coupleDisplay}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.url}
                              alt={item.caption || `Galeri ${coupleDisplay}`}
                              className="wk-gal-img"
                            />
                            <span className="wk-gal-zoom-badge" aria-hidden="true">
                              ⤢
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Seamless Golden-Hour Javanese Terraced Rice Fields Panorama */}
                    <div className="wk-panorama-band is-sawah" data-wk-reveal="panorama-veil">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/wayang-kulit/sawah-terrace.jpg"
                        alt="Sawah Terasering & Pendopo Jawa"
                        className="wk-panorama-img"
                      />
                    </div>
                  </section>
                ) : null}

                {/* Section 1 Bottom CTA -> Jump to Section 2 (Amplop & Ucapan) */}
                <div className="wk-section-cta" data-wk-reveal="kelir-fade">
                  <button
                    type="button"
                    className="wk-sogan-pill"
                    onClick={() => handleGoSection(3)}
                  >
                    <span>Lanjut ke Amplop &amp; Ucapan</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* SECTION 2 MASTHEAD: BUKU TAMU & TANDA KASIH */}
                <div className="wk-top-melati" data-wk-reveal="melati-drop">
                  <TopMelatiArchSvg className="wk-top-melati-svg" />
                </div>

                {/* Kartu Ucapan Kehormatan & Doa Restu (konsisten dengan tema Pernikahan lainnya) */}
                <div className="wk-sec-pad wk-gratitude-wrap">
                  <div className="wk-back-divider" data-wk-reveal="kelir-fade" aria-hidden="true">
                    <span />
                    <em />
                    <span />
                  </div>
                  <div className="wk-gratitude-card" data-wk-reveal="arch-bloom" data-wk-delay="1">
                    <div className="wk-gratitude-art" aria-hidden="true">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/wayang-kulit/wayang-rama.png"
                        alt=""
                        className="wk-gratitude-wayang is-left"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/keraton-heritage-gunungan.png"
                        alt=""
                        className="wk-gratitude-gunungan"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/wayang-kulit/wayang-shinta.png"
                        alt=""
                        className="wk-gratitude-wayang is-right"
                      />
                    </div>
                    <p className="wk-gratitude-note">
                      Merupakan kehormatan &amp; kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
                      berkenan hadir memberikan doa restu.
                    </p>
                  </div>
                </div>

                {/* 7. WEDDING GIFT (METALLIC MAROON SOGAN BANK CARDS + KIRIM KADO) */}
                {showAmplop && accounts.length > 0 ? (
                  <section className="wk-sec wk-sec-gift" aria-label="Wedding Gift">
                    <div className="wk-sec-pad">
                      <div className="wk-sec-head" data-wk-reveal="gunungan-rise">
                        <div className="wk-gunungan-badge">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/images/keraton-heritage-gunungan.png" alt="" aria-hidden="true" />
                        </div>
                        <span className="wk-sec-kicker">TANDA KATRESNAN</span>
                        <h2 className="wk-sec-title">Wedding Gift</h2>
                        <p className="wk-gift-intro">
                          Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika
                          berkenan memberikan tanda kasih, dapat melalui rekening berikut:
                        </p>
                      </div>

                      <div className="wk-gift-stack">
                        {accounts.map((acc, idx) => {
                          const key = acc.id || `acc-${idx}`;
                          return (
                            <div
                              key={key}
                              className="wk-sogan-bank-card"
                              data-wk-reveal="sogan-card"
                              data-wk-delay={String((idx % 3) + 1)}
                            >
                              <div className="wk-bank-top">
                                <span className="wk-bank-chip" aria-hidden="true" />
                                <span className="wk-bank-label">{acc.label}</span>
                              </div>
                              <div className="wk-bank-no">{acc.no}</div>
                              <div className="wk-bank-holder">a.n. {acc.name}</div>
                              <div className="wk-bank-actions">
                                <button
                                  type="button"
                                  className="wk-gold-copy-btn"
                                  onClick={() => handleCopyText(key, acc.no.replace(/\s+/g, ""))}
                                >
                                  {copiedKey === key ? "✓ Tersalin" : "Salin Nomor"}
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {alamatKeluarga ? (
                          <div className="wk-kado-card" data-wk-reveal="scroll-card">
                            <span className="wk-kado-icon" aria-hidden="true">
                              🎁
                            </span>
                            <h3 className="wk-kado-title">Kirim Kado</h3>
                            <p className="wk-kado-name">{coupleDisplay}</p>
                            <p className="wk-kado-addr">{alamatKeluarga}</p>
                            <button
                              type="button"
                              className="wk-outline-pill"
                              onClick={() => handleCopyText("addr", alamatKeluarga)}
                            >
                              {copiedKey === "addr" ? "✓ Alamat Tersalin" : "Salin Alamat"}
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </section>
                ) : null}

                {/* 8. UCAPAN & DOA — BUKU TAMU KERATON */}
                {showRsvp ? (
                  <section className="wk-sec wk-sec-rsvp" aria-label="Ucapan dan Doa">
                    <div className="wk-sec-pad">
                      <div className="wk-sec-head" data-wk-reveal="gunungan-rise">
                        <div className="wk-gunungan-badge">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/images/keraton-heritage-gunungan.png" alt="" aria-hidden="true" />
                        </div>
                        <span className="wk-sec-kicker">PANGESTU &amp; PANDONGA</span>
                        <h2 className="wk-sec-title">Ucapan &amp; Doa</h2>
                      </div>

                      <div className="wk-rsvp-card" data-wk-reveal="buku-tamu-rise">
                        <SigerCrownCrestSvg className="wk-rsvp-crown" />
                        <h3 className="wk-rsvp-subtitle">Buku Tamu Keraton</h3>

                        <form
                          className="wk-rsvp-form"
                          onSubmit={previewMode ? (e) => { e.preventDefault(); handleSubmitRsvp(); } : handleSubmitRsvp}
                        >
                          <input
                            type="text"
                            className="wk-input"
                            value={rsvpName}
                            onChange={(e) => setRsvpName(e.target.value)}
                            placeholder="Nama lengkap Anda"
                            aria-label="Nama lengkap Anda"
                            required={!previewMode}
                          />

                          <div className="wk-presence-row" role="radiogroup" aria-label="Konfirmasi Kehadiran">
                            <button
                              type="button"
                              className={`wk-presence-btn${rsvpHadir === "Hadir" ? " is-active" : ""}`}
                              onClick={() => setRsvpHadir("Hadir")}
                            >
                              ✓ Hadir
                            </button>
                            <button
                              type="button"
                              className={`wk-presence-btn${rsvpHadir === "Tidak Hadir" ? " is-active" : ""}`}
                              onClick={() => setRsvpHadir("Tidak Hadir")}
                            >
                              ✗ Tidak Hadir
                            </button>
                          </div>

                          <textarea
                            className="wk-textarea"
                            value={rsvpMsg}
                            onChange={(e) => setRsvpMsg(e.target.value)}
                            placeholder={`Tulis ucapan & doa terbaik untuk ${coupleDisplay}...`}
                            aria-label="Ucapan dan Doa"
                            rows={3}
                          />

                          <button
                            type="submit"
                            className="wk-sogan-pill is-full"
                            disabled={rsvpSending}
                          >
                            {rsvpSending ? "Mengirim..." : "✦ Kirim Konfirmasi & Ucapan"}
                          </button>

                          {rsvpFeedback ? (
                            <div className="wk-rsvp-feedback">{rsvpFeedback}</div>
                          ) : null}
                        </form>
                      </div>
                    </div>
                  </section>
                ) : null}

                {/* 9. MATUR NUWUN + TURUT MENGUNDANG + GRAND CLOSING WAYANG STAGE */}
                <footer className="wk-sec wk-sec-closing" aria-label="Matur Nuwun">
                  <div className="wk-sec-pad">
                    <div className="wk-gunungan-badge" data-wk-reveal="gunungan-rise">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/images/keraton-heritage-gunungan.png" alt="" aria-hidden="true" />
                    </div>
                    <h2 className="wk-matur-script" data-wk-reveal="kelir-fade" data-wk-delay="1">
                      Matur Nuwun
                    </h2>
                    <p className="wk-matur-body" data-wk-reveal="kelir-fade" data-wk-delay="2">
                      {footerText}
                    </p>

                    {turutMengundangList.length > 0 ? (
                      <div className="wk-turut-box" data-wk-reveal="kelir-fade" data-wk-delay="2">
                        <span className="wk-sec-kicker">TURUT MENGUNDANG</span>
                        <ul className="wk-turut-list">
                          {turutMengundangList.map((item, idx) => (
                            <li key={`tm-${idx}`}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <div className="wk-closing-sig" data-wk-reveal="kelir-fade" data-wk-delay="3">
                      <span className="wk-sec-kicker">{sekeluarga.toUpperCase()}</span>
                      <div className="wk-closing-couple">{coupleDisplay}</div>
                      <div className="wk-closing-date">{dateCode}</div>
                      <p className="wk-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </p>
                    </div>
                  </div>

                  {/* Grand Living Closing Wayang Kulit Theater Stage (Sunlit Pendopo + Full-Color Puppets + Debog) */}
                  <div className="wk-closing-stage" data-wk-reveal="closing-stage">
                    <div className="wk-closing-gebyok-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/wayang-kulit/gebyok-garuda.png"
                        alt=""
                        aria-hidden="true"
                        className="wk-gebyok-crown-img"
                      />
                      <RonceanMelatiValanceSvg className="wk-melati-valance" />
                    </div>

                    <div className="wk-closing-window">
                      <GebyokCarvedPillar side="left" />
                      <GebyokCarvedPillar side="right" />
                      <RonceanMelatiSideSvg className="wk-melati-side is-left" />
                      <RonceanMelatiSideSvg className="wk-melati-side is-right" />

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/wayang-kulit/pendopo-dawn.jpg"
                        alt="Panggung Penutup Pendopo Agung Wayang Kulit"
                        className="wk-closing-bg"
                      />
                      <BlencongLampSvg className="wk-closing-blencong" />

                      {/* Full-Color Museum-Craft Wayang Kulit Trio facing Gunungan */}
                      <div className="wk-closing-puppets" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/wayang-kulit/wayang-rama.png"
                          alt=""
                          className="wk-closing-puppet is-rama"
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/keraton-heritage-gunungan.png"
                          alt=""
                          className="wk-closing-gunungan"
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/wayang-kulit/wayang-shinta.png"
                          alt=""
                          className="wk-closing-puppet is-shinta"
                        />
                      </div>
                    </div>

                    <div className="wk-closing-debog">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/wayang-kulit/debog-stage.jpg"
                        alt=""
                        aria-hidden="true"
                        className="wk-debog-img"
                      />
                    </div>
                  </div>

                  {/* Closing Javanese Proverb */}
                  <div className="wk-closing-proverb" data-wk-reveal="kelir-fade">
                    <div className="wk-gunungan-badge is-mini">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/images/keraton-heritage-gunungan.png" alt="" aria-hidden="true" />
                    </div>
                    <p>&ldquo;Surya layon — tresna kita tansah urip salawase&rdquo;</p>
                    <div className="wk-closing-back">
                      <button
                        type="button"
                        className="wk-outline-pill"
                        onClick={() => handleGoSection(2)}
                      >
                        ← Kembali ke Acara &amp; Kisah
                      </button>
                    </div>
                  </div>
                </footer>
              </>
            )}
          </article>

          {/* Sticky Maroon Sogan & Antique Gold Bottom Navigation (consistent across all Pernikahan themes) */}
          <nav className="wk-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`wk-nav-tab${effectiveSection === 2 ? " is-active" : ""}`}
              onClick={() => handleGoSection(2)}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              className={`wk-nav-tab${effectiveSection === 3 ? " is-active" : ""}`}
              onClick={() => handleGoSection(3)}
            >
              Amplop &amp; Ucapan
            </button>
          </nav>

          {/* Subtle Floating Auto-Scroll Toggle Pill (matches video UX; pauses on user scroll/touch) */}
          {!previewMode ? (
            <button
              type="button"
              className={`wk-autoscroll-fab${autoScroll ? " is-active" : ""}`}
              onClick={() => setAutoScroll((v) => !v)}
              aria-label={autoScroll ? "Jeda auto-scroll" : "Mulai auto-scroll cerita"}
              title={autoScroll ? "Jeda Auto-Scroll" : "Auto-Scroll"}
            >
              <span aria-hidden="true">{autoScroll ? "⏸" : "↓"}</span>
              <span>{autoScroll ? "Jeda" : "Auto"}</span>
            </button>
          ) : null}
        </main>
      )}

      {/* Full-Screen Interactive Gallery Lightbox Modal */}
      {lightboxIdx !== null && galleryItems[lightboxIdx] ? (
        <div
          className="wk-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto galeri"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="wk-lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <div className="wk-lightbox-top">
              <span className="wk-lightbox-count">
                {lightboxIdx + 1} / {galleryItems.length}
              </span>
              <button
                type="button"
                className="wk-lightbox-close"
                onClick={() => setLightboxIdx(null)}
                aria-label="Tutup pratinjau"
              >
                ✕
              </button>
            </div>

            <div className="wk-lightbox-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={galleryItems[lightboxIdx].url}
                alt={galleryItems[lightboxIdx].caption || coupleDisplay}
                className="wk-lightbox-img"
              />
            </div>

            <div className="wk-lightbox-bar">
              <p className="wk-lightbox-caption">
                {galleryItems[lightboxIdx].caption || coupleDisplay}
              </p>
              {galleryItems.length > 1 ? (
                <div className="wk-lightbox-nav">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx - 1 + galleryItems.length) % galleryItems.length)
                    }
                    aria-label="Foto sebelumnya"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % galleryItems.length)}
                    aria-label="Foto berikutnya"
                  >
                    ›
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
