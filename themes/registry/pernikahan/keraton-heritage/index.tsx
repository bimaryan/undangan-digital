"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingKeratonGold } from "@/themes/shared/FallingKeratonGold";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import {
  extractCoordsFromMapsUrl,
  extractLocationRegion,
} from "../../reuni/locationMeta";
import { KeratonGallery } from "./KeratonGallery";
import {
  KeratonGebyokOverlay,
  type KeratonOriginRect,
} from "./KeratonGebyokOverlay";
import {
  KeratonArrowIcon,
  KeratonCalendarIcon,
  KeratonCheckIcon,
  KeratonClockIcon,
  KeratonCopyIcon,
  KeratonGiftIcon,
  KeratonKawungDivider,
  KeratonMustakaMark,
  KeratonPendopoIcon,
  KeratonPinIcon,
  KeratonQuillIcon,
  KeratonRingsIcon,
} from "./KeratonOrnamentsSvg";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import "./keraton-heritage.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Rama & Shinta" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Rama & Shinta" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Rama & Shinta" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#231209", "#5C351E", "#D9AE56", "#F8EBD0"];
const DEFAULT_SWATCH_LABELS = ["Sogan", "Kayu Jati", "Emas Prada", "Putih Melati"];

const DEFAULT_TIMELINE = [
  {
    time: "2022",
    title: "Awal Perjumpaan",
    desc: "Takdir mempertemukan dua langkah dalam harmoni yang hangat, menumbuhkan rasa saling menghormati dan percaya.",
  },
  {
    time: "2025",
    title: "Prosesi Lamaran",
    desc: "Di hadapan sesepuh dan kedua keluarga besar, kami memohon restu untuk mengikat janji suci pernikahan.",
  },
  {
    time: "2026",
    title: "Pahargyan Pernikahan",
    desc: "Dengan memohon rahmat Tuhan Yang Maha Esa, kami menyatukan dua keluarga dalam ikatan pernikahan yang luhur.",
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
    fullDate: `${highlightDay} ${MONTH_NAMES_ID[month].charAt(0)}${MONTH_NAMES_ID[month].slice(1).toLowerCase()} ${year}`,
    highlightDay,
    cells,
  };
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
  return { first: text || "Rama", second: "" };
}

