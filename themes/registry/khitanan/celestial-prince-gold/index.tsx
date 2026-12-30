"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingCelestialPrince } from "@/themes/shared/FallingCelestialPrince";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { CelestialAstrolabeOverlay } from "./CelestialAstrolabeOverlay";
import { CelestialCrownDividerSvg, CelestialIconSvg } from "./CelestialOrnamentsSvg";
import { CelestialPrinceGallery } from "./CelestialPrinceGallery";
import "./celestial-prince-gold.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Bpk. Hendra Wijaya" },
  { id: "bsi", type: "bank", label: "BSI", no: "7123 4567 89", name: "Ibu Nadia Putri" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Bpk. Hendra Wijaya" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1B2E4B", "#8EA187", "#C5A059", "#F6F2E9", "#2D476E"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.00",
    title: "Pembukaan, Pembacaan Ayat Suci & Doa Syukur",
    desc: "Penyambutan tamu undangan, pembacaan doa keselamatan, dan shalawat bersama.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Sambutan Keluarga",
    desc: "Doa restu untuk ananda agar tumbuh menjadi putra yang sholeh, cerdas, dan berbakti.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Hiburan & Foto Bersama",
    desc: "Santap siang bersama keluarga besar serta sesi dokumentasi kenangan bersama ananda.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. Hendra Wijaya",
    keterangan: "Bin Bpk. H. Ahmad Suryo, Alm. - Ibu Hj. Siti Aminah\n(Menteng, Jakarta Pusat)",
  },
  {
    nama: "Ibu Nadia Putri",
    keterangan: "Binti Bpk. Drs. Bambang Sutrisno - Ibu Ratna Dewi\n(Kebayoran Baru, Jakarta Selatan)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Ahmad Suryo (Alm.) — Jakarta",
  "Keluarga Besar Bpk. Drs. Bambang Sutrisno — Bandung",
  "Ust. H. Rahmat Hidayat, Lc. — Pimpinan Majelis Taklim",
  "Segenap Kerabat & Rekan Kerja PT Nusantara Karya",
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

function formatEventTime(raw: unknown, fallback: string): string {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  const sqlTime = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (sqlTime) {
    return `Pukul ${sqlTime[1].padStart(2, "0")}.${sqlTime[2]} WIB s/d Selesai`;
  }
  return trimmed;
}

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T10:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T10:00:00+07:00");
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
    highlightDay,
    cells,
  };
}

