"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingOliveLantern } from "@/themes/shared/FallingOliveLantern";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, HostPerson, ThemeProps } from "@/themes/types";
import { OliveGroveGallery } from "./OliveGroveGallery";
import { OliveIconSvg, OliveLanternDividerSvg } from "./OliveOrnamentsSvg";
import { OliveSanctuaryOverlay } from "./OliveSanctuaryOverlay";
import "./olive-grove-lantern.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bsi", type: "bank", label: "BSI", no: "7189 4412 08", name: "Bpk. Ahmad Fauzan" },
  { id: "bca", type: "bank", label: "BCA", no: "5210 6639 41", name: "Ibu Fatimah Az-Zahra" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Bpk. Ahmad Fauzan" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#314434", "#6E7F5E", "#C49A4B", "#F6F1E6", "#8B9C79"];

const DEFAULT_RUNDOWN = [
  {
    time: "09.00",
    title: "Penyambutan Tamu, Pembacaan Ayat Suci & Shalawat",
    desc: "Penyambutan sanak saudara dan kerabat di pelataran taman disertai lantunan ayat suci Al-Qur'an.",
  },
  {
    time: "10.00",
    title: "Prosesi Walimatul Khitan & Doa Barakallahu Fiikum",
    desc: "Memohon keberkahan agar ananda tumbuh menjadi putra yang sholeh, taat beribadah, dan membawa manfaat.",
  },
  {
    time: "11.30",
    title: "Ramah Tamah, Gambus Syukuran & Foto Keluarga",
    desc: "Santap siang bersama keluarga besar serta sesi dokumentasi kenangan bersama ananda.",
  },
];

const DEFAULT_HOSTS: HostPerson[] = [
  {
    nama: "Bpk. Ahmad Fauzan",
    keterangan: "Bin Bpk. H. Abdullah Al-Ghifari, Alm. - Ibu Hj. Aminah\n(Menteng, Jakarta Pusat)",
  },
  {
    nama: "Ibu Fatimah Az-Zahra",
    keterangan: "Binti Bpk. H. Hasan Basri - Ibu Hj. Khadijah\n(Kebayoran Baru, Jakarta Selatan)",
  },
];

