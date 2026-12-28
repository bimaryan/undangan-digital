"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingAmethystBlossoms } from "@/themes/shared/FallingAmethystBlossoms";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { RoyalAmethystCathedralOverlay } from "./RoyalAmethystCathedralOverlay";
import {
  ChateauButterflySvg,
  ChateauChandelierLampSvg,
  ChateauIronPillar,
  ChateauSconceSvg,
  FrenchCrestArchSvg,
  IronScrollEdgeSvg,
  LavenderSilkRailSvg,
  RoyalAmethystSealSvg,
  TopWisteriaGarlandSvg,
  WisteriaBranchDividerSvg,
  WisteriaSideCascadeSvg,
  WisteriaValanceSvg,
} from "./RoyalAmethystOrnamentsSvg";
import "./royal-amethyst.css";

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
    desc: "Berawal dari perkenalan hangat di sebuah galeri seni, percakapan sederhana perlahan menumbuhkan rasa saling percaya dan kekaguman.",
    img: "/images/royal-amethyst/ra-chateau-dawn.jpg",
  },
  {
    time: "2022",
    title: "Menapaki Kebersamaan",
    desc: "Berbagai musim kami lalui bersama dalam doa, dukungan keluarga, serta tawa kecil yang selalu menghangatkan hati.",
    img: "/images/royal-amethyst/ra-chateau-valley.jpg",
  },
  {
    time: "2025",
    title: "Lamaran & Restu Keluarga",
    desc: "Dengan penuh haru dan syukur, kedua keluarga besar merestui langkah kami untuk mengikat janji suci di hadapan-Nya.",
    img: "/images/royal-amethyst/ra-lavender-hills.jpg",
  },
  {
    time: "2026",
    title: "Hari Pernikahan",
    desc: "Hari yang dinantikan pun tiba — memulai babak baru kehidupan berdua dalam ikatan suci pernikahan yang penuh berkah.",
    img: "/images/royal-amethyst/ra-fountain-terrace.jpg",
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
    url: "/images/royal-amethyst/ra-chateau-dawn.jpg",
    caption: "Lorong Pergola Wisteria Menuju Kastil Pagi",
  },
  {
    url: "/images/royal-amethyst/ra-chateau-valley.jpg",
    caption: "Kastil Pualam dalam Kabut Lembah Fajar",
  },
  {
    url: "/images/royal-amethyst/ra-lavender-hills.jpg",
    caption: "Hamparan Kebun Lavender & Rotunda Klasik",
  },
  {
    url: "/images/royal-amethyst/ra-fountain-terrace.jpg",
    caption: "Pelataran Paviliun Taman & Cemara Topiari",
  },
  {
    url: "/images/royal-amethyst-editorial-cover.jpg",
    caption: "Kemegahan Taman Wisteria Royal Amethyst",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#3D1F46", "#8B5EB0", "#C8A055", "#FBF7EE"];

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

export default function RoyalAmethystTheme({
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
    dj.akad_lokasi || data?.lokasi || "Grand Château Pavilion, Bandung";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 11.00 WIB");
  const resepsiLokasi =
    dj.resepsi_lokasi || data?.lokasi || "Grand Château Ballroom, Bandung";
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
    dj.dresscode_note || "Royal Plum, Soft Lilac Wisteria, Champagne Gold & Warm Ivory";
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Château Wisteria Waltz";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "",
  });

  // Living Château Gate Opening & 2-Section State
  const [isOpen, setIsOpen] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [isOpening, setIsOpening] = useState(false);
  const [openingActive, setOpeningActive] = useState(false);
  const [activeSection, setActiveSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [burstKey, setBurstKey] = useState(0);
  const mainRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  // Cinematic Auto-Scroll Mode (pauses automatically on user scroll/touch)
  const [autoScroll, setAutoScroll] = useState(false);
  const autoScrollRef = useRef(false);

  const effectiveShowCover = previewMode ? (previewSection ?? 1) === 1 : !isOpen;
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : activeSection;

  const handleOpenGate = () => {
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

  useEffect(() => {
    autoScrollRef.current = autoScroll;
  }, [autoScroll]);

  useEffect(() => {
    if (!autoScroll || effectiveShowCover || previewMode) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let last = 0;
    const stopAuto = () => setAutoScroll(false);

    const step = (now: number) => {
      if (!autoScrollRef.current) return;
      const dt = last ? Math.min(40, now - last) : 16.67;
      last = now;
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxY - 2) {
        setAutoScroll(false);
        return;
      }
      window.scrollBy({
        top: (dt / 16.67) * 1.15,
        left: 0,
        behavior: "instant" as ScrollBehavior,
      });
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

  // 2-Frame Settled IntersectionObserver for Royal Amethyst Scroll Choreography
  useEffect(() => {
    if (effectiveShowCover) return;
    const root = mainRef.current;
    if (!root) return;

    if (!previewMode && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-ra-reveal]"));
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

  // Top Amethyst & Gold Scroll Progress Thread (cached maxScroll)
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

  // RSVP Form State (clean — no dummy guestbook wishes!)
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
    <div className={`theme-royal-amethyst${previewMode ? " is-preview" : ""}`}>
      <FallingAmethystBlossoms
        contained={previewMode}
        count={previewMode ? 12 : 20}
        burstKey={burstKey}
      />

      {/* Signature 4-Stage Royal Amethyst Living Château Gate Dive-In Opening */}
      <RoyalAmethystCathedralOverlay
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
          SECTION 0: COVER — LIVING FRENCH CHÂTEAU GATE STAGE (FIT 100DVH)
          ================================================================= */}
      {effectiveShowCover ? (
        <main className="ra-cover-viewport" aria-label="Sampul Undangan Royal Amethyst">
          <div className={`ra-cover-shell${isOpening ? " is-opening" : ""}`}>
            <div
              className="ra-cover-theater"
              onClick={handleOpenGate}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenGate();
                }
              }}
              aria-label="Ketuk gerbang kastil Royal Amethyst untuk membuka undangan"
            >
              {/* Wrought-Iron & Faceted Amethyst Fleur-de-Lis Gate Crown */}
              <div className="ra-cover-gate-top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/royal-amethyst/ra-gate-crown.png"
                  alt=""
                  aria-hidden="true"
                  className="ra-gate-crown-img"
                />
                <WisteriaValanceSvg className="ra-wisteria-valance" />
              </div>

              {/* Luminous Silk Veil Gate Window flanked by Iron Pilasters & Swaying Wisteria */}
              <div className="ra-cover-stage-body">
                <ChateauIronPillar side="left" />
                <ChateauIronPillar side="right" />
                <WisteriaSideCascadeSvg className="ra-wisteria-side is-left" />
                <WisteriaSideCascadeSvg className="ra-wisteria-side is-right" />

                <div className="ra-veil-screen">
                  {/* Soft sunlit château ghost breathing gently behind the sheer silk veil */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/royal-amethyst/ra-chateau-dawn.jpg"
                    alt=""
                    aria-hidden="true"
                    className="ra-veil-bg-ghost"
                  />
                  <div className="ra-veil-lamp-glow" aria-hidden="true" />

                  {/* Living Flickering French Crystal & Amethyst Chandelier Pendant */}
                  <ChateauChandelierLampSvg className="ra-cover-chandelier" />

                  {/* Optional Admin Couple Photo Medallion */}
                  {resolvedCoverPhoto.hasCustomPhoto && resolvedCoverPhoto.src ? (
                    <div className="ra-veil-custom-frame">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolvedCoverPhoto.src}
                        alt={`Foto ${coupleDisplay}`}
                        className="ra-veil-custom-img"
                      />
                    </div>
                  ) : null}

                  {/* Couple Typography & Full Schedule Strip */}
                  <div className="ra-veil-copy">
                    <div className="ra-veil-monogram" aria-hidden="true">
                      ✦ LE PORTAIL D&apos;AMÉTHYSTE ✦
                    </div>
                    <div className="ra-veil-kicker">{judulSampul}</div>
                    <h1 className="ra-veil-couple">{coupleDisplay}</h1>
                    <div className="ra-veil-date">
                      {hariAcara}, {tanggalAcara}
                    </div>

                    <div className="ra-veil-sched">
                      <div className="ra-veil-sched-col">
                        <span className="ra-veil-sched-lbl">AKAD NIKAH</span>
                        <span className="ra-veil-sched-time">{akadJam}</span>
                      </div>
                      <span className="ra-veil-sched-div" aria-hidden="true" />
                      <div className="ra-veil-sched-col">
                        <span className="ra-veil-sched-lbl">RESEPSI</span>
                        <span className="ra-veil-sched-time">{resepsiJam}</span>
                      </div>
                    </div>
                  </div>

                  {/* Living Medici Stone Floral Urns & Central Royal Amethyst Wax Seal */}
                  <div className="ra-cover-urns" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/royal-amethyst/ra-urn-left.png"
                      alt=""
                      className="ra-cover-urn is-left"
                    />
                    <RoyalAmethystSealSvg className="ra-cover-seal" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/royal-amethyst/ra-urn-right.png"
                      alt=""
                      className="ra-cover-urn is-right"
                    />
                  </div>
                </div>
              </div>

              {/* Honed Limestone Château Balustrade with Fallen Wisteria Petals */}
              <div className="ra-cover-balustrade">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/royal-amethyst/ra-balustrade.jpg"
                  alt=""
                  aria-hidden="true"
                  className="ra-balustrade-img"
                />
              </div>
            </div>

            {/* Bottom Floating Warm Cream Guest Card */}
            <div className="ra-guest-card">
              <span className="ra-guest-label">KEPADA YTH.</span>
              <div className="ra-guest-name">{guestName}</div>
              <button
                type="button"
                className="ra-open-btn"
                onClick={handleOpenGate}
                disabled={isOpening}
              >
                <span aria-hidden="true">✉</span>
                <span>{isOpening ? "Membuka Gerbang..." : "Buka Undangan"}</span>
              </button>
            </div>
          </div>
        </main>
      ) : (
        /* =================================================================
           MAIN INVITATION: 2-SECTION FRENCH CHÂTEAU & WISTERIA SCROLL
           ================================================================= */
        <main ref={mainRef} className="ra-main">
          {!previewMode ? (
            <div className="ra-scroll-progress-track" aria-hidden="true">
              <div ref={progressBarRef} className="ra-scroll-progress-bar" />
            </div>
          ) : null}

          <article
            key={effectiveSection}
            className="ra-scroll-column"
            aria-label="Undangan Royal Amethyst"
          >
            {effectiveSection === 2 ? (
              <>
                {/* 1. SALAM PEMBUKA + MISTY FRENCH CHÂTEAU VALLEY PANORAMA */}
                <section className="ra-sec ra-sec-salam" aria-label="Salam Pembuka">
                  <div className="ra-top-garland" data-ra-reveal="garland-drop">
                    <TopWisteriaGarlandSvg className="ra-top-garland-svg" />
                  </div>

                  <div className="ra-sec-pad">
                    <div
                      className="ra-seal-badge is-hero"
                      data-ra-reveal="crest-bloom"
                      data-ra-delay="1"
                    >
                      <RoyalAmethystSealSvg className="ra-seal-badge-svg" />
                    </div>

                    <div className="ra-bismillah-ar" data-ra-reveal="veil-rise" data-ra-delay="2">
                      بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
                    </div>
                    <div
                      className="ra-bismillah-latin"
                      data-ra-reveal="veil-rise"
                      data-ra-delay="2"
                    >
                      BISMILLAHIRRAHMANIRRAHIM
                    </div>
                    <p className="ra-salam-greeting" data-ra-reveal="veil-rise" data-ra-delay="3">
                      Assalamu&apos;alaikum Warahmatullahi Wabarakatuh
                    </p>
                    <span
                      className="ra-plum-diamond"
                      data-ra-reveal="veil-rise"
                      data-ra-delay="3"
                      aria-hidden="true"
                    />
                    <p className="ra-salam-body" data-ra-reveal="veil-rise" data-ra-delay="4">
                      {data?.ayat ||
                        "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri hari bahagia pernikahan putra-putri kami:"}
                    </p>
                  </div>

                  {/* Seamless Fine-Art French Château Valley Morning Mist Panorama */}
                  <div className="ra-panorama-band" data-ra-reveal="panorama-veil">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/royal-amethyst/ra-chateau-valley.jpg"
                      alt="Kastil Prancis dalam Kabut Fajar"
                      className="ra-panorama-img"
                    />
                  </div>
                </section>

                {/* 2. PASANGAN PENGANTIN + CHÂTEAU SCONCES + MEDICI FLORAL URNS */}
                <section className="ra-sec ra-sec-couple" aria-label="Pasangan Pengantin">
                  <ChateauSconceSvg className="ra-side-sconce is-left" />
                  <ChateauSconceSvg className="ra-side-sconce is-right" />

                  <div className="ra-sec-pad">
                    <div className="ra-sec-head" data-ra-reveal="crest-bloom">
                      <div className="ra-seal-badge">
                        <RoyalAmethystSealSvg className="ra-seal-badge-svg" />
                      </div>
                      <span className="ra-sec-kicker">THE BRIDE &amp; GROOM</span>
                      <h2 className="ra-sec-title">Pasangan Pengantin</h2>
                    </div>

                    {/* Mempelai Wanita */}
                    <div className="ra-person-block">
                      <div className="ra-person-stage" data-ra-reveal="arch-bloom">
                        <div className="ra-person-arch">
                          {fotoWanita ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={fotoWanita}
                              alt={`Foto ${coupleParts.second || coupleParts.first}`}
                              className="ra-person-photo"
                            />
                          ) : (
                            <div className="ra-person-monogram">{secondInitial}</div>
                          )}
                        </div>
                        {/* Medici Wisteria Urn peeking beside Bride Arch */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/royal-amethyst/ra-urn-right.png"
                          alt=""
                          aria-hidden="true"
                          className="ra-person-urn is-right"
                          data-ra-reveal="urn-peek-right"
                        />
                      </div>

                      <div className="ra-person-info" data-ra-reveal="veil-rise" data-ra-delay="1">
                        <span className="ra-person-role">CALON MEMPELAI WANITA</span>
                        <h3 className="ra-person-script">
                          {coupleParts.second || coupleParts.first}
                        </h3>
                        <p className="ra-person-parents">{brideParents}</p>
                      </div>
                    </div>

                    <div className="ra-couple-amp" data-ra-reveal="crest-bloom" aria-hidden="true">
                      <span />
                      <em>&amp;</em>
                      <span />
                    </div>

                    {/* Mempelai Pria */}
                    <div className="ra-person-block">
                      <div className="ra-person-stage" data-ra-reveal="arch-bloom">
                        {/* Medici Wisteria Urn peeking beside Groom Arch */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/royal-amethyst/ra-urn-left.png"
                          alt=""
                          aria-hidden="true"
                          className="ra-person-urn is-left"
                          data-ra-reveal="urn-peek-left"
                        />
                        <div className="ra-person-arch">
                          {fotoPria ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={fotoPria}
                              alt={`Foto ${coupleParts.first}`}
                              className="ra-person-photo"
                            />
                          ) : (
                            <div className="ra-person-monogram">{firstInitial}</div>
                          )}
                        </div>
                      </div>

                      <div className="ra-person-info" data-ra-reveal="veil-rise" data-ra-delay="1">
                        <span className="ra-person-role">CALON MEMPELAI PRIA</span>
                        <h3 className="ra-person-script">{coupleParts.first}</h3>
                        <p className="ra-person-parents">{groomParents}</p>
                      </div>
                    </div>
                  </div>

                  {/* Sunlit Wisteria Pergola Château Transition Panorama */}
                  <div className="ra-panorama-band is-chateau" data-ra-reveal="panorama-veil">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/royal-amethyst/ra-chateau-dawn.jpg"
                      alt="Lorong Taman Pergola Wisteria Kastil"
                      className="ra-panorama-img"
                    />
                  </div>
                </section>

                {/* 3. KISAH KAMI + BUTTERFLIES + VERTICAL LAVENDER SILK RAIL */}
                <section className="ra-sec ra-sec-story" aria-label="Kisah Kami">
                  <div className="ra-sec-pad">
                    <div className="ra-sec-head is-flanked" data-ra-reveal="crest-bloom">
                      <ChateauButterflySvg className="ra-flank-butterfly is-left" />
                      <div className="ra-sec-head-center">
                        <div className="ra-seal-badge">
                          <RoyalAmethystSealSvg className="ra-seal-badge-svg" />
                        </div>
                        <span className="ra-sec-kicker">NOTRE HISTOIRE</span>
                        <h2 className="ra-sec-title">Kisah Kami</h2>
                      </div>
                      <ChateauButterflySvg className="ra-flank-butterfly is-right" flip />
                    </div>

                    <div className="ra-story-layout">
                      <div className="ra-story-rail" aria-hidden="true">
                        <LavenderSilkRailSvg className="ra-story-rail-svg" />
                      </div>

                      <div className="ra-story-cards">
                        {timelineItems.map((item, idx) => (
                          <article
                            key={`story-${idx}`}
                            className="ra-story-card"
                            data-ra-reveal="scroll-card"
                            data-ra-delay={String((idx % 3) + 1)}
                          >
                            {idx === 0 || idx === timelineItems.length - 1 ? (
                              <WisteriaBranchDividerSvg className="ra-story-branch" />
                            ) : null}
                            {item.img ? (
                              <div className="ra-story-media">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={item.img} alt={item.title} className="ra-story-img" />
                              </div>
                            ) : null}
                            <div className="ra-story-body">
                              <div className="ra-story-year">{item.time}</div>
                              <h3 className="ra-story-title">{item.title}</h3>
                              <p className="ra-story-desc">{item.desc}</p>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* 4. MENUJU HARI BAHAGIA (COUNTDOWN + SYMMETRIC GARDEN PAVILIONS) */}
                {showCountdown ? (
                  <section className="ra-sec ra-sec-countdown" aria-label="Menuju Hari Bahagia">
                    <div className="ra-sec-pad">
                      <div className="ra-sec-head is-flanked" data-ra-reveal="crest-bloom">
                        <ChateauButterflySvg className="ra-flank-butterfly is-left" />
                        <div className="ra-sec-head-center">
                          <div className="ra-seal-badge">
                            <RoyalAmethystSealSvg className="ra-seal-badge-svg" />
                          </div>
                          <span className="ra-sec-kicker">HITUNG MUNDUR</span>
                          <h2 className="ra-sec-title">Menuju Hari Bahagia</h2>
                          <p className="ra-cd-date">
                            {hariAcara}, {tanggalAcara}
                          </p>
                        </div>
                        <ChateauButterflySvg className="ra-flank-butterfly is-right" flip />
                      </div>

                      <div className="ra-cd-wrap" data-ra-reveal="countdown-cascade">
                        <FrenchCrestArchSvg className="ra-cd-crown" />
                        <div className="ra-cd-grid">
                          <div className="ra-cd-box">
                            <span className="ra-cd-num">{countdown.days}</span>
                            <span className="ra-cd-lbl">HARI</span>
                          </div>
                          <div className="ra-cd-box">
                            <span className="ra-cd-num">{countdown.hours}</span>
                            <span className="ra-cd-lbl">JAM</span>
                          </div>
                          <div className="ra-cd-box">
                            <span className="ra-cd-num">{countdown.mins}</span>
                            <span className="ra-cd-lbl">MENIT</span>
                          </div>
                          <div className="ra-cd-box">
                            <span className="ra-cd-num">{countdown.secs}</span>
                            <span className="ra-cd-lbl">DETIK</span>
                          </div>
                        </div>

                        <a
                          href={gcalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ra-plum-pill"
                        >
                          Simpan ke Kalender
                        </a>
                      </div>
                    </div>

                    {/* Symmetrical French Limestone Garden Pavilions & Topiary Terrace */}
                    <div className="ra-panorama-band" data-ra-reveal="panorama-veil">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/royal-amethyst/ra-fountain-terrace.jpg"
                        alt="Pelataran Paviliun Taman Kastil"
                        className="ra-panorama-img"
                      />
                    </div>
                  </section>
                ) : null}

                {/* 5. RANGKAIAN ACARA (AKAD NIKAH & RESEPSI + FLEUR-DE-LIS CROWNS) */}
                <section className="ra-sec ra-sec-events" aria-label="Rangkaian Acara">
                  <div className="ra-sec-pad">
                    <div className="ra-sec-head" data-ra-reveal="crest-bloom">
                      <div className="ra-seal-badge">
                        <RoyalAmethystSealSvg className="ra-seal-badge-svg" />
                      </div>
                      <span className="ra-sec-kicker">SAVE THE DATE</span>
                      <h2 className="ra-sec-title">Rangkaian Acara</h2>
                    </div>

                    <div className="ra-events-stack">
                      <div className="ra-event-card" data-ra-reveal="event-arch-left">
                        <FrenchCrestArchSvg className="ra-event-crown" />
                        <span className="ra-event-tag">IJAB KABUL</span>
                        <h3 className="ra-event-name">Akad Nikah</h3>
                        <p className="ra-event-date">
                          {hariAcara}, {tanggalAcara}
                        </p>
                        <p className="ra-event-time">{akadJam}</p>
                        <span className="ra-event-rule" aria-hidden="true" />
                        <p className="ra-event-venue">{akadLokasi}</p>
                        {showMaps ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ra-outline-pill"
                          >
                            Petunjuk Lokasi ↗
                          </a>
                        ) : null}
                      </div>

                      <div className="ra-event-card" data-ra-reveal="event-arch-right">
                        <FrenchCrestArchSvg className="ra-event-crown" />
                        <span className="ra-event-tag">ROYAL RECEPTION</span>
                        <h3 className="ra-event-name">Resepsi</h3>
                        <p className="ra-event-date">
                          {hariAcara}, {tanggalAcara}
                        </p>
                        <p className="ra-event-time">{resepsiJam}</p>
                        <span className="ra-event-rule" aria-hidden="true" />
                        <p className="ra-event-venue">{resepsiLokasi}</p>
                        {showMaps ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ra-outline-pill"
                          >
                            Petunjuk Lokasi ↗
                          </a>
                        ) : null}
                      </div>
                    </div>

                    {/* Dresscode Amethyst Palette Strip */}
                    <div className="ra-dresscode-box" data-ra-reveal="veil-rise">
                      <span className="ra-sec-kicker">BUSANA TAMU · DRESSCODE</span>
                      <p className="ra-dresscode-note">{dresscodeNote}</p>
                      <div className="ra-swatches">
                        {dresscodeSwatches.map((hex, i) => (
                          <span
                            key={`dc-${i}`}
                            className="ra-swatch"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* 6. GALERI + IRON SCROLLWORK EDGES + LIGHTBOX + LAVENDER HILLS PANORAMA */}
                {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                  <section className="ra-sec ra-sec-gallery" aria-label="Galeri Foto">
                    <IronScrollEdgeSvg className="ra-side-iron is-left" />
                    <IronScrollEdgeSvg className="ra-side-iron is-right" flip />

                    <div className="ra-sec-pad">
                      <div className="ra-sec-head" data-ra-reveal="crest-bloom">
                        <div className="ra-seal-badge">
                          <RoyalAmethystSealSvg className="ra-seal-badge-svg" />
                        </div>
                        <span className="ra-sec-kicker">GALERIE D&apos;AMOUR</span>
                        <h2 className="ra-sec-title">Galeri</h2>
                      </div>

                      <div className="ra-gallery-mosaic" data-ra-reveal="gallery-mosaic">
                        {galleryItems.map((item, idx) => (
                          <button
                            key={`gal-${idx}`}
                            type="button"
                            className={`ra-gal-tile${idx === 0 || idx === 3 ? " is-tall" : ""}`}
                            onClick={() => setLightboxIdx(idx)}
                            aria-label={`Lihat foto ${idx + 1}: ${item.caption || coupleDisplay}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.url}
                              alt={item.caption || `Galeri ${coupleDisplay}`}
                              className="ra-gal-img"
                            />
                            <span className="ra-gal-zoom-badge" aria-hidden="true">
                              ⤢
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Seamless Golden-Hour Provence Lavender Hills & Rotunda Panorama */}
                    <div className="ra-panorama-band" data-ra-reveal="panorama-veil">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/royal-amethyst/ra-lavender-hills.jpg"
                        alt="Kebun Lavender Provence dan Gazebo Pualam"
                        className="ra-panorama-img"
                      />
                    </div>
                  </section>
                ) : null}

                {/* Section 1 Bottom CTA -> Jump to Section 2 (Amplop & Ucapan) */}
                <div className="ra-section-cta" data-ra-reveal="veil-rise">
                  <button
                    type="button"
                    className="ra-plum-pill"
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
                <div className="ra-top-garland" data-ra-reveal="garland-drop">
                  <TopWisteriaGarlandSvg className="ra-top-garland-svg" />
                </div>

                {/* Consistent Gratitude Welcome Card */}
                <div className="ra-sec-pad ra-gratitude-wrap">
                  <div className="ra-back-divider" data-ra-reveal="veil-rise" aria-hidden="true">
                    <span />
                    <em />
                    <span />
                  </div>
                  <div className="ra-gratitude-card" data-ra-reveal="arch-bloom" data-ra-delay="1">
                    <div className="ra-gratitude-art" aria-hidden="true">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/royal-amethyst/ra-urn-left.png"
                        alt=""
                        className="ra-gratitude-urn"
                      />
                      <RoyalAmethystSealSvg className="ra-gratitude-seal" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/royal-amethyst/ra-urn-right.png"
                        alt=""
                        className="ra-gratitude-urn"
                      />
                    </div>
                    <p className="ra-gratitude-note">
                      Merupakan kehormatan &amp; kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
                      berkenan hadir memberikan doa restu.
                    </p>
                  </div>
                </div>

                {/* 7. WEDDING GIFT (METALLIC ROYAL PLUM & 24K GOLD BANK CARDS) */}
                {showAmplop && accounts.length > 0 ? (
                  <section className="ra-sec ra-sec-gift" aria-label="Wedding Gift">
                    <div className="ra-sec-pad">
                      <div className="ra-sec-head" data-ra-reveal="crest-bloom">
                        <div className="ra-seal-badge">
                          <RoyalAmethystSealSvg className="ra-seal-badge-svg" />
                        </div>
                        <span className="ra-sec-kicker">TANDA KASIH</span>
                        <h2 className="ra-sec-title">Wedding Gift</h2>
                        <p className="ra-gift-intro">
                          Doa restu Anda merupakan karunia terindah bagi kami. Namun jika berkenan
                          memberikan tanda kasih, dapat melalui rekening berikut:
                        </p>
                      </div>

                      <div className="ra-gift-stack">
                        {accounts.map((acc, idx) => {
                          const key = acc.id || `acc-${idx}`;
                          return (
                            <div
                              key={key}
                              className="ra-plum-bank-card"
                              data-ra-reveal="plum-card"
                              data-ra-delay={String((idx % 3) + 1)}
                            >
                              <div className="ra-bank-top">
                                <span className="ra-bank-chip" aria-hidden="true" />
                                <span className="ra-bank-label">{acc.label}</span>
                              </div>
                              <div className="ra-bank-no">{acc.no}</div>
                              <div className="ra-bank-holder">a.n. {acc.name}</div>
                              <div className="ra-bank-actions">
                                <button
                                  type="button"
                                  className="ra-gold-copy-btn"
                                  onClick={() => handleCopyText(key, acc.no.replace(/\s+/g, ""))}
                                >
                                  {copiedKey === key ? "✓ Tersalin" : "Salin Nomor"}
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {alamatKeluarga ? (
                          <div className="ra-kado-card" data-ra-reveal="scroll-card">
                            <span className="ra-kado-icon" aria-hidden="true">
                              🎁
                            </span>
                            <h3 className="ra-kado-title">Kirim Kado</h3>
                            <p className="ra-kado-name">{coupleDisplay}</p>
                            <p className="ra-kado-addr">{alamatKeluarga}</p>
                            <button
                              type="button"
                              className="ra-outline-pill"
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

                {/* 8. UCAPAN & DOA — ROYAL GUESTBOOK (CLEAN FORM, NO DUMMY WISHES) */}
                {showRsvp ? (
                  <section className="ra-sec ra-sec-rsvp" aria-label="Ucapan dan Doa">
                    <div className="ra-sec-pad">
                      <div className="ra-sec-head" data-ra-reveal="crest-bloom">
                        <div className="ra-seal-badge">
                          <RoyalAmethystSealSvg className="ra-seal-badge-svg" />
                        </div>
                        <span className="ra-sec-kicker">KONFIRMASI KEHADIRAN</span>
                        <h2 className="ra-sec-title">Ucapan &amp; Doa</h2>
                      </div>

                      <div className="ra-rsvp-card" data-ra-reveal="guestbook-rise">
                        <FrenchCrestArchSvg className="ra-rsvp-crown" />
                        <h3 className="ra-rsvp-subtitle">Buku Tamu Royal Amethyst</h3>

                        <form
                          className="ra-rsvp-form"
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
                            className="ra-input"
                            value={rsvpName}
                            onChange={(e) => setRsvpName(e.target.value)}
                            placeholder="Nama lengkap Anda"
                            aria-label="Nama lengkap Anda"
                            required={!previewMode}
                          />

                          <div
                            className="ra-presence-row"
                            role="radiogroup"
                            aria-label="Konfirmasi Kehadiran"
                          >
                            <button
                              type="button"
                              className={`ra-presence-btn${rsvpHadir === "Hadir" ? " is-active" : ""}`}
                              onClick={() => setRsvpHadir("Hadir")}
                            >
                              ✓ Hadir
                            </button>
                            <button
                              type="button"
                              className={`ra-presence-btn${
                                rsvpHadir === "Tidak Hadir" ? " is-active" : ""
                              }`}
                              onClick={() => setRsvpHadir("Tidak Hadir")}
                            >
                              ✗ Tidak Hadir
                            </button>
                          </div>

                          <textarea
                            className="ra-textarea"
                            value={rsvpMsg}
                            onChange={(e) => setRsvpMsg(e.target.value)}
                            placeholder={`Tulis ucapan & doa terbaik untuk ${coupleDisplay}...`}
                            aria-label="Ucapan dan Doa"
                            rows={3}
                          />

                          <button
                            type="submit"
                            className="ra-plum-pill is-full"
                            disabled={rsvpSending}
                          >
                            {rsvpSending ? "Mengirim..." : "✦ Kirim Konfirmasi & Ucapan"}
                          </button>

                          {rsvpFeedback ? (
                            <div className="ra-rsvp-feedback">{rsvpFeedback}</div>
                          ) : null}
                        </form>
                      </div>
                    </div>
                  </section>
                ) : null}

                {/* 9. TERIMA KASIH + TURUT MENGUNDANG + GRAND LIVING CLOSING CHÂTEAU STAGE */}
                <footer className="ra-sec ra-sec-closing" aria-label="Terima Kasih">
                  <div className="ra-sec-pad">
                    <div className="ra-seal-badge" data-ra-reveal="crest-bloom">
                      <RoyalAmethystSealSvg className="ra-seal-badge-svg" />
                    </div>
                    <h2 className="ra-closing-script" data-ra-reveal="veil-rise" data-ra-delay="1">
                      Terima Kasih
                    </h2>
                    <p className="ra-closing-body" data-ra-reveal="veil-rise" data-ra-delay="2">
                      {footerText}
                    </p>

                    {turutMengundangList.length > 0 ? (
                      <div className="ra-turut-box" data-ra-reveal="veil-rise" data-ra-delay="2">
                        <span className="ra-sec-kicker">TURUT MENGUNDANG</span>
                        <ul className="ra-turut-list">
                          {turutMengundangList.map((item, idx) => (
                            <li key={`tm-${idx}`}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <div className="ra-closing-sig" data-ra-reveal="veil-rise" data-ra-delay="3">
                      <span className="ra-sec-kicker">{sekeluarga.toUpperCase()}</span>
                      <div className="ra-closing-couple">{coupleDisplay}</div>
                      <div className="ra-closing-date">{dateCode}</div>
                      <p className="ra-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </p>
                    </div>
                  </div>

                  {/* Grand Living Closing Château Gate Stage */}
                  <div className="ra-closing-stage" data-ra-reveal="closing-stage">
                    <div className="ra-closing-gate-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/royal-amethyst/ra-gate-crown.png"
                        alt=""
                        aria-hidden="true"
                        className="ra-gate-crown-img"
                      />
                      <WisteriaValanceSvg className="ra-wisteria-valance" />
                    </div>

                    <div className="ra-closing-window">
                      <ChateauIronPillar side="left" />
                      <ChateauIronPillar side="right" />
                      <WisteriaSideCascadeSvg className="ra-wisteria-side is-left" />
                      <WisteriaSideCascadeSvg className="ra-wisteria-side is-right" />

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/royal-amethyst/ra-chateau-dawn.jpg"
                        alt="Taman Pergola Wisteria Kastil Royal Amethyst"
                        className="ra-closing-bg"
                      />
                      <ChateauChandelierLampSvg className="ra-closing-chandelier" />

                      <div className="ra-closing-urns" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/royal-amethyst/ra-urn-left.png"
                          alt=""
                          className="ra-closing-urn is-left"
                        />
                        <RoyalAmethystSealSvg className="ra-closing-seal" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/royal-amethyst/ra-urn-right.png"
                          alt=""
                          className="ra-closing-urn is-right"
                        />
                      </div>
                    </div>

                    <div className="ra-closing-balustrade">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/royal-amethyst/ra-balustrade.jpg"
                        alt=""
                        aria-hidden="true"
                        className="ra-balustrade-img"
                      />
                    </div>
                  </div>

                  {/* Closing Poetic Quote & Back Button */}
                  <div className="ra-closing-proverb" data-ra-reveal="veil-rise">
                    <div className="ra-seal-badge is-mini">
                      <RoyalAmethystSealSvg className="ra-seal-badge-svg" />
                    </div>
                    <p>&ldquo;L&apos;amour est la couronne la plus douce — cinta tumbuh abadi bersama waktu.&rdquo;</p>
                    <div className="ra-closing-back">
                      <button
                        type="button"
                        className="ra-outline-pill"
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

          {/* Sticky Deep Royal Plum & Gold Bottom Navigation */}
          <nav className="ra-bottom-nav" aria-label="Navigasi halaman undangan">
            <button
              type="button"
              className={`ra-nav-tab${effectiveSection === 2 ? " is-active" : ""}`}
              onClick={() => handleGoSection(2)}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              className={`ra-nav-tab${effectiveSection === 3 ? " is-active" : ""}`}
              onClick={() => handleGoSection(3)}
            >
              Amplop &amp; Ucapan
            </button>
          </nav>

          {/* Subtle Floating Auto-Scroll Toggle Pill */}
          {!previewMode ? (
            <button
              type="button"
              className={`ra-autoscroll-fab${autoScroll ? " is-active" : ""}`}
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
          className="ra-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto galeri"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="ra-lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <div className="ra-lightbox-top">
              <span className="ra-lightbox-count">
                {lightboxIdx + 1} / {galleryItems.length}
              </span>
              <button
                type="button"
                className="ra-lightbox-close"
                onClick={() => setLightboxIdx(null)}
                aria-label="Tutup pratinjau"
              >
                ✕
              </button>
            </div>

            <div className="ra-lightbox-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={galleryItems[lightboxIdx].url}
                alt={galleryItems[lightboxIdx].caption || coupleDisplay}
                className="ra-lightbox-img"
              />
            </div>

            <div className="ra-lightbox-bar">
              <p className="ra-lightbox-caption">
                {galleryItems[lightboxIdx].caption || coupleDisplay}
              </p>
              {galleryItems.length > 1 ? (
                <div className="ra-lightbox-nav">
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
