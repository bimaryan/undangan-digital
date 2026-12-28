"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingBotanicalLeaves } from "@/themes/shared/FallingBotanicalLeaves";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { VerdantGlasshouseOverlay } from "./VerdantGlasshouseOverlay";
import {
  BotanicalDraftRailSvg,
  BotanicalOliveSprigSvg,
  BotanicalValanceSvg,
  ConservatoryGlassLampSvg,
  ConservatoryMullionEdgeSvg,
  ConservatorySconceSvg,
  ConservatorySteelPillar,
  EucalyptusSideCascadeSvg,
  GlasshouseArchCrestSvg,
  OliveBranchDividerSvg,
  TopEucalyptusGarlandSvg,
  VerdantOliveSealSvg,
} from "./VerdantOrnamentsSvg";
import "./verdant-minimalist.css";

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
    desc: "Sebuah pertemuan sederhana di ruang hijau yang tenang membuka percakapan hangat tentang mimpi, karya, dan arah hidup.",
    img: "/images/verdant-minimalist/vm-glasshouse-dawn.jpg",
  },
  {
    time: "2022",
    title: "Tumbuh Bersama",
    desc: "Seperti akar yang menguat dalam diam, kebersamaan kami bertumbuh melalui doa, pengertian, dan dukungan keluarga.",
    img: "/images/verdant-minimalist/vm-botanical-valley.jpg",
  },
  {
    time: "2025",
    title: "Khidmat Lamaran",
    desc: "Di hadapan kedua orang tua dan keluarga tercinta, kami memantapkan niat untuk melangkah menuju ikatan pernikahan.",
    img: "/images/verdant-minimalist/vm-fern-meadow.jpg",
  },
  {
    time: "2026",
    title: "Hari Bahagia",
    desc: "Tibalah hari yang kami nantikan untuk mengucap janji suci dan memulai babak kehidupan baru bersama selamanya.",
    img: "/images/verdant-minimalist/vm-olive-terrace.jpg",
  },
];

const DEFAULT_ACCOUNTS: AccountItem[] = [
  {
    id: "bca",
    type: "bank",
    label: "Bank Central Asia (BCA)",
    no: "1234 5678 90",
    name: "Raka Pratama",
  },
  {
    id: "mandiri",
    type: "bank",
    label: "Bank Mandiri",
    no: "0987 6543 21",
    name: "Nadia Putri",
  },
];