const DEFAULT_TURUT_MENGUNDANG = [
  "Keluarga Besar Bpk. H. Abdullah Al-Ghifari (Alm.) — Jakarta",
  "Keluarga Besar Bpk. H. Hasan Basri — Bandung",
  "KH. Muhammad Ridwan, Lc. — Pimpinan Majelis Ta'lim Al-Hidayah",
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

export default function OliveGroveLanternTheme({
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
  const namaAnak = (data?.nama_anak || "Ananda Zayd Al-Fauzan").trim();
  const namaOrangTua = (data?.nama_orang_tua || "Bpk. Ahmad Fauzan & Ibu Fatimah Az-Zahra").trim();
  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const tanggalSampul = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 09.00 WIB s/d Selesai");
  const lokasi = (
    data?.lokasi || "Paviliun Taman Zaitun Al-Hidayah, Menteng, Jakarta Pusat"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;
  const hiburan = (data?.hiburan || "Gambus Syukuran, Shalawat & Rebana Akustik").trim();
  const ayat = (
    data?.ayat ||
    "Ya Allah, berkahilah putra kami dalam ilmu dan imannya, jadikanlah ia anak yang sholeh, penyejuk hati orang tua, dan penerang bagi sesama."
  ).trim();
  const footerText = (
    dj.footer_text || "Jazakumullahu khairan katsiran atas doa restu dan kehadiran Bapak/Ibu/Saudara/i."
  ).trim();

  const coverPhotoUrl = (data?.foto_cover || "").trim();
  const childPhotoUrl = (data?.foto_acara || data?.foto_cover || "").trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Busana Muslim Rapi & Teduh — Hijau Zaitun, Sage, Kuningan Emas, atau Gading"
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Shalawat Taman Zaitun";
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

    const targets = Array.from(rootEl.querySelectorAll<HTMLElement>(".ogl-reveal"));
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
          slug: data?.slug || "olive-grove-lantern",
          nama: rsvpNama.trim(),
          hadir: rsvpStatus === "Hadir" ? "Hadir" : "Berhalangan",
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim RSVP");
      setRsvpMsg("Jazakumullahu khairan! Konfirmasi kehadiran & doa restu Anda telah tercatat.");
      setRsvpUcapan("");
    } catch {
      setRsvpMsg("Gagal mengirim ucapan. Silakan coba beberapa saat lagi.");
    } finally {
      setRsvpLoading(false);
    }
  };

  const gallerySectionBlock = showGallery ? (
    <div className="ogl-reveal is-up">
      <OliveGroveGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
    </div>
  ) : null;

  return (
    <div className={`theme-olive-grove-lantern${previewMode ? " is-preview" : ""}`}>
      {/* Preserved Olive Twilight Sanctuary Desktop Backdrops */}
      <div className="ogl-desktop-backdrop" aria-hidden="true" />

      {/* GPU-Composited Falling Olive Leaves, Lantern Glows & Islamic Stars */}
      <FallingOliveLantern />

      {/* Music Player mounted when opened or during Fanoos transition */}
      {showMusik && musikUrl && !previewMode && (effectiveIsOpen || openingActive) ? (
        <MusicPlayer
          src={musikUrl}
          title={musikJudul}
          startTime={musikStart}
          endTime={musikEnd}
        />
      ) : null}

      {/* Distinct ~2.75s Fanoos Lantern Approach & Mihrab Step-Through Overlay */}
      <OliveSanctuaryOverlay
        active={openingActive}
        childName={namaAnak}
        eventTitle={judulSampul}
        onReveal={handleOverlayReveal}
        onComplete={handleOverlayComplete}
      />

      {/* ==================== SECTION 1: 1-SCREEN SCALLOPED MIHRAB & FANOOS PORTAL COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`ogl-cover${openingActive ? " is-launching" : ""}`}
          aria-label="Sampul Undangan Olive Grove & Lantern"
        >
          <div className="ogl-portal-stage">
            {/* Layer 1: Living Twilight Olive Grove Sanctuary World behind Scalloped Mihrab */}
            <div className="ogl-portal-world-mask" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/olive-grove-lantern/ogl-courtyard-world.jpg"
                alt=""
                className="ogl-portal-world-img"
              />
              <div className="ogl-portal-world-glaze" />
            </div>

            {/* Layer 2: Sculpted Limestone Scalloped Mihrab Portal Arch with Olive Branches */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/olive-grove-lantern/ogl-mihrab-portal.png"
              alt=""
              aria-hidden="true"
              className="ogl-portal-mihrab-img"
            />

            {/* Layer 3: Swinging Pierced-Brass Fanoos Lantern at Mihrab Arch Apex */}
            <div className="ogl-portal-fanoos-wrap" aria-hidden="true">
              <div className="ogl-portal-fanoos-halo" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/olive-grove-lantern/ogl-hanging-fanoos.png"
                alt=""
                className="ogl-portal-fanoos-img"
              />
            </div>

            {/* Layer 4: Foreground Left Olive Tree & Right Glowing Floor Fanoos Pair */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/olive-grove-lantern/ogl-olive-tree-left.png"
              alt=""
              aria-hidden="true"
              className="ogl-portal-prop is-left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/olive-grove-lantern/ogl-lanterns-right.png"
              alt=""
              aria-hidden="true"
              className="ogl-portal-prop is-right"
            />

            {/* Layer 5: Floating Deep Olive & Brushed Brass Sanctuary Blessing Card */}
            <div className="ogl-cover-card">
              {coverPhotoUrl ? (
                <div className="ogl-cover-cameo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={coverPhotoUrl} alt={namaAnak} className="ogl-cover-cameo-img" />
                </div>
              ) : (
                <span className="ogl-cover-bismillah" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </span>
              )}

              <span className="ogl-cover-badge">{judulSampul}</span>
              <h1 className="ogl-cover-name">{namaAnak}</h1>
              <p className="ogl-cover-date">
                {tanggalSampul}
                <span> · </span>
                {jamAcara.replace(/ s\/d Selesai/i, "")}
              </p>

              <div className="ogl-cover-guest">
                <span className="ogl-cover-guest-lbl">Kepada Yth.</span>
                <strong className="ogl-cover-guest-val">{guestName}</strong>
              </div>

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="ogl-open-btn"
              >
                <span>Buka Undangan</span>
                <span className="ogl-open-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* ==================== OPENED STAGE: SEAMLESS DEEP OLIVE SANCTUARY & BRASS FOLIO ==================== */
        <main ref={stageRef} className="ogl-main-stage">
          <div className="ogl-folio-column">
            {/* Top Living Twilight Olive Grove Hero Banner */}
            <header className="ogl-hero-banner">
              <div className="ogl-hero-world-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/olive-grove-lantern/ogl-courtyard-world.jpg"
                  alt=""
                  aria-hidden="true"
                  className="ogl-hero-world-img"
                />
                <div className="ogl-hero-scrim" aria-hidden="true" />

                {/* Swinging Pierced-Brass Fanoos hanging at top of Hero */}
                <div className="ogl-hero-fanoos-wrap" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/olive-grove-lantern/ogl-hanging-fanoos.png"
                    alt=""
                    className="ogl-hero-fanoos-img"
                  />
                </div>

                <div className="ogl-hero-copy">
                  <span className="ogl-hero-badge">{judulSampul}</span>
                  <h1 className="ogl-hero-name">{namaAnak}</h1>
                  <p className="ogl-hero-date">{tanggalSampul}</p>
                </div>
              </div>

              {/* Seamless Travertine, Olive Raw Silk & Olive-Wood Tasbih Ledge */}
              <div className="ogl-ledge-strip" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/olive-grove-lantern/ogl-olive-ledge.jpg"
                  alt=""
                  className="ogl-ledge-img"
                />
                <div className="ogl-ledge-fade" />
              </div>
            </header>

            {/* Continuous Seamless Deep Olive Sanctuary & Warm Brass Folio Body */}
            <div key={`ogl-sec-${effectiveSection}`} className="ogl-folio-body">
              {effectiveSection === 1 ? (
                /* ==================== SECTION 1: DETAIL KHITANAN ==================== */
                <>
                  {/* PROFIL PUTRA KHITAN & DOA PEMBUKA */}
                  <section className="ogl-block ogl-profile-block ogl-reveal is-up">
                    <p className="ogl-salam-ar" lang="ar">
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </p>
                    <p className="ogl-salam-latin">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                    <p className="ogl-intro-text">
                      Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i
                      untuk menghadiri tasyakuran Walimatul Khitan putra tercinta kami:
                    </p>

                    {childPhotoUrl ? (
                      <div className="ogl-child-arch-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={childPhotoUrl} alt={namaAnak} className="ogl-child-arch-img" />
                      </div>
                    ) : null}

                    <h2 className="ogl-child-name">{namaAnak}</h2>
                    <OliveLanternDividerSvg />
                    <p className="ogl-child-parents">
                      Putra Tercinta dari
                      <strong>{namaOrangTua}</strong>
                    </p>

                    <blockquote className="ogl-doa-quote">
                      <span className="ogl-doa-ico">
                        <OliveIconSvg name="book" size={16} />
                      </span>
                      <p>&ldquo;{ayat}&rdquo;</p>
                    </blockquote>
                  </section>

                  {/* KARTU KEHORMATAN BARAKALLAHU FIIKUM */}
                  <section className="ogl-block ogl-reveal is-scale">
                    <div className="ogl-blessing-pass">
                      <div className="ogl-blessing-head">
                        <span className="ogl-blessing-pill">BARAKALLAHU FIIKUM</span>
                        <span className="ogl-blessing-ar" lang="ar">
                          بَارَكَ اللَّهُ فِيكُمْ
                        </span>
                      </div>
                      <div className="ogl-blessing-guest">
                        <span className="ogl-blessing-lbl">Kepada Yth. Tamu Kehormatan</span>
                        <strong>{guestName}</strong>
                      </div>
                      <p className="ogl-blessing-sub">
                        Kehadiran dan doa restu Bapak/Ibu/Saudara/i menjadi keberkahan dan
                        kebahagiaan terdalam bagi kami sekeluarga.
                      </p>
                    </div>
                  </section>

                  {/* HITUNG MUNDUR, KALENDER & LOKASI */}
                  <section className="ogl-block ogl-reveal is-up">
                    <div className="ogl-section-head">
                      <span className="ogl-kicker">Save The Blessed Day</span>
                      <h2 className="ogl-section-title">Waktu &amp; Lokasi</h2>
                      <OliveLanternDividerSvg />
                    </div>

                    {showCountdown ? (
                      <div className="ogl-countdown-grid" aria-label="Hitung mundur acara">
                        <div className="ogl-count-box">
                          <span className="ogl-count-val">{countdown.days}</span>
                          <span className="ogl-count-lbl">Hari</span>
                        </div>
                        <div className="ogl-count-box">
                          <span className="ogl-count-val">{countdown.hours}</span>
                          <span className="ogl-count-lbl">Jam</span>
                        </div>
                        <div className="ogl-count-box">
                          <span className="ogl-count-val">{countdown.mins}</span>
                          <span className="ogl-count-lbl">Menit</span>
                        </div>
                        <div className="ogl-count-box">
                          <span className="ogl-count-val">{countdown.secs}</span>
                          <span className="ogl-count-lbl">Detik</span>
                        </div>
                      </div>
                    ) : null}

                    <div className="ogl-event-card">
                      <div className="ogl-cal-head">{calendar.monthYear}</div>
                      <div className="ogl-cal-grid" aria-hidden="true">
                        {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((dow) => (
                          <span key={dow} className="ogl-cal-dow">
                            {dow}
                          </span>
                        ))}
                        {calendar.cells.map((day, idx) => (
                          <span
                            key={idx}
                            className={`ogl-cal-day${day === calendar.highlightDay ? " is-active" : ""}`}
                          >
                            {day ?? ""}
                          </span>
                        ))}
                      </div>

                      <div className="ogl-detail-list">
                        <div className="ogl-detail-row">
                          <span className="ogl-detail-ico">
                            <OliveIconSvg name="calendar" size={15} />
                          </span>
                          <strong>{tanggalSampul}</strong>
                        </div>
                        <div className="ogl-detail-row">
                          <span className="ogl-detail-ico">
                            <OliveIconSvg name="clock" size={15} />
                          </span>
                          <span>{jamAcara}</span>
                        </div>
                        <div className="ogl-detail-row">
                          <span className="ogl-detail-ico">
                            <OliveIconSvg name="pin" size={15} />
                          </span>
                          <span>{lokasi}</span>
                        </div>
                      </div>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ogl-maps-btn"
                      >
                        <span>Petunjuk Arah Google Maps</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </section>

                  {/* PANGGUNG JAMUAN TAMAN ZAITUN SHOWCASE */}
                  <section className="ogl-block ogl-reveal is-scale">
                    <div className="ogl-stage-card">
                      <div className="ogl-stage-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/olive-grove-lantern/ogl-banquet-stage.jpg"
                          alt="Panggung Walimatul Khitan Taman Zaitun"
                          loading="lazy"
                        />
                        <div className="ogl-stage-scrim" />
                        <span className="ogl-stage-tag">MAJLIS TAMAN ZAITUN</span>
                      </div>
                      <div className="ogl-stage-copy">
                        <h4>Jamuan Taman Zaitun &amp; Silaturahmi</h4>
                        <p>
                          Ketenangan di bawah naungan pepohonan zaitun dan hangatnya cahaya lentera
                          Fanoos menemani doa syukur bersama keluarga tercinta.
                        </p>
                      </div>
                    </div>
                  </section>

                  {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* RUNDOWN ACARA */}
                  {showRundown ? (
                    <section className="ogl-block ogl-reveal is-left">
                      <div className="ogl-section-head">
                        <span className="ogl-kicker">Rangkaian Acara</span>
                        <h2 className="ogl-section-title">Susunan Acara</h2>
                        <OliveLanternDividerSvg />
                      </div>
                      <div className="ogl-rundown-list">
                        {rundownItems.map((item, idx) => (
                          <div key={idx} className="ogl-rundown-item">
                            {item.time ? (
                              <span className="ogl-rundown-time">{item.time} WIB</span>
                            ) : null}
                            <h4 className="ogl-rundown-title">{item.title}</h4>
                            {item.desc ? <p className="ogl-rundown-desc">{item.desc}</p> : null}
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* DRESSCODE */}
                  {showDresscode ? (
                    <section className="ogl-block ogl-reveal is-right">
                      <div className="ogl-section-head">
                        <span className="ogl-kicker">Nuansa Busana</span>
                        <h2 className="ogl-section-title">Dresscode</h2>
                        <OliveLanternDividerSvg />
                      </div>
                      <div className="ogl-dresscode-box">
                        <div className="ogl-swatch-row">
                          {dresscodeSwatches.map((hex, idx) => (
                            <span
                              key={`${hex}-${idx}`}
                              className="ogl-swatch-dot"
                              style={{ backgroundColor: hex }}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <p className="ogl-dresscode-note">{dresscodeNote}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* HIBURAN */}
                  {showHiburan ? (
                    <section className="ogl-block ogl-reveal is-up">
                      <div className="ogl-section-head">
                        <span className="ogl-kicker">Pengiring Syukuran</span>
                        <h2 className="ogl-section-title">Hiburan</h2>
                        <OliveLanternDividerSvg />
                      </div>
                      <div className="ogl-hiburan-box">
                        <span className="ogl-hiburan-ico">
                          <OliveIconSvg name="sparkles" size={18} />
                        </span>
                        <p>{hiburan}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* CTA LANJUT KE SECTION 2 */}
                  <div className="ogl-block ogl-reveal is-up">
                    <button
                      type="button"
                      onClick={() => handleSwitchSection(2)}
                      className="ogl-primary-btn"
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
                    <section className="ogl-block ogl-reveal is-up">
                      <div className="ogl-section-head">
                        <span className="ogl-kicker">Tamu Kehormatan &amp; Keluarga</span>
                        <h2 className="ogl-section-title">Turut Mengundang</h2>
                        <OliveLanternDividerSvg />
                      </div>
                      <div className="ogl-turut-card">
                        <ul className="ogl-turut-list">
                          {turutList.map((nama, idx) => (
                            <li key={idx} className="ogl-turut-item">
                              <span className="ogl-turut-ico">
                                <OliveIconSvg name="users" size={14} />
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
                    <section className="ogl-block ogl-reveal is-left">
                      <div className="ogl-section-head">
                        <span className="ogl-kicker">Tanda Kasih Digital</span>
                        <h2 className="ogl-section-title">Amplop Digital</h2>
                        <OliveLanternDividerSvg />
                      </div>
                      <p className="ogl-gift-intro">
                        Doa restu dan kehadiran Bapak/Ibu/Saudara/i merupakan hadiah terindah bagi
                        putra kami. Bila berkenan mengirimkan tanda kasih secara digital, dapat
                        melalui rekening berikut:
                      </p>

                      <div className="ogl-acc-tabs" role="tablist" aria-label="Pilih rekening">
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
                            className={`ogl-acc-tab${selectedAccIdx === idx ? " is-active" : ""}`}
                          >
                            {acc.label}
                          </button>
                        ))}
                      </div>

                      {activeAccount ? (
                        <div className="ogl-acc-card">
                          <div className="ogl-acc-head">
                            <span className="ogl-acc-badge">{activeAccount.label}</span>
                            <span className="ogl-acc-ico">
                              <OliveIconSvg name="gift" size={16} />
                            </span>
                          </div>
                          <div className="ogl-acc-no">{activeAccount.no}</div>
                          <div className="ogl-acc-name">a.n. {activeAccount.name}</div>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="ogl-copy-btn"
                          >
                            <OliveIconSvg name={copiedAcc ? "check" : "copy"} size={14} />
                            <span>{copiedAcc ? "Nomor Tersalin!" : "Salin Nomor Rekening"}</span>
                          </button>
                        </div>
                      ) : null}
                    </section>
                  ) : null}

                  {/* KONFIRMASI KEHADIRAN & DOA RESTU (2 OPSI: HADIR / TIDAK HADIR) */}
                  <section className="ogl-block ogl-reveal is-right">
                    <div className="ogl-section-head">
                      <span className="ogl-kicker">R.S.V.P &amp; Doa Restu</span>
                      <h2 className="ogl-section-title">Konfirmasi Kehadiran</h2>
                      <OliveLanternDividerSvg />
                    </div>

                    <form onSubmit={handleRsvpSubmit} className="ogl-rsvp-form">
                      <div className="ogl-field">
                        <label htmlFor="ogl-rsvp-nama" className="ogl-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="ogl-rsvp-nama"
                          type="text"
                          required
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          placeholder="Masukkan nama Anda"
                          className="ogl-input"
                        />
                      </div>

                      <div className="ogl-field">
                        <span className="ogl-label">Konfirmasi Kehadiran</span>
                        <div className="ogl-rsvp-toggle" role="radiogroup" aria-label="Status kehadiran">
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Hadir"}
                            onClick={() => setRsvpStatus("Hadir")}
                            className={`ogl-rsvp-choice${rsvpStatus === "Hadir" ? " is-active" : ""}`}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Tidak Hadir"}
                            onClick={() => setRsvpStatus("Tidak Hadir")}
                            className={`ogl-rsvp-choice${rsvpStatus === "Tidak Hadir" ? " is-active" : ""}`}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="ogl-field">
                        <label htmlFor="ogl-rsvp-ucapan" className="ogl-label">
                          Ucapan &amp; Doa untuk Ananda
                        </label>
                        <textarea
                          id="ogl-rsvp-ucapan"
                          rows={3}
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                          placeholder="Tulis doa terbaik untuk ananda..."
                          className="ogl-textarea"
                        />
                      </div>

                      <button type="submit" disabled={rsvpLoading} className="ogl-primary-btn">
                        {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi & Doa"}
                      </button>

                      {rsvpMsg ? <p className="ogl-rsvp-msg">{rsvpMsg}</p> : null}
                    </form>
                  </section>

                  {/* YANG BERBAHAGIA (ORANG TUA) */}
                  <section className="ogl-block ogl-reveal is-up">
                    <div className="ogl-section-head">
                      <span className="ogl-kicker">Keluarga Besar</span>
                      <h2 className="ogl-section-title">Yang Berbahagia</h2>
                      <OliveLanternDividerSvg />
                    </div>
                    <div className="ogl-hosts-grid">
                      {hostsList.map((host, idx) => (
                        <div key={idx} className="ogl-host-card">
                          <span className="ogl-host-ico">
                            <OliveIconSvg name="heart" size={14} />
                          </span>
                          <h4 className="ogl-host-name">{host.nama}</h4>
                          {host.keterangan ? (
                            <p className="ogl-host-desc">{host.keterangan}</p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* GRAND CLOSING TWILIGHT OLIVE SANCTUARY VISTA */}
                  <footer className="ogl-closing-vista ogl-reveal is-scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/olive-grove-lantern/ogl-courtyard-world.jpg"
                      alt=""
                      aria-hidden="true"
                      className="ogl-closing-bg"
                    />
                    <div className="ogl-closing-scrim" aria-hidden="true" />
                    <div className="ogl-closing-content">
                      <span className="ogl-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </span>
                      <h4 className="ogl-closing-name">{namaAnak}</h4>
                      <p className="ogl-closing-note">{footerText}</p>
                    </div>
                  </footer>
                </>
              )}
            </div>
          </div>

          {/* STICKY 2-SECTION NAVIGATION PILL (NO AUTO SCROLL BADGE) */}
          <nav className="ogl-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection(1)}
              className={`ogl-bottom-pill${effectiveSection === 1 ? " is-active" : ""}`}
            >
              <OliveIconSvg name="flame" size={14} />
              <span>Detail Khitanan</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection(2)}
              className={`ogl-bottom-pill${effectiveSection === 2 ? " is-active" : ""}`}
            >
              <OliveIconSvg name="gift" size={14} />
              <span>Tanda Kasih &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
