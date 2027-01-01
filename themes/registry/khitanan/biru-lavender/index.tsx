"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingPetals } from "@/themes/shared/FallingPetals";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { SharedGallery } from "@/themes/shared/SharedGallery";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import {
  BiruLavenderCrestSvg,
  BiruLavenderDividerSvg,
  BiruLavenderIconSvg,
} from "./BiruLavenderOrnamentsSvg";
import { BiruLavenderPortalOverlay } from "./BiruLavenderPortalOverlay";
import "./biru-lavender.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7189 4412 08", name: "Bpk. Ahmad Pratama" },
  { id: "bca", type: "bank", label: "BCA", no: "5210 6639 41", name: "Ibu Siti Rahmawati" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Bpk. Ahmad Pratama" },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Abdullah — Indramayu",
  "Keluarga Besar Bpk. H. Hasan Basri — Cirebon",
  "KH. Muhammad Ridwan, Lc. — Pimpinan Majelis Ta'lim",
  "Segenap Kerabat, Tetangga & Sahabat Keluarga",
];

const DEFAULT_ORANG_BERBAHAGIA: HostPerson[] = [
  {
    nama: "Bpk. Ahmad Pratama",
    keterangan: "Bin Bpk. H. Abdullah, Alm. - Ibu Hj. Aminah\n(Indramayu)",
  },
  {
    nama: "Ibu Siti Rahmawati",
    keterangan: "Binti Bpk. H. Hasan Basri - Ibu Hj. Khadijah\n(Indramayu)",
  },
];