const DEFAULT_DEMO_GALLERY = [
  {
    url: "/images/verdant-minimalist/vm-glasshouse-dawn.jpg",
    caption: "Lorong Rumah Kaca Botani di Cahaya Pagi",
  },
  {
    url: "/images/verdant-minimalist/vm-botanical-valley.jpg",
    caption: "Konservatori Emerald di Lembah Kabut Pinus",
  },
  {
    url: "/images/verdant-minimalist/vm-fern-meadow.jpg",
    caption: "Padang Pakis, Zaitun & Paviliun Kaca Fajar",
  },
  {
    url: "/images/verdant-minimalist/vm-olive-terrace.jpg",
    caption: "Pelataran Batu Travertine & Pohon Zaitun",
  },
  {
    url: "/images/verdant-minimalist-editorial-cover.jpg",
    caption: "Ruang Kaca Arsitektural Verdant Minimalist",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1E3E36", "#86A391", "#B89B67", "#FAF7F0"];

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
  const text = (raw || "Raka & Nadia").trim();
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
  return { first: text || "Raka", second: "Nadia" };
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

export default function VerdantMinimalistTheme({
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

  const coupleDisplay = (data?.nama_anak || "Raka & Nadia").trim();
  const coupleParts = splitCoupleName(coupleDisplay);
  const firstInitial = (coupleParts.first.charAt(0) || "R").toUpperCase();
  const secondInitial = (coupleParts.second.charAt(0) || "N").toUpperCase();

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
    dj.akad_lokasi || data?.lokasi || "Botanical Glasshouse Pavilion, Bandung";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 11.00 WIB");
  const resepsiLokasi =
    dj.resepsi_lokasi || data?.lokasi || "Emerald Conservatory Hall, Bandung";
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
        : "Putra pertama dari Bapak Hendra & Ibu Ratna";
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
    dj.dresscode_note || "Forest Emerald, Sage Eucalyptus, Champagne Brass & Warm Alabaster";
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Emerald Conservatory Serenade";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "",
  });

  // Living Glasshouse Opening & 2-Section State
  const [isOpen, setIsOpen] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [isOpening, setIsOpening] = useState(false);
  const [openingActive, setOpeningActive] = useState(false);
  const [activeSection, setActiveSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [burstKey, setBurstKey] = useState(0);
  const mainRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  // Auto-Scroll Mode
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

  // 2-Frame Settled IntersectionObserver for Verdant Minimalist Scroll Choreography
  useEffect(() => {
    if (effectiveShowCover) return;
    const root = mainRef.current;
    if (!root) return;

    if (!previewMode && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-vm-reveal]"));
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
          if (rect.top < vh * 0.76 && rect.bottom > 0) {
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

  // Top Emerald & Brass Scroll Progress Thread (cached maxScroll)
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

  // Copy state for Bank & Address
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

  // RSVP Form State (clean — no dummy wishes)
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
      setRsvpFeedback("Terima kasih, konfirmasi & doa restu Anda telah tercatat.");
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
      setRsvpFeedback("Terima kasih, konfirmasi & doa restu Anda telah tersimpan.");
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
    <div className={`theme-verdant-minimalist${previewMode ? " is-preview" : ""}`}>
      <FallingBotanicalLeaves
        contained={previewMode}
        count={previewMode ? 12 : 20}
        burstKey={burstKey}
      />

      {/* Signature 4-Stage Verdant Minimalist Living Conservatory Dive-In Opening */}
      <VerdantGlasshouseOverlay
        active={openingActive}
        contained={previewMode}
        judulSampul={judulSampul}
        coupleDisplay={coupleDisplay}
        dateLabel={`${hariAcara}, ${tanggalAcara}`}
        akadJam={akadJam}
        resepsiJam={resepsiJam}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {musikUrl && showMusik && !previewMode && (isOpen || openingActive) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* =================================================================
          SECTION 0: COVER — LIVING EMERALD CONSERVATORY STAGE (FIT 100DVH)
          ================================================================= */}
      {effectiveShowCover ? (
        <main className="vm-cover-viewport" aria-label="Sampul Undangan Verdant Minimalist">
          <div className={`vm-cover-shell${isOpening ? " is-opening" : ""}`}>
            <div
              className="vm-cover-theater"
              onClick={handleOpenDoors}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenDoors();
                }
              }}
              aria-label="Ketuk rumah kaca Verdant Minimalist untuk membuka undangan"
            >
              {/* Emerald-Steel & Champagne Brass Radial Conservatory Arch Crown */}
              <div className="vm-cover-arch-top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/verdant-minimalist/vm-arch-crown.png"
                  alt=""
                  aria-hidden="true"
                  className="vm-arch-crown-img"
                />
                <BotanicalValanceSvg className="vm-botanical-valance" />
              </div>

              {/* Frosted Morning-Dew Glass Panel flanked by Emerald Steel & Swaying Eucalyptus */}
              <div className="vm-cover-stage-body">
                <ConservatorySteelPillar side="left" />
                <ConservatorySteelPillar side="right" />
                <EucalyptusSideCascadeSvg className="vm-eucalyptus-side is-left" />
                <EucalyptusSideCascadeSvg className="vm-eucalyptus-side is-right" />

                <div className="vm-frost-screen">
                  {/* Soft sunlit glasshouse ghost breathing gently behind frosted glass */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/verdant-minimalist/vm-glasshouse-dawn.jpg"
                    alt=""
                    aria-hidden="true"
                    className="vm-frost-bg-ghost"
                  />
                  <div className="vm-frost-lamp-glow" aria-hidden="true" />

                  {/* Living Minimalist Brass & Glass Pendant Lantern */}
                  <ConservatoryGlassLampSvg className="vm-cover-lamp" />

                  {/* Optional Admin Couple Photo Medallion */}
                  {resolvedCoverPhoto.hasCustomPhoto && resolvedCoverPhoto.src ? (
                    <div className="vm-frost-custom-frame">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolvedCoverPhoto.src}
                        alt={`Foto ${coupleDisplay}`}
                        className="vm-frost-custom-img"
                      />
                    </div>
                  ) : null}

                  {/* Couple Typography & Full Schedule Strip */}
                  <div className="vm-frost-copy">
                    <div className="vm-frost-monogram" aria-hidden="true">
                      ✦ THE EMERALD CONSERVATORY ✦
                    </div>
                    <div className="vm-frost-kicker">{judulSampul}</div>
                    <h1 className="vm-frost-couple">{coupleDisplay}</h1>
                    <div className="vm-frost-date">
                      {hariAcara}, {tanggalAcara}
                    </div>

                    <div className="vm-frost-sched">
                      <div className="vm-frost-sched-col">
                        <span className="vm-frost-sched-lbl">AKAD NIKAH</span>
                        <span className="vm-frost-sched-time">{akadJam}</span>
                      </div>
                      <span className="vm-frost-sched-div" aria-hidden="true" />
                      <div className="vm-frost-sched-col">
                        <span className="vm-frost-sched-lbl">RESEPSI</span>
                        <span className="vm-frost-sched-time">{resepsiJam}</span>
                      </div>
                    </div>
                  </div>

                  {/* Twin Fluted Travertine Botanical Planters & Central Olive Wax Seal */}
                  <div className="vm-cover-planters" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/verdant-minimalist/vm-planter-left.png"
                      alt=""
                      className="vm-cover-planter is-left"
                    />
                    <VerdantOliveSealSvg className="vm-cover-seal" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/verdant-minimalist/vm-planter-right.png"
                      alt=""
                      className="vm-cover-planter is-right"
                    />
                  </div>
                </div>
              </div>

              {/* Honed Warm Travertine Stone Ledge with Fresh Eucalyptus */}
              <div className="vm-cover-ledge">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/verdant-minimalist/vm-travertine-ledge.jpg"
                  alt=""
                  aria-hidden="true"
                  className="vm-ledge-img"
                />
              </div>
            </div>

            {/* Bottom Floating Warm Alabaster Guest Card */}
            <div className="vm-guest-card">
              <span className="vm-guest-label">KEPADA YTH.</span>
              <div className="vm-guest-name">{guestName}</div>
              <button
                type="button"
                className="vm-open-btn"
                onClick={handleOpenDoors}
                disabled={isOpening}
              >
                <span aria-hidden="true">✉</span>
                <span>{isOpening ? "Membuka Rumah Kaca..." : "Buka Undangan"}</span>
              </button>
            </div>
          </div>
        </main>
      ) : (
        /* =================================================================
           MAIN INVITATION: 2-SECTION EMERALD CONSERVATORY & ALABASTER SCROLL
           ================================================================= */
        <main ref={mainRef} className="vm-main">
          {!previewMode ? (
            <div className="vm-scroll-progress-track" aria-hidden="true">
              <div ref={progressBarRef} className="vm-scroll-progress-bar" />
            </div>
          ) : null}

          <article
            key={effectiveSection}
            className="vm-scroll-column"
            aria-label="Undangan Verdant Minimalist"
          >
            {effectiveSection === 2 ? (
              <>
                {/* 1. SALAM PEMBUKA + MISTY BOTANICAL VALLEY CONSERVATORY PANORAMA */}
                <section className="vm-sec vm-sec-salam" aria-label="Salam Pembuka">
                  <div className="vm-top-garland" data-vm-reveal="garland-drop">
                    <TopEucalyptusGarlandSvg className="vm-top-garland-svg" />
                  </div>

                  <div className="vm-sec-pad">
                    <div
                      className="vm-seal-badge is-hero"
                      data-vm-reveal="crest-bloom"
                      data-vm-delay="1"
                    >
                      <VerdantOliveSealSvg className="vm-seal-badge-svg" />
                    </div>

                    <div className="vm-bismillah-ar" data-vm-reveal="veil-rise" data-vm-delay="2">
                      بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
                    </div>
                    <div
                      className="vm-bismillah-latin"
                      data-vm-reveal="veil-rise"
                      data-vm-delay="2"
                    >
                      BISMILLAHIRRAHMANIRRAHIM
                    </div>
                    <p className="vm-salam-greeting" data-vm-reveal="veil-rise" data-vm-delay="3">
                      Assalamu&apos;alaikum Warahmatullahi Wabarakatuh
                    </p>
                    <span
                      className="vm-emerald-diamond"
                      data-vm-reveal="veil-rise"
                      data-vm-delay="3"
                      aria-hidden="true"
                    />
                    <p className="vm-salam-body" data-vm-reveal="veil-rise" data-vm-delay="4">
                      {data?.ayat ||
                        "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri hari bahagia pernikahan putra-putri kami:"}
                    </p>
                  </div>

                  {/* Misty Botanical Valley Conservatory Panorama */}
                  <div className="vm-panorama-band" data-vm-reveal="panorama-veil">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/verdant-minimalist/vm-botanical-valley.jpg"
                      alt="Rumah Kaca Konservatori di Lembah Kabut Pagi"
                      className="vm-panorama-img"
                    />
                  </div>
                </section>

                {/* 2. PASANGAN PENGANTIN + SCONCES + FLUTED TRAVERTINE PLANTERS */}
                <section className="vm-sec vm-sec-couple" aria-label="Pasangan Pengantin">
                  <ConservatorySconceSvg className="vm-side-sconce is-left" />
                  <ConservatorySconceSvg className="vm-side-sconce is-right" />

                  <div className="vm-sec-pad">
                    <div className="vm-sec-head" data-vm-reveal="crest-bloom">
                      <div className="vm-seal-badge">
                        <VerdantOliveSealSvg className="vm-seal-badge-svg" />
                      </div>
                      <span className="vm-sec-kicker">THE BRIDE &amp; GROOM</span>
                      <h2 className="vm-sec-title">Pasangan Pengantin</h2>
                    </div>

                    {/* Mempelai Wanita */}
                    <div className="vm-person-block">
                      <div className="vm-person-stage" data-vm-reveal="arch-bloom">
                        <div className="vm-person-arch">
                          {fotoWanita ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={fotoWanita}
                              alt={`Foto ${coupleParts.second || coupleParts.first}`}
                              className="vm-person-photo"
                            />
                          ) : (
                            <div className="vm-person-monogram">{secondInitial}</div>
                          )}
                        </div>
                        {/* Fluted Travertine Planter peeking beside Bride Arch */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/verdant-minimalist/vm-planter-right.png"
                          alt=""
                          aria-hidden="true"
                          className="vm-person-planter is-right"
                          data-vm-reveal="planter-peek-right"
                        />
                      </div>

                      <div className="vm-person-info" data-vm-reveal="veil-rise" data-vm-delay="1">
                        <span className="vm-person-role">CALON MEMPELAI WANITA</span>
                        <h3 className="vm-person-script">
                          {coupleParts.second || coupleParts.first}
                        </h3>
                        <p className="vm-person-parents">{brideParents}</p>
                      </div>
                    </div>

                    <div className="vm-couple-amp" data-vm-reveal="crest-bloom" aria-hidden="true">
                      <span />
                      <em>&amp;</em>
                      <span />
                    </div>

                    {/* Mempelai Pria */}
                    <div className="vm-person-block">
                      <div className="vm-person-stage" data-vm-reveal="arch-bloom">
                        {/* Fluted Travertine Planter peeking beside Groom Arch */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/verdant-minimalist/vm-planter-left.png"
                          alt=""
                          aria-hidden="true"
                          className="vm-person-planter is-left"
                          data-vm-reveal="planter-peek-left"
                        />
                        <div className="vm-person-arch">
                          {fotoPria ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={fotoPria}
                              alt={`Foto ${coupleParts.first}`}
                              className="vm-person-photo"
                            />
                          ) : (
                            <div className="vm-person-monogram">{firstInitial}</div>
                          )}
                        </div>
                      </div>

                      <div className="vm-person-info" data-vm-reveal="veil-rise" data-vm-delay="1">
                        <span className="vm-person-role">CALON MEMPELAI PRIA</span>
                        <h3 className="vm-person-script">{coupleParts.first}</h3>
                        <p className="vm-person-parents">{groomParents}</p>
                      </div>
                    </div>
                  </div>

                  {/* Sunlit Glasshouse Interior Transition Panorama */}
                  <div className="vm-panorama-band is-tall" data-vm-reveal="panorama-veil">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/verdant-minimalist/vm-glasshouse-dawn.jpg"
                      alt="Lorong Rumah Kaca Botani Verdant Minimalist"
                      className="vm-panorama-img"
                    />
                  </div>
                </section>

                {/* 3. KISAH KAMI + OLIVE SPRIGS + ARCHITECTURAL DRAFTING RAIL */}
                <section className="vm-sec vm-sec-story" aria-label="Kisah Kami">
                  <div className="vm-sec-pad">
                    <div className="vm-sec-head is-flanked" data-vm-reveal="crest-bloom">
                      <BotanicalOliveSprigSvg className="vm-flank-sprig is-left" />
                      <div className="vm-sec-head-center">
                        <div className="vm-seal-badge">
                          <VerdantOliveSealSvg className="vm-seal-badge-svg" />
                        </div>
                        <span className="vm-sec-kicker">OUR BOTANICAL STORY</span>
                        <h2 className="vm-sec-title">Kisah Kami</h2>
                      </div>
                      <BotanicalOliveSprigSvg className="vm-flank-sprig is-right" flip />
                    </div>

                    <div className="vm-story-layout">
                      <div className="vm-story-rail" aria-hidden="true">
                        <BotanicalDraftRailSvg className="vm-story-rail-svg" />
                      </div>

                      <div className="vm-story-cards">
                        {timelineItems.map((item, idx) => (
                          <article
                            key={`story-${idx}`}
                            className="vm-story-card"
                            data-vm-reveal="scroll-card"
                            data-vm-delay={String((idx % 3) + 1)}
                          >
                            {idx === 0 || idx === timelineItems.length - 1 ? (
                              <OliveBranchDividerSvg className="vm-story-branch" />
                            ) : null}
                            {item.img ? (
                              <div className="vm-story-media">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={item.img} alt={item.title} className="vm-story-img" />
                              </div>
                            ) : null}
                            <div className="vm-story-body">
                              <div className="vm-story-year">{item.time}</div>
                              <h3 className="vm-story-title">{item.title}</h3>
                              <p className="vm-story-desc">{item.desc}</p>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* 4. MENUJU HARI BAHAGIA (COUNTDOWN + SYMMETRIC OLIVE TERRACE) */}
                {showCountdown ? (
                  <section className="vm-sec vm-sec-countdown" aria-label="Menuju Hari Bahagia">
                    <div className="vm-sec-pad">
                      <div className="vm-sec-head is-flanked" data-vm-reveal="crest-bloom">
                        <BotanicalOliveSprigSvg className="vm-flank-sprig is-left" />
                        <div className="vm-sec-head-center">
                          <div className="vm-seal-badge">
                            <VerdantOliveSealSvg className="vm-seal-badge-svg" />
                          </div>
                          <span className="vm-sec-kicker">HITUNG MUNDUR</span>
                          <h2 className="vm-sec-title">Menuju Hari Bahagia</h2>
                          <p className="vm-cd-date">
                            {hariAcara}, {tanggalAcara}
                          </p>
                        </div>
                        <BotanicalOliveSprigSvg className="vm-flank-sprig is-right" flip />
                      </div>

                      <div className="vm-cd-wrap" data-vm-reveal="countdown-cascade">
                        <GlasshouseArchCrestSvg className="vm-cd-crown" />
                        <div className="vm-cd-grid">
                          <div className="vm-cd-box">
                            <span className="vm-cd-num">{countdown.days}</span>
                            <span className="vm-cd-lbl">HARI</span>
                          </div>
                          <div className="vm-cd-box">
                            <span className="vm-cd-num">{countdown.hours}</span>
                            <span className="vm-cd-lbl">JAM</span>
                          </div>
                          <div className="vm-cd-box">
                            <span className="vm-cd-num">{countdown.mins}</span>
                            <span className="vm-cd-lbl">MENIT</span>
                          </div>
                          <div className="vm-cd-box">
                            <span className="vm-cd-num">{countdown.secs}</span>
                            <span className="vm-cd-lbl">DETIK</span>
                          </div>
                        </div>

                        <a
                          href={gcalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="vm-emerald-pill"
                        >
                          Simpan ke Kalender
                        </a>
                      </div>
                    </div>

                    {/* Symmetrical Sculptural Olive Trees & Travertine Courtyard Terrace */}
                    <div className="vm-panorama-band" data-vm-reveal="panorama-veil">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/verdant-minimalist/vm-olive-terrace.jpg"
                        alt="Pelataran Pohon Zaitun dan Batu Travertine"
                        className="vm-panorama-img"
                      />
                    </div>
                  </section>
                ) : null}

                {/* 5. RANGKAIAN ACARA (AKAD NIKAH & RESEPSI + GLASSHOUSE CROWNS) */}
                <section className="vm-sec vm-sec-events" aria-label="Rangkaian Acara">
                  <div className="vm-sec-pad">
                    <div className="vm-sec-head" data-vm-reveal="crest-bloom">
                      <div className="vm-seal-badge">
                        <VerdantOliveSealSvg className="vm-seal-badge-svg" />
                      </div>
                      <span className="vm-sec-kicker">SAVE THE DATE</span>
                      <h2 className="vm-sec-title">Rangkaian Acara</h2>
                    </div>

                    <div className="vm-events-stack">
                      <div className="vm-event-card" data-vm-reveal="event-arch-left">
                        <GlasshouseArchCrestSvg className="vm-event-crown" />
                        <span className="vm-event-tag">IJAB KABUL</span>
                        <h3 className="vm-event-name">Akad Nikah</h3>
                        <p className="vm-event-date">
                          {hariAcara}, {tanggalAcara}
                        </p>
                        <p className="vm-event-time">{akadJam}</p>
                        <span className="vm-event-rule" aria-hidden="true" />
                        <p className="vm-event-venue">{akadLokasi}</p>
                        {showMaps ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="vm-outline-pill"
                          >
                            Petunjuk Lokasi ↗
                          </a>
                        ) : null}
                      </div>

                      <div className="vm-event-card" data-vm-reveal="event-arch-right">
                        <GlasshouseArchCrestSvg className="vm-event-crown" />
                        <span className="vm-event-tag">GARDEN RECEPTION</span>
                        <h3 className="vm-event-name">Resepsi</h3>
                        <p className="vm-event-date">
                          {hariAcara}, {tanggalAcara}
                        </p>
                        <p className="vm-event-time">{resepsiJam}</p>
                        <span className="vm-event-rule" aria-hidden="true" />
                        <p className="vm-event-venue">{resepsiLokasi}</p>
                        {showMaps ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="vm-outline-pill"
                          >
                            Petunjuk Lokasi ↗
                          </a>
                        ) : null}
                      </div>
                    </div>

                    {/* Dresscode Botanical Palette Strip */}
                    <div className="vm-dresscode-box" data-vm-reveal="veil-rise">
                      <span className="vm-sec-kicker">BUSANA TAMU · DRESSCODE</span>
                      <p className="vm-dresscode-note">{dresscodeNote}</p>
                      <div className="vm-swatches">
                        {dresscodeSwatches.map((hex, i) => (
                          <span
                            key={`dc-${i}`}
                            className="vm-swatch"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* 6. GALERI + ARCHITECTURAL MULLIONS + LIGHTBOX + FERN MEADOW PANORAMA */}
                {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                  <section className="vm-sec vm-sec-gallery" aria-label="Galeri Foto">
                    <ConservatoryMullionEdgeSvg className="vm-side-mullion is-left" />
                    <ConservatoryMullionEdgeSvg className="vm-side-mullion is-right" flip />

                    <div className="vm-sec-pad">
                      <div className="vm-sec-head" data-vm-reveal="crest-bloom">
                        <div className="vm-seal-badge">
                          <VerdantOliveSealSvg className="vm-seal-badge-svg" />
                        </div>
                        <span className="vm-sec-kicker">BOTANICAL GALLERY</span>
                        <h2 className="vm-sec-title">Galeri</h2>
                      </div>

                      <div className="vm-gallery-mosaic" data-vm-reveal="gallery-mosaic">
                        {galleryItems.map((item, idx) => (
                          <button
                            key={`gal-${idx}`}
                            type="button"
                            className={`vm-gal-tile${idx === 0 || idx === 3 ? " is-tall" : ""}`}
                            onClick={() => setLightboxIdx(idx)}
                            aria-label={`Lihat foto ${idx + 1}: ${item.caption || coupleDisplay}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.url}
                              alt={item.caption || `Galeri ${coupleDisplay}`}
                              className="vm-gal-img"
                            />
                            <span className="vm-gal-zoom-badge" aria-hidden="true">
                              ⤢
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Seamless Golden-Hour Fern Meadow & Glass Pavilion Panorama */}
                    <div className="vm-panorama-band" data-vm-reveal="panorama-veil">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/verdant-minimalist/vm-fern-meadow.jpg"
                        alt="Taman Pakis, Zaitun dan Paviliun Kaca Fajar"
                        className="vm-panorama-img"
                      />
                    </div>
                  </section>
                ) : null}

                {/* Section 1 Bottom CTA -> Jump to Section 2 (Amplop & Ucapan) */}
                <div className="vm-section-cta" data-vm-reveal="veil-rise">
                  <button
                    type="button"
                    className="vm-emerald-pill"
                    onClick={() => handleGoSection(3)}
                  >
                    <span>Lanjut ke Amplop &amp; Ucapan</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* SECTION 2 MASTHEAD: AMPLOP & UCAPAN */}
                <div className="vm-top-garland" data-vm-reveal="garland-drop">
                  <TopEucalyptusGarlandSvg className="vm-top-garland-svg" />
                </div>

                {/* 1. TURUT MENGUNDANG (TAMU KEHORMATAN — PALING ATAS DI SECTION 2) */}
                {turutMengundangList.length > 0 ? (
                  <section className="vm-sec vm-sec-turut" aria-label="Turut Mengundang">
                    <div className="vm-sec-pad">
                      <div className="vm-sec-head" data-vm-reveal="crest-bloom">
                        <span className="vm-sec-kicker">TAMU KEHORMATAN</span>
                        <h2 className="vm-sec-title">Turut Mengundang</h2>
                      </div>
                      <div className="vm-turut-box" data-vm-reveal="veil-rise" data-vm-delay="1">
                        <ul className="vm-turut-list">
                          {turutMengundangList.map((item, idx) => (
                            <li key={`tm-${idx}`}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </section>
                ) : null}

                {/* Consistent Gratitude Welcome Card */}
                <div className="vm-sec-pad vm-gratitude-wrap">
                  <div className="vm-back-divider" data-vm-reveal="veil-rise" aria-hidden="true">
                    <span />
                    <em />
                    <span />
                  </div>
                  <div className="vm-gratitude-card" data-vm-reveal="arch-bloom" data-vm-delay="1">
                    <div className="vm-gratitude-art" aria-hidden="true">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/verdant-minimalist/vm-planter-left.png"
                        alt=""
                        className="vm-gratitude-planter"
                      />
                      <VerdantOliveSealSvg className="vm-gratitude-seal" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/verdant-minimalist/vm-planter-right.png"
                        alt=""
                        className="vm-gratitude-planter"
                      />
                    </div>
                    <p className="vm-gratitude-note">
                      Merupakan kehormatan &amp; kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
                      berkenan hadir memberikan doa restu.
                    </p>
                  </div>
                </div>

                {/* 7. WEDDING GIFT (METALLIC DEEP EMERALD & CHAMPAGNE BRASS BANK CARDS) */}
                {showAmplop && accounts.length > 0 ? (
                  <section className="vm-sec vm-sec-gift" aria-label="Wedding Gift">
                    <div className="vm-sec-pad">
                      <div className="vm-sec-head" data-vm-reveal="crest-bloom">
                        <div className="vm-seal-badge">
                          <VerdantOliveSealSvg className="vm-seal-badge-svg" />
                        </div>
                        <span className="vm-sec-kicker">TANDA KASIH</span>
                        <h2 className="vm-sec-title">Wedding Gift</h2>
                        <p className="vm-gift-intro">
                          Doa restu Anda merupakan karunia terindah bagi kami. Namun jika berkenan
                          memberikan tanda kasih, dapat melalui rekening berikut:
                        </p>
                      </div>

                      <div className="vm-gift-stack">
                        {accounts.map((acc, idx) => {
                          const key = acc.id || `acc-${idx}`;
                          return (
                            <div
                              key={key}
                              className="vm-emerald-bank-card"
                              data-vm-reveal="emerald-card"
                              data-vm-delay={String((idx % 3) + 1)}
                            >
                              <div className="vm-bank-top">
                                <span className="vm-bank-chip" aria-hidden="true" />
                                <span className="vm-bank-label">{acc.label}</span>
                              </div>
                              <div className="vm-bank-no">{acc.no}</div>
                              <div className="vm-bank-holder">a.n. {acc.name}</div>
                              <div className="vm-bank-actions">
                                <button
                                  type="button"
                                  className="vm-brass-copy-btn"
                                  onClick={() => handleCopyText(key, acc.no.replace(/\s+/g, ""))}
                                >
                                  {copiedKey === key ? "✓ Tersalin" : "Salin Nomor"}
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {alamatKeluarga ? (
                          <div className="vm-kado-card" data-vm-reveal="scroll-card">
                            <span className="vm-kado-icon" aria-hidden="true">
                              🎁
                            </span>
                            <h3 className="vm-kado-title">Kirim Kado</h3>
                            <p className="vm-kado-name">{coupleDisplay}</p>
                            <p className="vm-kado-addr">{alamatKeluarga}</p>
                            <button
                              type="button"
                              className="vm-outline-pill"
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

                {/* 8. UCAPAN & DOA — CONSERVATORY GUESTBOOK (CLEAN FORM, NO DUMMY WISHES) */}
                {showRsvp ? (
                  <section className="vm-sec vm-sec-rsvp" aria-label="Ucapan dan Doa">
                    <div className="vm-sec-pad">
                      <div className="vm-sec-head" data-vm-reveal="crest-bloom">
                        <div className="vm-seal-badge">
                          <VerdantOliveSealSvg className="vm-seal-badge-svg" />
                        </div>
                        <span className="vm-sec-kicker">KONFIRMASI KEHADIRAN</span>
                        <h2 className="vm-sec-title">Ucapan &amp; Doa</h2>
                      </div>

                      <div className="vm-rsvp-card" data-vm-reveal="guestbook-rise">
                        <GlasshouseArchCrestSvg className="vm-rsvp-crown" />
                        <h3 className="vm-rsvp-subtitle">Buku Tamu Konservatori</h3>

                        <form
                          className="vm-rsvp-form"
                          onSubmit={
                            previewMode
                              ? (e) => {
                                  e.preventDefault();
                                  handleSubmitRsvp();
                                }
                              : handleSubmitRsvp
                          }
                        >
                          <input
                            type="text"
                            className="vm-input"
                            value={rsvpName}
                            onChange={(e) => setRsvpName(e.target.value)}
                            placeholder="Nama lengkap Anda"
                            aria-label="Nama lengkap Anda"
                            required={!previewMode}
                          />

                          <div
                            className="vm-presence-row"
                            role="radiogroup"
                            aria-label="Konfirmasi Kehadiran"
                          >
                            <button
                              type="button"
                              className={`vm-presence-btn${rsvpHadir === "Hadir" ? " is-active" : ""}`}
                              onClick={() => setRsvpHadir("Hadir")}
                            >
                              ✓ Hadir
                            </button>
                            <button
                              type="button"
                              className={`vm-presence-btn${
                                rsvpHadir === "Tidak Hadir" ? " is-active" : ""
                              }`}
                              onClick={() => setRsvpHadir("Tidak Hadir")}
                            >
                              ✗ Tidak Hadir
                            </button>
                          </div>

                          <textarea
                            className="vm-textarea"
                            value={rsvpMsg}
                            onChange={(e) => setRsvpMsg(e.target.value)}
                            placeholder={`Tulis ucapan & doa terbaik untuk ${coupleDisplay}...`}
                            aria-label="Ucapan dan Doa"
                            rows={3}
                          />

                          <button
                            type="submit"
                            className="vm-emerald-pill is-full"
                            disabled={rsvpSending}
                          >
                            {rsvpSending ? "Mengirim..." : "✦ Kirim Konfirmasi & Ucapan"}
                          </button>

                          {rsvpFeedback ? (
                            <div className="vm-rsvp-feedback">{rsvpFeedback}</div>
                          ) : null}
                        </form>
                      </div>
                    </div>
                  </section>
                ) : null}

                {/* 9. TERIMA KASIH + GRAND LIVING CLOSING GLASSHOUSE STAGE */}
                <footer className="vm-sec vm-sec-closing" aria-label="Terima Kasih">
                  <div className="vm-sec-pad">
                    <div className="vm-seal-badge" data-vm-reveal="crest-bloom">
                      <VerdantOliveSealSvg className="vm-seal-badge-svg" />
                    </div>
                    <h2 className="vm-closing-script" data-vm-reveal="veil-rise" data-vm-delay="1">
                      Terima Kasih
                    </h2>
                    <p className="vm-closing-body" data-vm-reveal="veil-rise" data-vm-delay="2">
                      {footerText}
                    </p>

                    <div className="vm-closing-sig" data-vm-reveal="veil-rise" data-vm-delay="3">
                      <span className="vm-sec-kicker">{sekeluarga.toUpperCase()}</span>
                      <div className="vm-closing-couple">{coupleDisplay}</div>
                      <div className="vm-closing-date">{dateCode}</div>
                      <p className="vm-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </p>
                    </div>
                  </div>

                  {/* Grand Living Closing Glasshouse Conservatory Stage */}
                  <div className="vm-closing-stage" data-vm-reveal="closing-stage">
                    <div className="vm-closing-arch-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/verdant-minimalist/vm-arch-crown.png"
                        alt=""
                        aria-hidden="true"
                        className="vm-arch-crown-img"
                      />
                      <BotanicalValanceSvg className="vm-botanical-valance" />
                    </div>

                    <div className="vm-closing-window">
                      <ConservatorySteelPillar side="left" />
                      <ConservatorySteelPillar side="right" />
                      <EucalyptusSideCascadeSvg className="vm-eucalyptus-side is-left" />
                      <EucalyptusSideCascadeSvg className="vm-eucalyptus-side is-right" />

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/verdant-minimalist/vm-glasshouse-dawn.jpg"
                        alt="Rumah Kaca Konservatori Verdant Minimalist"
                        className="vm-closing-bg"
                      />
                      <ConservatoryGlassLampSvg className="vm-closing-lamp" />

                      <div className="vm-closing-planters" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/verdant-minimalist/vm-planter-left.png"
                          alt=""
                          className="vm-closing-planter is-left"
                        />
                        <VerdantOliveSealSvg className="vm-closing-seal" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/verdant-minimalist/vm-planter-right.png"
                          alt=""
                          className="vm-closing-planter is-right"
                        />
                      </div>
                    </div>

                    <div className="vm-closing-ledge">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/verdant-minimalist/vm-travertine-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="vm-ledge-img"
                      />
                    </div>
                  </div>

                  {/* Closing Botanical Proverb & Back Button */}
                  <div className="vm-closing-proverb" data-vm-reveal="veil-rise">
                    <div className="vm-seal-badge is-mini">
                      <VerdantOliveSealSvg className="vm-seal-badge-svg" />
                    </div>
                    <p>&ldquo;Like an olive grove in morning light — rooted in calm, evergreen in love.&rdquo;</p>
                    <div className="vm-closing-back">
                      <button
                        type="button"
                        className="vm-outline-pill"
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

          {/* Sticky Forest Emerald & Brass Bottom Navigation */}
          <nav className="vm-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`vm-nav-tab${effectiveSection === 2 ? " is-active" : ""}`}
              onClick={() => handleGoSection(2)}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              className={`vm-nav-tab${effectiveSection === 3 ? " is-active" : ""}`}
              onClick={() => handleGoSection(3)}
            >
              Amplop &amp; Ucapan
            </button>
          </nav>
        </main>
      )}

      {/* Full-Screen Interactive Gallery Lightbox Modal */}
      {lightboxIdx !== null && galleryItems[lightboxIdx] ? (
        <div
          className="vm-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto galeri"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="vm-lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <div className="vm-lightbox-top">
              <span className="vm-lightbox-count">
                {lightboxIdx + 1} / {galleryItems.length}
              </span>
              <button
                type="button"
                className="vm-lightbox-close"
                onClick={() => setLightboxIdx(null)}
                aria-label="Tutup pratinjau"
              >
                ✕
              </button>
            </div>

            <div className="vm-lightbox-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={galleryItems[lightboxIdx].url}
                alt={galleryItems[lightboxIdx].caption || coupleDisplay}
                className="vm-lightbox-img"
              />
            </div>

            <div className="vm-lightbox-bar">
              <p className="vm-lightbox-caption">
                {galleryItems[lightboxIdx].caption || coupleDisplay}
              </p>
              {galleryItems.length > 1 ? (
                <div className="vm-lightbox-nav">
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
