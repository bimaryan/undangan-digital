"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingBotanicalLeaves } from "@/themes/shared/FallingBotanicalLeaves";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import {
  extractCoordsFromMapsUrl,
  extractLocationRegion,
} from "../../reuni/locationMeta";
import { VerdantGallery } from "./VerdantGallery";
import {
  VerdantGlasshouseOverlay,
  type VerdantOriginRect,
} from "./VerdantGlasshouseOverlay";
import {
  VerdantArrowIcon,
  VerdantCalendarIcon,
  VerdantCheckIcon,
  VerdantClockIcon,
  VerdantCopyIcon,
  VerdantGiftIcon,
  VerdantLeafDivider,
  VerdantMonogramCrest,
  VerdantPavilionIcon,
  VerdantPinIcon,
  VerdantQuillIcon,
  VerdantRegistrationMark,
  VerdantRingsIcon,
} from "./VerdantOrnamentsSvg";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import "./verdant-minimalist.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Ananda & Amira" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Ananda & Amira" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Ananda & Amira" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#FAF7F0", "#86A391", "#1B3831", "#B89B67"];
const DEFAULT_SWATCH_LABELS = ["Alabaster", "Sage", "Emerald", "Champagne"];

const DEFAULT_TIMELINE = [
  {
    time: "2022",
    title: "Pertemuan Pertama",
    desc: "Berawal dari perjumpaan sederhana yang perlahan menumbuhkan rasa nyaman dan saling memahami.",
  },
  {
    time: "2025",
    title: "Lamaran & Khitbah",
    desc: "Di hadapan kedua keluarga tercinta, kami mengikat janji untuk melangkah menuju babak baru kehidupan.",
  },
  {
    time: "2026",
    title: "Hari Bahagia",
    desc: "Dengan memohon rahmat Allah SWT, kami menyatukan dua hati dalam ikatan suci pernikahan.",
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
  return { first: text || "Ananda", second: "" };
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
  const weddingYear = String(eventDate.getFullYear());

  const judulSampul = dj.judul_sampul || "The Wedding of";
  const hariAcara = dj.hari_acara || "Minggu";
  const tanggalAcara = dj.tanggal_acara || cal.fullDate;
  const akadJam = dj.akad_jam || "09.00 WIB";
  const akadLokasi = dj.akad_lokasi || data?.lokasi || "Masjid Agung Al-Barkah";
  const resepsiJam = dj.resepsi_jam || data?.jam || "11.00 - 14.00 WIB";
  const resepsiLokasi = dj.resepsi_lokasi || data?.lokasi || "Grand Ballroom Glasshouse";
  const mapsUrl = data?.maps_url || "https://maps.google.com/?q=Glasshouse";
  const parentInfo = data?.nama_orang_tua || "Putra & Putri Keluarga Tercinta";

  // 100% Dynamic Location Region & Coordinates derived from Admin input (ZERO hardcoded city/GPS!)
  const dynamicRegion = extractLocationRegion(
    resepsiLokasi || data?.lokasi || akadLokasi,
    "BOTANICAL PAVILION"
  );
  const dynamicCoords = extractCoordsFromMapsUrl(data?.maps_url);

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
    dj.dresscode_note || "Nuansa Putih Alabaster, Hijau Sage, Forest Emerald & Champagne Gold";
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Botanical Serenade";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;
  const footerText =
    dj.footer_text ||
    "Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.";

  // Cover & Living Sunlit Glasshouse Opening State
  const [isOpened, setIsOpened] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [doorOpen, setDoorOpen] = useState(false);
  const [originRect, setOriginRect] = useState<VerdantOriginRect | null>(null);
  const [activeSection, setActiveSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [leafBurstKey, setLeafBurstKey] = useState(0);
  const apertureRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const effectiveShowCover = previewMode
    ? (previewSection ?? 1) === 1
    : !isOpened;
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : activeSection;

  // 1. Choreographed Scroll-Triggered Reveal Observer ("Swiss Architectural Grid & Botanical Press")
  useEffect(() => {
    if (effectiveShowCover) return;
    const container = mainRef.current;
    if (!container) return;

    // Guarantee top=0 instantly on slide switch (overriding global html { scroll-behavior: smooth })
    if (!previewMode && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }

    const nodes = Array.from(container.querySelectorAll<HTMLElement>("[data-vm-reveal]"));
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

  // 2. Smooth 60 FPS Emerald-Champagne Swiss Reading Thread (cached maxScroll)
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

  const handleOpenInvitation = () => {
    if (doorOpen) return;
    const rect = apertureRef.current?.getBoundingClientRect();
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
    setLeafBurstKey((k) => k + 1);
    setDoorOpen(true);
  };

  const handleDoorPeak = useCallback(() => {
    setIsOpened(true);
    if (previewMode && onPreviewSectionChange) {
      onPreviewSectionChange(2);
    } else {
      setActiveSection(2);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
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

  // Digital gift copy state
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

  // RSVP state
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
      <div className="vm-field">
        <label htmlFor={previewMode ? "vm-prev-nama" : "vm-rsvp-nama"}>Nama Tamu</label>
        <input
          id={previewMode ? "vm-prev-nama" : "vm-rsvp-nama"}
          type="text"
          value={rsvpName}
          onChange={(e) => setRsvpName(e.target.value)}
          placeholder="Nama lengkap Anda"
          required={!previewMode}
        />
      </div>
      <div className="vm-rsvp-radios" role="radiogroup" aria-label="Konfirmasi Kehadiran">
        <label className="vm-radio-opt">
          <input
            type="radio"
            name={previewMode ? "vm-prev-hadir" : "vm-hadir"}
            value="Hadir"
            checked={rsvpHadir === "Hadir"}
            onChange={() => setRsvpHadir("Hadir")}
          />
          <span>Hadir</span>
        </label>
        <label className="vm-radio-opt">
          <input
            type="radio"
            name={previewMode ? "vm-prev-hadir" : "vm-hadir"}
            value="Berhalangan"
            checked={rsvpHadir === "Berhalangan"}
            onChange={() => setRsvpHadir("Berhalangan")}
          />
          <span>Berhalangan</span>
        </label>
      </div>
      <div className="vm-field">
        <label htmlFor={previewMode ? "vm-prev-ucapan" : "vm-rsvp-ucapan"}>
          Ucapan &amp; Doa Restu
        </label>
        <textarea
          id={previewMode ? "vm-prev-ucapan" : "vm-rsvp-ucapan"}
          value={rsvpMsg}
          onChange={(e) => setRsvpMsg(e.target.value)}
          placeholder={`Tulis doa terbaik untuk ${coupleDisplay}...`}
        />
      </div>
      <button
        type={previewMode ? "button" : "submit"}
        onClick={previewMode ? () => handleSubmitRsvp() : undefined}
        disabled={rsvpSending}
        className="vm-btn"
        style={{ width: "100%" }}
      >
        <span>{rsvpSending ? "Mengirim..." : "Kirim Ucapan & Doa"}</span>
        <VerdantArrowIcon size={14} />
      </button>
      {rsvpFeedback ? <div className="vm-rsvp-status">{rsvpFeedback}</div> : null}
    </>
  );

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "/images/verdant-minimalist-editorial-cover.jpg",
  });
  const coverPhotoSrc = resolvedCoverPhoto.src || "/images/verdant-minimalist-editorial-cover.jpg";

  return (
    <div className={`theme-verdant-minimalist${previewMode ? " is-preview" : ""}`}>
      {/* Drifting sage & champagne-gold botanical leaves */}
      <FallingBotanicalLeaves
        contained={previewMode}
        count={previewMode ? 12 : 18}
        burstKey={leafBurstKey}
      />

      {/* Signature Verdant Minimalist Living Cover Opening — Sunlit Glasshouse Aperture & Morning Dew */}
      <VerdantGlasshouseOverlay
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
          SECTION 1: SWISS-BOTANICAL ARCHITECTURAL PAVILION BOOKLET COVER
          ================================================================= */}
      {effectiveShowCover ? (
        <section className="vm-cover" aria-label="Sampul Undangan Verdant Minimalist">
          <div className="vm-cover-grid-bg" aria-hidden="true" />

          <article className="vm-booklet" aria-label="Kartu Sampul Paviliun Botani">
            {/* Matte Deep Forest-Emerald Vertical Spine Rail */}
            <aside className="vm-booklet-spine" aria-hidden="true">
              <VerdantRegistrationMark size={18} color="#D7C093" />
              <span className="vm-spine-text">
                {dynamicRegion} · EDITION {weddingYear}
              </span>
              <span className="vm-spine-rule" />
            </aside>

            {/* Warm Alabaster Cotton Face */}
            <div className="vm-booklet-face">
              {/* Top Swiss Editorial Index Strip */}
              <div className="vm-booklet-topbar">
                <span className="vm-topbar-kicker">
                  <span className="vm-topbar-dot" aria-hidden="true" />
                  {judulSampul}
                </span>
                <span className="vm-topbar-meta">
                  {dynamicCoords || `${firstInitial} · ${secondInitial} / ${weddingYear}`}
                </span>
              </div>

              {/* Sculptural Asymmetric Leaf-Cut Architectural Photo Aperture */}
              <div
                ref={apertureRef}
                className="vm-aperture-wrap"
                onClick={handleOpenInvitation}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenInvitation();
                  }
                }}
                aria-label="Ketuk jendela paviliun botani untuk membuka undangan"
              >
                <div className="vm-aperture-offset" aria-hidden="true" />
                <div className="vm-aperture-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverPhotoSrc}
                    alt={
                      resolvedCoverPhoto.hasCustomPhoto
                        ? `Foto Mempelai ${coupleDisplay}`
                        : "Paviliun Pernikahan Botani Minimalis"
                    }
                    className="vm-aperture-photo"
                    style={
                      resolvedCoverPhoto.hasCustomPhoto
                        ? { objectPosition: "center 24%" }
                        : undefined
                    }
                  />
                  {/* Living Ambient Morning Skylight & Dew Motes Inside the Cover Aperture */}
                  <span className="vm-cover-sunray" aria-hidden="true" />
                  <span className="vm-cover-glint" aria-hidden="true" />
                  {!resolvedCoverPhoto.hasCustomPhoto ? (
                    <>
                      <span className="vm-cover-altar-glow" aria-hidden="true" />
                      <span className="vm-cover-mote is-m1" aria-hidden="true" />
                      <span className="vm-cover-mote is-m2" aria-hidden="true" />
                    </>
                  ) : null}
                  <div className="vm-aperture-tag">
                    <span>{dynamicRegion}</span>
                  </div>
                </div>
              </div>

              {/* Couple Typography & Date */}
              <div className="vm-booklet-title-block">
                <div className="vm-booklet-monogram">
                  {firstInitial} &amp; {secondInitial}
                </div>
                <h1 className="vm-booklet-couple">
                  {coupleParts.first}{" "}
                  <span className="vm-booklet-amp">&amp;</span>{" "}
                  {coupleParts.second}
                </h1>
                <div className="vm-booklet-date">
                  <span>{hariAcara}, {tanggalAcara}</span>
                </div>
              </div>

              {/* Minimalist Guest Invitation Slip */}
              <div className="vm-booklet-guest">
                <span className="vm-booklet-guest-label">Kepada Yth. Bapak/Ibu/Saudara/i</span>
                <span className="vm-booklet-guest-name">{guestName}</span>
              </div>

              {/* Primary CTA */}
              <div className="vm-booklet-cta">
                <button
                  type="button"
                  onClick={handleOpenInvitation}
                  className="vm-open-btn"
                  disabled={doorOpen}
                >
                  <span>Buka Undangan</span>
                  <VerdantArrowIcon size={14} />
                </button>
              </div>
            </div>
          </article>
        </section>
      ) : null}

      {/* =================================================================
          SECTION 2 & 3: SWISS BOTANICAL PAVILION MONOGRAPH FOLIO
          ================================================================= */}
      {!effectiveShowCover ? (
        <main ref={mainRef} className="vm-main">
          {/* Precision Emerald-Champagne Swiss Reading Progress Thread */}
          {!previewMode ? (
            <div className="vm-scroll-progress-track" aria-hidden="true">
              <div ref={progressBarRef} className="vm-scroll-progress-bar" />
            </div>
          ) : null}

          <div className="vm-folio-stage">
            <article className="vm-folio" aria-label="Lembar Undangan Verdant Minimalist">
              <div className="vm-folio-frame">
                {/* Architectural Corner Hairline Ticks */}
                <span className="vm-corner-tick is-tl" aria-hidden="true" />
                <span className="vm-corner-tick is-tr" aria-hidden="true" />
                <span className="vm-corner-tick is-bl" aria-hidden="true" />
                <span className="vm-corner-tick is-br" aria-hidden="true" />

                <div key={effectiveSection} className="vm-folio-body">
                  {effectiveSection === 2 ? (
                    <>
                      {/* 1. HERO CHAPTER: SWISS BOTANICAL PAVILION MASTHEAD */}
                      <section className="vm-chapter vm-chapter-hero" aria-label="Kartu Utama Undangan">
                        <div className="vm-masthead-bar" data-vm-reveal="drafting-line" data-vm-delay="1">
                          <span className="vm-masthead-region">{dynamicRegion}</span>
                          <span className="vm-masthead-rule" aria-hidden="true" />
                          <span className="vm-masthead-coords">
                            {dynamicCoords || `EDITION ${weddingYear}`}
                          </span>
                        </div>

                        {/* Crisp Architectural Glasshouse Vignette */}
                        <div className="vm-hero-vignette" data-vm-reveal="architect-crop" data-vm-delay="2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/images/verdant-minimalist-editorial-cover.jpg"
                            alt="Suasana Paviliun Botani"
                            className="vm-hero-vignette-img"
                          />
                          <div className="vm-hero-vignette-badge">
                            <VerdantRegistrationMark size={13} color="#D7C093" />
                            <span>{judulSampul}</span>
                          </div>
                        </div>

                        <div data-vm-reveal="monogram-stamp" data-vm-delay="3">
                          <VerdantMonogramCrest
                            firstInitial={firstInitial}
                            secondInitial={secondInitial}
                          />
                        </div>

                        <h1 className="vm-hero-couple" data-vm-reveal="botanical-press" data-vm-delay="4">
                          <div>{coupleParts.first}</div>
                          <div>
                            <span className="vm-hero-couple-amp">&amp;</span>
                            {coupleParts.second}
                          </div>
                        </h1>

                        <p className="vm-hero-date" data-vm-reveal="botanical-press">
                          {hariAcara}, {tanggalAcara}
                        </p>

                        <p className="vm-hero-intro" data-vm-reveal="botanical-press">
                          {data?.ayat ||
                            "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i pada perayaan pernikahan kami:"}
                        </p>

                        {/* Minimalist Akad & Resepsi Summary Strip */}
                        <div className="vm-hero-schedule" data-vm-reveal="botanical-press">
                          <div className="vm-hero-sched-item">
                            <div className="vm-hero-sched-title">AKAD NIKAH • {akadJam}</div>
                            <div className="vm-hero-sched-loc">{akadLokasi}</div>
                          </div>
                          <div className="vm-hero-sched-item">
                            <div className="vm-hero-sched-title">RESEPSI • {resepsiJam}</div>
                            <div className="vm-hero-sched-loc">{resepsiLokasi}</div>
                          </div>
                        </div>

                        {/* Minimalist Monthly Calendar with Champagne-Gold Ring */}
                        <div className="vm-mini-cal" data-vm-reveal="cal-ring">
                          <div className="vm-mini-cal-month">{cal.monthYear}</div>
                          <div className="vm-mini-cal-grid">
                            {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
                              <span key={`dow-${idx}`} className="vm-mini-cal-dow">
                                {d}
                              </span>
                            ))}
                            {cal.cells.map((day, idx) => (
                              <span
                                key={`cell-${idx}`}
                                className={`vm-mini-cal-day${
                                  day === cal.highlightDay ? " is-highlight" : ""
                                }`}
                              >
                                {day ?? ""}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="vm-hero-closing" data-vm-reveal="botanical-press">
                          Kami yang berbahagia,
                          <strong>Kedua Mempelai &amp; Keluarga</strong>
                        </div>
                      </section>

                      {/* 2. SEAMLESS SAGE-MIST COUNTDOWN BAND */}
                      {showCountdown ? (
                        <section
                          className="vm-countdown-band"
                          aria-label="Hitung Mundur Hari Bahagia"
                          data-vm-reveal="countdown-grid"
                        >
                          <div className="vm-sec-kicker">Menuju Hari Bahagia</div>
                          <div className="vm-countdown-strip">
                            <div className="vm-cd-cell">
                              <div className="vm-cd-num">{countdown.days}</div>
                              <div className="vm-cd-label">Hari</div>
                            </div>
                            <div className="vm-cd-cell">
                              <div className="vm-cd-num">{countdown.hours}</div>
                              <div className="vm-cd-label">Jam</div>
                            </div>
                            <div className="vm-cd-cell">
                              <div className="vm-cd-num">{countdown.mins}</div>
                              <div className="vm-cd-label">Menit</div>
                            </div>
                            <div className="vm-cd-cell">
                              <div className="vm-cd-num">{countdown.secs}</div>
                              <div className="vm-cd-label">Detik</div>
                            </div>
                          </div>
                        </section>
                      ) : (
                        <div className="vm-chapter-sep" data-vm-reveal="drafting-line" aria-hidden="true">
                          <VerdantLeafDivider />
                        </div>
                      )}

                      {/* 3. PROFIL MEMPELAI */}
                      <section className="vm-chapter" aria-label="Profil Mempelai">
                        <div className="vm-sec-head" data-vm-reveal="botanical-press">
                          <div className="vm-sec-kicker">Assalamu&apos;alaikum Wr. Wb.</div>
                          <h2 className="vm-sec-title">Mempelai Berbahagia</h2>
                        </div>

                        <div className="vm-couple-spread">
                          <div className="vm-person-editorial" data-vm-reveal="column-left">
                            <div className="vm-person-arch">
                              {fotoPria ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={fotoPria}
                                  alt={`Foto ${coupleParts.first}`}
                                  className="vm-person-avatar"
                                />
                              ) : (
                                <div className="vm-person-placeholder">{firstInitial}</div>
                              )}
                            </div>
                            <span className="vm-person-role">Mempelai Pria</span>
                            <h3 className="vm-person-name">{coupleParts.first}</h3>
                            <p className="vm-person-parents">{groomParents}</p>
                          </div>

                          <div
                            className="vm-couple-amp-center"
                            data-vm-reveal="monogram-stamp"
                            aria-hidden="true"
                          >
                            &amp;
                          </div>

                          <div className="vm-person-editorial" data-vm-reveal="column-right">
                            <div className="vm-person-arch">
                              {fotoWanita ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={fotoWanita}
                                  alt={`Foto ${coupleParts.second}`}
                                  className="vm-person-avatar"
                                />
                              ) : (
                                <div className="vm-person-placeholder">{secondInitial}</div>
                              )}
                            </div>
                            <span className="vm-person-role">Mempelai Wanita</span>
                            <h3 className="vm-person-name">{coupleParts.second}</h3>
                            <p className="vm-person-parents">{brideParents}</p>
                          </div>
                        </div>
                      </section>

                      <div className="vm-chapter-sep" data-vm-reveal="drafting-line" aria-hidden="true">
                        <VerdantLeafDivider />
                      </div>

                      {/* 4. DETAIL ACARA & LABELED DRESSCODE PALETTE */}
                      <section className="vm-chapter" aria-label="Detail Acara dan Lokasi">
                        <div className="vm-sec-head" data-vm-reveal="botanical-press">
                          <div className="vm-sec-kicker">Rangkaian Acara</div>
                          <h2 className="vm-sec-title">Akad &amp; Resepsi</h2>
                        </div>

                        <div className="vm-events-editorial">
                          <div className="vm-event-col" data-vm-reveal="column-left">
                            <div className="vm-event-icon-badge">
                              <VerdantRingsIcon size={22} />
                            </div>
                            <div className="vm-event-tag">Ijab Qabul</div>
                            <h3 className="vm-event-title">Akad Nikah</h3>
                            <div className="vm-event-meta-row">
                              <VerdantCalendarIcon size={14} />
                              <span>{hariAcara}, {tanggalAcara}</span>
                            </div>
                            <div className="vm-event-meta-row">
                              <VerdantClockIcon size={14} />
                              <span>Pukul {akadJam}</span>
                            </div>
                            <div className="vm-event-addr-row">
                              <VerdantPinIcon size={14} />
                              <p className="vm-event-addr">{akadLokasi}</p>
                            </div>
                          </div>

                          <div
                            className="vm-events-vline"
                            data-vm-reveal="drafting-vline"
                            aria-hidden="true"
                          />

                          <div className="vm-event-col" data-vm-reveal="column-right">
                            <div className="vm-event-icon-badge">
                              <VerdantPavilionIcon size={22} />
                            </div>
                            <div className="vm-event-tag">Walimatul Ursy</div>
                            <h3 className="vm-event-title">Resepsi Pernikahan</h3>
                            <div className="vm-event-meta-row">
                              <VerdantCalendarIcon size={14} />
                              <span>{hariAcara}, {tanggalAcara}</span>
                            </div>
                            <div className="vm-event-meta-row">
                              <VerdantClockIcon size={14} />
                              <span>Pukul {resepsiJam}</span>
                            </div>
                            <div className="vm-event-addr-row">
                              <VerdantPinIcon size={14} />
                              <p className="vm-event-addr">{resepsiLokasi}</p>
                            </div>
                          </div>
                        </div>

                        {showMaps ? (
                          <div className="vm-map-action" data-vm-reveal="botanical-press">
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="vm-btn"
                            >
                              <VerdantPinIcon size={14} />
                              <span>Petunjuk Arah Google Maps</span>
                            </a>
                          </div>
                        ) : null}

                        <div className="vm-dresscode-strip" data-vm-reveal="botanical-press">
                          <div className="vm-dresscode-title">Panduan Busana &amp; Palet Warna</div>
                          <p className="vm-dresscode-text">{dresscodeNote}</p>
                          <div
                            className="vm-swatches"
                            aria-label="Palet warna dresscode"
                            data-vm-reveal="palette-chips"
                          >
                            {dresscodeSwatches.map((hex, idx) => (
                              <div key={`sw-${idx}`} className="vm-swatch-pill">
                                <span
                                  className="vm-swatch"
                                  style={{ backgroundColor: hex }}
                                  title={hex}
                                />
                                <span className="vm-swatch-label">
                                  {DEFAULT_SWATCH_LABELS[idx] || hex}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </section>

                      <div className="vm-chapter-sep" data-vm-reveal="drafting-line" aria-hidden="true">
                        <VerdantLeafDivider />
                      </div>

                      {/* 5. KISAH CINTA (Vertical Olive-Stem Timeline) */}
                      <section className="vm-chapter" aria-label="Kisah Cinta">
                        <div className="vm-sec-head" data-vm-reveal="botanical-press">
                          <div className="vm-sec-kicker">Our Botanical Story</div>
                          <h2 className="vm-sec-title">Kisah Perjalanan Kami</h2>
                        </div>

                        <div className="vm-story-stem">
                          {timelineItems.map((item, idx) => (
                            <div
                              key={`tl-${idx}`}
                              className="vm-stem-item"
                              data-vm-reveal="stem-grow"
                              style={{ transitionDelay: `${0.06 + idx * 0.08}s` }}
                            >
                              <span className="vm-stem-dot" aria-hidden="true" />
                              <div className="vm-stem-year">{item.time}</div>
                              <div className="vm-stem-title">{item.title}</div>
                              <div className="vm-stem-desc">{item.desc}</div>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* 6. GALERI PREWEDDING (8-Photo Herbarium Gallery Preserved 100%) */}
                      {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                        <>
                          <div className="vm-chapter-sep" data-vm-reveal="drafting-line" aria-hidden="true">
                            <VerdantLeafDivider />
                          </div>

                          <section className="vm-chapter" aria-label="Galeri Foto Prewedding">
                            <div className="vm-sec-head" data-vm-reveal="botanical-press">
                              <div className="vm-sec-kicker">{gridSpec.galleryKicker}</div>
                              <h2 className="vm-sec-title">{gridSpec.galleryTitle}</h2>
                            </div>

                            <div data-vm-reveal="architect-crop">
                              <VerdantGallery
                                items={galleryItems}
                                coupleDisplay={coupleDisplay}
                                monogram={`${firstInitial} · ${secondInitial}`}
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

                      {/* KAMI YANG BERBAHAGIA */}
                      {orangBerbahagiaList.length > 0 || alamatKeluarga ? (
                        <>
                          <div className="vm-chapter-sep" data-vm-reveal="drafting-line" aria-hidden="true">
                            <VerdantLeafDivider />
                          </div>
                          <section className="vm-chapter" aria-label="Kami yang Berbahagia">
                            <div className="vm-sec-head" data-vm-reveal="botanical-press">
                              <div className="vm-sec-kicker">Keluarga Tuan Rumah</div>
                              <h2 className="vm-sec-title">Kami yang Berbahagia</h2>
                            </div>
                            <div className="vm-host-list" data-vm-reveal="botanical-press">
                              {orangBerbahagiaList.map((p, idx) => (
                                <div key={`host-${idx}`}>
                                  {p.nama ? <div className="vm-host-name">{p.nama}</div> : null}
                                  {p.keterangan ? (
                                    <div className="vm-host-note">{p.keterangan}</div>
                                  ) : null}
                                </div>
                              ))}
                              {sekeluarga ? (
                                <div className="vm-host-sekeluarga">{sekeluarga}</div>
                              ) : null}
                              {alamatKeluarga ? (
                                <p className="vm-host-address">{alamatKeluarga}</p>
                              ) : null}
                            </div>
                          </section>
                        </>
                      ) : null}

                      {/* PAGINATION CTA TO SECTION 3 */}
                      <div className="vm-chapter-sep" data-vm-reveal="drafting-line" aria-hidden="true">
                        <VerdantLeafDivider />
                      </div>
                      <div className="vm-nav-bar" data-vm-reveal="botanical-press">
                        <button
                          type="button"
                          onClick={() => handleGoSection(3)}
                          className="vm-btn"
                        >
                          <span>Lanjut ke Amplop &amp; RSVP</span>
                          <VerdantArrowIcon size={14} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* SECTION 3: BOTANICAL PAVILION GUESTBOOK & GIFT MASTHEAD */}
                      <div
                        className="vm-s3-masthead"
                        data-vm-reveal="monogram-stamp"
                        data-vm-delay="1"
                      >
                        <div className="vm-s3-badge">
                          <VerdantQuillIcon size={18} />
                        </div>
                        <div className="vm-sec-kicker">Buku Tamu &amp; Tanda Kasih</div>
                        <h2 className="vm-s3-title">
                          {coupleParts.first} &amp; {coupleParts.second}
                        </h2>
                        <p className="vm-s3-sub">
                          {dynamicRegion} · {hariAcara}, {tanggalAcara}
                        </p>
                      </div>

                      <div
                        className="vm-chapter-sep"
                        data-vm-reveal="drafting-line"
                        data-vm-delay="2"
                        aria-hidden="true"
                      >
                        <VerdantLeafDivider />
                      </div>

                      {/* TURUT MENGUNDANG */}
                      {turutMengundangList.length > 0 ? (
                        <>
                          <section className="vm-chapter" aria-label="Turut Mengundang">
                            <div className="vm-sec-head" data-vm-reveal="botanical-press">
                              <div className="vm-sec-kicker">Keluarga Besar</div>
                              <h2 className="vm-sec-title">Turut Mengundang</h2>
                            </div>
                            <ol className="vm-turut-list" data-vm-reveal="turut-index">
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
                          <div className="vm-chapter-sep" data-vm-reveal="drafting-line" aria-hidden="true">
                            <VerdantLeafDivider />
                          </div>
                        </>
                      ) : null}

                      {/* 7. AMPLOP DIGITAL */}
                      {showAmplop && safeActiveAcc ? (
                        <section className="vm-chapter" aria-label="Amplop Digital">
                          <div className="vm-sec-head" data-vm-reveal="botanical-press">
                            <div className="vm-sec-icon-row">
                              <VerdantGiftIcon size={20} />
                            </div>
                            <div className="vm-sec-kicker">Tanda Kasih</div>
                            <h2 className="vm-sec-title">Amplop Digital</h2>
                          </div>
                          <p className="vm-gift-intro" data-vm-reveal="botanical-press">
                            Doa restu Bapak/Ibu/Saudara/i merupakan karunia terindah bagi kami. Namun
                            jika berkenan memberikan tanda kasih, dapat disalurkan melalui rekening
                            berikut:
                          </p>

                          {accounts.length > 1 ? (
                            <div
                              className="vm-acc-tabs"
                              role="tablist"
                              aria-label="Pilih rekening"
                              data-vm-reveal="tabs-grid"
                            >
                              {accounts.map((acc, idx) => (
                                <button
                                  key={acc.id || `${acc.label}-${idx}`}
                                  type="button"
                                  role="tab"
                                  aria-selected={idx === activeAccIdx}
                                  className={`vm-acc-tab${idx === activeAccIdx ? " is-active" : ""}`}
                                  onClick={() => setActiveAccIdx(idx)}
                                >
                                  {acc.label}
                                </button>
                              ))}
                            </div>
                          ) : null}

                          <div className="vm-gift-card" data-vm-reveal="emerald-card">
                            <div className="vm-gift-type">
                              {safeActiveAcc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                            </div>
                            <div className="vm-gift-bank">
                              {safeActiveAcc.type === "wallet"
                                ? safeActiveAcc.label
                                : `Bank ${safeActiveAcc.label}`}
                            </div>
                            <div className="vm-gift-no">{safeActiveAcc.no}</div>
                            <div className="vm-gift-name">a.n. {safeActiveAcc.name}</div>
                            <div className="vm-gift-actions">
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyAccount(
                                    safeActiveAcc.id || `${safeActiveAcc.label}-${activeAccIdx}`,
                                    safeActiveAcc.no
                                  )
                                }
                                className="vm-btn vm-btn-gold"
                                style={{ width: "100%" }}
                              >
                                {copiedId ===
                                (safeActiveAcc.id || `${safeActiveAcc.label}-${activeAccIdx}`) ? (
                                  <>
                                    <VerdantCheckIcon size={14} />
                                    <span>Nomor Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <VerdantCopyIcon size={14} />
                                    <span>Salin Nomor Rekening</span>
                                  </>
                                )}
                              </button>
                              <a
                                href={`https://wa.me/?text=${encodeURIComponent(
                                  `Halo ${coupleParts.first} & ${coupleParts.second}, saya ${guestName} ingin mengonfirmasi tanda kasih ke ${safeActiveAcc.label} (${safeActiveAcc.no}). Selamat berbahagia!`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="vm-gift-wa"
                              >
                                Konfirmasi Bukti Transfer via WhatsApp
                              </a>
                            </div>
                          </div>
                        </section>
                      ) : null}

                      {showAmplop && showRsvp ? (
                        <div className="vm-chapter-sep" data-vm-reveal="drafting-line" aria-hidden="true">
                          <VerdantLeafDivider />
                        </div>
                      ) : null}

                      {/* 8. RSVP & DOA RESTU — PERSONALIZED SWISS BOTANICAL DRAFT MOTION */}
                      {showRsvp ? (
                        <section className="vm-chapter" aria-label="Konfirmasi Kehadiran dan Ucapan">
                          <div className="vm-sec-head vm-rsvp-head" data-vm-reveal="rsvp-head">
                            <div className="vm-sec-kicker">Konfirmasi Kehadiran</div>
                            <h2 className="vm-sec-title">RSVP &amp; Doa Restu</h2>
                            <span className="vm-rsvp-emerald-rule" aria-hidden="true" />
                          </div>

                          {previewMode ? (
                            <div className="vm-rsvp-form" data-vm-reveal="rsvp-draft">
                              {rsvpFields}
                            </div>
                          ) : (
                            <form
                              className="vm-rsvp-form"
                              data-vm-reveal="rsvp-draft"
                              onSubmit={handleSubmitRsvp}
                            >
                              {rsvpFields}
                            </form>
                          )}
                        </section>
                      ) : null}

                      {/* EDITORIAL FOOTER INSIDE FOLIO */}
                      <div className="vm-chapter-sep" data-vm-reveal="drafting-line" aria-hidden="true">
                        <VerdantLeafDivider />
                      </div>
                      <footer className="vm-folio-footer" data-vm-reveal="pavilion-finale">
                        <div className="vm-footer-crest-wrap">
                          <span className="vm-footer-sage-halo" aria-hidden="true" />
                          <div className="vm-footer-crest-inner">
                            <VerdantMonogramCrest
                              firstInitial={firstInitial}
                              secondInitial={secondInitial}
                              compact
                            />
                          </div>
                        </div>
                        <div className="vm-footer-couple">
                          {coupleParts.first} &amp; {coupleParts.second}
                        </div>
                        <p className="vm-footer-sub">{footerText}</p>
                      </footer>
                    </>
                  )}
                </div>
              </div>
            </article>
          </div>

          {/* Sleek Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav
            className={`vm-sticky-nav${previewMode ? " is-preview" : ""}`}
            aria-label="Navigasi Halaman Undangan"
          >
            <button
              type="button"
              onClick={() => handleGoSection(2)}
              className={`vm-sticky-tab${effectiveSection === 2 ? " is-active" : ""}`}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              onClick={() => handleGoSection(3)}
              className={`vm-sticky-tab${effectiveSection === 3 ? " is-active" : ""}`}
            >
              Amplop &amp; RSVP
            </button>
          </nav>
        </main>
      ) : null}
    </div>
  );
}
