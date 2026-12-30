"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingPrincessElsa } from "@/themes/shared/FallingPrincessElsa";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  CrystalSealSvg,
  FrostDividerSvg,
  IceCrystalPillarSvg,
  IceTiaraCrestSvg,
  SnowflakeChandelierSvg,
  WinterPartyIconSvg,
  extractRoyalMonogram,
} from "./FrostOrnamentsSvg";
import { IceShatterOverlay } from "./IceShatterOverlay";
import "./princess-elsa.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "Bank BCA", no: "1234 5678 90", name: "Keluarga Elsa" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "0987 6543 21", name: "Keluarga Elsa" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Elsa" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#CFE6F5", "#FAFDFE", "#A7CDE8", "#D7D2EE", "#2C3F56"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.00 WIB",
    title: "Kedatangan Tamu & Royal Pass",
    desc: "Penyambutan sahabat kecil, pembagian Royal Winter Pass berhias pita organza, dan sesi foto bersama.",
  },
  {
    time: "16.00 WIB",
    title: "Tiup Lilin & Potong Kue Istana Es",
    desc: "Sambutan hangat keluarga, doa ulang tahun, dan momen tiup lilin kue mahkota salju.",
  },
  {
    time: "17.00 WIB",
    title: "Winter Magic Games & Goodie Bag",
    desc: "Permainan salju seru, santap bersama, dan pembagian suvenir kristal kenangan.",
  },
];

const DEFAULT_GALLERY = [
  {
    url: "/images/princess-elsa/pe-winter-party-hall.jpg",
    caption: "Aula Pesta Kue Mahkota Salju & Balon Kristal",
  },
  {
    url: "/images/princess-elsa/pe-ice-palace-world.jpg",
    caption: "Jembatan Kristal Menuju Istana Es",
  },
  {
    url: "/images/princess-elsa/pe-snow-stage-ledge.jpg",
    caption: "Detail Pita Organza Biru Es & Kepingan Salju",
  },
  {
    url: "/images/princess-elsa-bg-wide.jpg",
    caption: "Nuansa Glacier Ice Silk & Mutiara Putih",
  },
];

const DAY_NAMES_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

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

function formatEventTime(raw: unknown, fallback: string): string {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  const sqlTime = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (sqlTime) {
    return `Pukul ${sqlTime[1].padStart(2, "0")}.${sqlTime[2]} WIB`;
  }
  return trimmed;
}

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T15:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-12-19T15:00:00+07:00");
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
    monthYear: `${MONTH_NAMES_ID[month].toUpperCase()} ${year}`,
    highlightDay,
    cells,
  };
}