function FiligreeSeparator({ flipped = false }: { flipped?: boolean }) {
  return (
    <div
      className={`kh-filigree-sep${flipped ? " is-flipped" : ""}`}
      data-kh-reveal="unfold"
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/keraton-heritage-divider.png" alt="" />
    </div>
  );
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
  const showGaleri = hasFeature("galeri");
  const showRsvp = hasFeature("rsvp");
  const showAmplop = hasFeature("amplop");
  const showMaps = hasFeature("maps");
  const showCountdown = hasFeature("countdown");

  const coupleParts = splitCoupleName(data?.nama_anak);
  const coupleDisplay = coupleParts.second
    ? `${coupleParts.first} & ${coupleParts.second}`
    : coupleParts.first;
  const firstInitial = (coupleParts.first.charAt(0) || "R").toUpperCase();
  const secondInitial = (coupleParts.second.charAt(0) || firstInitial).toUpperCase();

  const eventDate = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDate.getTime();
  const cal = buildCalendarMonth(eventDate);
  const weddingYear = String(eventDate.getFullYear());

  const judulSampul = dj.judul_sampul || "The Royal Wedding of";
  const hariAcara = dj.hari_acara || "Minggu";
  const tanggalAcara = dj.tanggal_acara || cal.fullDate;
  const akadJam = dj.akad_jam || "09.00 WIB";
  const akadLokasi = dj.akad_lokasi || data?.lokasi || "Pendopo Agung Keraton";
  const resepsiJam = dj.resepsi_jam || data?.jam || "11.00 - 14.00 WIB";
  const resepsiLokasi = dj.resepsi_lokasi || data?.lokasi || "Pendopo Agung Keraton";
  const mapsUrl = data?.maps_url || "https://maps.google.com/?q=Pendopo+Keraton";

  // 100% Dynamic Location Region & Coordinates from Admin input (ZERO hardcoded city/GPS!)
  const dynamicRegion = extractLocationRegion(
    resepsiLokasi || data?.lokasi || akadLokasi,
    "PENDOPO AGUNG"
  );
  const dynamicCoords = extractCoordsFromMapsUrl(data?.maps_url);

  const parentInfo = data?.nama_orang_tua || "Putra & Putri Keluarga Besar Tercinta";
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
    dj.dresscode_note || "Busana Batik Sogan, Kebaya Jawa, Coklat Jati & Emas Prada";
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Gending Keraton";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;
  const footerText =
    dj.footer_text ||
    "Merupakan kehormatan serta kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir memberikan doa restu.";

  // Cover & Living Buka Kayon Pendopo Opening State
  const [isOpened, setIsOpened] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [doorOpen, setDoorOpen] = useState(false);
  const [originRect, setOriginRect] = useState<KeratonOriginRect | null>(null);
  const [activeSection, setActiveSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [goldBurstKey, setGoldBurstKey] = useState(0);
  const gununganRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const effectiveShowCover = previewMode ? (previewSection ?? 1) === 1 : !isOpened;
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : activeSection;

  // 1. Choreographed Scroll-Triggered Reveal Observer for Slide 2 (Acara & Kisah) & Slide 3 (Amplop & RSVP)
  useEffect(() => {
    if (effectiveShowCover) return;
    const container = mainRef.current;
    if (!container) return;

    // Guarantee we start strictly at top=0 (instant, overriding global html { scroll-behavior: smooth })
    // before observing, so switching from bottom of Slide 1 never sweeps upward and pre-triggers Slide 2!
    if (!previewMode && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }

    const nodes = Array.from(container.querySelectorAll<HTMLElement>("[data-kh-reveal]"));
    if (nodes.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      nodes.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    // Reset reveal state cleanly on slide switch so entrance choreography replays smoothly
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
        rootMargin: "0px 0px -64px 0px",
      }
    );

    let raf1 = 0;
    let raf2 = 0;
    let foldTimer = 0;

    // Wait 2 frames so scroll=0 and fresh slide layout are 100% settled before observing
    raf1 = window.requestAnimationFrame(() => {
      if (!previewMode && window.scrollY > 2) {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      }
      raf2 = window.requestAnimationFrame(() => {
        nodes.forEach((el) => observer.observe(el));

        // Reveal strictly above-the-fold items right after entering the slide
        // (keeps lower sections like Amplop Card, RSVP & Doa Restu, and Closing waiting for scroll!)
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

  // 2. Smooth 60 FPS Prada-Gold Top Scroll Progress Thread (cached maxScroll prevents layout thrash)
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
    if (doorOpen) return;
    const rect = gununganRef.current?.getBoundingClientRect();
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
    setGoldBurstKey((k) => k + 1);
    setDoorOpen(true);
  };

  const handleDoorPeak = useCallback(() => {
    setIsOpened(true);
    if (previewMode && onPreviewSectionChange) {
      onPreviewSectionChange(2);
    } else {
      setActiveSection(2);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    }
  }, [previewMode, onPreviewSectionChange]);

  const handleDoorComplete = useCallback(() => {
    setDoorOpen(false);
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

  // Live countdown timer
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, mins, secs });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [eventTargetMs]);

  // Tabbed gift card state
  const [activeAccIdx, setActiveAccIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const safeActiveAcc = accounts[Math.min(activeAccIdx, accounts.length - 1)] || accounts[0];

  const handleCopyAccount = async (key: string, no: string) => {
    try {
      await navigator.clipboard.writeText(no.replace(/\s+/g, ""));
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // RSVP form state
  const [rsvpName, setRsvpName] = useState(guestName === "Tamu Undangan" ? "" : guestName);
  const [rsvpHadir, setRsvpHadir] = useState<"Hadir" | "Berhalangan">("Hadir");
  const [rsvpMsg, setRsvpMsg] = useState("");
  const [rsvpFeedback, setRsvpFeedback] = useState<string | null>(null);
  const [rsvpSending, setRsvpSending] = useState(false);

  const handleSubmitRsvp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpFeedback("Mohon isi nama Anda terlebih dahulu.");
      return;
    }
    if (previewMode || !data?.slug) {
      setRsvpFeedback("Terima kasih, konfirmasi & doa Anda telah tercatat.");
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
          hadir: rsvpHadir,
          ucapan: rsvpMsg.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim RSVP");
      setRsvpFeedback("Terima kasih, konfirmasi & doa Anda telah tercatat.");
      setRsvpMsg("");
    } catch {
      setRsvpFeedback("Maaf, terjadi kendala saat mengirim konfirmasi. Silakan coba lagi.");
    } finally {
      setRsvpSending(false);
    }
  };

  const rsvpFields = (
    <>
      <div className="kh-field">
        <label htmlFor={previewMode ? "kh-prev-nama" : "kh-rsvp-nama"}>Nama Tamu</label>
        <input
          id={previewMode ? "kh-prev-nama" : "kh-rsvp-nama"}
          type="text"
          value={rsvpName}
          onChange={(e) => setRsvpName(e.target.value)}
          placeholder="Nama lengkap Anda"
          required={!previewMode}
        />
      </div>
      <div className="kh-rsvp-radios" role="radiogroup" aria-label="Konfirmasi Kehadiran">
        <label className="kh-radio-opt">
          <input
            type="radio"
            name={previewMode ? "kh-prev-hadir" : "kh-hadir"}
            value="Hadir"
            checked={rsvpHadir === "Hadir"}
            onChange={() => setRsvpHadir("Hadir")}
          />
          <span>Hadir</span>
        </label>
        <label className="kh-radio-opt">
          <input
            type="radio"
            name={previewMode ? "kh-prev-hadir" : "kh-hadir"}
            value="Berhalangan"
            checked={rsvpHadir === "Berhalangan"}
            onChange={() => setRsvpHadir("Berhalangan")}
          />
          <span>Berhalangan</span>
        </label>
      </div>
      <div className="kh-field">
        <label htmlFor={previewMode ? "kh-prev-ucapan" : "kh-rsvp-ucapan"}>
          Ucapan &amp; Doa Restu
        </label>
        <textarea
          id={previewMode ? "kh-prev-ucapan" : "kh-rsvp-ucapan"}
          value={rsvpMsg}
          onChange={(e) => setRsvpMsg(e.target.value)}
          placeholder={`Tulis doa terbaik untuk ${coupleDisplay}...`}
        />
      </div>
      <button
        type={previewMode ? "button" : "submit"}
        onClick={previewMode ? () => handleSubmitRsvp() : undefined}
        disabled={rsvpSending}
        className="kh-btn"
        style={{ width: "100%" }}
      >
        <span>{rsvpSending ? "Mengirim..." : "Kirim Ucapan & Doa"}</span>
        <KeratonArrowIcon size={14} />
      </button>
      {rsvpFeedback ? <div className="kh-rsvp-status">{rsvpFeedback}</div> : null}
    </>
  );

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "/images/keraton-heritage-editorial-cover.jpg",
  });
  const coverPhotoSrc = resolvedCoverPhoto.src || "/images/keraton-heritage-editorial-cover.jpg";

  return (
    <div className={`theme-keraton-heritage${previewMode ? " is-preview" : ""}`}>
      {/* Melati petals & prada gold leaf shimmer */}
      <FallingKeratonGold
        contained={previewMode}
        count={previewMode ? 12 : 20}
        burstKey={goldBurstKey}
      />

      {/* Signature Keraton Heritage Living Cover Opening — Buka Kayon & Cahaya Pendopo Agung */}
      <KeratonGebyokOverlay
        open={doorOpen}
        contained={previewMode}
        photoSrc={coverPhotoSrc}
        isCustomPhoto={resolvedCoverPhoto.hasCustomPhoto}
        originRect={originRect}
        judulSampul={judulSampul}
        coupleLabel={coupleDisplay}
        tempatSingkat={dynamicRegion}
        onPeak={handleDoorPeak}
        onComplete={handleDoorComplete}
      />

      {musikUrl && showMusik && !previewMode && (isOpened || doorOpen) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* =================================================================
          SECTION 1: ROYAL KERATON GUNUNGAN PENDOPO FOLIO ON BATIK FLAT-LAY
          ================================================================= */}
      {effectiveShowCover ? (
        <section className="kh-cover" aria-label="Sampul Undangan Keraton Heritage">
          <article className="kh-cover-folio" aria-label="Kartu Sampul Pendopo Agung Keraton">
            {/* Authentic Gilded Javanese Corner Filigree Carvings */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-corner.png"
              alt=""
              aria-hidden="true"
              className="kh-cover-corner is-tl"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-corner.png"
              alt=""
              aria-hidden="true"
              className="kh-cover-corner is-tr"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-corner.png"
              alt=""
              aria-hidden="true"
              className="kh-cover-corner is-bl"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-corner.png"
              alt=""
              aria-hidden="true"
              className="kh-cover-corner is-br"
            />

            {/* Top Royal Keraton Index Bar */}
            <div className="kh-cover-topbar">
              <span className="kh-cover-region">{dynamicRegion}</span>
              <KeratonMustakaMark size={18} color="#F4D999" />
              <span className="kh-cover-coords">
                {dynamicCoords || `${firstInitial}·${secondInitial} / ${weddingYear}`}
              </span>
            </div>

            {/* Sculpted Javanese Gunungan / Pendopo Ogee Window */}
            <div
              ref={gununganRef}
              className="kh-gunungan-window"
              onClick={handleOpenDoors}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenDoors();
                }
              }}
              aria-label="Ketuk jendela Pendopo Keraton untuk membuka undangan"
            >
              <svg viewBox="0 0 260 294" className="kh-gunungan-svg" aria-hidden="true">
                <defs>
                  <clipPath id="kh-stage-gunungan-clip">
                    <path d="M 24 278 L 24 150 C 24 109 59 92 84 63 C 102 42 115 27 130 16 C 145 27 158 42 176 63 C 201 92 236 109 236 150 L 236 278 Z" />
                  </clipPath>
                  <linearGradient id="kh-stage-gold-stroke" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F8E2A8" />
                    <stop offset="50%" stopColor="#C8983E" />
                    <stop offset="100%" stopColor="#F0D28A" />
                  </linearGradient>
                </defs>

                {/* Outer carved prada-gold Gunungan rim */}
                <path
                  d="M 16 285 L 16 148 C 16 103 53 86 80 56 C 99 35 113 20 130 9 C 147 20 161 35 180 56 C 207 86 244 103 244 148 L 244 285 Z"
                  fill="rgba(20, 9, 4, 0.9)"
                  stroke="url(#kh-stage-gold-stroke)"
                  strokeWidth="2.3"
                />

                {/* Admin Couple Cover Photo or Built-In Living Pendopo Agung World */}
                <g clipPath="url(#kh-stage-gunungan-clip)">
                  <g className="kh-cover-world-group">
                    <image
                      href={coverPhotoSrc}
                      x="14"
                      y="8"
                      width="232"
                      height="278"
                      preserveAspectRatio={
                        resolvedCoverPhoto.hasCustomPhoto ? "xMidYMin slice" : "xMidYMid slice"
                      }
                    />
                  </g>
                  {!resolvedCoverPhoto.hasCustomPhoto ? (
                    <>
                      <radialGradient id="kh-cover-robyong-glow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.88" />
                        <stop offset="45%" stopColor="#E6B856" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#E6B856" stopOpacity="0" />
                      </radialGradient>
                      <circle
                        cx="130"
                        cy="92"
                        r="48"
                        fill="url(#kh-cover-robyong-glow)"
                        className="kh-cover-lamp-pulse"
                      />
                    </>
                  ) : null}
                </g>

                {/* Inner crisp prada-gold Gunungan line */}
                <path
                  d="M 24 278 L 24 150 C 24 109 59 92 84 63 C 102 42 115 27 130 16 C 145 27 158 42 176 63 C 201 92 236 109 236 150 L 236 278 Z"
                  fill="none"
                  stroke="rgba(244, 217, 153, 0.88)"
                  strokeWidth="1.4"
                />

                {/* Golden Mustaka Finial */}
                <path
                  d="M 130 2 L 136 9 L 130 16 L 124 9 Z"
                  fill="#F8E2A8"
                  stroke="#432615"
                  strokeWidth="0.9"
                />
              </svg>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-divider.png"
              alt=""
              aria-hidden="true"
              className="kh-cover-divider"
            />

            <span className="kh-cover-kicker">{judulSampul}</span>
            <h1 className="kh-cover-couple">
              {coupleParts.first}
              {coupleParts.second ? (
                <>
                  <span className="kh-cover-amp">&amp;</span>
                  {coupleParts.second}
                </>
              ) : null}
            </h1>

            <span className="kh-cover-date">
              {hariAcara}, {tanggalAcara}
            </span>

            <div className="kh-cover-guest">
              <small>Kepada Yth. Bapak/Ibu/Saudara/i</small>
              <strong>{guestName}</strong>
            </div>

            <button
              type="button"
              onClick={handleOpenDoors}
              className="kh-open-btn"
              disabled={doorOpen}
            >
              <span>Buka Pintu Gebyok</span>
              <KeratonArrowIcon size={14} />
            </button>
          </article>
        </section>
      ) : null}

      {/* =================================================================
          SECTION 2 & 3: ONE UNIFIED ROYAL KERATON PENDOPO FOLIO
          ================================================================= */}
      {!effectiveShowCover ? (
        <main ref={mainRef} className="kh-main">
          {/* Delicate 24K Prada-Gold Top Scroll Reading Progress Thread */}
          {!previewMode ? (
            <div className="kh-scroll-progress-track" aria-hidden="true">
              <div ref={progressBarRef} className="kh-scroll-progress-bar" />
            </div>
          ) : null}

          <article className="kh-folio" aria-label="Lembar Undangan Keraton Heritage">
            {/* Authentic carved gold outer border strips */}
            <div className="kh-edge-top" aria-hidden="true" />
            <div className="kh-edge-bottom" aria-hidden="true" />
            <div className="kh-edge-left" aria-hidden="true" />
            <div className="kh-edge-right" aria-hidden="true" />

            <div className="kh-folio-frame">
              <div className="kh-folio-inner">
                {/* 4 Gilded Javanese Corner Filigree Carvings */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/keraton-heritage-corner.png"
                  alt=""
                  aria-hidden="true"
                  className="kh-corner kh-corner-tl"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/keraton-heritage-corner.png"
                  alt=""
                  aria-hidden="true"
                  className="kh-corner kh-corner-tr"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/keraton-heritage-corner.png"
                  alt=""
                  aria-hidden="true"
                  className="kh-corner kh-corner-bl"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/keraton-heritage-corner.png"
                  alt=""
                  aria-hidden="true"
                  className="kh-corner kh-corner-br"
                />

                <div key={effectiveSection} className="kh-folio-body">
                  {effectiveSection === 2 ? (
                    <>
                      {/* 1. HERO CHAPTER: ROYAL KERATON PENDOPO MASTHEAD */}
                      <section className="kh-chapter kh-chapter-hero" aria-label="Kartu Utama Keraton">
                        <div className="kh-masthead-bar" data-kh-reveal="rise">
                          <span>{dynamicRegion}</span>
                          <span className="kh-masthead-line" aria-hidden="true" />
                          <span>{dynamicCoords || `PAHARGYAN ${weddingYear}`}</span>
                        </div>

                        {/* Living Architectural Pendopo Agung Vignette */}
                        <div className="kh-hero-vignette" data-kh-reveal="bloom" data-kh-delay="1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/images/keraton-heritage-editorial-cover.jpg"
                            alt="Pendopo Agung Keraton Heritage"
                            className="kh-hero-vignette-img"
                          />
                          <div className="kh-hero-vignette-pill">
                            <KeratonMustakaMark size={13} color="#F4D999" />
                            <span>{judulSampul}</span>
                          </div>
                        </div>

                        {/* Iconic Golden Gunungan Wayang Emblem */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/keraton-heritage-gunungan.png"
                          alt="Gunungan Wayang Emas"
                          className="kh-hero-gunungan"
                          data-kh-reveal="bloom"
                          data-kh-delay="2"
                        />

                        <FiligreeSeparator />

                        <h1 className="kh-hero-couple" data-kh-reveal="rise" data-kh-delay="2">
                          {coupleParts.first}
                          {coupleParts.second ? (
                            <>
                              <span className="kh-hero-amp">&amp;</span>
                              {coupleParts.second}
                            </>
                          ) : null}
                        </h1>

                        <FiligreeSeparator flipped />

                        <p className="kh-hero-date" data-kh-reveal="rise" data-kh-delay="3">
                          {hariAcara}, {tanggalAcara}
                        </p>

                        <p className="kh-hero-intro" data-kh-reveal="rise" data-kh-delay="3">
                          {data?.ayat ||
                            "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pahargyan pernikahan putra-putri kami:"}
                        </p>

                        <div className="kh-hero-schedule">
                          <div className="kh-hero-sched-item" data-kh-reveal="left">
                            <div className="kh-hero-sched-title">AKAD NIKAH • {akadJam}</div>
                            <div className="kh-hero-sched-loc">{akadLokasi}</div>
                          </div>
                          <div className="kh-hero-sched-item" data-kh-reveal="right">
                            <div className="kh-hero-sched-title">RESEPSI • {resepsiJam}</div>
                            <div className="kh-hero-sched-loc">{resepsiLokasi}</div>
                          </div>
                        </div>

                        <div className="kh-mini-cal" data-kh-reveal="bloom">
                          <div className="kh-mini-cal-month">{cal.monthYear}</div>
                          <div className="kh-mini-cal-grid">
                            {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
                              <span key={`dow-${idx}`} className="kh-mini-cal-dow">
                                {d}
                              </span>
                            ))}
                            {cal.cells.map((day, idx) => (
                              <span
                                key={`cell-${idx}`}
                                className={`kh-mini-cal-day${
                                  day === cal.highlightDay ? " is-highlight" : ""
                                }`}
                              >
                                {day ?? ""}
                              </span>
                            ))}
                          </div>
                        </div>
                      </section>

                      {/* 2. SEAMLESS ROYAL GOLD COUNTDOWN BAND */}
                      {showCountdown ? (
                        <section
                          className="kh-countdown-band"
                          data-kh-reveal="countdown-wave"
                          aria-label="Hitung Mundur Hari Bahagia"
                        >
                          <div className="kh-sec-kicker">Menuju Hari Pahargyan</div>
                          <div className="kh-countdown-strip">
                            <div className="kh-cd-cell">
                              <div className="kh-cd-num">{countdown.days}</div>
                              <div className="kh-cd-label">Hari</div>
                            </div>
                            <div className="kh-cd-cell">
                              <div className="kh-cd-num">{countdown.hours}</div>
                              <div className="kh-cd-label">Jam</div>
                            </div>
                            <div className="kh-cd-cell">
                              <div className="kh-cd-num">{countdown.mins}</div>
                              <div className="kh-cd-label">Menit</div>
                            </div>
                            <div className="kh-cd-cell">
                              <div className="kh-cd-num">{countdown.secs}</div>
                              <div className="kh-cd-label">Detik</div>
                            </div>
                          </div>
                        </section>
                      ) : (
                        <FiligreeSeparator />
                      )}

                      {/* 3. PROFIL MEMPELAI */}
                      <section className="kh-chapter" aria-label="Profil Mempelai">
                        <div className="kh-sec-head" data-kh-reveal="rise">
                          <div className="kh-sec-kicker">Assalamu&apos;alaikum Wr. Wb.</div>
                          <h2 className="kh-sec-title">Mempelai Berbahagia</h2>
                        </div>

                        <div className="kh-couple-spread">
                          <div className="kh-person" data-kh-reveal="left">
                            <div className="kh-person-arch">
                              {fotoPria ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={fotoPria}
                                  alt={`Foto ${coupleParts.first}`}
                                  className="kh-person-avatar"
                                />
                              ) : (
                                <div className="kh-person-placeholder">{firstInitial}</div>
                              )}
                            </div>
                            <span className="kh-person-role">Mempelai Pria</span>
                            <h3 className="kh-person-name">{coupleParts.first}</h3>
                            <p className="kh-person-parents">{groomParents}</p>
                          </div>

                          <div
                            className="kh-couple-amp-center"
                            data-kh-reveal="emblem"
                            aria-hidden="true"
                          >
                            &amp;
                          </div>

                          <div className="kh-person" data-kh-reveal="right">
                            <div className="kh-person-arch">
                              {fotoWanita ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={fotoWanita}
                                  alt={`Foto ${coupleParts.second || coupleParts.first}`}
                                  className="kh-person-avatar"
                                />
                              ) : (
                                <div className="kh-person-placeholder">{secondInitial}</div>
                              )}
                            </div>
                            <span className="kh-person-role">Mempelai Wanita</span>
                            <h3 className="kh-person-name">
                              {coupleParts.second || coupleParts.first}
                            </h3>
                            <p className="kh-person-parents">{brideParents}</p>
                          </div>
                        </div>
                      </section>

                      <FiligreeSeparator />

                      {/* 4. DETAIL ACARA & LABELED DRESSCODE PALETTE */}
                      <section className="kh-chapter" aria-label="Detail Acara dan Lokasi">
                        <div className="kh-sec-head" data-kh-reveal="rise">
                          <div className="kh-sec-kicker">Rangkaian Pahargyan</div>
                          <h2 className="kh-sec-title">Akad &amp; Resepsi</h2>
                        </div>

                        <div className="kh-events-editorial">
                          <div className="kh-event-col" data-kh-reveal="left">
                            <div className="kh-event-icon-badge">
                              <KeratonRingsIcon size={22} />
                            </div>
                            <div className="kh-event-tag">Ijab Qabul</div>
                            <h3 className="kh-event-title">Akad Nikah</h3>
                            <div className="kh-event-meta-row">
                              <KeratonCalendarIcon size={14} />
                              <span>{hariAcara}, {tanggalAcara}</span>
                            </div>
                            <div className="kh-event-meta-row">
                              <KeratonClockIcon size={14} />
                              <span>Pukul {akadJam}</span>
                            </div>
                            <div className="kh-event-addr-row">
                              <KeratonPinIcon size={14} />
                              <p className="kh-event-addr">{akadLokasi}</p>
                            </div>
                          </div>

                          <div
                            className="kh-events-vline"
                            data-kh-reveal="line-down"
                            aria-hidden="true"
                          />

                          <div className="kh-event-col" data-kh-reveal="right">
                            <div className="kh-event-icon-badge">
                              <KeratonPendopoIcon size={22} />
                            </div>
                            <div className="kh-event-tag">Pahargyan</div>
                            <h3 className="kh-event-title">Resepsi Pernikahan</h3>
                            <div className="kh-event-meta-row">
                              <KeratonCalendarIcon size={14} />
                              <span>{hariAcara}, {tanggalAcara}</span>
                            </div>
                            <div className="kh-event-meta-row">
                              <KeratonClockIcon size={14} />
                              <span>Pukul {resepsiJam}</span>
                            </div>
                            <div className="kh-event-addr-row">
                              <KeratonPinIcon size={14} />
                              <p className="kh-event-addr">{resepsiLokasi}</p>
                            </div>
                          </div>
                        </div>

                        {showMaps ? (
                          <div className="kh-map-action" data-kh-reveal="rise">
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="kh-btn"
                            >
                              <KeratonPinIcon size={14} />
                              <span>Petunjuk Arah Google Maps</span>
                            </a>
                          </div>
                        ) : null}

                        <div className="kh-dresscode-strip" data-kh-reveal="swatches">
                          <div className="kh-dresscode-title">Panduan Busana &amp; Palet Warna</div>
                          <p className="kh-dresscode-text">{dresscodeNote}</p>
                          <div className="kh-swatches" aria-label="Palet warna dresscode">
                            {dresscodeSwatches.map((hex, idx) => (
                              <div key={`sw-${idx}`} className="kh-swatch-pill">
                                <span
                                  className="kh-swatch"
                                  style={{ backgroundColor: hex }}
                                  title={hex}
                                />
                                <span className="kh-swatch-label">
                                  {DEFAULT_SWATCH_LABELS[idx] || hex}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </section>

                      <FiligreeSeparator flipped />

                      {/* 5. KISAH CINTA */}
                      <section className="kh-chapter" aria-label="Kisah Cinta">
                        <div className="kh-sec-head" data-kh-reveal="rise">
                          <div className="kh-sec-kicker">Jejak Kasih</div>
                          <h2 className="kh-sec-title">Kisah Perjalanan Kami</h2>
                        </div>

                        <div className="kh-story-stem">
                          {timelineItems.map((item, idx) => (
                            <div
                              key={`tl-${idx}`}
                              className="kh-stem-item"
                              data-kh-reveal="left"
                            >
                              <span className="kh-stem-dot" aria-hidden="true" />
                              <div className="kh-stem-year">{item.time}</div>
                              <div className="kh-stem-title">{item.title}</div>
                              <div className="kh-stem-desc">{item.desc}</div>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* 6. GALERI PREWEDDING (8-Photo Pendopo & Gunungan Gallery Preserved 100%) */}
                      {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                        <>
                          <FiligreeSeparator />
                          <section className="kh-chapter" aria-label="Galeri Foto Prewedding">
                            <div className="kh-sec-head" data-kh-reveal="rise">
                              <div className="kh-sec-kicker">{gridSpec.galleryKicker}</div>
                              <h2 className="kh-sec-title">{gridSpec.galleryTitle}</h2>
                            </div>

                            <div data-kh-reveal="bloom">
                              <KeratonGallery
                                items={galleryItems}
                                coupleDisplay={coupleDisplay}
                                weddingYear={weddingYear}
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
                          <FiligreeSeparator flipped />
                          <section className="kh-chapter" aria-label="Kami yang Berbahagia">
                            <div className="kh-sec-head" data-kh-reveal="rise">
                              <div className="kh-sec-kicker">Keluarga Tuan Rumah</div>
                              <h2 className="kh-sec-title">Kami yang Berbahagia</h2>
                            </div>
                            <div className="kh-host-list" data-kh-reveal="bloom">
                              {orangBerbahagiaList.map((p, idx) => (
                                <div key={`host-${idx}`}>
                                  {p.nama ? <div className="kh-host-name">{p.nama}</div> : null}
                                  {p.keterangan ? (
                                    <div className="kh-host-note">{p.keterangan}</div>
                                  ) : null}
                                </div>
                              ))}
                              {sekeluarga ? (
                                <div className="kh-host-sekeluarga">{sekeluarga}</div>
                              ) : null}
                              {alamatKeluarga ? (
                                <p className="kh-host-address">{alamatKeluarga}</p>
                              ) : null}
                            </div>
                          </section>
                        </>
                      ) : null}

                      {/* PAGINATION CTA TO SECTION 3 */}
                      <FiligreeSeparator />
                      <div className="kh-nav-bar" data-kh-reveal="rise">
                        <button
                          type="button"
                          onClick={() => handleGoSection(3)}
                          className="kh-btn"
                        >
                          <span>Lanjut ke Amplop &amp; RSVP</span>
                          <KeratonArrowIcon size={14} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* SECTION 3: ROYAL KERATON GUESTBOOK & GIFT MASTHEAD */}
                      <div className="kh-s3-masthead" data-kh-reveal="bloom" data-kh-delay="1">
                        <div className="kh-s3-badge">
                          <KeratonQuillIcon size={18} />
                        </div>
                        <div className="kh-sec-kicker">Buku Tamu &amp; Tanda Kasih</div>
                        <h2 className="kh-s3-title">{coupleDisplay}</h2>
                        <p className="kh-s3-sub">
                          {dynamicRegion} · {hariAcara}, {tanggalAcara}
                        </p>
                      </div>

                      <div
                        style={{ margin: "6px 0 10px" }}
                        data-kh-reveal="unfold"
                        data-kh-delay="2"
                      >
                        <KeratonKawungDivider />
                      </div>

                      {/* TURUT MENGUNDANG */}
                      {turutMengundangList.length > 0 ? (
                        <>
                          <section className="kh-chapter" aria-label="Turut Mengundang">
                            <div className="kh-sec-head" data-kh-reveal="rise">
                              <div className="kh-sec-kicker">Keluarga Besar</div>
                              <h2 className="kh-sec-title">Turut Mengundang</h2>
                            </div>
                            <ol className="kh-turut-list" data-kh-reveal="turut-cascade">
                              {turutMengundangList.map((item, idx) => (
                                <li
                                  key={`tm-${idx}`}
                                  style={{ transitionDelay: `${0.06 + idx * 0.065}s` }}
                                >
                                  {item}
                                </li>
                              ))}
                            </ol>
                          </section>
                          <FiligreeSeparator />
                        </>
                      ) : null}

                      {/* AMPLOP DIGITAL */}
                      {showAmplop && safeActiveAcc ? (
                        <section className="kh-chapter" aria-label="Amplop Digital">
                          <div className="kh-sec-head" data-kh-reveal="rise">
                            <div className="kh-sec-icon-row">
                              <KeratonGiftIcon size={20} />
                            </div>
                            <div className="kh-sec-kicker">Tanda Kasih</div>
                            <h2 className="kh-sec-title">Amplop Digital</h2>
                          </div>
                          <p className="kh-gift-intro" data-kh-reveal="rise">
                            Doa restu Bapak/Ibu/Saudara/i merupakan karunia terindah bagi kami. Namun
                            jika berkenan memberikan tanda kasih, dapat disalurkan melalui rekening
                            berikut:
                          </p>

                          {accounts.length > 1 ? (
                            <div
                              className="kh-acc-tabs"
                              role="tablist"
                              aria-label="Pilih rekening"
                              data-kh-reveal="tabs-wave"
                            >
                              {accounts.map((acc, idx) => (
                                <button
                                  key={acc.id || `${acc.label}-${idx}`}
                                  type="button"
                                  role="tab"
                                  aria-selected={idx === activeAccIdx}
                                  className={`kh-acc-tab${idx === activeAccIdx ? " is-active" : ""}`}
                                  onClick={() => setActiveAccIdx(idx)}
                                >
                                  {acc.label}
                                </button>
                              ))}
                            </div>
                          ) : null}

                          <div className="kh-gift-card" data-kh-reveal="bloom">
                            <div className="kh-gift-type">
                              {safeActiveAcc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                            </div>
                            <div className="kh-gift-bank">
                              {safeActiveAcc.type === "wallet"
                                ? safeActiveAcc.label
                                : `Bank ${safeActiveAcc.label}`}
                            </div>
                            <div className="kh-gift-no">{safeActiveAcc.no}</div>
                            <div className="kh-gift-name">a.n. {safeActiveAcc.name}</div>
                            <div className="kh-gift-actions">
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyAccount(
                                    safeActiveAcc.id || `${safeActiveAcc.label}-${activeAccIdx}`,
                                    safeActiveAcc.no
                                  )
                                }
                                className="kh-btn"
                                style={{ width: "100%" }}
                              >
                                {copiedId ===
                                (safeActiveAcc.id || `${safeActiveAcc.label}-${activeAccIdx}`) ? (
                                  <>
                                    <KeratonCheckIcon size={14} />
                                    <span>Nomor Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <KeratonCopyIcon size={14} />
                                    <span>Salin Nomor Rekening</span>
                                  </>
                                )}
                              </button>
                              <a
                                href={`https://wa.me/?text=${encodeURIComponent(
                                  `Halo ${coupleDisplay}, saya ${guestName} ingin mengonfirmasi tanda kasih ke ${safeActiveAcc.label} (${safeActiveAcc.no}). Selamat berbahagia!`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="kh-gift-wa"
                              >
                                Konfirmasi Bukti Transfer via WhatsApp
                              </a>
                            </div>
                          </div>
                        </section>
                      ) : null}

                      {showAmplop && showRsvp ? <FiligreeSeparator flipped /> : null}

                      {/* RSVP & DOA RESTU — PERSONALIZED QUILL & STAGGERED FORM MOTION */}
                      {showRsvp ? (
                        <section className="kh-chapter" aria-label="Konfirmasi Kehadiran dan Doa">
                          <div className="kh-sec-head kh-rsvp-head" data-kh-reveal="rsvp-head">
                            <div className="kh-sec-icon-row kh-rsvp-quill-badge">
                              <KeratonQuillIcon size={18} />
                            </div>
                            <div className="kh-sec-kicker">Konfirmasi Kehadiran</div>
                            <h2 className="kh-sec-title">RSVP &amp; Doa Restu</h2>
                            <span className="kh-rsvp-gold-rule" aria-hidden="true" />
                          </div>

                          {previewMode ? (
                            <div className="kh-rsvp-form" data-kh-reveal="rsvp-cascade">
                              {rsvpFields}
                            </div>
                          ) : (
                            <form
                              className="kh-rsvp-form"
                              data-kh-reveal="rsvp-cascade"
                              onSubmit={handleSubmitRsvp}
                            >
                              {rsvpFields}
                            </form>
                          )}
                        </section>
                      ) : null}

                      {/* ROYAL GUNUNGAN CLOSING SANCTUARY FOOTER */}
                      <FiligreeSeparator />
                      <footer className="kh-folio-footer" data-kh-reveal="closing-sanctuary">
                        <div className="kh-footer-gunungan-wrap">
                          <span className="kh-footer-gunungan-aura" aria-hidden="true" />
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/images/keraton-heritage-gunungan.png"
                            alt=""
                            aria-hidden="true"
                            className="kh-footer-gunungan"
                          />
                        </div>
                        <div className="kh-footer-couple">{coupleDisplay}</div>
                        <p className="kh-footer-sub">{footerText}</p>
                      </footer>
                    </>
                  )}
                </div>
              </div>
            </div>
          </article>

          {/* Sleek Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav
            className={`kh-sticky-nav${previewMode ? " is-preview" : ""}`}
            aria-label="Navigasi Halaman Undangan"
          >
            <button
              type="button"
              onClick={() => handleGoSection(2)}
              className={`kh-sticky-tab${effectiveSection === 2 ? " is-active" : ""}`}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              onClick={() => handleGoSection(3)}
              className={`kh-sticky-tab${effectiveSection === 3 ? " is-active" : ""}`}
            >
              Amplop &amp; RSVP
            </button>
          </nav>
        </main>
      ) : null}
    </div>
  );
}
