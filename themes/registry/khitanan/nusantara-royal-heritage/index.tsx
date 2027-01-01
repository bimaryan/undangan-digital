"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingNusantaraRoyal } from "@/themes/shared/FallingNusantaraRoyal";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { NusantaraGebyokOverlay } from "./NusantaraGebyokOverlay";
import { NusantaraGununganDividerSvg, NusantaraIconSvg } from "./NusantaraOrnamentsSvg";
import { NusantaraRoyalGallery } from "./NusantaraRoyalGallery";
import "./nusantara-royal-heritage.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "2840 9912 34", name: "Bpk. Bagus Santoso" },
  { id: "bsi", type: "bank", label: "BSI", no: "7182 4401 29", name: "Ibu Ratna Dewi" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Bpk. Bagus Santoso" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#184B41", "#5C3B24", "#C69A4B", "#FAF6EC", "#2E6B5D"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.00",
    title: "Penyambutan Tamu, Lantunan Gamelan & Doa Syukur",
    desc: "Penyambutan sanak saudara di Pendopo disertai pembacaan doa keselamatan dan shalawat bersama.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Sungkeman Ananda",
    desc: "Mohon doa restu agar ananda tumbuh menjadi putra yang sholeh, berbudi luhur, dan berbakti kepada orang tua.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Hidangan Nusantara & Foto Keluarga",
    desc: "Santap siang bersama keluarga besar serta sesi dokumentasi kenangan di pendopo.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. Bagus Santoso",
    keterangan: "Bin Bpk. R. H. Prawiro Kusumo, Alm. - Ibu Hj. Endang Sulastri\n(Dago, Bandung)",
  },
  {
    nama: "Ibu Ratna Dewi",
    keterangan: "Binti Bpk. Drs. H. Suryo Pranoto - Ibu Sri Wahyuni\n(Ciumbuleuit, Bandung)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. R. H. Prawiro Kusumo (Alm.) — Bandung",
  "Keluarga Besar Bpk. Drs. H. Suryo Pranoto — Yogyakarta",
  "KH. Ahmad Fauzi, M.Ag. — Pimpinan Majelis Taklim Al-Hikmah",
  "Segenap Kerabat, Sahabat & Rekan Kerja Keluarga",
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
    const parsed = new Date(`${clean}T09:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T09:00:00+07:00");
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

export default function NusantaraRoyalHeritageTheme({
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
  const namaAnak = (data?.nama_anak || "Ananda Raditya Santoso").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. Bagus Santoso & Ibu Ratna Dewi").trim();
  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const tanggalSampul = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 09.00 WIB s/d Selesai");
  const lokasi = (
    data?.lokasi || "Pendopo Agung Nusantara Heritage, Dago, Bandung"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;
  const hiburan = (data?.hiburan || "Gamelan Syukuran, Hadroh & Shalawat Klasik").trim();
  const ayat = (
    data?.ayat ||
    "Ya Allah, berkahilah langkah putra kami, jadikanlah ia anak yang sholeh, berbudi luhur, sehat wal'afiat, serta berbakti kepada orang tua dan bangsa."
  ).trim();
  const footerText = (
    dj.footer_text || "Terima kasih atas doa restu dan kehormatan kehadiran Bapak/Ibu/Saudara/i."
  ).trim();

  const coverPhotoUrl = (data?.foto_cover || "").trim();
  const childPhotoUrl = (data?.foto_acara || data?.foto_cover || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Batik / Busana Muslim Nusantara — Hijau Zamrud, Emas, Cokelat Jati, atau Gading"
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Gending Syukur Pendopo";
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

    const targets = Array.from(rootEl.querySelectorAll<HTMLElement>(".nrh-reveal"));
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
          slug: data?.slug || "nusantara-royal-heritage",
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
    <div className="nrh-reveal is-up">
      <NusantaraRoyalGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
    </div>
  ) : null;

  return (
    <div className={`theme-nusantara-royal-heritage${previewMode ? " is-preview" : ""}`}>
      {/* Preserved Songket Zamrud & Keraton Desktop Backdrops */}
      <div className="nrh-desktop-backdrop" aria-hidden="true" />

      {/* GPU-Composited Falling Melati Petals, Emerald Leaves & Gold Motes */}
      <FallingNusantaraRoyal />

      {/* Music Player mounted when opened or during Gebyok transition */}
      {showMusik && musikUrl && !previewMode && (effectiveIsOpen || openingActive) ? (
        <MusicPlayer
          src={musikUrl}
          title={musikJudul}
          startTime={musikStart}
          endTime={musikEnd}
        />
      ) : null}

      {/* Distinct Khitanan ~2.70s Roobyong Golden Glow & Gebyok Pendopo Step-Through */}
      <NusantaraGebyokOverlay
        active={openingActive}
        childName={namaAnak}
        eventTitle={judulSampul}
        onReveal={handleOverlayReveal}
        onComplete={handleOverlayComplete}
      />

      {/* ==================== SECTION 1: 1-SCREEN CARVED TEAK GEBYOK & ROOBYONG PORTAL COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`nrh-cover${openingActive ? " is-launching" : ""}`}
          aria-label="Sampul Undangan Nusantara Royal Heritage"
        >
          <div className="nrh-portal-stage">
            {/* Layer 1: Living Sunlit Nusantara Royal Pendopo World behind the Gebyok opening */}
            <div className="nrh-portal-world-mask" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/nusantara-royal-heritage/nrh-pendopo-world.jpg"
                alt=""
                className="nrh-portal-world-img"
              />
              <div className="nrh-portal-world-glaze" />
            </div>

            {/* Layer 2: Carved Teak Gebyok Portal Arch with Golden Gunungan & Ronce Melati */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nusantara-royal-heritage/nrh-gebyok-portal.png"
              alt=""
              aria-hidden="true"
              className="nrh-portal-gebyok-img"
            />

            {/* Layer 3: Swinging Brass Keraton Lampu Roobyong beneath the Carved Lintel */}
            <div className="nrh-portal-roobyong-wrap" aria-hidden="true">
              <div className="nrh-portal-roobyong-halo" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/nusantara-royal-heritage/nrh-roobyong-lantern.png"
                alt=""
                className="nrh-portal-roobyong-img"
              />
            </div>

            {/* Layer 4: Foreground Left Emerald Guci & Right Brass Bokor + Lantern */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nusantara-royal-heritage/nrh-guci-left.png"
              alt=""
              aria-hidden="true"
              className="nrh-portal-prop is-left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nusantara-royal-heritage/nrh-bokor-right.png"
              alt=""
              aria-hidden="true"
              className="nrh-portal-prop is-right"
            />

            {/* Layer 5: Floating Emerald-Songket & Gold Prasasti Card */}
            <div className="nrh-cover-card">
              {coverPhotoUrl ? (
                <div className="nrh-cover-cameo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={coverPhotoUrl} alt={namaAnak} className="nrh-cover-cameo-img" />
                </div>
              ) : (
                <span className="nrh-cover-bismillah" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </span>
              )}

              <span className="nrh-cover-badge">{judulSampul}</span>
              <h1 className="nrh-cover-name">{namaAnak}</h1>
              <p className="nrh-cover-date">
                {tanggalSampul}
                <span> · </span>
                {jamAcara.replace(/ s\/d Selesai/i, "")}
              </p>

              <div className="nrh-cover-guest">
                <span className="nrh-cover-guest-lbl">Kepada Yth.</span>
                <strong className="nrh-cover-guest-val">{guestName}</strong>
              </div>

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="nrh-open-btn"
              >
                <span>Buka Undangan</span>
                <span className="nrh-open-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* ==================== OPENED STAGE: SEAMLESS EMERALD SONGKET & GOLD FOLIO ==================== */
        <main ref={stageRef} className="nrh-main-stage">
          <div className="nrh-folio-column">
            {/* Top Living Royal Pendopo Hero Banner */}
            <header className="nrh-hero-banner">
              <div className="nrh-hero-world-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/nusantara-royal-heritage/nrh-pendopo-world.jpg"
                  alt=""
                  aria-hidden="true"
                  className="nrh-hero-world-img"
                />
                <div className="nrh-hero-scrim" aria-hidden="true" />

                {/* Swinging Brass Roobyong hanging gracefully at top of Hero */}
                <div className="nrh-hero-roobyong-wrap" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/nusantara-royal-heritage/nrh-roobyong-lantern.png"
                    alt=""
                    className="nrh-hero-roobyong-img"
                  />
                </div>

                <div className="nrh-hero-copy">
                  <span className="nrh-hero-badge">{judulSampul}</span>
                  <h1 className="nrh-hero-name">{namaAnak}</h1>
                  <p className="nrh-hero-date">{tanggalSampul}</p>
                </div>
              </div>

              {/* Seamless Teak, Emerald Songket, Melati & Jade Tasbih Ledge */}
              <div className="nrh-ledge-strip" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/nusantara-royal-heritage/nrh-songket-ledge.jpg"
                  alt=""
                  className="nrh-ledge-img"
                />
                <div className="nrh-ledge-fade" />
              </div>
            </header>

            {/* Continuous Seamless Deep Emerald Songket & Gold Folio Body */}
            <div key={`nrh-sec-${effectiveSection}`} className="nrh-folio-body">
              {effectiveSection === 1 ? (
                /* ==================== SECTION 1: DETAIL KHITANAN ==================== */
                <>
                  {/* PROFIL PUTRA KHITAN & DOA PEMBUKA */}
                  <section className="nrh-block nrh-profile-block nrh-reveal is-up">
                    <p className="nrh-salam-ar" lang="ar">
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </p>
                    <p className="nrh-salam-latin">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                    <p className="nrh-intro-text">
                      Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i
                      untuk menghadiri tasyakuran Walimatul Khitan putra tercinta kami:
                    </p>

                    {childPhotoUrl ? (
                      <div className="nrh-child-arch-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={childPhotoUrl} alt={namaAnak} className="nrh-child-arch-img" />
                      </div>
                    ) : null}

                    <h2 className="nrh-child-name">{namaAnak}</h2>
                    <NusantaraGununganDividerSvg />
                    <p className="nrh-child-parents">
                      Putra Tercinta dari
                      <strong>{namaOrangTua}</strong>
                    </p>

                    <blockquote className="nrh-doa-quote">
                      <span className="nrh-doa-ico">
                        <NusantaraIconSvg name="book" size={16} />
                      </span>
                      <p>&ldquo;{ayat}&rdquo;</p>
                    </blockquote>
                  </section>

                  {/* KARTU KEHORMATAN PENDOPO */}
                  <section className="nrh-block nrh-reveal is-scale">
                    <div className="nrh-blessing-pass">
                      <div className="nrh-blessing-head">
                        <span className="nrh-blessing-pill">BARAKALLAHU FIIKUM</span>
                        <span className="nrh-blessing-ar" lang="ar">
                          بَارَكَ اللَّهُ فِيكُمْ
                        </span>
                      </div>
                      <div className="nrh-blessing-guest">
                        <span className="nrh-blessing-lbl">Kepada Yth. Tamu Kehormatan</span>
                        <strong>{guestName}</strong>
                      </div>
                      <p className="nrh-blessing-sub">
                        Kehadiran dan doa restu Bapak/Ibu/Saudara/i merupakan kehormatan dan
                        kebahagiaan terdalam bagi kami sekeluarga.
                      </p>
                    </div>
                  </section>

                  {/* HITUNG MUNDUR, KALENDER & LOKASI */}
                  <section className="nrh-block nrh-reveal is-up">
                    <div className="nrh-section-head">
                      <span className="nrh-kicker">Save The Royal Day</span>
                      <h2 className="nrh-section-title">Waktu &amp; Lokasi</h2>
                      <NusantaraGununganDividerSvg />
                    </div>

                    {showCountdown ? (
                      <div className="nrh-countdown-grid" aria-label="Hitung mundur acara">
                        <div className="nrh-count-box">
                          <span className="nrh-count-val">{countdown.days}</span>
                          <span className="nrh-count-lbl">Hari</span>
                        </div>
                        <div className="nrh-count-box">
                          <span className="nrh-count-val">{countdown.hours}</span>
                          <span className="nrh-count-lbl">Jam</span>
                        </div>
                        <div className="nrh-count-box">
                          <span className="nrh-count-val">{countdown.mins}</span>
                          <span className="nrh-count-lbl">Menit</span>
                        </div>
                        <div className="nrh-count-box">
                          <span className="nrh-count-val">{countdown.secs}</span>
                          <span className="nrh-count-lbl">Detik</span>
                        </div>
                      </div>
                    ) : null}

                    <div className="nrh-event-card">
                      <div className="nrh-cal-head">{calendar.monthYear}</div>
                      <div className="nrh-cal-grid" aria-hidden="true">
                        {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((dow) => (
                          <span key={dow} className="nrh-cal-dow">
                            {dow}
                          </span>
                        ))}
                        {calendar.cells.map((day, idx) => (
                          <span
                            key={idx}
                            className={`nrh-cal-day${day === calendar.highlightDay ? " is-active" : ""}`}
                          >
                            {day ?? ""}
                          </span>
                        ))}
                      </div>

                      <div className="nrh-detail-list">
                        <div className="nrh-detail-row">
                          <span className="nrh-detail-ico">
                            <NusantaraIconSvg name="calendar" size={15} />
                          </span>
                          <strong>{tanggalSampul}</strong>
                        </div>
                        <div className="nrh-detail-row">
                          <span className="nrh-detail-ico">
                            <NusantaraIconSvg name="clock" size={15} />
                          </span>
                          <span>{jamAcara}</span>
                        </div>
                        <div className="nrh-detail-row">
                          <span className="nrh-detail-ico">
                            <NusantaraIconSvg name="pin" size={15} />
                          </span>
                          <span>{lokasi}</span>
                        </div>
                      </div>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nrh-maps-btn"
                      >
                        <span>Petunjuk Arah Google Maps</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </section>

                  {/* PANGGUNG WALIMAH PENDOPO JOGLO SHOWCASE */}
                  <section className="nrh-block nrh-reveal is-scale">
                    <div className="nrh-stage-card">
                      <div className="nrh-stage-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/nusantara-royal-heritage/nrh-pendopo-banquet.jpg"
                          alt="Panggung Pendopo Walimatul Khitan"
                          loading="lazy"
                        />
                        <div className="nrh-stage-scrim" />
                        <span className="nrh-stage-tag">PENDOPO AGUNG WALIMAH</span>
                      </div>
                      <div className="nrh-stage-copy">
                        <h4>Jamuan Pendopo &amp; Silaturahmi Keluarga</h4>
                        <p>
                          Kehangatan tradisi Nusantara berpadu dengan doa syukur dalam majelis
                          jamuan bersama keluarga dan kerabat tercinta.
                        </p>
                      </div>
                    </div>
                  </section>

                  {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* RUNDOWN ACARA */}
                  {showRundown ? (
                    <section className="nrh-block nrh-reveal is-left">
                      <div className="nrh-section-head">
                        <span className="nrh-kicker">Rangkaian Acara</span>
                        <h2 className="nrh-section-title">Susunan Acara</h2>
                        <NusantaraGununganDividerSvg />
                      </div>
                      <div className="nrh-rundown-list">
                        {rundownItems.map((item, idx) => (
                          <div key={idx} className="nrh-rundown-item">
                            {item.time ? (
                              <span className="nrh-rundown-time">{item.time} WIB</span>
                            ) : null}
                            <h4 className="nrh-rundown-title">{item.title}</h4>
                            {item.desc ? <p className="nrh-rundown-desc">{item.desc}</p> : null}
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* DRESSCODE */}
                  {showDresscode ? (
                    <section className="nrh-block nrh-reveal is-right">
                      <div className="nrh-section-head">
                        <span className="nrh-kicker">Nuansa Busana</span>
                        <h2 className="nrh-section-title">Dresscode</h2>
                        <NusantaraGununganDividerSvg />
                      </div>
                      <div className="nrh-dresscode-box">
                        <div className="nrh-swatch-row">
                          {dresscodeSwatches.map((hex, idx) => (
                            <span
                              key={`${hex}-${idx}`}
                              className="nrh-swatch-dot"
                              style={{ backgroundColor: hex }}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <p className="nrh-dresscode-note">{dresscodeNote}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* HIBURAN */}
                  {showHiburan ? (
                    <section className="nrh-block nrh-reveal is-up">
                      <div className="nrh-section-head">
                        <span className="nrh-kicker">Pengiring Syukuran</span>
                        <h2 className="nrh-section-title">Hiburan</h2>
                        <NusantaraGununganDividerSvg />
                      </div>
                      <div className="nrh-hiburan-box">
                        <span className="nrh-hiburan-ico">
                          <NusantaraIconSvg name="sparkles" size={18} />
                        </span>
                        <p>{hiburan}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* CTA LANJUT KE SECTION 2 */}
                  <div className="nrh-block nrh-reveal is-up">
                    <button
                      type="button"
                      onClick={() => handleSwitchSection(2)}
                      className="nrh-primary-btn"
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
                    <section className="nrh-block nrh-reveal is-up">
                      <div className="nrh-section-head">
                        <span className="nrh-kicker">Tamu Kehormatan &amp; Keluarga</span>
                        <h2 className="nrh-section-title">Turut Mengundang</h2>
                        <NusantaraGununganDividerSvg />
                      </div>
                      <div className="nrh-turut-card">
                        <ul className="nrh-turut-list">
                          {turutList.map((nama, idx) => (
                            <li key={idx} className="nrh-turut-item">
                              <span className="nrh-turut-ico">
                                <NusantaraIconSvg name="users" size={14} />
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
                    <section className="nrh-block nrh-reveal is-left">
                      <div className="nrh-section-head">
                        <span className="nrh-kicker">Tanda Kasih Digital</span>
                        <h2 className="nrh-section-title">Amplop Digital</h2>
                        <NusantaraGununganDividerSvg />
                      </div>
                      <p className="nrh-gift-intro">
                        Doa restu dan kehadiran Bapak/Ibu/Saudara/i adalah anugerah terindah bagi
                        putra kami. Bila berkenan mengirimkan tanda kasih secara digital, dapat
                        melalui rekening berikut:
                      </p>

                      <div className="nrh-acc-tabs" role="tablist" aria-label="Pilih rekening">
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
                            className={`nrh-acc-tab${selectedAccIdx === idx ? " is-active" : ""}`}
                          >
                            {acc.label}
                          </button>
                        ))}
                      </div>

                      {activeAccount ? (
                        <div className="nrh-acc-card">
                          <div className="nrh-acc-head">
                            <span className="nrh-acc-badge">{activeAccount.label}</span>
                            <span className="nrh-acc-ico">
                              <NusantaraIconSvg name="gift" size={16} />
                            </span>
                          </div>
                          <div className="nrh-acc-no">{activeAccount.no}</div>
                          <div className="nrh-acc-name">a.n. {activeAccount.name}</div>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="nrh-copy-btn"
                          >
                            <NusantaraIconSvg name={copiedAcc ? "check" : "copy"} size={14} />
                            <span>{copiedAcc ? "Nomor Tersalin!" : "Salin Nomor Rekening"}</span>
                          </button>
                        </div>
                      ) : null}
                    </section>
                  ) : null}

                  {/* KONFIRMASI KEHADIRAN & DOA RESTU (2 OPSI: HADIR / TIDAK HADIR) */}
                  <section className="nrh-block nrh-reveal is-right">
                    <div className="nrh-section-head">
                      <span className="nrh-kicker">R.S.V.P &amp; Doa Restu</span>
                      <h2 className="nrh-section-title">Konfirmasi Kehadiran</h2>
                      <NusantaraGununganDividerSvg />
                    </div>

                    <form onSubmit={handleRsvpSubmit} className="nrh-rsvp-form">
                      <div className="nrh-field">
                        <label htmlFor="nrh-rsvp-nama" className="nrh-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="nrh-rsvp-nama"
                          type="text"
                          required
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          placeholder="Masukkan nama Anda"
                          className="nrh-input"
                        />
                      </div>

                      <div className="nrh-field">
                        <span className="nrh-label">Konfirmasi Kehadiran</span>
                        <div className="nrh-rsvp-toggle" role="radiogroup" aria-label="Status kehadiran">
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Hadir"}
                            onClick={() => setRsvpStatus("Hadir")}
                            className={`nrh-rsvp-choice${rsvpStatus === "Hadir" ? " is-active" : ""}`}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Tidak Hadir"}
                            onClick={() => setRsvpStatus("Tidak Hadir")}
                            className={`nrh-rsvp-choice${rsvpStatus === "Tidak Hadir" ? " is-active" : ""}`}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="nrh-field">
                        <label htmlFor="nrh-rsvp-ucapan" className="nrh-label">
                          Ucapan &amp; Doa untuk Ananda
                        </label>
                        <textarea
                          id="nrh-rsvp-ucapan"
                          rows={3}
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                          placeholder="Tulis doa terbaik untuk ananda..."
                          className="nrh-textarea"
                        />
                      </div>

                      <button type="submit" disabled={rsvpLoading} className="nrh-primary-btn">
                        {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi & Doa"}
                      </button>

                      {rsvpMsg ? <p className="nrh-rsvp-msg">{rsvpMsg}</p> : null}
                    </form>
                  </section>

                  {/* YANG BERBAHAGIA (ORANG TUA) */}
                  <section className="nrh-block nrh-reveal is-up">
                    <div className="nrh-section-head">
                      <span className="nrh-kicker">Keluarga Besar</span>
                      <h2 className="nrh-section-title">Yang Berbahagia</h2>
                      <NusantaraGununganDividerSvg />
                    </div>
                    <div className="nrh-hosts-grid">
                      {hostsList.map((host, idx) => (
                        <div key={idx} className="nrh-host-card">
                          <span className="nrh-host-ico">
                            <NusantaraIconSvg name="heart" size={14} />
                          </span>
                          <h4 className="nrh-host-name">{host.nama}</h4>
                          {host.keterangan ? (
                            <p className="nrh-host-desc">{host.keterangan}</p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* GRAND CLOSING ROYAL PENDOPO VISTA */}
                  <footer className="nrh-closing-vista nrh-reveal is-scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/nusantara-royal-heritage/nrh-pendopo-world.jpg"
                      alt=""
                      aria-hidden="true"
                      className="nrh-closing-bg"
                    />
                    <div className="nrh-closing-scrim" aria-hidden="true" />
                    <div className="nrh-closing-content">
                      <span className="nrh-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </span>
                      <h4 className="nrh-closing-name">{namaAnak}</h4>
                      <p className="nrh-closing-note">{footerText}</p>
                    </div>
                  </footer>
                </>
              )}
            </div>
          </div>

          {/* STICKY 2-SECTION NAVIGATION PILL (NO AUTO SCROLL BADGE) */}
          <nav className="nrh-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection(1)}
              className={`nrh-bottom-pill${effectiveSection === 1 ? " is-active" : ""}`}
            >
              <NusantaraIconSvg name="home" size={14} />
              <span>Detail Khitanan</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection(2)}
              className={`nrh-bottom-pill${effectiveSection === 2 ? " is-active" : ""}`}
            >
              <NusantaraIconSvg name="gift" size={14} />
              <span>Tanda Kasih &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