const DEFAULT_RUNDOWN = [
  {
    time: "08.00",
    title: "Penyambutan Tamu & Pembacaan Ayat Suci",
    desc: "Penyambutan sanak saudara dan kerabat diiringi lantunan shalawat dan ayat suci Al-Qur'an.",
  },
  {
    time: "09.30",
    title: "Prosesi Walimatul Khitan & Doa Bersama",
    desc: "Memohon keberkahan agar ananda tumbuh menjadi putra yang sholeh, sehat, dan berbakti.",
  },
  {
    time: "11.00",
    title: "Ramah Tamah, Hadroh & Foto Keluarga",
    desc: "Santap siang bersama keluarga besar serta sesi dokumentasi kenangan bersama ananda.",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#7A8CC2", "#8C7BB8", "#2B2F5E", "#F6F4FB", "#93A8BA"];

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

function parseEventDateObj(tanggal?: string | Date, jam?: string): Date {
  const jamClean =
    typeof jam === "string" && /^\d{1,2}:\d{2}/.test(jam.trim())
      ? jam.trim().slice(0, 5)
      : "08:00";
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) {
    const dateStr = tanggal.toISOString().slice(0, 10);
    const parsed = new Date(`${dateStr}T${jamClean}:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
    return tanggal;
  }
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T${jamClean}:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-11-18T08:00:00+07:00");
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

export default function BiruLavenderTheme({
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
  const showHiburan = isOn("hiburan", true);
  const showGallery = gridSpec.galleryVariant !== "none" && isOn("galeri", true);
  const showRundown = isOn("rundown", true);
  const showDresscode = isOn("dresscode", true);
  const showTurutMengundang = isOn("turut_mengundang", true);
  const showAmplop = isOn("amplop", true);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;

  // Content fields
  const judulSampul = (dj.judul_sampul || "WALIMATUL KHITAN").trim();
  const namaAnak = (data?.nama_anak || "Rafa Pratama Putra").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. Ahmad Pratama & Ibu Siti Rahmawati").trim();
  const hariAcara = (dj.hari_acara || "Rabu").trim();
  const tanggalAcara = (dj.tanggal_acara || "18 November 2026").trim();
  const tanggalSampul = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = (
    dj.jam_acara ||
    (data?.jam ? `Pkl. ${String(data.jam).slice(0, 5)} WIB s/d Selesai` : "Pkl. 08.00 WIB s/d Selesai")
  ).trim();
  const lokasi = (
    data?.lokasi || "Jl. Melati Indah No. 12, Kec. Indramayu, Kab. Indramayu"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;
  const hiburan = (data?.hiburan || "Hadroh & Musik Islami").trim();
  const ayat = (
    data?.ayat ||
    "Ya Tuhanku, anugerahkanlah kepadaku anak yang sholeh, berbakti kepada orang tua, serta menjadi penyejuk hati keluarga."
  ).trim();
  const footerText = (
    dj.footer_text || "Terima kasih atas doa restu dan kehadiran Bapak/Ibu/Saudara/i."
  ).trim();

  const coverPhotoUrl = (data?.foto_cover || "").trim();
  const childPhotoUrl = (data?.foto_acara || data?.foto_cover || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal, data?.jam);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Busana Muslim Rapi & Sopan — Biru Periwinkle, Lavender, Ivory, atau Navy"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const galleryItems = Array.isArray(dj.gallery)
    ? dj.gallery.map((item) => ({
        url: typeof item?.url === "string" ? item.url : "",
        caption: typeof item?.caption === "string" ? item.caption : "",
      }))
    : [];

  const turutList =
    Array.isArray(data?.turut_mengundang) && data.turut_mengundang.some((s) => Boolean(s && s.trim()))
      ? data.turut_mengundang.filter((s) => Boolean(s && s.trim()))
      : DEFAULT_TURUT_MENGUNDANG;

  const hostsList: HostPerson[] =
    Array.isArray(data?.orang_berbahagia) && data.orang_berbahagia.length > 0
      ? data.orang_berbahagia
      : DEFAULT_ORANG_BERBAHAGIA;

  const accounts =
    Array.isArray(data?.rekening) && data.rekening.length > 0
      ? data.rekening
      : DEFAULT_ACCOUNTS;

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Shalawat Konservatori";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  // Countdown tick strictly keyed on primitive eventTargetMs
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

    const targets = Array.from(rootEl.querySelectorAll<HTMLElement>(".bl-reveal"));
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
          slug: data?.slug || "biru-lavender",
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
    <section className="bl-block bl-reveal is-up">
      <div className="bl-section-head">
        <span className="bl-kicker">{gridSpec.galleryKicker}</span>
        <h3 className="bl-section-title">{gridSpec.galleryTitle}</h3>
        <BiruLavenderDividerSvg />
      </div>
      <SharedGallery
        items={galleryItems}
        spec={gridSpec}
        previewMode={previewMode}
        tokens={{
          ink: "#232A5C",
          muted: "#5B6491",
          accent: "#8C7BB8",
          cardBg: "#FFFFFF",
          cardBorder: "rgba(122, 140, 194, 0.36)",
          photoBg: "#EFF2FB",
          photoBorder: "rgba(122, 140, 194, 0.45)",
          badgeBg: "#3B468C",
          badgeInk: "#FFFFFF",
          frameBg: "#FAF9FD",
          frameInk: "#232A5C",
          headingFont: '"Cormorant Garamond", Georgia, serif',
          scriptFont: '"Pinyon Script", "Cormorant Garamond", cursive',
        }}
      />
    </section>
  ) : null;

  return (
    <div className={`theme-biru-lavender${previewMode ? " is-preview" : ""}`}>
      {/* Preserved Watercolor Botanical Desktop Backdrop */}
      <div className="bl-desktop-backdrop" aria-hidden="true" />

      {/* Smooth Canvas Falling Blue, White & Lilac Petals */}
      <FallingPetals count={previewMode ? 10 : 16} contained={previewMode} opacityScale={0.85} />

      {/* Music Player mounted when opened or during portal transition */}
      {showMusik && musikUrl && !previewMode && (effectiveIsOpen || openingActive) ? (
        <MusicPlayer
          src={musikUrl}
          title={musikJudul}
          startTime={musikStart}
          endTime={musikEnd}
        />
      ) : null}

      {/* Distinct Khitanan ~2.70s Morning Crystal Lantern & Conservatory Portal Step-Through */}
      <BiruLavenderPortalOverlay
        active={openingActive}
        childName={namaAnak}
        eventTitle={judulSampul}
        onReveal={handleOverlayReveal}
        onComplete={handleOverlayComplete}
      />

      {/* ==================== SECTION 1: 1-SCREEN LIVING BLESSING PORTAL COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`bl-cover${openingActive ? " is-launching" : ""}`}
          aria-label="Sampul Undangan Biru Lavender"
        >
          <div className="bl-portal-stage">
            {/* Layer 1: Living Sunlit Botanical Glass Conservatory World inside the Arch */}
            <div className="bl-portal-world-mask" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/biru-lavender/bl-conservatory-world.jpg"
                alt=""
                className="bl-portal-world-img"
              />
              <div className="bl-portal-world-glaze" />
            </div>

            {/* Layer 2: Pointed Ivory Limestone & Dusty-Blue Iron Conservatory Portal Arch */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/biru-lavender/bl-portal-arch.png"
              alt=""
              aria-hidden="true"
              className="bl-portal-arch-img"
            />

            {/* Layer 3: Swinging Silver-Crystal Conservatory Lantern at Arch Apex */}
            <div className="bl-portal-lantern-wrap" aria-hidden="true">
              <div className="bl-portal-lantern-halo" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/biru-lavender/bl-hanging-lantern.png"
                alt=""
                className="bl-portal-lantern-img"
              />
            </div>

            {/* Layer 4: Foreground Left & Right Limestone Floral Urns (Depth Parallax!) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/biru-lavender/bl-urn-left.png"
              alt=""
              aria-hidden="true"
              className="bl-portal-urn is-left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/biru-lavender/bl-urn-right.png"
              alt=""
              aria-hidden="true"
              className="bl-portal-urn is-right"
            />

            {/* Layer 5: Floating Pearl-Vellum Walimatul Khitan Blessing Card */}
            <div className="bl-cover-card">
              {coverPhotoUrl ? (
                <div className="bl-cover-cameo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={coverPhotoUrl} alt={namaAnak} className="bl-cover-cameo-img" />
                </div>
              ) : (
                <span className="bl-cover-bismillah" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </span>
              )}

              <span className="bl-cover-badge">{judulSampul}</span>
              <h1 className="bl-cover-name">{namaAnak}</h1>
              <p className="bl-cover-date">
                {tanggalSampul}
                <span> · </span>
                {jamAcara.replace(/ s\/d Selesai/i, "")}
              </p>

              <div className="bl-cover-guest">
                <span className="bl-cover-guest-lbl">Kepada Yth.</span>
                <strong className="bl-cover-guest-val">{guestName}</strong>
              </div>

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="bl-open-btn"
              >
                <span>Buka Undangan</span>
                <span className="bl-open-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* ==================== OPENED STAGE: SEAMLESS MORNING CONSERVATORY FOLIO ==================== */
        <main ref={stageRef} className="bl-main-stage">
          <div className="bl-folio-column">
            {/* Top Living Sunlit Conservatory Hero Banner */}
            <header className="bl-hero-banner">
              <div className="bl-hero-world-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/biru-lavender/bl-conservatory-world.jpg"
                  alt=""
                  aria-hidden="true"
                  className="bl-hero-world-img"
                />
                <div className="bl-hero-scrim" aria-hidden="true" />

                {/* Swinging Crystal Lantern hanging gracefully at top-center of Hero */}
                <div className="bl-hero-lantern-wrap" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/biru-lavender/bl-hanging-lantern.png"
                    alt=""
                    className="bl-hero-lantern-img"
                  />
                </div>

                <div className="bl-hero-copy">
                  <span className="bl-hero-badge">{judulSampul}</span>
                  <h1 className="bl-hero-name">{namaAnak}</h1>
                  <p className="bl-hero-date">{tanggalSampul}</p>
                </div>
              </div>

              {/* Seamless Ceremonial Limestone, Silk Ribbon & Pearl Tasbih Ledge */}
              <div className="bl-ledge-strip" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/biru-lavender/bl-ceremonial-ledge.jpg"
                  alt=""
                  className="bl-ledge-img"
                />
                <div className="bl-ledge-fade" />
              </div>
            </header>

            {/* Continuous Seamless Ivory-Periwinkle Botanical Folio Body */}
            <div key={`bl-sec-${effectiveSection}`} className="bl-folio-body">
              {effectiveSection === 1 ? (
                /* ==================== SECTION 1: DETAIL KHITANAN ==================== */
                <>
                  {/* PROFIL PUTRA KHITAN & DOA PEMBUKA */}
                  <section className="bl-block bl-profile-block bl-reveal is-up">
                    <BiruLavenderCrestSvg className="bl-crest-ornament" />
                    <p className="bl-salam-ar" lang="ar">
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </p>
                    <p className="bl-salam-latin">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                    <p className="bl-intro-text">
                      Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan
                      Walimatul Khitan putra tercinta kami:
                    </p>

                    {childPhotoUrl ? (
                      <div className="bl-child-arch-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={childPhotoUrl} alt={namaAnak} className="bl-child-arch-img" />
                      </div>
                    ) : null}

                    <h2 className="bl-child-name">{namaAnak}</h2>
                    <p className="bl-child-parents">
                      Putra Tercinta dari
                      <strong>{namaOrangTua}</strong>
                    </p>

                    <blockquote className="bl-doa-quote">
                      <span className="bl-doa-ico">
                        <BiruLavenderIconSvg name="book" size={16} />
                      </span>
                      <p>&ldquo;{ayat}&rdquo;</p>
                    </blockquote>
                  </section>

                  {/* KARTU UNDANGAN & DOA BARAKALLAHU FIIKUM */}
                  <section className="bl-block bl-reveal is-scale">
                    <div className="bl-blessing-card">
                      <div className="bl-blessing-head">
                        <span className="bl-blessing-pill">BARAKALLAHU FIIKUM</span>
                        <span className="bl-blessing-ar" lang="ar">
                          بَارَكَ اللَّهُ فِيكُمْ
                        </span>
                      </div>
                      <div className="bl-blessing-guest">
                        <span className="bl-blessing-lbl">Kepada Yth. Tamu Kehormatan</span>
                        <strong>{guestName}</strong>
                      </div>
                      <p className="bl-blessing-sub">
                        Merupakan kehormatan dan kebahagiaan bagi kami sekeluarga apabila
                        Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada putra
                        kami.
                      </p>
                    </div>
                  </section>

                  {/* HITUNG MUNDUR, KALENDER & LOKASI */}
                  <section className="bl-block bl-reveal is-up">
                    <div className="bl-section-head">
                      <span className="bl-kicker">Save The Blessed Day</span>
                      <h3 className="bl-section-title">Waktu &amp; Lokasi</h3>
                      <BiruLavenderDividerSvg />
                    </div>

                    {showCountdown ? (
                      <div className="bl-countdown-grid" aria-label="Hitung mundur acara">
                        <div className="bl-count-box">
                          <span className="bl-count-val">{countdown.days}</span>
                          <span className="bl-count-lbl">Hari</span>
                        </div>
                        <div className="bl-count-box">
                          <span className="bl-count-val">{countdown.hours}</span>
                          <span className="bl-count-lbl">Jam</span>
                        </div>
                        <div className="bl-count-box">
                          <span className="bl-count-val">{countdown.mins}</span>
                          <span className="bl-count-lbl">Menit</span>
                        </div>
                        <div className="bl-count-box">
                          <span className="bl-count-val">{countdown.secs}</span>
                          <span className="bl-count-lbl">Detik</span>
                        </div>
                      </div>
                    ) : null}

                    <div className="bl-event-card">
                      <div className="bl-cal-head">{calendar.monthYear}</div>
                      <div className="bl-cal-grid" aria-hidden="true">
                        {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((dow) => (
                          <span key={dow} className="bl-cal-dow">
                            {dow}
                          </span>
                        ))}
                        {calendar.cells.map((day, idx) => (
                          <span
                            key={idx}
                            className={`bl-cal-day${day === calendar.highlightDay ? " is-active" : ""}`}
                          >
                            {day ?? ""}
                          </span>
                        ))}
                      </div>

                      <div className="bl-detail-list">
                        <div className="bl-detail-row">
                          <span className="bl-detail-ico">
                            <BiruLavenderIconSvg name="calendar" size={15} />
                          </span>
                          <strong>{tanggalSampul}</strong>
                        </div>
                        <div className="bl-detail-row">
                          <span className="bl-detail-ico">
                            <BiruLavenderIconSvg name="clock" size={15} />
                          </span>
                          <span>{jamAcara}</span>
                        </div>
                        <div className="bl-detail-row">
                          <span className="bl-detail-ico">
                            <BiruLavenderIconSvg name="pin" size={15} />
                          </span>
                          <span>{lokasi}</span>
                        </div>
                      </div>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bl-maps-btn"
                      >
                        <span>Petunjuk Arah Google Maps</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </section>

                  {/* PANGGUNG WALIMAH / JAMUAN KELUARGA SHOWCASE */}
                  <section className="bl-block bl-reveal is-scale">
                    <div className="bl-stage-card">
                      <div className="bl-stage-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/biru-lavender/bl-banquet-stage.jpg"
                          alt="Panggung Walimatul Khitan & Jamuan Keluarga"
                          loading="lazy"
                        />
                        <div className="bl-stage-scrim" />
                        <span className="bl-stage-tag">MAJLIS WALIMATUL KHITAN</span>
                      </div>
                      <div className="bl-stage-copy">
                        <h4>Jamuan Syukuran &amp; Silaturahmi Keluarga</h4>
                        <p>
                          Mari berbagi kebahagiaan dalam suasana penuh syukur, kehangatan
                          silaturahmi, dan doa terbaik untuk masa depan ananda.
                        </p>
                      </div>
                    </div>
                  </section>

                  {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* RUNDOWN ACARA */}
                  {showRundown ? (
                    <section className="bl-block bl-reveal is-left">
                      <div className="bl-section-head">
                        <span className="bl-kicker">Rangkaian Acara</span>
                        <h3 className="bl-section-title">Susunan Acara</h3>
                        <BiruLavenderDividerSvg />
                      </div>
                      <div className="bl-rundown-list">
                        {rundownItems.map((item, idx) => (
                          <div key={idx} className="bl-rundown-item">
                            {item.time ? (
                              <span className="bl-rundown-time">{item.time} WIB</span>
                            ) : null}
                            <h4 className="bl-rundown-title">{item.title}</h4>
                            {item.desc ? <p className="bl-rundown-desc">{item.desc}</p> : null}
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* DRESSCODE */}
                  {showDresscode ? (
                    <section className="bl-block bl-reveal is-right">
                      <div className="bl-section-head">
                        <span className="bl-kicker">Nuansa Busana</span>
                        <h3 className="bl-section-title">Dresscode</h3>
                        <BiruLavenderDividerSvg />
                      </div>
                      <div className="bl-dresscode-box">
                        <div className="bl-swatch-row">
                          {dresscodeSwatches.map((hex, idx) => (
                            <span
                              key={`${hex}-${idx}`}
                              className="bl-swatch-dot"
                              style={{ backgroundColor: hex }}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <p className="bl-dresscode-note">{dresscodeNote}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* HIBURAN ISLAMI */}
                  {showHiburan ? (
                    <section className="bl-block bl-reveal is-up">
                      <div className="bl-section-head">
                        <span className="bl-kicker">Pengiring Syukuran</span>
                        <h3 className="bl-section-title">Hiburan</h3>
                        <BiruLavenderDividerSvg />
                      </div>
                      <div className="bl-hiburan-box">
                        <span className="bl-hiburan-ico">
                          <BiruLavenderIconSvg name="sparkles" size={18} />
                        </span>
                        <p>{hiburan}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* CTA LANJUT KE SECTION 2 */}
                  <div className="bl-block bl-reveal is-up">
                    <button
                      type="button"
                      onClick={() => handleSwitchSection(2)}
                      className="bl-primary-btn"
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
                    <section className="bl-block bl-reveal is-up">
                      <div className="bl-section-head">
                        <span className="bl-kicker">Tamu Kehormatan &amp; Keluarga</span>
                        <h3 className="bl-section-title">Turut Mengundang</h3>
                        <BiruLavenderDividerSvg />
                      </div>
                      <div className="bl-turut-card">
                        <ul className="bl-turut-list">
                          {turutList.map((nama, idx) => (
                            <li key={idx} className="bl-turut-item">
                              <span className="bl-turut-ico">
                                <BiruLavenderIconSvg name="users" size={14} />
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
                    <section className="bl-block bl-reveal is-left">
                      <div className="bl-section-head">
                        <span className="bl-kicker">Tanda Kasih Digital</span>
                        <h3 className="bl-section-title">Amplop Digital</h3>
                        <BiruLavenderDividerSvg />
                      </div>
                      <p className="bl-gift-intro">
                        Doa restu dan kehadiran Bapak/Ibu/Saudara/i adalah anugerah terindah bagi
                        kami. Apabila berkenan memberikan tanda kasih secara digital, dapat melalui:
                      </p>

                      <div className="bl-acc-tabs" role="tablist" aria-label="Pilih rekening">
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
                            className={`bl-acc-tab${selectedAccIdx === idx ? " is-active" : ""}`}
                          >
                            {acc.label}
                          </button>
                        ))}
                      </div>

                      {activeAccount ? (
                        <div className="bl-acc-card">
                          <div className="bl-acc-head">
                            <span className="bl-acc-badge">{activeAccount.label}</span>
                            <span className="bl-acc-ico">
                              <BiruLavenderIconSvg name="gift" size={16} />
                            </span>
                          </div>
                          <div className="bl-acc-no">{activeAccount.no}</div>
                          <div className="bl-acc-name">a.n. {activeAccount.name}</div>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="bl-copy-btn"
                          >
                            <BiruLavenderIconSvg name={copiedAcc ? "check" : "copy"} size={14} />
                            <span>{copiedAcc ? "Nomor Tersalin!" : "Salin Nomor Rekening"}</span>
                          </button>
                        </div>
                      ) : null}
                    </section>
                  ) : null}

                  {/* KONFIRMASI KEHADIRAN & DOA RESTU (2 OPSI: HADIR / TIDAK HADIR) */}
                  <section className="bl-block bl-reveal is-right">
                    <div className="bl-section-head">
                      <span className="bl-kicker">R.S.V.P &amp; Doa Restu</span>
                      <h3 className="bl-section-title">Konfirmasi Kehadiran</h3>
                      <BiruLavenderDividerSvg />
                    </div>

                    <form onSubmit={handleRsvpSubmit} className="bl-rsvp-form">
                      <div className="bl-field">
                        <label htmlFor="bl-rsvp-nama" className="bl-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="bl-rsvp-nama"
                          type="text"
                          required
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          placeholder="Masukkan nama Anda"
                          className="bl-input"
                        />
                      </div>

                      <div className="bl-field">
                        <span className="bl-label">Konfirmasi Kehadiran</span>
                        <div className="bl-rsvp-toggle" role="radiogroup" aria-label="Status kehadiran">
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Hadir"}
                            onClick={() => setRsvpStatus("Hadir")}
                            className={`bl-rsvp-choice${rsvpStatus === "Hadir" ? " is-active" : ""}`}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Tidak Hadir"}
                            onClick={() => setRsvpStatus("Tidak Hadir")}
                            className={`bl-rsvp-choice${rsvpStatus === "Tidak Hadir" ? " is-active" : ""}`}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="bl-field">
                        <label htmlFor="bl-rsvp-ucapan" className="bl-label">
                          Ucapan &amp; Doa untuk Ananda
                        </label>
                        <textarea
                          id="bl-rsvp-ucapan"
                          rows={3}
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                          placeholder="Tulis doa terbaik agar ananda menjadi putra yang sholeh..."
                          className="bl-textarea"
                        />
                      </div>

                      <button type="submit" disabled={rsvpLoading} className="bl-primary-btn">
                        {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi & Doa"}
                      </button>

                      {rsvpMsg ? <p className="bl-rsvp-msg">{rsvpMsg}</p> : null}
                    </form>
                  </section>

                  {/* YANG BERBAHAGIA (ORANG TUA) */}
                  <section className="bl-block bl-reveal is-up">
                    <div className="bl-section-head">
                      <span className="bl-kicker">Keluarga Besar</span>
                      <h3 className="bl-section-title">Yang Berbahagia</h3>
                      <BiruLavenderDividerSvg />
                    </div>
                    <div className="bl-hosts-grid">
                      {hostsList.map((host, idx) => (
                        <div key={idx} className="bl-host-card">
                          <span className="bl-host-ico">
                            <BiruLavenderIconSvg name="heart" size={14} />
                          </span>
                          <h4 className="bl-host-name">{host.nama}</h4>
                          {host.keterangan ? (
                            <p className="bl-host-desc">{host.keterangan}</p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* GRAND CLOSING SUNLIT CONSERVATORY VISTA */}
                  <footer className="bl-closing-vista bl-reveal is-scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/biru-lavender/bl-conservatory-world.jpg"
                      alt=""
                      aria-hidden="true"
                      className="bl-closing-bg"
                    />
                    <div className="bl-closing-scrim" aria-hidden="true" />
                    <div className="bl-closing-content">
                      <span className="bl-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </span>
                      <h4 className="bl-closing-name">{namaAnak}</h4>
                      <p className="bl-closing-note">{footerText}</p>
                    </div>
                  </footer>
                </>
              )}
            </div>
          </div>

          {/* STICKY 2-SECTION NAVIGATION PILL (NO AUTO SCROLL BADGE) */}
          <nav className="bl-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection(1)}
              className={`bl-bottom-pill${effectiveSection === 1 ? " is-active" : ""}`}
            >
              <BiruLavenderIconSvg name="calendar" size={14} />
              <span>Detail Khitanan</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection(2)}
              className={`bl-bottom-pill${effectiveSection === 2 ? " is-active" : ""}`}
            >
              <BiruLavenderIconSvg name="gift" size={14} />
              <span>Tanda Kasih &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
