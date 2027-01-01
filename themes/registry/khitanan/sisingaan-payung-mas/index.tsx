"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { FallingSisingaanPetals } from "./FallingSisingaanPetals";
import { SisingaanGallery } from "./SisingaanGallery";
import { SisingaanDividerSvg, SisingaanIconSvg } from "./SisingaanOrnamentsSvg";
import { SisingaanPayungOverlay } from "./SisingaanPayungOverlay";
import "./sisingaan-payung-mas.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7194 2281 05", name: "Bpk. H. Dedi Kusuma" },
  { id: "bca", type: "bank", label: "BCA", no: "5210 8842 19", name: "Ibu Hj. Rina Kartika" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Bpk. H. Dedi Kusuma" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#E09F1F", "#D65C3B", "#1E5135", "#FCF8EE", "#B58220"];

const DEFAULT_RUNDOWN = [
  {
    time: "08.30",
    title: "Arak-Arakan Sisingaan & Penyambutan Tamu",
    desc: "Prosesi Sisingaan Subang diiringi tabuhan kendang, rebana, dan payung kebesaran mas menyambut kehadiran keluarga & kerabat.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Doa Barakallahu Fiikum",
    desc: "Memohon keberkahan agar ananda tumbuh menjadi putra yang sholeh, berani, cerdas, dan berbakti kepada orang tua.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Kacapi Suling & Foto Keluarga",
    desc: "Santap siang kuliner khas Sunda bersama keluarga besar serta dokumentasi kenangan bersama ananda.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. H. Dedi Kusuma",
    keterangan: "Bin Bpk. H. Surya Atmaja, Alm. - Ibu Hj. Siti Fatimah\n(Subang, Jawa Barat)",
  },
  {
    nama: "Ibu Hj. Rina Kartika",
    keterangan: "Binti Bpk. H. Hendra Gunawan - Ibu Hj. Nani Suryani\n(Bandung, Jawa Barat)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Surya Atmaja (Alm.) — Subang",
  "Keluarga Besar Bpk. H. Hendra Gunawan — Bandung",
  "KH. Ahmad Hidayat — Pimpinan Majelis Ta'lim Al-Farizy",
  "Segenap Kerabat, Tetangga & Sahabat Keluarga",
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
    const parsed = new Date(`${clean}T08:30:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T08:30:00+07:00");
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

export default function SisingaanPayungMasTheme({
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
  const namaAnak = (data?.nama_anak || "Ananda Arkan Kusuma").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. H. Dedi Kusuma & Ibu Hj. Rina Kartika").trim();
  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const tanggalSampul = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 08.30 WIB s/d Selesai");
  const lokasi = (
    data?.lokasi || "Saung Pendopo Priangan, Subang, Jawa Barat"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;
  const hiburan = (data?.hiburan || "Arak-Arakan Sisingaan Subang, Kacapi Suling & Rebana").trim();
  const ayat = (
    data?.ayat ||
    "Ya Allah, limpahkanlah keberkahan kepada putra kami, jadikanlah ia anak yang sholeh, berani dalam kebaikan, cerdas, serta berbakti kepada orang tua."
  ).trim();
  const footerText = (
    dj.footer_text || "Hatur nuhun atas doa restu dan kehadiran Bapak/Ibu/Saudara/i."
  ).trim();

  const coverPhotoUrl = (data?.foto_cover || "").trim();
  const childPhotoUrl = (data?.foto_acara || data?.foto_cover || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Busana Muslim / Kebaya & Batik Sunda — Kuning Marigold, Hijau Zamrud, Terakota, atau Gading"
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Kacapi Suling Syukuran";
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

    const targets = Array.from(rootEl.querySelectorAll<HTMLElement>(".spm-reveal"));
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
          slug: data?.slug || "sisingaan-payung-mas",
          nama: rsvpNama.trim(),
          hadir: rsvpStatus === "Hadir" ? "Hadir" : "Berhalangan",
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim RSVP");
      setRsvpMsg("Hatur nuhun! Konfirmasi kehadiran & doa restu Anda telah tercatat.");
      setRsvpUcapan("");
    } catch {
      setRsvpMsg("Gagal mengirim ucapan. Silakan coba beberapa saat lagi.");
    } finally {
      setRsvpLoading(false);
    }
  };

  const gallerySectionBlock = showGallery ? (
    <div className="spm-reveal is-up">
      <SisingaanGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
    </div>
  ) : null;

  return (
    <div className={`theme-sisingaan-payung-mas${previewMode ? " is-preview" : ""}`}>
      {/* Preserved Marigold Songket Desktop Backdrop */}
      <div className="spm-desktop-backdrop" aria-hidden="true" />

      {/* GPU-Composited Falling Melati Buds, Marigold Petals & Gold Sparkles */}
      <FallingSisingaanPetals density={previewMode ? "calm" : "normal"} />

      {/* Music Player mounted when opened or during Payung Mas transition */}
      {showMusik && musikUrl && !previewMode && (effectiveIsOpen || openingActive) ? (
        <MusicPlayer
          src={musikUrl}
          title={musikJudul}
          startTime={musikStart}
          endTime={musikEnd}
        />
      ) : null}

      {/* Distinct Sundanese ~2.70s Payung Kebesaran Mas Bloom & Gapura Sunda Step-Through */}
      <SisingaanPayungOverlay
        active={openingActive}
        childName={namaAnak}
        eventTitle={judulSampul}
        onReveal={handleOverlayReveal}
        onComplete={handleOverlayComplete}
      />

      {/* ==================== SECTION 1: 1-SCREEN GAPURA SUNDA & PAYUNG MAS PORTAL COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`spm-cover${openingActive ? " is-launching" : ""}`}
          aria-label="Sampul Undangan Sisingaan & Payung Mas"
        >
          <div className="spm-portal-stage">
            {/* Layer 1: Living Sunlit Sundanese Courtyard behind Bamboo Gapura opening */}
            <div className="spm-portal-world-mask" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/sisingaan-payung-mas/spm-courtyard-world.jpg"
                alt=""
                className="spm-portal-world-img"
              />
              <div className="spm-portal-world-glaze" />
            </div>

            {/* Layer 2: Festive Bamboo & Janur Kuning Gapura Sunda Portal Arch */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/sisingaan-payung-mas/spm-gapura-portal.png"
              alt=""
              aria-hidden="true"
              className="spm-portal-gapura-img"
            />

            {/* Layer 3: HERO CENTERPIECE DUO — Sisingaan Subang Sheltered Under 3-Tier Payung Kebesaran Mas! */}
            <div className="spm-portal-duo-wrap" aria-hidden="true">
              <div className="spm-portal-payung-halo" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/sisingaan-payung-mas/spm-payung-mas.png"
                alt=""
                className="spm-portal-payung-img"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/sisingaan-payung-mas/spm-sisingaan-left.png"
                alt=""
                className="spm-portal-sisingaan-img"
              />
            </div>

            {/* Layer 4: Kendang & Angklung Accompanying on Lower-Right */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/sisingaan-payung-mas/spm-kendang-right.png"
              alt=""
              aria-hidden="true"
              className="spm-portal-prop is-right"
            />

            {/* Layer 5: Floating Sunlit Ivory & Marigold Sundanese Blessing Card */}
            <div className="spm-cover-card">
              {coverPhotoUrl ? (
                <div className="spm-cover-cameo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={coverPhotoUrl} alt={namaAnak} className="spm-cover-cameo-img" />
                </div>
              ) : (
                <span className="spm-cover-bismillah" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </span>
              )}

              <span className="spm-cover-badge">{judulSampul}</span>
              <h1 className="spm-cover-name">{namaAnak}</h1>
              <p className="spm-cover-date">
                {tanggalSampul}
                <span> · </span>
                {jamAcara.replace(/ s\/d Selesai/i, "")}
              </p>

              <div className="spm-cover-guest">
                <span className="spm-cover-guest-lbl">Kepada Yth.</span>
                <strong className="spm-cover-guest-val">{guestName}</strong>
              </div>

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="spm-open-btn"
              >
                <span>Buka Undangan</span>
                <span className="spm-open-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* ==================== OPENED STAGE: SEAMLESS SUNLIT IVORY & MARIGOLD FOLIO ==================== */
        <main ref={stageRef} className="spm-main-stage">
          <div className="spm-folio-column">
            {/* Top Living Sundanese Courtyard Hero Banner */}
            <header className="spm-hero-banner">
              <div className="spm-hero-world-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/sisingaan-payung-mas/spm-courtyard-world.jpg"
                  alt=""
                  aria-hidden="true"
                  className="spm-hero-world-img"
                />
                <div className="spm-hero-scrim" aria-hidden="true" />

                {/* Dominant Sisingaan & 3-Tier Payung Kebesaran Mas Procession Duo */}
                <div className="spm-hero-duo-wrap" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/sisingaan-payung-mas/spm-payung-mas.png"
                    alt=""
                    className="spm-hero-payung-img"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/sisingaan-payung-mas/spm-sisingaan-left.png"
                    alt=""
                    className="spm-hero-sisingaan-img"
                  />
                </div>

                <div className="spm-hero-copy">
                  <span className="spm-hero-badge">{judulSampul}</span>
                  <h1 className="spm-hero-name">{namaAnak}</h1>
                  <p className="spm-hero-date">{tanggalSampul}</p>
                </div>
              </div>

              {/* Seamless Honey-Teak, Marigold Songket, Ketupat & Amber Tasbih Ledge */}
              <div className="spm-ledge-strip" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/sisingaan-payung-mas/spm-songket-ledge.jpg"
                  alt=""
                  className="spm-ledge-img"
                />
                <div className="spm-ledge-fade" />
              </div>
            </header>

            {/* Continuous Seamless Sunlit Ivory & Marigold Songket Folio Body */}
            <div key={`spm-sec-${effectiveSection}`} className="spm-folio-body">
              {effectiveSection === 1 ? (
                /* ==================== SECTION 1: DETAIL KHITANAN ==================== */
                <>
                  {/* PROFIL PUTRA KHITAN & DOA PEMBUKA */}
                  <section className="spm-block spm-profile-block spm-reveal is-up">
                    <p className="spm-salam-ar" lang="ar">
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </p>
                    <p className="spm-salam-latin">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                    <p className="spm-intro-text">
                      Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i
                      untuk menghadiri tasyakuran Walimatul Khitan putra tercinta kami:
                    </p>

                    {childPhotoUrl ? (
                      <div className="spm-child-arch-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={childPhotoUrl} alt={namaAnak} className="spm-child-arch-img" />
                      </div>
                    ) : null}

                    <h2 className="spm-child-name">{namaAnak}</h2>
                    <SisingaanDividerSvg />
                    <p className="spm-child-parents">
                      Putra Tercinta dari
                      <strong>{namaOrangTua}</strong>
                    </p>

                    <blockquote className="spm-doa-quote">
                      <span className="spm-doa-ico">
                        <SisingaanIconSvg name="book" size={16} />
                      </span>
                      <p>&ldquo;{ayat}&rdquo;</p>
                    </blockquote>
                  </section>

                  {/* KARTU KEHORMATAN SUNDA */}
                  <section className="spm-block spm-reveal is-scale">
                    <div className="spm-blessing-pass">
                      <div className="spm-blessing-head">
                        <span className="spm-blessing-pill">BARAKALLAHU FIIKUM</span>
                        <span className="spm-blessing-ar" lang="ar">
                          بَارَكَ اللَّهُ فِيكُمْ
                        </span>
                      </div>
                      <div className="spm-blessing-guest">
                        <span className="spm-blessing-lbl">Kepada Yth. Tamu Kehormatan</span>
                        <strong>{guestName}</strong>
                      </div>
                      <p className="spm-blessing-sub">
                        Wilujeng sumping, kehadiran dan doa restu Bapak/Ibu/Saudara/i merupakan
                        kehormatan dan kebahagiaan besar bagi kami sekeluarga.
                      </p>
                    </div>
                  </section>

                  {/* HITUNG MUNDUR, KALENDER & LOKASI */}
                  <section className="spm-block spm-reveal is-up">
                    <div className="spm-section-head">
                      <span className="spm-kicker">Save The Joyful Day</span>
                      <h2 className="spm-section-title">Waktu &amp; Lokasi</h2>
                      <SisingaanDividerSvg />
                    </div>

                    {showCountdown ? (
                      <div className="spm-countdown-grid" aria-label="Hitung mundur acara">
                        <div className="spm-count-box">
                          <span className="spm-count-val">{countdown.days}</span>
                          <span className="spm-count-lbl">Hari</span>
                        </div>
                        <div className="spm-count-box">
                          <span className="spm-count-val">{countdown.hours}</span>
                          <span className="spm-count-lbl">Jam</span>
                        </div>
                        <div className="spm-count-box">
                          <span className="spm-count-val">{countdown.mins}</span>
                          <span className="spm-count-lbl">Menit</span>
                        </div>
                        <div className="spm-count-box">
                          <span className="spm-count-val">{countdown.secs}</span>
                          <span className="spm-count-lbl">Detik</span>
                        </div>
                      </div>
                    ) : null}

                    <div className="spm-event-card">
                      <div className="spm-cal-head">{calendar.monthYear}</div>
                      <div className="spm-cal-grid" aria-hidden="true">
                        {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((dow) => (
                          <span key={dow} className="spm-cal-dow">
                            {dow}
                          </span>
                        ))}
                        {calendar.cells.map((day, idx) => (
                          <span
                            key={idx}
                            className={`spm-cal-day${day === calendar.highlightDay ? " is-active" : ""}`}
                          >
                            {day ?? ""}
                          </span>
                        ))}
                      </div>

                      <div className="spm-detail-list">
                        <div className="spm-detail-row">
                          <span className="spm-detail-ico">
                            <SisingaanIconSvg name="calendar" size={15} />
                          </span>
                          <strong>{tanggalSampul}</strong>
                        </div>
                        <div className="spm-detail-row">
                          <span className="spm-detail-ico">
                            <SisingaanIconSvg name="clock" size={15} />
                          </span>
                          <span>{jamAcara}</span>
                        </div>
                        <div className="spm-detail-row">
                          <span className="spm-detail-ico">
                            <SisingaanIconSvg name="pin" size={15} />
                          </span>
                          <span>{lokasi}</span>
                        </div>
                      </div>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="spm-maps-btn"
                      >
                        <span>Petunjuk Arah Google Maps</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </section>

                  {/* PANGGUNG JAMUAN & PAYUNG MAS SHOWCASE */}
                  <section className="spm-block spm-reveal is-scale">
                    <div className="spm-stage-card">
                      <div className="spm-stage-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/sisingaan-payung-mas/spm-banquet-stage.jpg"
                          alt="Panggung Walimatul Khitan & Payung Mas"
                          loading="lazy"
                        />
                        <div className="spm-stage-scrim" />
                        <span className="spm-stage-tag">SAUNG WALIMATUL KHITAN</span>
                      </div>
                      <div className="spm-stage-copy">
                        <h4>Jamuan Sunda &amp; Semarak Payung Mas</h4>
                        <p>
                          Suasana penuh kegembiraan bersama keluarga besar, diiringi arak-arakan
                          Sisingaan dan kuliner khas Sunda yang hangat.
                        </p>
                      </div>
                    </div>
                  </section>

                  {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* RUNDOWN ACARA */}
                  {showRundown ? (
                    <section className="spm-block spm-reveal is-left">
                      <div className="spm-section-head">
                        <span className="spm-kicker">Rangkaian Acara</span>
                        <h2 className="spm-section-title">Susunan Acara</h2>
                        <SisingaanDividerSvg />
                      </div>
                      <div className="spm-rundown-list">
                        {rundownItems.map((item, idx) => (
                          <div key={idx} className="spm-rundown-item">
                            {item.time ? (
                              <span className="spm-rundown-time">{item.time} WIB</span>
                            ) : null}
                            <h4 className="spm-rundown-title">{item.title}</h4>
                            {item.desc ? <p className="spm-rundown-desc">{item.desc}</p> : null}
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* DRESSCODE */}
                  {showDresscode ? (
                    <section className="spm-block spm-reveal is-right">
                      <div className="spm-section-head">
                        <span className="spm-kicker">Nuansa Busana</span>
                        <h2 className="spm-section-title">Dresscode</h2>
                        <SisingaanDividerSvg />
                      </div>
                      <div className="spm-dresscode-box">
                        <div className="spm-swatch-row">
                          {dresscodeSwatches.map((hex, idx) => (
                            <span
                              key={`${hex}-${idx}`}
                              className="spm-swatch-dot"
                              style={{ backgroundColor: hex }}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <p className="spm-dresscode-note">{dresscodeNote}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* HIBURAN */}
                  {showHiburan ? (
                    <section className="spm-block spm-reveal is-up">
                      <div className="spm-section-head">
                        <span className="spm-kicker">Kesenian &amp; Pengiring</span>
                        <h2 className="spm-section-title">Hiburan</h2>
                        <SisingaanDividerSvg />
                      </div>
                      <div className="spm-hiburan-box">
                        <span className="spm-hiburan-ico">
                          <SisingaanIconSvg name="sparkles" size={18} />
                        </span>
                        <p>{hiburan}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* CTA LANJUT KE SECTION 2 */}
                  <div className="spm-block spm-reveal is-up">
                    <button
                      type="button"
                      onClick={() => handleSwitchSection(2)}
                      className="spm-primary-btn"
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
                    <section className="spm-block spm-reveal is-up">
                      <div className="spm-section-head">
                        <span className="spm-kicker">Tamu Kehormatan &amp; Keluarga</span>
                        <h2 className="spm-section-title">Turut Mengundang</h2>
                        <SisingaanDividerSvg />
                      </div>
                      <div className="spm-turut-card">
                        <ul className="spm-turut-list">
                          {turutList.map((nama, idx) => (
                            <li key={idx} className="spm-turut-item">
                              <span className="spm-turut-ico">
                                <SisingaanIconSvg name="users" size={14} />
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
                    <section className="spm-block spm-reveal is-left">
                      <div className="spm-section-head">
                        <span className="spm-kicker">Tanda Kasih Digital</span>
                        <h2 className="spm-section-title">Amplop Digital</h2>
                        <SisingaanDividerSvg />
                      </div>
                      <p className="spm-gift-intro">
                        Doa restu dan kehadiran Bapak/Ibu/Saudara/i merupakan kebahagiaan terbesar
                        bagi kami. Apabila berkenan mengirimkan tanda kasih secara digital, dapat
                        melalui rekening berikut:
                      </p>

                      <div className="spm-acc-tabs" role="tablist" aria-label="Pilih rekening">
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
                            className={`spm-acc-tab${selectedAccIdx === idx ? " is-active" : ""}`}
                          >
                            {acc.label}
                          </button>
                        ))}
                      </div>

                      {activeAccount ? (
                        <div className="spm-acc-card">
                          <div className="spm-acc-head">
                            <span className="spm-acc-badge">{activeAccount.label}</span>
                            <span className="spm-acc-ico">
                              <SisingaanIconSvg name="gift" size={16} />
                            </span>
                          </div>
                          <div className="spm-acc-no">{activeAccount.no}</div>
                          <div className="spm-acc-name">a.n. {activeAccount.name}</div>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="spm-copy-btn"
                          >
                            <SisingaanIconSvg name={copiedAcc ? "check" : "copy"} size={14} />
                            <span>{copiedAcc ? "Nomor Tersalin!" : "Salin Nomor Rekening"}</span>
                          </button>
                        </div>
                      ) : null}
                    </section>
                  ) : null}

                  {/* KONFIRMASI KEHADIRAN & DOA RESTU (2 OPSI: HADIR / TIDAK HADIR) */}
                  <section className="spm-block spm-reveal is-right">
                    <div className="spm-section-head">
                      <span className="spm-kicker">R.S.V.P &amp; Doa Restu</span>
                      <h2 className="spm-section-title">Konfirmasi Kehadiran</h2>
                      <SisingaanDividerSvg />
                    </div>

                    <form onSubmit={handleRsvpSubmit} className="spm-rsvp-form">
                      <div className="spm-field">
                        <label htmlFor="spm-rsvp-nama" className="spm-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="spm-rsvp-nama"
                          type="text"
                          required
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          placeholder="Masukkan nama Anda"
                          className="spm-input"
                        />
                      </div>

                      <div className="spm-field">
                        <span className="spm-label">Konfirmasi Kehadiran</span>
                        <div className="spm-rsvp-toggle" role="radiogroup" aria-label="Status kehadiran">
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Hadir"}
                            onClick={() => setRsvpStatus("Hadir")}
                            className={`spm-rsvp-choice${rsvpStatus === "Hadir" ? " is-active" : ""}`}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Tidak Hadir"}
                            onClick={() => setRsvpStatus("Tidak Hadir")}
                            className={`spm-rsvp-choice${rsvpStatus === "Tidak Hadir" ? " is-active" : ""}`}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="spm-field">
                        <label htmlFor="spm-rsvp-ucapan" className="spm-label">
                          Ucapan &amp; Doa untuk Ananda
                        </label>
                        <textarea
                          id="spm-rsvp-ucapan"
                          rows={3}
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                          placeholder="Tulis doa terbaik untuk ananda..."
                          className="spm-textarea"
                        />
                      </div>

                      <button type="submit" disabled={rsvpLoading} className="spm-primary-btn">
                        {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi & Doa"}
                      </button>

                      {rsvpMsg ? <p className="spm-rsvp-msg">{rsvpMsg}</p> : null}
                    </form>
                  </section>

                  {/* YANG BERBAHAGIA (ORANG TUA) */}
                  <section className="spm-block spm-reveal is-up">
                    <div className="spm-section-head">
                      <span className="spm-kicker">Keluarga Besar</span>
                      <h2 className="spm-section-title">Yang Berbahagia</h2>
                      <SisingaanDividerSvg />
                    </div>
                    <div className="spm-hosts-grid">
                      {hostsList.map((host, idx) => (
                        <div key={idx} className="spm-host-card">
                          <span className="spm-host-ico">
                            <SisingaanIconSvg name="heart" size={14} />
                          </span>
                          <h4 className="spm-host-name">{host.nama}</h4>
                          {host.keterangan ? (
                            <p className="spm-host-desc">{host.keterangan}</p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* GRAND CLOSING SUNLIT SUNDANESE COURTYARD VISTA */}
                  <footer className="spm-closing-vista spm-reveal is-scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/sisingaan-payung-mas/spm-courtyard-world.jpg"
                      alt=""
                      aria-hidden="true"
                      className="spm-closing-bg"
                    />
                    <div className="spm-closing-scrim" aria-hidden="true" />
                    <div className="spm-closing-content">
                      <span className="spm-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </span>
                      <h4 className="spm-closing-name">{namaAnak}</h4>
                      <p className="spm-closing-note">{footerText}</p>
                    </div>
                  </footer>
                </>
              )}
            </div>
          </div>

          {/* STICKY 2-SECTION NAVIGATION PILL (NO AUTO SCROLL BADGE) */}
          <nav className="spm-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection(1)}
              className={`spm-bottom-pill${effectiveSection === 1 ? " is-active" : ""}`}
            >
              <SisingaanIconSvg name="sun" size={14} />
              <span>Detail Khitanan</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection(2)}
              className={`spm-bottom-pill${effectiveSection === 2 ? " is-active" : ""}`}
            >
              <SisingaanIconSvg name="gift" size={14} />
              <span>Tanda Kasih &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