export default function CelestialPrinceGoldTheme({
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
    searchParams?.get("to")?.trim() ||
    searchParams?.get("tamu")?.trim() ||
    "Bapak/Ibu/Saudara/i";

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [openingActive, setOpeningActive] = useState(false);
  const [activeSection, setActiveSection] = useState<1 | 2>(previewSection === 3 ? 2 : 1);

  const [selectedAccIdx, setSelectedAccIdx] = useState(0);
  const [copiedAcc, setCopiedAcc] = useState(false);

  const [rsvpNama, setRsvpNama] = useState(
    guestName !== "Bapak/Ibu/Saudara/i" ? guestName : ""
  );
  const [rsvpStatus, setRsvpStatus] = useState<"Hadir" | "Tidak Hadir">("Hadir");
  const [rsvpUcapan, setRsvpUcapan] = useState("");
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpMsg, setRsvpMsg] = useState<string | null>(null);

  const [countdown, setCountdown] = useState({
    days: "00",
    hours: "00",
    mins: "00",
    secs: "00",
  });

  const stageRef = useRef<HTMLDivElement | null>(null);

  // Sync previewSection safely without synchronous setState in effect
  useEffect(() => {
    if (!previewMode || !previewSection) return;
    const tid = window.setTimeout(() => {
      if (previewSection === 1) {
        setIsOpen(false);
        setOpeningActive(false);
      } else {
        setIsOpen(true);
        setActiveSection(previewSection === 3 ? 2 : 1);
      }
    }, 0);
    return () => window.clearTimeout(tid);
  }, [previewMode, previewSection]);

  const effectiveIsOpen = previewMode && previewSection ? previewSection > 1 : isOpen;
  const effectiveSection: 1 | 2 =
    previewMode && previewSection ? (previewSection === 3 ? 2 : 1) : activeSection;

  // Feature flags
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "khitanan") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "editorial" || dj.layout_id === "galeri"
      ? dj.layout_id
      : "galeri";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  const showCountdown = isOn("countdown", true);
  const showGallery = gridSpec.galleryVariant !== "none" && isOn("galeri", true);
  const showRundown = isOn("rundown", true);
  const showDresscode = isOn("dresscode", true);
  const showHiburan = isOn("hiburan", true);
  const showTurutMengundang = isOn("turut_mengundang", true);
  const showAmplop = isOn("amplop", true);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;

  // Content fields
  const judulSampul = (dj.judul_sampul || "WALIMATUL KHITAN").trim();
  const namaAnak = (data?.nama_anak || "Ananda Rayyan Wijaya").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. Hendra Wijaya & Ibu Nadia Putri").trim();
  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const tanggalSampul = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 09.00 WIB s/d Selesai");
  const lokasi = (
    data?.lokasi || "The Royal Starlight Pavilion, Menteng, Jakarta Pusat"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;
  const hiburan = (data?.hiburan || "Gambus Syukuran & Shalawat Akustik").trim();
  const ayat = (
    data?.ayat ||
    "Ya Allah, jadikanlah ananda putra yang sholeh, cerdas berilmu, berakhlak mulia, berbakti kepada orang tua, dan membawa keberkahan bagi sesama."
  ).trim();
  const footerText = (
    dj.footer_text || "Terima kasih atas doa terbaik dan kehormatan kehadiran Bapak/Ibu/Saudara/i."
  ).trim();

  const coverPhotoUrl = (data?.foto_cover || "").trim();
  const childPhotoUrl = (data?.foto_acara || data?.foto_cover || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Busana Muslim Rapi — Biru Malam, Emas Lembut, Sage, atau Gading"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const turutList =
    Array.isArray(data?.turut_mengundang) && data.turut_mengundang.some((s) => Boolean(s && s.trim()))
      ? data.turut_mengundang.filter((s) => Boolean(s && s.trim()))
      : DEFAULT_TURUT_MENGUNDANG;

  const hostsList: HostPerson[] =
    Array.isArray(data?.orang_berbahagia) && data.orang_berbahagia.length > 0
      ? data.orang_berbahagia
      : DEFAULT_HOSTS;

  const accounts =
    Array.isArray(data?.rekening) && data.rekening.length > 0
      ? data.rekening
      : DEFAULT_ACCOUNTS;

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Starlit Lullaby Nasheed";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  // Countdown tick keyed strictly on primitive eventTargetMs
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({
        days: String(days).padStart(2, "0"),
        hours: String(hours).padStart(2, "0"),
        mins: String(mins).padStart(2, "0"),
        secs: String(secs).padStart(2, "0"),
      });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [eventTargetMs]);

  // Smooth scroll-motion observer with 2-frame settle so Section 2 animates sequentially as user scrolls
  useEffect(() => {
    if (!effectiveIsOpen) return;
    const rootEl = stageRef.current;
    if (!rootEl) return;

    const targets = Array.from(rootEl.querySelectorAll<HTMLElement>(".cpg-reveal"));
    if (targets.length === 0) return;

    if (previewMode) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    targets.forEach((el) => el.classList.remove("is-visible"));

    let observer: IntersectionObserver | null = null;
    let raf1 = 0;
    let raf2 = 0;

    raf1 = window.requestAnimationFrame(() => {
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
          { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
        );
        targets.forEach((el) => observer?.observe(el));
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      observer?.disconnect();
    };
  }, [effectiveIsOpen, effectiveSection, previewMode]);

  const handleOpenInvitation = () => {
    if (openingActive || effectiveIsOpen) return;
    setOpeningActive(true);
  };

  const handleOverlayReveal = useCallback(() => {
    if (!previewMode) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      document.documentElement.scrollTop = 0;
    }
    setIsOpen(true);
    setActiveSection(1);
    onPreviewSectionChange?.(2);
  }, [onPreviewSectionChange, previewMode]);

  const handleOverlayComplete = useCallback(() => {
    setOpeningActive(false);
  }, []);

  const handleSwitchSection = (nextSec: 1 | 2) => {
    if (nextSec === effectiveSection) return;
    if (!previewMode) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      document.documentElement.scrollTop = 0;
    }
    setActiveSection(nextSec);
    onPreviewSectionChange?.(nextSec === 1 ? 2 : 3);
  };

  const activeAccount = accounts[selectedAccIdx] || accounts[0];
  const handleCopyAccount = async () => {
    if (!activeAccount?.no) return;
    try {
      await navigator.clipboard.writeText(activeAccount.no.replace(/\s+/g, ""));
      setCopiedAcc(true);
      window.setTimeout(() => setCopiedAcc(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleRsvpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpNama.trim() || rsvpLoading) return;
    if (previewMode) {
      setRsvpMsg("Pratinjau: Konfirmasi kehadiran & doa restu berhasil dicatat!");
      return;
    }
    setRsvpLoading(true);
    setRsvpMsg(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data?.slug || "celestial-prince-gold",
          nama: rsvpNama.trim(),
          hadir: rsvpStatus === "Hadir" ? "Hadir" : "Berhalangan",
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim RSVP");
      setRsvpMsg("Terima kasih! Konfirmasi kehadiran & doa restu Anda telah tercatat.");
      setRsvpUcapan("");
    } catch {
      setRsvpMsg("Gagal mengirim ucapan. Silakan coba beberapa saat lagi.");
    } finally {
      setRsvpLoading(false);
    }
  };

  const gallerySectionBlock = showGallery ? (
    <div className="cpg-reveal is-up">
      <CelestialPrinceGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
    </div>
  ) : null;

  return (
    <div className={`theme-celestial-prince-gold${previewMode ? " is-preview" : ""}`}>
      {/* Preserved Starlit Royal Desktop & Portrait Backdrops */}
      <div className="cpg-desktop-backdrop" aria-hidden="true" />

      {/* GPU-Composited Falling Golden Stars, Crescents & Sage Leaves */}
      <FallingCelestialPrince density={previewMode ? "calm" : "normal"} />

      {/* Music Player mounted when opened or during Astrolabe transition */}
      {showMusik && musikUrl && !previewMode && (effectiveIsOpen || openingActive) ? (
        <MusicPlayer
          src={musikUrl}
          title={musikJudul}
          startTime={musikStart}
          endTime={musikEnd}
        />
      ) : null}

      {/* Distinct Khitanan ~2.70s Astrolabe Ring Spin & Starlit Portal Zoom Overlay */}
      <CelestialAstrolabeOverlay
        active={openingActive}
        childName={namaAnak}
        eventTitle={judulSampul}
        onReveal={handleOverlayReveal}
        onComplete={handleOverlayComplete}
      />

      {/* ==================== SECTION 1: 1-SCREEN CIRCULAR ASTROLABE PORTAL COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`cpg-cover${openingActive ? " is-launching" : ""}`}
          aria-label="Sampul Undangan Celestial Prince & Gold"
        >
          <div className="cpg-portal-stage">
            {/* Upper Circular Golden Astrolabe Window */}
            <div className="cpg-astrolabe-wrap">
              <div className="cpg-astrolabe-world-mask" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/celestial-prince-gold/cpg-starlit-world.jpg"
                  alt=""
                  className="cpg-astrolabe-world-img"
                />
                <div className="cpg-astrolabe-glaze" />
              </div>

              {/* 3D Crowned Golden Astrolabe Ring */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/celestial-prince-gold/cpg-astrolabe-ring.png"
                alt=""
                aria-hidden="true"
                className="cpg-astrolabe-ring-img"
              />

              {/* Swinging 3D Gold Crescent & Prince Crown at Top Inside the Portal */}
              <div className="cpg-portal-crescent-wrap" aria-hidden="true">
                <div className="cpg-portal-crescent-halo" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/celestial-prince-gold/cpg-hanging-crescent.png"
                  alt=""
                  className="cpg-portal-crescent-img"
                />
              </div>
            </div>

            {/* Foreground Side Props: Telescope & Storybooks (Left) + Armillary & Lantern (Right) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/celestial-prince-gold/cpg-prop-left.png"
              alt=""
              aria-hidden="true"
              className="cpg-portal-prop is-left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/celestial-prince-gold/cpg-prop-right.png"
              alt=""
              aria-hidden="true"
              className="cpg-portal-prop is-right"
            />

            {/* Lower Midnight-Velvet & Gold Storybook Blessing Card */}
            <div className="cpg-cover-card">
              {coverPhotoUrl ? (
                <div className="cpg-cover-cameo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={coverPhotoUrl} alt={namaAnak} className="cpg-cover-cameo-img" />
                </div>
              ) : (
                <span className="cpg-cover-bismillah" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </span>
              )}

              <span className="cpg-cover-badge">{judulSampul}</span>
              <h1 className="cpg-cover-name">{namaAnak}</h1>
              <p className="cpg-cover-date">
                {tanggalSampul}
                <span> · </span>
                {jamAcara.replace(/ s\/d Selesai/i, "")}
              </p>

              <div className="cpg-cover-guest">
                <span className="cpg-cover-guest-lbl">Kepada Yth.</span>
                <strong className="cpg-cover-guest-val">{guestName}</strong>
              </div>

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="cpg-open-btn"
              >
                <span>Buka Undangan</span>
                <span className="cpg-open-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* ==================== OPENED STAGE: SEAMLESS MIDNIGHT-NAVY & ROYAL GOLD FOLIO ==================== */
        <main ref={stageRef} className="cpg-main-stage">
          <div className="cpg-folio-column">
            {/* Top Living Starlit Observatory Hero Banner */}
            <header className="cpg-hero-banner">
              <div className="cpg-hero-world-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/celestial-prince-gold/cpg-starlit-world.jpg"
                  alt=""
                  aria-hidden="true"
                  className="cpg-hero-world-img"
                />
                <div className="cpg-hero-scrim" aria-hidden="true" />

                {/* Swinging Gold Crescent & Crown hanging at top of Hero */}
                <div className="cpg-hero-crescent-wrap" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/celestial-prince-gold/cpg-hanging-crescent.png"
                    alt=""
                    className="cpg-hero-crescent-img"
                  />
                </div>

                <div className="cpg-hero-copy">
                  <span className="cpg-hero-badge">{judulSampul}</span>
                  <h1 className="cpg-hero-name">{namaAnak}</h1>
                  <p className="cpg-hero-date">{tanggalSampul}</p>
                </div>
              </div>

              {/* Seamless Velvet Ribbon, Lapis Tasbih & Brass Stars Ledge */}
              <div className="cpg-ledge-strip" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/celestial-prince-gold/cpg-velvet-ledge.jpg"
                  alt=""
                  className="cpg-ledge-img"
                />
                <div className="cpg-ledge-fade" />
              </div>
            </header>

            {/* Continuous Seamless Midnight-Velvet & Royal Gold Folio Body */}
            <div key={`cpg-sec-${effectiveSection}`} className="cpg-folio-body">
              {effectiveSection === 1 ? (
                /* ==================== SECTION 1: DETAIL KHITANAN ==================== */
                <>
                  {/* PROFIL PUTRA KHITAN & DOA PEMBUKA */}
                  <section className="cpg-block cpg-profile-block cpg-reveal is-up">
                    <p className="cpg-salam-ar" lang="ar">
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </p>
                    <p className="cpg-salam-latin">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                    <p className="cpg-intro-text">
                      Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i
                      untuk menghadiri tasyakuran Walimatul Khitan putra tercinta kami:
                    </p>

                    {childPhotoUrl ? (
                      <div className="cpg-child-circle-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={childPhotoUrl} alt={namaAnak} className="cpg-child-circle-img" />
                      </div>
                    ) : null}

                    <h2 className="cpg-child-name">{namaAnak}</h2>
                    <CelestialCrownDividerSvg />
                    <p className="cpg-child-parents">
                      Putra Tercinta dari
                      <strong>{namaOrangTua}</strong>
                    </p>

                    <blockquote className="cpg-doa-quote">
                      <span className="cpg-doa-ico">
                        <CelestialIconSvg name="book" size={16} />
                      </span>
                      <p>&ldquo;{ayat}&rdquo;</p>
                    </blockquote>
                  </section>

                  {/* ROYAL STARLIGHT BLESSING PASS */}
                  <section className="cpg-block cpg-reveal is-scale">
                    <div className="cpg-blessing-pass">
                      <div className="cpg-blessing-head">
                        <span className="cpg-blessing-pill">BARAKALLAHU FIIKUM</span>
                        <span className="cpg-blessing-ar" lang="ar">
                          بَارَكَ اللَّهُ فِيكُمْ
                        </span>
                      </div>
                      <div className="cpg-blessing-guest">
                        <span className="cpg-blessing-lbl">Kepada Yth. Tamu Kehormatan</span>
                        <strong>{guestName}</strong>
                      </div>
                      <p className="cpg-blessing-sub">
                        Kehadiran dan doa restu Bapak/Ibu/Saudara/i merupakan kehormatan dan hadiah
                        terindah bagi langkah baru putra kami.
                      </p>
                    </div>
                  </section>

                  {/* HITUNG MUNDUR, KALENDER & LOKASI */}
                  <section className="cpg-block cpg-reveal is-up">
                    <div className="cpg-section-head">
                      <span className="cpg-kicker">Save The Royal Day</span>
                      <h2 className="cpg-section-title">Waktu &amp; Lokasi</h2>
                      <CelestialCrownDividerSvg />
                    </div>

                    {showCountdown ? (
                      <div className="cpg-countdown-grid" aria-label="Hitung mundur acara">
                        <div className="cpg-count-box">
                          <span className="cpg-count-val">{countdown.days}</span>
                          <span className="cpg-count-lbl">Hari</span>
                        </div>
                        <div className="cpg-count-box">
                          <span className="cpg-count-val">{countdown.hours}</span>
                          <span className="cpg-count-lbl">Jam</span>
                        </div>
                        <div className="cpg-count-box">
                          <span className="cpg-count-val">{countdown.mins}</span>
                          <span className="cpg-count-lbl">Menit</span>
                        </div>
                        <div className="cpg-count-box">
                          <span className="cpg-count-val">{countdown.secs}</span>
                          <span className="cpg-count-lbl">Detik</span>
                        </div>
                      </div>
                    ) : null}

                    <div className="cpg-event-card">
                      <div className="cpg-cal-head">{calendar.monthYear}</div>
                      <div className="cpg-cal-grid" aria-hidden="true">
                        {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((dow) => (
                          <span key={dow} className="cpg-cal-dow">
                            {dow}
                          </span>
                        ))}
                        {calendar.cells.map((day, idx) => (
                          <span
                            key={idx}
                            className={`cpg-cal-day${day === calendar.highlightDay ? " is-active" : ""}`}
                          >
                            {day ?? ""}
                          </span>
                        ))}
                      </div>

                      <div className="cpg-detail-list">
                        <div className="cpg-detail-row">
                          <span className="cpg-detail-ico">
                            <CelestialIconSvg name="calendar" size={15} />
                          </span>
                          <strong>{tanggalSampul}</strong>
                        </div>
                        <div className="cpg-detail-row">
                          <span className="cpg-detail-ico">
                            <CelestialIconSvg name="clock" size={15} />
                          </span>
                          <span>{jamAcara}</span>
                        </div>
                        <div className="cpg-detail-row">
                          <span className="cpg-detail-ico">
                            <CelestialIconSvg name="pin" size={15} />
                          </span>
                          <span>{lokasi}</span>
                        </div>
                      </div>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cpg-maps-btn"
                      >
                        <span>Petunjuk Arah Google Maps</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </section>

                  {/* STARLIT ROYAL BANQUET HALL SHOWCASE */}
                  <section className="cpg-block cpg-reveal is-scale">
                    <div className="cpg-stage-card">
                      <div className="cpg-stage-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/celestial-prince-gold/cpg-banquet-hall.jpg"
                          alt="Panggung Jamuan Walimatul Khitan"
                          loading="lazy"
                        />
                        <div className="cpg-stage-scrim" />
                        <span className="cpg-stage-tag">ROYAL STARLIT PAVILION</span>
                      </div>
                      <div className="cpg-stage-copy">
                        <h4>Jamuan Walimah &amp; Silaturahmi Keluarga</h4>
                        <p>
                          Berbagi kebahagiaan di bawah naungan lentera bintang keemasan, penuh doa
                          syukur dan keakraban bersama keluarga besar.
                        </p>
                      </div>
                    </div>
                  </section>

                  {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* RUNDOWN ACARA */}
                  {showRundown ? (
                    <section className="cpg-block cpg-reveal is-left">
                      <div className="cpg-section-head">
                        <span className="cpg-kicker">Rangkaian Acara</span>
                        <h2 className="cpg-section-title">Susunan Acara</h2>
                        <CelestialCrownDividerSvg />
                      </div>
                      <div className="cpg-rundown-list">
                        {rundownItems.map((item, idx) => (
                          <div key={idx} className="cpg-rundown-item">
                            {item.time ? (
                              <span className="cpg-rundown-time">{item.time} WIB</span>
                            ) : null}
                            <h4 className="cpg-rundown-title">{item.title}</h4>
                            {item.desc ? <p className="cpg-rundown-desc">{item.desc}</p> : null}
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* DRESSCODE */}
                  {showDresscode ? (
                    <section className="cpg-block cpg-reveal is-right">
                      <div className="cpg-section-head">
                        <span className="cpg-kicker">Nuansa Busana</span>
                        <h2 className="cpg-section-title">Dresscode</h2>
                        <CelestialCrownDividerSvg />
                      </div>
                      <div className="cpg-dresscode-box">
                        <div className="cpg-swatch-row">
                          {dresscodeSwatches.map((hex, idx) => (
                            <span
                              key={`${hex}-${idx}`}
                              className="cpg-swatch-dot"
                              style={{ backgroundColor: hex }}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <p className="cpg-dresscode-note">{dresscodeNote}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* HIBURAN ISLAMI */}
                  {showHiburan ? (
                    <section className="cpg-block cpg-reveal is-up">
                      <div className="cpg-section-head">
                        <span className="cpg-kicker">Pengiring Syukuran</span>
                        <h2 className="cpg-section-title">Hiburan</h2>
                        <CelestialCrownDividerSvg />
                      </div>
                      <div className="cpg-hiburan-box">
                        <span className="cpg-hiburan-ico">
                          <CelestialIconSvg name="sparkles" size={18} />
                        </span>
                        <p>{hiburan}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* CTA LANJUT KE SECTION 2 */}
                  <div className="cpg-block cpg-reveal is-up">
                    <button
                      type="button"
                      onClick={() => handleSwitchSection(2)}
                      className="cpg-primary-btn"
                    >
                      <span>Tanda Kasih &amp; Konfirmasi Kehadiran</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </>
              ) : (
                /* ==================== SECTION 2: TURUT MENGUNDANG, TANDA KASIH, RSVP & YANG BERBAHAGIA ==================== */
                <>
                  {/* TURUT MENGUNDANG (Paling atas Section 2!) */}
                  {showTurutMengundang && turutList.length > 0 ? (
                    <section className="cpg-block cpg-reveal is-up">
                      <div className="cpg-section-head">
                        <span className="cpg-kicker">Tamu Kehormatan &amp; Keluarga</span>
                        <h2 className="cpg-section-title">Turut Mengundang</h2>
                        <CelestialCrownDividerSvg />
                      </div>
                      <div className="cpg-turut-card">
                        <ul className="cpg-turut-list">
                          {turutList.map((nama, idx) => (
                            <li key={idx} className="cpg-turut-item">
                              <span className="cpg-turut-ico">
                                <CelestialIconSvg name="users" size={14} />
                              </span>
                              <span>{nama}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </section>
                  ) : null}

                  {/* AMPLOP DIGITAL / TANDA KASIH */}
                  {showAmplop ? (
                    <section className="cpg-block cpg-reveal is-left">
                      <div className="cpg-section-head">
                        <span className="cpg-kicker">Tanda Kasih Digital</span>
                        <h2 className="cpg-section-title">Amplop Digital</h2>
                        <CelestialCrownDividerSvg />
                      </div>
                      <p className="cpg-gift-intro">
                        Doa restu dan kehadiran Bapak/Ibu/Saudara/i merupakan hadiah terindah bagi
                        putra kami. Bila berkenan mengirimkan tanda kasih secara digital, dapat
                        melalui rekening berikut:
                      </p>

                      <div className="cpg-acc-tabs" role="tablist" aria-label="Pilih rekening">
                        {accounts.map((acc, idx) => (
                          <button
                            key={acc.id || idx}
                            type="button"
                            role="tab"
                            aria-selected={selectedAccIdx === idx}
                            onClick={() => {
                              setSelectedAccIdx(idx);
                              setCopiedAcc(false);
                            }}
                            className={`cpg-acc-tab${selectedAccIdx === idx ? " is-active" : ""}`}
                          >
                            {acc.label}
                          </button>
                        ))}
                      </div>

                      {activeAccount ? (
                        <div className="cpg-acc-card">
                          <div className="cpg-acc-head">
                            <span className="cpg-acc-badge">{activeAccount.label}</span>
                            <span className="cpg-acc-ico">
                              <CelestialIconSvg name="gift" size={16} />
                            </span>
                          </div>
                          <div className="cpg-acc-no">{activeAccount.no}</div>
                          <div className="cpg-acc-name">a.n. {activeAccount.name}</div>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="cpg-copy-btn"
                          >
                            <CelestialIconSvg name={copiedAcc ? "check" : "copy"} size={14} />
                            <span>{copiedAcc ? "Nomor Tersalin!" : "Salin Nomor Rekening"}</span>
                          </button>
                        </div>
                      ) : null}
                    </section>
                  ) : null}

                  {/* KONFIRMASI KEHADIRAN & DOA RESTU (2 OPSI: HADIR / TIDAK HADIR) */}
                  <section className="cpg-block cpg-reveal is-right">
                    <div className="cpg-section-head">
                      <span className="cpg-kicker">R.S.V.P &amp; Doa Restu</span>
                      <h2 className="cpg-section-title">Konfirmasi Kehadiran</h2>
                      <CelestialCrownDividerSvg />
                    </div>

                    <form onSubmit={handleRsvpSubmit} className="cpg-rsvp-form">
                      <div className="cpg-field">
                        <label htmlFor="cpg-rsvp-nama" className="cpg-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="cpg-rsvp-nama"
                          type="text"
                          required
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          placeholder="Masukkan nama Anda"
                          className="cpg-input"
                        />
                      </div>

                      <div className="cpg-field">
                        <span className="cpg-label">Konfirmasi Kehadiran</span>
                        <div className="cpg-rsvp-toggle" role="radiogroup" aria-label="Status kehadiran">
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Hadir"}
                            onClick={() => setRsvpStatus("Hadir")}
                            className={`cpg-rsvp-choice${rsvpStatus === "Hadir" ? " is-active" : ""}`}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Tidak Hadir"}
                            onClick={() => setRsvpStatus("Tidak Hadir")}
                            className={`cpg-rsvp-choice${rsvpStatus === "Tidak Hadir" ? " is-active" : ""}`}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="cpg-field">
                        <label htmlFor="cpg-rsvp-ucapan" className="cpg-label">
                          Ucapan &amp; Doa untuk Ananda
                        </label>
                        <textarea
                          id="cpg-rsvp-ucapan"
                          rows={3}
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                          placeholder="Tulis doa terbaik untuk ananda..."
                          className="cpg-textarea"
                        />
                      </div>

                      <button type="submit" disabled={rsvpLoading} className="cpg-primary-btn">
                        {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi & Doa"}
                      </button>

                      {rsvpMsg ? <p className="cpg-rsvp-msg">{rsvpMsg}</p> : null}
                    </form>
                  </section>

                  {/* YANG BERBAHAGIA (ORANG TUA) */}
                  <section className="cpg-block cpg-reveal is-up">
                    <div className="cpg-section-head">
                      <span className="cpg-kicker">Keluarga Besar</span>
                      <h2 className="cpg-section-title">Yang Berbahagia</h2>
                      <CelestialCrownDividerSvg />
                    </div>
                    <div className="cpg-hosts-grid">
                      {hostsList.map((host, idx) => (
                        <div key={idx} className="cpg-host-card">
                          <span className="cpg-host-ico">
                            <CelestialIconSvg name="heart" size={14} />
                          </span>
                          <h4 className="cpg-host-name">{host.nama}</h4>
                          {host.keterangan ? (
                            <p className="cpg-host-desc">{host.keterangan}</p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* GRAND CLOSING STARLIT COURTYARD VISTA */}
                  <footer className="cpg-closing-vista cpg-reveal is-scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/celestial-prince-gold/cpg-starlit-world.jpg"
                      alt=""
                      aria-hidden="true"
                      className="cpg-closing-bg"
                    />
                    <div className="cpg-closing-scrim" aria-hidden="true" />
                    <div className="cpg-closing-content">
                      <span className="cpg-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </span>
                      <h4 className="cpg-closing-name">{namaAnak}</h4>
                      <p className="cpg-closing-note">{footerText}</p>
                    </div>
                  </footer>
                </>
              )}
            </div>
          </div>

          {/* STICKY 2-SECTION NAVIGATION PILL (NO AUTO SCROLL BADGE) */}
          <nav className="cpg-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection(1)}
              className={`cpg-bottom-pill${effectiveSection === 1 ? " is-active" : ""}`}
            >
              <CelestialIconSvg name="star" size={14} />
              <span>Detail Khitanan</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection(2)}
              className={`cpg-bottom-pill${effectiveSection === 2 ? " is-active" : ""}`}
            >
              <CelestialIconSvg name="gift" size={14} />
              <span>Tanda Kasih &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