function formatGoogleCalendarUrl(title: string, dateObj: Date, location: string, details: string) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const y = dateObj.getFullYear();
  const m = pad(dateObj.getMonth() + 1);
  const d = pad(dateObj.getDate());
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${y}${m}${d}T150000/${y}${m}${d}T180000`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function PrincessElsaTheme({
  data,
  guest,
  previewMode = false,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps) {
  const searchParams = useSearchParams();
  const dj = data?.data_json || {};

  const guestName =
    guest?.trim() ||
    (previewMode ? "" : searchParams?.get("to")?.trim() || searchParams?.get("tamu")?.trim()) ||
    "Sahabat & Keluarga";

  // Feature flags compatible with ulangtahun personalization checklist
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);

  const showProfilUtama = isOn("profil_utama", true);
  const showCountdown = isOn("countdown", true);
  const showGallery = isOn("galeri", true);
  const showDresscode = isOn("dresscode", true);
  const showRundown = isOn("rundown", true);
  const showHiburan = isOn("hiburan", true);
  const showAmplop = isOn("amplop", true);
  const showRsvp = isOn("rsvp", true);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "ulangtahun") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "editorial" || dj.layout_id === "galeri"
      ? dj.layout_id
      : "galeri";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Content fields with Winter Ice Palace birthday defaults
  const judulSampul = (dj.judul_sampul || "YOU ARE INVITED TO").trim();
  const celebrantName = (data?.nama_anak || "ELSA").trim();
  const labelAcara = (dj.label_acara || "6th Royal Birthday").replace(/:$/, "").trim();
  const parentName = (data?.nama_orang_tua || "Keluarga Bpk. Dimas & Ibu Clara").trim();
  const sekeluargaText = (dj.sekeluarga || "Dengan penuh sukacita & keajaiban").trim();
  const alamatKeluarga = typeof dj.alamat_keluarga === "string" ? dj.alamat_keluarga.trim() : "";
  const ayatOrGreeting =
    data?.ayat?.trim() ||
    "Mari melangkah masuk ke dalam keajaiban istana salju untuk merayakan hari ulang tahun yang penuh tawa, doa hangat, dan kenangan indah bersama sahabat!";
  const footerText = (
    dj.footer_text || "Terima kasih telah hadir dan berbagi keajaiban di hari istimewa ini."
  ).trim();

  const { initial: monogramInitial, age: monogramAge } = extractRoyalMonogram(
    celebrantName,
    labelAcara
  );

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || DAY_NAMES_ID[eventDateObj.getDay()]).trim();
  const tanggalAcara = (
    dj.tanggal_acara ||
    `${eventDateObj.getDate()} ${MONTH_NAMES_ID[eventDateObj.getMonth()]} ${eventDateObj.getFullYear()}`
  ).trim();
  const fullDateLabel = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 15.00 WIB");
  const lokasiAcara = (data?.lokasi || "Crystal Ballroom Arendelle, Jakarta").trim();
  const mapsUrl =
    (data?.maps_url || "").trim() ||
    `https://maps.google.com/?q=${encodeURIComponent(lokasiAcara)}`;
  const hiburanText = (
    data?.hiburan || "Snowflake Magic Show, Princess Face Painting & Crystal Photo Booth"
  ).trim();

  const dresscodeNote =
    (typeof dj.dresscode_note === "string" && dj.dresscode_note.trim()) ||
    "Glacier Ice Blue, Snow White, Silver & Soft Lavender";
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const childPhoto =
    (typeof data?.foto_cover === "string" && data.foto_cover.trim()) ||
    (typeof data?.foto_acara === "string" && data.foto_acara.trim()) ||
    "";

  const turutMengundangList = Array.isArray(data?.turut_mengundang)
    ? data.turut_mengundang.filter(Boolean)
    : [];

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0
      ? dj.timeline.map((t, idx) => ({
          time: t.time || `Sesi ${idx + 1}`,
          title: t.title || `Acara ${idx + 1}`,
          desc: t.desc || "",
        }))
      : DEFAULT_RUNDOWN;

  const rawGallery = Array.isArray(dj.gallery)
    ? dj.gallery
        .filter((g) => g && typeof g.url === "string" && g.url.trim())
        .map((g) => ({ url: g.url!.trim(), caption: (g.caption || "").trim() }))
    : [];
  const galleryBase = rawGallery.length > 0 ? rawGallery : DEFAULT_GALLERY;
  const galleryCap = layoutId === "ringkas" ? Math.min(3, gridSpec.gallerySlotCount || 3) : 6;
  const galleryItems = galleryBase.slice(0, Math.max(2, galleryCap));

  const accounts =
    Array.isArray(data?.rekening) && data.rekening.length > 0
      ? data.rekening
      : DEFAULT_ACCOUNTS;

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul =
    typeof dj.musik_judul === "string" ? dj.musik_judul : "Winter Crystal Wonderland";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  // Interactive Stage & Section State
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

  const handleOpenPortal = () => {
    if (openingActive) return;
    setIsOpening(true);
    setBurstKey((k) => k + 1);
    setOpeningActive(true);
  };

  const handlePortalPeak = useCallback(() => {
    setIsOpen(true);
    setIsOpening(false);
    setActiveSection(2);
    if (previewMode) {
      onPreviewSectionChange?.(2);
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [previewMode, onPreviewSectionChange]);

  const handlePortalComplete = useCallback(() => {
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

  // Top Glacier Ice Reading Progress Bar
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
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateBar);
    };
    updateBar();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [effectiveShowCover, effectiveSection, previewMode]);

  // 2-Frame Settled IntersectionObserver Scroll-Reveal
  useEffect(() => {
    if (effectiveShowCover) return;
    const root = mainRef.current;
    if (!root) return;

    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-pe-reveal]"));
    if (nodes.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || previewMode || typeof IntersectionObserver === "undefined") {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    nodes.forEach((n) => n.classList.remove("is-visible"));

    let observer: IntersectionObserver | null = null;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        const vh = window.innerHeight || 800;
        nodes.forEach((n) => {
          const rect = n.getBoundingClientRect();
          if (rect.top < vh * 0.94 && rect.bottom > 0) {
            n.classList.add("is-visible");
          }
        });

        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer?.unobserve(entry.target);
              }
            });
          },
          { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
        );

        nodes.forEach((n) => {
          if (!n.classList.contains("is-visible")) {
            observer?.observe(n);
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

  // Clean 2-Option RSVP Form ("Hadir" & "Tidak Hadir")
  const [rsvpNama, setRsvpNama] = useState(
    guestName !== "Sahabat & Keluarga" ? guestName : ""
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
      setRsvpError("Mohon tuliskan nama tamu terlebih dahulu.");
      return;
    }

    if (previewMode || !data?.slug) {
      setRsvpSuccess(
        `Yeay! Terima kasih, ${nama}. Konfirmasi kehadiranmu telah tercatat (mode pratinjau).`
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
        `Yeay! Terima kasih, ${nama}. Konfirmasi kehadiran & ucapan ulang tahunmu sudah kami terima.`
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
    `Ulang Tahun ${celebrantName} — ${labelAcara}`,
    eventDateObj,
    lokasiAcara,
    `${labelAcara} ${celebrantName} · ${fullDateLabel} ${jamAcara} di ${lokasiAcara}`
  );

  return (
    <div
      className={[
        "theme-princess-elsa",
        previewMode ? "is-preview" : "",
        effectiveShowCover ? "is-cover-view" : "is-content-view",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Floating Snowflakes & Ice Sparkles */}
      <FallingPrincessElsa contained={previewMode} burstKey={burstKey} />

      {/* Background Music Player */}
      {musikUrl && showMusik && !previewMode && (isOpen || openingActive) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* Snappy Kid-Friendly 4-Stage Crystal Ice Palace Portal Overlay */}
      <IceShatterOverlay
        active={openingActive}
        contained={previewMode}
        photoSrc="/images/princess-elsa/pe-ice-palace-world.jpg"
        initial={monogramInitial}
        age={monogramAge}
        judulSampul={judulSampul}
        celebrantName={celebrantName}
        labelAcara={labelAcara}
        dateLabel={fullDateLabel}
        timeLabel={jamAcara}
        onPeak={handlePortalPeak}
        onComplete={handlePortalComplete}
      />

      {effectiveShowCover ? (
        /* ===================================================================
           COVER — 1-SCREEN (100dvh) LIVING CRYSTAL ICE PALACE WONDERLAND
           =================================================================== */
        <main className="pe-cover-viewport" aria-label="Sampul Undangan Princess Elsa">
          <div className={`pe-cover-shell${isOpening ? " is-opening" : ""}`}>
            <div
              className="pe-cover-theater"
              role="button"
              tabIndex={0}
              aria-label={`Buka undangan ulang tahun ${celebrantName}`}
              onClick={handleOpenPortal}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenPortal();
                }
              }}
            >
              {/* Sculpted Glacier Ice & Silver Snowflake Tiara Arch Crown */}
              <div className="pe-cover-arch-top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/princess-elsa/pe-ice-arch.png"
                  alt=""
                  aria-hidden="true"
                  className="pe-cover-arch-img"
                />
              </div>

              {/* Living Frosted Ice Palace Stage (95.4% flush under 95.6% ice cornice) */}
              <div className="pe-cover-stage-body">
                <IceCrystalPillarSvg side="left" className="pe-cover-pilaster is-left" />
                <IceCrystalPillarSvg side="right" className="pe-cover-pilaster is-right" />

                <div className="pe-frost-window">
                  {/* Breathing Crystal Ice Palace World */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/princess-elsa/pe-ice-palace-world.jpg"
                    alt=""
                    aria-hidden="true"
                    className="pe-cover-world-bg"
                  />
                  <div className="pe-cover-frost-veil" aria-hidden="true" />

                  {/* Hanging Crystal Snowflake Chandelier */}
                  <SnowflakeChandelierSvg className="pe-cover-lamp" />

                  {/* Luminous Frosted Vellum Birthday Plaque */}
                  <div className="pe-cover-plaque">
                    {childPhoto ? (
                      <div className="pe-cover-photo-ring">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={childPhoto}
                          alt={`Foto ${celebrantName}`}
                          className="pe-cover-photo-img"
                        />
                      </div>
                    ) : null}

                    <div className="pe-cover-kicker">{judulSampul}</div>
                    <h1 className="pe-cover-name">{celebrantName}</h1>
                    <div className="pe-cover-age-pill">❄ {labelAcara} ❄</div>
                    <div className="pe-cover-datetime">
                      <span>{fullDateLabel}</span>
                      <span className="pe-cover-dt-dot" aria-hidden="true">
                        ·
                      </span>
                      <span>{jamAcara}</span>
                    </div>
                  </div>

                  {/* Twin Festive Balloon & Snow-Pine Ice Pedestals + Featured Princess Elsa Royal Cameo */}
                  <div className="pe-cover-props">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/princess-elsa/pe-frost-prop-left.png"
                      alt=""
                      aria-hidden="true"
                      className="pe-cover-prop-img is-left"
                    />
                    <div className="pe-cover-elsa-cameo">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/princess-elsa-hero.jpg"
                        alt="Princess Elsa"
                        className="pe-cover-elsa-img"
                      />
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/princess-elsa/pe-frost-prop-right.png"
                      alt=""
                      aria-hidden="true"
                      className="pe-cover-prop-img is-right"
                    />
                  </div>
                </div>
              </div>

              {/* Grounded Sculpted Snow, Pearls & Ice Organza Ledge */}
              <div className="pe-cover-ledge">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/princess-elsa/pe-snow-stage-ledge.jpg"
                  alt=""
                  aria-hidden="true"
                  className="pe-ledge-img"
                />
              </div>
            </div>

            {/* Bottom Floating Snow-Pearl Guest Card */}
            <div className="pe-guest-card">
              <span className="pe-guest-label">UNDANGAN KHUSUS UNTUK</span>
              <div className="pe-guest-name">{guestName}</div>
              <button
                type="button"
                className="pe-open-btn"
                onClick={handleOpenPortal}
                disabled={isOpening}
              >
                <span aria-hidden="true">❄</span>
                <span>{isOpening ? "Membuka Istana Es..." : "Masuk ke Pesta"}</span>
              </button>
            </div>
          </div>
        </main>
      ) : (
        /* ===================================================================
           MAIN INVITATION CONTENT — ONE CONTINUOUS SEAMLESS SNOW-PEARL FOLIO
           Section 2 (index 2): Detail Pesta
           Section 3 (index 3): Kado & RSVP
           =================================================================== */
        <main className="pe-main-shell" ref={mainRef}>
          {/* Top Glacier Ice & Silver Reading Progress Bar */}
          {!previewMode && (
            <div className="pe-progress-track" aria-hidden="true">
              <div className="pe-progress-fill" ref={progressBarRef} />
            </div>
          )}

          <div className="pe-folio-column">
            {effectiveSection === 2 ? (
              /* =============================================================
                 SECTION 1: DETAIL PESTA
                 ============================================================= */
              <div className="pe-section-stack" key="sec-pesta">
                {/* 1. GRAND LIVING WINTER PARTY HALL HERO STAGE */}
                <section className="pe-hero-stage" data-pe-reveal="fade-up">
                  <div className="pe-hero-arch-top">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/princess-elsa/pe-ice-arch.png"
                      alt=""
                      aria-hidden="true"
                      className="pe-hero-arch-img"
                    />
                  </div>
                  <div className="pe-hero-vista">
                    <IceCrystalPillarSvg side="left" className="pe-hero-pilaster is-left" />
                    <IceCrystalPillarSvg side="right" className="pe-hero-pilaster is-right" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/princess-elsa/pe-winter-party-hall.jpg"
                      alt="Aula Pesta Ulang Tahun Istana Es"
                      className="pe-hero-vista-img"
                    />
                    <div className="pe-hero-vista-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/princess-elsa/pe-frost-prop-left.png"
                      alt=""
                      className="pe-hero-prop is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/princess-elsa/pe-frost-prop-right.png"
                      alt=""
                      className="pe-hero-prop is-right"
                    />
                  </div>

                  <div className="pe-hero-body">
                    <IceTiaraCrestSvg className="pe-crest-svg" />
                    <span className="pe-eyebrow">{judulSampul}</span>
                    <h2 className="pe-hero-name">{celebrantName}</h2>
                    <div className="pe-hero-age-pill">❄ {labelAcara} ❄</div>
                    <p className="pe-hero-subdate">
                      {fullDateLabel} · {jamAcara}
                    </p>

                    {showCountdown && (
                      <div className="pe-countdown-grid" aria-label="Hitung mundur pesta">
                        {[
                          { val: countdown.days, lbl: "Hari" },
                          { val: countdown.hours, lbl: "Jam" },
                          { val: countdown.minutes, lbl: "Menit" },
                          { val: countdown.seconds, lbl: "Detik" },
                        ].map((item) => (
                          <div className="pe-cd-box" key={item.lbl}>
                            <span className="pe-cd-num">
                              {String(item.val).padStart(2, "0")}
                            </span>
                            <span className="pe-cd-lbl">{item.lbl}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                {/* 2. PROFIL ULANG TAHUN & SAMBUTAN CERIA */}
                {showProfilUtama && (
                  <section className="pe-snow-section pe-profile-section" data-pe-reveal="fade-up">
                    <div className="pe-profile-card" data-pe-reveal="scale-in">
                      <div className="pe-portrait-ring">
                        {childPhoto ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={childPhoto}
                            alt={celebrantName}
                            className="pe-portrait-img"
                          />
                        ) : (
                          <div className="pe-portrait-fallback">
                            <CrystalSealSvg
                              className="pe-portrait-seal-svg"
                              initial={monogramInitial}
                              age={monogramAge}
                            />
                          </div>
                        )}
                      </div>
                      <span className="pe-eyebrow">WINTER PRINCESS CELEBRATION</span>
                      <h3 className="pe-profile-name">{celebrantName}</h3>
                      <p className="pe-profile-parents">Putri tercinta dari {parentName}</p>
                      <FrostDividerSvg className="pe-divider-svg" />
                      <p className="pe-greeting-quote">&ldquo;{ayatOrGreeting}&rdquo;</p>
                    </div>
                  </section>
                )}

                {/* 3. WAKTU, LOKASI, KALENDER & DRESS CODE */}
                <section className="pe-snow-section" data-pe-reveal="fade-up">
                  <div className="pe-sec-head">
                    <span className="pe-eyebrow">SAVE THE ROYAL DATE</span>
                    <h3 className="pe-sec-title">Waktu &amp; Lokasi Pesta</h3>
                    <FrostDividerSvg className="pe-divider-svg" />
                  </div>

                  <div className="pe-party-info-card" data-pe-reveal="scale-in">
                    <div className="pe-event-icon-wrap">
                      <WinterPartyIconSvg kind="cake" className="pe-event-icon-svg" />
                    </div>
                    <h4 className="pe-event-title">{labelAcara.toUpperCase()}</h4>
                    <p className="pe-event-date">{fullDateLabel}</p>
                    <p className="pe-event-time">{jamAcara}</p>
                    <p className="pe-event-loc">{lokasiAcara}</p>

                    <div className="pe-event-actions">
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pe-btn-glacier"
                      >
                        Buka Google Maps
                      </a>
                      <a
                        href={gcalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pe-btn-outline"
                      >
                        Simpan Kalender
                      </a>
                    </div>
                  </div>

                  {/* Mini Highlight Calendar */}
                  <div className="pe-cal-card" data-pe-reveal="fade-up">
                    <div className="pe-cal-month">❄ {calendar.monthYear} ❄</div>
                    <div className="pe-cal-weekdays">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={`${d}-${i}`}>{d}</span>
                      ))}
                    </div>
                    <div className="pe-cal-grid">
                      {calendar.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`pe-cal-cell${
                            day === calendar.highlightDay ? " is-today" : ""
                          }${day === null ? " is-empty" : ""}`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Hiburan & Dress Code */}
                  {showHiburan && hiburanText && (
                    <div className="pe-attraction-box" data-pe-reveal="fade-up">
                      <div className="pe-event-icon-wrap is-small">
                        <WinterPartyIconSvg kind="sparkles" className="pe-event-icon-svg" />
                      </div>
                      <span className="pe-eyebrow">KESERUAN PESTA</span>
                      <p className="pe-attraction-text">{hiburanText}</p>
                    </div>
                  )}

                  {showDresscode && dresscodeSwatches.length > 0 && (
                    <div className="pe-dresscode-box" data-pe-reveal="fade-up">
                      <span className="pe-eyebrow">DRESS CODE · NUANSA BUSANA</span>
                      <p className="pe-dresscode-note">{dresscodeNote}</p>
                      <div className="pe-swatch-row">
                        {dresscodeSwatches.map((hex, i) => (
                          <span
                            key={`${hex}-${i}`}
                            className="pe-swatch-dot"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                {/* 4. RUNDOWN PESTA SERU */}
                {showRundown && rundownItems.length > 0 && (
                  <section className="pe-snow-section" data-pe-reveal="fade-up">
                    <div className="pe-sec-head">
                      <span className="pe-eyebrow">PARTY RUNDOWN</span>
                      <h3 className="pe-sec-title">Rangkaian Acara Seru</h3>
                      <FrostDividerSvg className="pe-divider-svg" />
                    </div>

                    <div className="pe-rundown-list">
                      {rundownItems.map((item, idx) => (
                        <article
                          className="pe-rundown-card"
                          key={`${item.title}-${idx}`}
                          data-pe-reveal={idx % 2 === 0 ? "slide-left" : "slide-right"}
                        >
                          <span className="pe-rundown-time">❄ {item.time}</span>
                          <h4 className="pe-rundown-title">{item.title}</h4>
                          {item.desc && <p className="pe-rundown-desc">{item.desc}</p>}
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* 5. GALERI MOMEN */}
                {showGallery && galleryItems.length > 0 && (
                  <section className="pe-snow-section" data-pe-reveal="fade-up">
                    <div className="pe-sec-head">
                      <span className="pe-eyebrow">WINTER MEMORIES</span>
                      <h3 className="pe-sec-title">Galeri Momen</h3>
                      <FrostDividerSvg className="pe-divider-svg" />
                    </div>

                    <div className="pe-gallery-grid">
                      {galleryItems.map((photo, idx) => (
                        <button
                          key={`${photo.url}-${idx}`}
                          type="button"
                          className={`pe-gallery-tile${idx === 0 ? " is-featured" : ""}`}
                          onClick={() => setLightboxIdx(idx)}
                          data-pe-reveal="scale-in"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.url}
                            alt={photo.caption || `Galeri ${idx + 1}`}
                            className="pe-gallery-img"
                          />
                          <div className="pe-gallery-overlay">
                            <span className="pe-gallery-cap">
                              {photo.caption || "Lihat foto"}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* 6. NEXT SECTION BRIDGE */}
                <div className="pe-next-bridge" data-pe-reveal="fade-up">
                  <button
                    type="button"
                    className="pe-btn-glacier is-wide"
                    onClick={() => handleGoSection(3)}
                  >
                    Lanjut ke Kado &amp; Konfirmasi Hadir →
                  </button>
                </div>
              </div>
            ) : (
              /* =============================================================
                 SECTION 2: KADO & RSVP
                 ============================================================= */
              <div className="pe-section-stack" key="sec-rsvp">
                {/* 1. TURUT MENGUNDANG (TAMU KEHORMATAN — PALING ATAS DI SECTION 2) */}
                {turutMengundangList.length > 0 && (
                  <section
                    className="pe-snow-section"
                    data-pe-reveal="fade-up"
                    aria-label="Turut Mengundang"
                  >
                    <div className="pe-sec-head">
                      <span className="pe-eyebrow">TAMU KEHORMATAN</span>
                      <h3 className="pe-sec-title">Turut Mengundang</h3>
                      <FrostDividerSvg className="pe-divider-svg" />
                    </div>
                    <div className="pe-turut-box">
                      <ul className="pe-turut-list">
                        {turutMengundangList.map((item, idx) => (
                          <li key={`${item}-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </section>
                )}

                {/* 2. ROYAL PASS & SAMBUTAN KEHADIRAN */}
                <section className="pe-snow-section pe-pass-section" data-pe-reveal="fade-up">
                  <div className="pe-pass-stage">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/princess-elsa/pe-ice-palace-world.jpg"
                      alt="Istana Es Princess Elsa"
                      className="pe-pass-bg-img"
                    />
                    <div className="pe-pass-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/princess-elsa/pe-frost-prop-left.png"
                      alt=""
                      className="pe-pass-prop is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/princess-elsa/pe-frost-prop-right.png"
                      alt=""
                      className="pe-pass-prop is-right"
                    />
                    <div className="pe-pass-seal">
                      <CrystalSealSvg
                        className="pe-pass-seal-svg"
                        initial={monogramInitial}
                        age={monogramAge}
                      />
                    </div>
                  </div>

                  <div className="pe-royal-pass-card" data-pe-reveal="scale-in">
                    <div className="pe-event-icon-wrap is-small">
                      <WinterPartyIconSvg kind="pass" className="pe-event-icon-svg" />
                    </div>
                    <span className="pe-eyebrow">ARENDELLE ROYAL PASS</span>
                    <div className="pe-royal-pass-guest">{guestName}</div>
                    <p className="pe-royal-pass-meta">
                      {fullDateLabel} · {jamAcara}
                    </p>
                    <p className="pe-royal-pass-note">
                      Kehadiranmu akan membuat pesta ulang tahun {celebrantName} semakin seru &amp;
                      penuh keajaiban!
                    </p>
                  </div>
                </section>

                {/* 3. KADO DIGITAL / AMPLOP DIGITAL */}
                {showAmplop && accounts.length > 0 && (
                  <section className="pe-snow-section" data-pe-reveal="fade-up">
                    <div className="pe-sec-head">
                      <span className="pe-eyebrow">TANDA KASIH</span>
                      <h3 className="pe-sec-title">Kado Digital</h3>
                      <p className="pe-sec-sub">
                        Kehadiran &amp; doa terbaik adalah hadiah paling berharga. Namun apabila
                        berkenan mengirimkan tanda kasih, dapat melalui rekening berikut:
                      </p>
                      <FrostDividerSvg className="pe-divider-svg" />
                    </div>

                    <div className="pe-accounts-list">
                      {accounts.map((acc, idx) => {
                        const accKey = acc.id || `${acc.label}-${idx}`;
                        const isCopied = copiedId === accKey;
                        return (
                          <div className="pe-account-card" key={accKey} data-pe-reveal="scale-in">
                            <div className="pe-account-top">
                              <span className="pe-account-bank">{acc.label}</span>
                              <span className="pe-account-chip">
                                {acc.type === "wallet" ? "E-WALLET" : "TRANSFER BANK"}
                              </span>
                            </div>
                            <div className="pe-account-number">{acc.no}</div>
                            <div className="pe-account-bottom">
                              <span className="pe-account-holder">a.n. {acc.name}</span>
                              <button
                                type="button"
                                className={`pe-copy-btn${isCopied ? " is-copied" : ""}`}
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

                {/* 4. KONFIRMASI KEHADIRAN & UCAPAN (2 OPSI: HADIR & TIDAK HADIR) */}
                {showRsvp && (
                  <section className="pe-snow-section" data-pe-reveal="fade-up">
                    <div className="pe-sec-head">
                      <span className="pe-eyebrow">RSVP &amp; WISHES</span>
                      <h3 className="pe-sec-title">Konfirmasi &amp; Ucapan</h3>
                      <p className="pe-sec-sub">
                        Beri tahu kami apakah kamu bisa hadir dan tuliskan ucapan ulang tahun
                        termanis untuk {celebrantName}!
                      </p>
                      <FrostDividerSvg className="pe-divider-svg" />
                    </div>

                    <form className="pe-rsvp-form" onSubmit={handleRsvpSubmit}>
                      <div className="pe-field">
                        <label htmlFor="pe-rsvp-nama" className="pe-label">
                          Nama Tamu
                        </label>
                        <input
                          id="pe-rsvp-nama"
                          type="text"
                          className="pe-input"
                          placeholder="Tuliskan nama kamu / keluarga"
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          required
                        />
                      </div>

                      <div className="pe-field">
                        <span className="pe-label">Konfirmasi Kehadiran</span>
                        <div className="pe-status-row">
                          {[
                            { key: "hadir" as const, label: "Hadir" },
                            { key: "tidak" as const, label: "Tidak Hadir" },
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              type="button"
                              className={`pe-status-btn${rsvpStatus === opt.key ? " is-active" : ""}`}
                              onClick={() => setRsvpStatus(opt.key)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {rsvpStatus === "hadir" && (
                        <div className="pe-field">
                          <label htmlFor="pe-rsvp-jumlah" className="pe-label">
                            Jumlah Tamu
                          </label>
                          <select
                            id="pe-rsvp-jumlah"
                            className="pe-input"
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

                      <div className="pe-field">
                        <label htmlFor="pe-rsvp-ucapan" className="pe-label">
                          Ucapan &amp; Doa Ulang Tahun
                        </label>
                        <textarea
                          id="pe-rsvp-ucapan"
                          className="pe-textarea"
                          rows={4}
                          placeholder={`Tuliskan ucapan selamat ulang tahun terbaik untuk ${celebrantName}...`}
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                        />
                      </div>

                      {rsvpError && <p className="pe-form-msg is-error">{rsvpError}</p>}
                      {rsvpSuccess && <p className="pe-form-msg is-success">{rsvpSuccess}</p>}

                      <button
                        type="submit"
                        className="pe-btn-glacier is-wide"
                        disabled={rsvpLoading}
                      >
                        {rsvpLoading ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi & Ucapan"}
                      </button>
                    </form>
                  </section>
                )}

                {/* 5. TERIMA KASIH -> KELUARGA BERBAHAGIA -> GRAND CLOSING ICE PALACE STAGE */}
                <footer className="pe-closing-footer" data-pe-reveal="fade-up" aria-label="Penutup">
                  <div className="pe-snow-section pe-closing-text-card">
                    <IceTiaraCrestSvg className="pe-crest-svg" />
                    <h2 className="pe-closing-title">Terima Kasih</h2>
                    <p className="pe-closing-text">{footerText}</p>

                    <div className="pe-closing-sig">
                      <span className="pe-closing-family-lbl">{sekeluargaText}</span>
                      <h3 className="pe-closing-name">{celebrantName}</h3>
                      <p className="pe-closing-parents">{parentName}</p>
                      {alamatKeluarga && <p className="pe-closing-addr">{alamatKeluarga}</p>}
                    </div>
                  </div>

                  {/* Grand Living Closing Crystal Ice Palace Stage */}
                  <div className="pe-closing-theater" data-pe-reveal="scale-in">
                    <div className="pe-closing-arch-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/princess-elsa/pe-ice-arch.png"
                        alt=""
                        aria-hidden="true"
                        className="pe-closing-arch-crown"
                      />
                    </div>

                    <div className="pe-closing-window">
                      <IceCrystalPillarSvg side="left" className="pe-closing-pilaster is-left" />
                      <IceCrystalPillarSvg side="right" className="pe-closing-pilaster is-right" />

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/princess-elsa/pe-ice-palace-world.jpg"
                        alt="Istana Es Princess Elsa"
                        className="pe-closing-bg-img"
                      />
                      <div className="pe-closing-window-scrim" />
                      <SnowflakeChandelierSvg className="pe-closing-lamp" />

                      <div className="pe-closing-trio" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/princess-elsa/pe-frost-prop-left.png"
                          alt=""
                          className="pe-closing-prop is-left"
                        />
                        <CrystalSealSvg
                          className="pe-closing-seal-svg"
                          initial={monogramInitial}
                          age={monogramAge}
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/princess-elsa/pe-frost-prop-right.png"
                          alt=""
                          className="pe-closing-prop is-right"
                        />
                      </div>
                    </div>

                    <div className="pe-closing-ledge">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/princess-elsa/pe-snow-stage-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="pe-closing-ledge-img"
                      />
                    </div>
                  </div>

                  {/* Closing Sparkle Note & Back Button */}
                  <div className="pe-closing-proverb" data-pe-reveal="fade-up">
                    <CrystalSealSvg
                      className="pe-proverb-seal"
                      initial={monogramInitial}
                      age={monogramAge}
                    />
                    <p>
                      &ldquo;May every snowflake bring a wish come true — see you at the royal
                      winter party!&rdquo;
                    </p>
                    <button
                      type="button"
                      className="pe-btn-outline"
                      onClick={() => handleGoSection(2)}
                    >
                      ← Kembali ke Detail Pesta
                    </button>
                  </div>
                </footer>
              </div>
            )}
          </div>

          {/* Sticky Opaque Arctic Navy & Glacier Ice 2-Tab Bottom Navigation */}
          <nav className="pe-bottom-nav" aria-label="Navigasi section undangan">
            <button
              type="button"
              className={`pe-nav-btn${effectiveSection === 2 ? " is-active" : ""}`}
              onClick={() => handleGoSection(2)}
            >
              Detail Pesta
            </button>
            <button
              type="button"
              className={`pe-nav-btn${effectiveSection === 3 ? " is-active" : ""}`}
              onClick={() => handleGoSection(3)}
            >
              Kado &amp; RSVP
            </button>
          </nav>
        </main>
      )}

      {/* Full-Screen Gallery Lightbox */}
      {lightboxIdx !== null && galleryItems[lightboxIdx] && (
        <div
          className="pe-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto galeri"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="pe-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="pe-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Tutup galeri"
            >
              ✕
            </button>
            {galleryItems.length > 1 && (
              <>
                <button
                  type="button"
                  className="pe-lightbox-nav is-prev"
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
                  className="pe-lightbox-nav is-next"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % galleryItems.length)}
                  aria-label="Foto selanjutnya"
                >
                  ›
                </button>
              </>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={galleryItems[lightboxIdx].url}
              alt={galleryItems[lightboxIdx].caption || "Foto Galeri"}
              className="pe-lightbox-img"
            />
            {galleryItems[lightboxIdx].caption && (
              <p className="pe-lightbox-caption">{galleryItems[lightboxIdx].caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
