"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingGentlemensHeritage } from "@/themes/shared/FallingGentlemensHeritage";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { EmeraldVaultOverlay } from "./EmeraldVaultOverlay";
import {
  extractHeritageMonogram,
  HeritageCompassRuleSvg,
  HeritageCrestMedallion,
  HeritageIconSvg,
} from "./GentlemensCrestSvg";
import { GentlemensHeritageGallery } from "./GentlemensHeritageGallery";
import "./gentlemens-heritage.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Rafael Aditya" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Rafael Aditya" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Rafael Aditya" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1B2A25", "#222426", "#B8764C", "#EFE6D5", "#3D5148"];

const DEFAULT_RUNDOWN = [
  {
    time: "18.30",
    title: "Arrival, Mocktail & Rooftop Photobooth",
    desc: "Penyambutan teman & sahabat, welcome mocktail segar, dan sesi foto bersama di teras kaca.",
  },
  {
    time: "19.30",
    title: "17th Milestone Speech & Birthday Candle",
    desc: "Ucapan syukur memasuki usia baru, doa bersama keluarga & sahabat, serta tiup lilin.",
  },
  {
    time: "20.30",
    title: "Rooftop Dinner & Live Acoustic Session",
    desc: "Santap malam hangat diiringi live acoustic band dan hangout santai hingga selesai.",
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
    const parsed = new Date(`${clean}T18:30:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T18:30:00+07:00");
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

export default function GentlemensHeritageTheme({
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
    "Sahabat Terbaik";

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [openingActive, setOpeningActive] = useState(false);
  const [activeSection, setActiveSection] = useState<1 | 2>(previewSection === 3 ? 2 : 1);
  const [burstKey, setBurstKey] = useState(0);

  const [selectedAccIdx, setSelectedAccIdx] = useState(0);
  const [copiedAcc, setCopiedAcc] = useState(false);

  const [rsvpNama, setRsvpNama] = useState(
    guestName !== "Sahabat Terbaik" ? guestName : ""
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

  // Sync previewSection from Admin / Preview controls without synchronous setState in effect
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
  const showTurutMengundang = isOn("turut_mengundang", true);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "ulangtahun") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "editorial" || dj.layout_id === "galeri"
      ? dj.layout_id
      : "galeri";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Content fields tailored for Young Gentleman / Remaja Pria (17th Milestone)
  const judulSampul = (dj.judul_sampul || "THE SEVENTEENTH CHAPTER").trim();
  const celebrantName = (data?.nama_anak || "RAFAEL ADITYA").trim();
  const labelAcara = (dj.label_acara || "17TH BIRTHDAY").replace(/:$/, "").trim();
  const parentName = (data?.nama_orang_tua || "Bpk. Hendra Aditya & Ibu Nadia Kusuma").trim();
  const sekeluargaText = (dj.sekeluarga || "Dengan penuh rasa syukur,").trim();
  const ayatOrGreeting =
    data?.ayat?.trim() ||
    "Sebuah kebahagiaan besar apabila teman-teman dan sahabat berkenan hadir merayakan langkah baru di usia ke-17 — malam penuh cerita, tawa, musik akustik, dan kenangan terbaik bersama.";
  const footerText = (
    dj.footer_text || "Terima kasih atas doa terbaik dan kehangatan kehadiran teman-teman semua."
  ).trim();

  // Dynamic monogram shield ([INITIAL] / [AGE]) extracted automatically from celebrantName & labelAcara
  const { initial: monogramInitial, age: monogramAge } = extractHeritageMonogram(
    celebrantName,
    labelAcara
  );

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const tanggalSampul = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 18.30 WIB");
  const lokasiAcara = (
    data?.lokasi || "The Emerald Glasshouse Rooftop, Jakarta Selatan"
  ).trim();
  const mapsUrl = (data?.maps_url || "").trim();
  const hiburanText = (
    data?.hiburan || "Live Acoustic Band, Signature Mocktail Bar & Rooftop 360° Photobooth"
  ).trim();

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note ||
    "Smart Dapper & Clean Street-Tailored — Deep Hunter Green, Charcoal, Copper, atau Ivory"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];
  const coverPhotoUrl = (data?.foto_cover || "").trim();
  const profilePhotoUrl = (data?.foto_acara || data?.foto_cover || "").trim();
  const turutList =
    Array.isArray(data?.turut_mengundang) && data.turut_mengundang.some((s) => Boolean(s && s.trim()))
      ? data.turut_mengundang.filter((s) => Boolean(s && s.trim()))
      : [
          "Keluarga Besar Aditya & Kusuma",
          "Sahabat SMA Kelas XII & Tim Basket",
          "Pengurus OSIS & Komunitas Musik",
        ];

  const accounts =
    Array.isArray(data?.rekening) && data.rekening.length > 0
      ? data.rekening
      : DEFAULT_ACCOUNTS.map((acc) => ({ ...acc, name: celebrantName }));

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Midnight Emerald Acoustic";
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

    const targets = Array.from(rootEl.querySelectorAll<HTMLElement>(".gh-reveal"));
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
    setBurstKey((k) => k + 1);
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
      // Ignore clipboard failure in restricted contexts
    }
  };

  const handleRsvpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpNama.trim() || rsvpLoading) return;
    if (previewMode) {
      setRsvpMsg("Pratinjau: Konfirmasi kehadiran & ucapan Anda berhasil dicatat!");
      return;
    }
    setRsvpLoading(true);
    setRsvpMsg(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data?.slug || "gentlemens-heritage",
          nama: rsvpNama.trim(),
          hadir: rsvpStatus === "Hadir" ? "Hadir" : "Berhalangan",
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim RSVP");
      setRsvpMsg("Terima kasih! Konfirmasi kehadiran & ucapan Anda sudah tercatat.");
      setRsvpUcapan("");
    } catch {
      setRsvpMsg("Gagal mengirim ucapan. Silakan coba beberapa saat lagi.");
    } finally {
      setRsvpLoading(false);
    }
  };

  const gallerySectionBlock = showGallery ? (
    <section className="gh-block gh-reveal is-up">
      <GentlemensHeritageGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
    </section>
  ) : null;

  return (
    <div className={`theme-gentlemens-heritage${previewMode ? " is-preview" : ""}`}>
      {/* Preserved Studio Desktop & Portrait Backdrops */}
      <div className="gh-desktop-backdrop" aria-hidden="true" />

      {/* GPU-Composited Falling Copper Oak Leaves & Amber Embers */}
      <FallingGentlemensHeritage
        count={previewMode ? 10 : 18}
        contained={previewMode}
        burstKey={burstKey}
      />

      {/* Audio Player mounted seamlessly when opened or during opening transition */}
      {showMusik && musikUrl && !previewMode && (effectiveIsOpen || openingActive) ? (
        <MusicPlayer
          src={musikUrl}
          title={musikJudul}
          startTime={musikStart}
          endTime={musikEnd}
        />
      ) : null}

      {/* Distinct ~2.65s Chronograph Crest Unlock & Emerald Rooftop Zoom Overlay */}
      <EmeraldVaultOverlay
        active={openingActive}
        celebrantName={celebrantName}
        occasionLabel={labelAcara}
        initial={monogramInitial}
        age={monogramAge}
        onReveal={handleOverlayReveal}
        onComplete={handleOverlayComplete}
      />

      {/* ==================== SECTION 1: 1-SCREEN CHAMFERED EMERALD-COPPER YOUNG GENTLEMAN COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`gh-cover${openingActive ? " is-launching" : ""}`}
          aria-label="Sampul Undangan Gentlemen's Heritage"
        >
          <div className="gh-cover-stage">
            {/* Diagonal Top-Left Copper Oak, Eucalyptus & Hunter Grosgrain Ribbon */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/gentlemens-heritage/gh-foliage-corner-tl.png"
              alt=""
              aria-hidden="true"
              className="gh-cover-foliage is-tl"
            />

            {/* Diagonal Bottom-Right Copper Oak, Pine Needles & Velvet Ribbon */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/gentlemens-heritage/gh-foliage-corner-br.png"
              alt=""
              aria-hidden="true"
              className="gh-cover-foliage is-br"
            />

            {/* Distinct Chamfered Octagonal Emerald-Copper Architectural Frame */}
            <div className="gh-bevel-shell">
              <div className="gh-bevel-window">
                {/* Living Twilight Rooftop Glasshouse World */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gentlemens-heritage/gh-rooftop-world.jpg"
                  alt=""
                  aria-hidden="true"
                  className="gh-cover-world-img"
                />
                <div className="gh-cover-world-scrim" aria-hidden="true" />

                {/* Floating Dark Emerald & Burnished Copper Editorial Pane */}
                <div className="gh-cover-pane">
                  <div className="gh-cover-pane-inner">
                    {coverPhotoUrl ? (
                      <div className="gh-cover-portrait-wrap">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={coverPhotoUrl}
                          alt={celebrantName}
                          className="gh-cover-portrait-img"
                        />
                        <span className="gh-cover-mono-chip">
                          {monogramInitial} · {monogramAge}
                        </span>
                      </div>
                    ) : (
                      <HeritageCrestMedallion
                        initial={monogramInitial}
                        age={monogramAge}
                        size={96}
                        className="gh-cover-crest"
                      />
                    )}

                    <span className="gh-cover-kicker">{judulSampul}</span>
                    <h1 className="gh-cover-name">{celebrantName}</h1>
                    <p className="gh-cover-occasion">{labelAcara}</p>

                    <div className="gh-cover-date-pill">
                      <span>{tanggalSampul}</span>
                      <span className="gh-dot" aria-hidden="true">
                        •
                      </span>
                      <span>{jamAcara}</span>
                    </div>

                    <div className="gh-cover-guest-box">
                      <span className="gh-cover-guest-lbl">Kepada Yth.</span>
                      <span className="gh-cover-guest-val">{guestName}</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenInvitation}
                      className="gh-open-btn"
                    >
                      <span>Buka Undangan</span>
                      <span className="gh-open-arrow" aria-hidden="true">
                        →
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* ==================== OPENED STAGE: SEAMLESS DEEP HUNTER GREEN & COPPER FOLIO ==================== */
        <main ref={stageRef} className="gh-main-stage">
          <div className="gh-folio-column">
            {/* Top Living Rooftop Glasshouse Hero Banner */}
            <header className="gh-hero-banner">
              <div className="gh-hero-world-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gentlemens-heritage/gh-rooftop-world.jpg"
                  alt=""
                  aria-hidden="true"
                  className="gh-hero-world-img"
                />
                <div className="gh-hero-gradient" aria-hidden="true" />

                {/* Diagonal foliage accents framing the hero */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gentlemens-heritage/gh-foliage-corner-tl.png"
                  alt=""
                  aria-hidden="true"
                  className="gh-hero-foliage is-tl"
                />

                <div className="gh-hero-overlay-copy">
                  <HeritageCrestMedallion
                    initial={monogramInitial}
                    age={monogramAge}
                    size={88}
                    className="gh-hero-crest"
                  />
                  <span className="gh-hero-kicker">{judulSampul}</span>
                  <h1 className="gh-hero-name">{celebrantName}</h1>
                  <p className="gh-hero-occasion">{labelAcara}</p>
                </div>
              </div>

              {/* Seamless Decorative Slate & Pocket Compass Ledge Strip */}
              <div className="gh-ledge-strip" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gentlemens-heritage/gh-slate-ledge.jpg"
                  alt=""
                  className="gh-ledge-img"
                />
                <div className="gh-ledge-fade" />
              </div>
            </header>

            {/* Continuous Seamless Hunter-Green Cotton Folio Body */}
            <div
              key={`gh-sec-${effectiveSection}`}
              className="gh-folio-body"
            >
              {effectiveSection === 1 ? (
                /* ==================== SECTION 1: DETAIL PESTA ==================== */
                <>
                  {/* PROFIL UTAMA */}
                  {showProfilUtama ? (
                    <section className="gh-block gh-profile-block gh-reveal is-up">
                      {profilePhotoUrl ? (
                        <div className="gh-profile-photo-frame">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={profilePhotoUrl}
                            alt={celebrantName}
                            className="gh-profile-photo"
                          />
                        </div>
                      ) : null}

                      <span className="gh-kicker">Celebrating The Milestone</span>
                      <h2 className="gh-display-name">{celebrantName}</h2>
                      <p className="gh-display-sub">{labelAcara}</p>
                      <HeritageCompassRuleSvg />

                      <p className="gh-parent-line">
                        {sekeluargaText}
                        <strong>{parentName}</strong>
                      </p>

                      <blockquote className="gh-quote-text">{ayatOrGreeting}</blockquote>
                    </section>
                  ) : null}

                  {/* PERSONAL VIP ROOFTOP ACCESS PASS (Young Gentleman Club Pass) */}
                  <section className="gh-block gh-reveal is-scale">
                    <div className="gh-vip-pass">
                      <div className="gh-vip-pass-top">
                        <div className="gh-vip-pass-brand">
                          <span className="gh-vip-badge">VIP ACCESS PASS</span>
                          <span className="gh-vip-mono">
                            {monogramInitial} / {monogramAge}
                          </span>
                        </div>
                        <div className="gh-vip-guest-row">
                          <span className="gh-vip-lbl">GUEST OF HONOR</span>
                          <strong className="gh-vip-guest">{guestName}</strong>
                        </div>
                      </div>
                      <div className="gh-vip-perf" aria-hidden="true">
                        <span className="gh-vip-notch is-l" />
                        <span className="gh-vip-dash" />
                        <span className="gh-vip-notch is-r" />
                      </div>
                      <div className="gh-vip-pass-meta">
                        <div>
                          <span className="gh-vip-lbl">DATE</span>
                          <strong>{tanggalSampul}</strong>
                        </div>
                        <div>
                          <span className="gh-vip-lbl">TIME</span>
                          <strong>{jamAcara}</strong>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* WAKTU, COUNTDOWN & LOKASI */}
                  <section className="gh-block gh-reveal is-up">
                    <div className="gh-section-head">
                      <span className="gh-kicker">Save The Evening</span>
                      <h3 className="gh-section-title">Waktu &amp; Lokasi</h3>
                      <HeritageCompassRuleSvg />
                    </div>

                    {showCountdown ? (
                      <div className="gh-countdown-grid" aria-label="Hitung mundur acara">
                        <div className="gh-count-box">
                          <span className="gh-count-val">{countdown.days}</span>
                          <span className="gh-count-lbl">Hari</span>
                        </div>
                        <div className="gh-count-box">
                          <span className="gh-count-val">{countdown.hours}</span>
                          <span className="gh-count-lbl">Jam</span>
                        </div>
                        <div className="gh-count-box">
                          <span className="gh-count-val">{countdown.mins}</span>
                          <span className="gh-count-lbl">Menit</span>
                        </div>
                        <div className="gh-count-box">
                          <span className="gh-count-val">{countdown.secs}</span>
                          <span className="gh-count-lbl">Detik</span>
                        </div>
                      </div>
                    ) : null}

                    <div className="gh-event-card">
                      <div className="gh-cal-head">{calendar.monthYear}</div>
                      <div className="gh-cal-grid" aria-hidden="true">
                        {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((dow) => (
                          <span key={dow} className="gh-cal-dow">
                            {dow}
                          </span>
                        ))}
                        {calendar.cells.map((day, idx) => (
                          <span
                            key={idx}
                            className={`gh-cal-day${day === calendar.highlightDay ? " is-active" : ""}`}
                          >
                            {day ?? ""}
                          </span>
                        ))}
                      </div>

                      <div className="gh-detail-list">
                        <div className="gh-detail-item">
                          <span className="gh-detail-ico">
                            <HeritageIconSvg name="calendar" size={15} />
                          </span>
                          <strong>{tanggalSampul}</strong>
                        </div>
                        <div className="gh-detail-item">
                          <span className="gh-detail-ico">
                            <HeritageIconSvg name="clock" size={15} />
                          </span>
                          <span>{jamAcara}</span>
                        </div>
                        <div className="gh-detail-item">
                          <span className="gh-detail-ico">
                            <HeritageIconSvg name="pin" size={15} />
                          </span>
                          <span>{lokasiAcara}</span>
                        </div>
                      </div>

                      {mapsUrl ? (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="gh-maps-btn"
                        >
                          <span>Buka Google Maps</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : null}
                    </div>
                  </section>

                  {/* ROOFTOP CELEBRATION HALL SHOWCASE */}
                  <section className="gh-block gh-reveal is-scale">
                    <div className="gh-hall-card">
                      <div className="gh-hall-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/gentlemens-heritage/gh-rooftop-hall.jpg"
                          alt="Suasana Rooftop Dinner & Kue Ulang Tahun"
                          loading="lazy"
                        />
                        <div className="gh-hall-scrim" />
                        <span className="gh-hall-tag">EMERALD ROOFTOP TABLE</span>
                      </div>
                      <div className="gh-hall-copy">
                        <h4>Malam Perayaan &amp; Jamuan Hangat</h4>
                        <p>
                          Suasana makan malam di bawah cahaya lampu Edison, ditemani musik akustik
                          dan obrolan santai bersama sahabat terdekat.
                        </p>
                      </div>
                    </div>
                  </section>

                  {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* RUNDOWN ACARA */}
                  {showRundown ? (
                    <section className="gh-block gh-reveal is-left">
                      <div className="gh-section-head">
                        <span className="gh-kicker">Evening Programme</span>
                        <h3 className="gh-section-title">Rundown Acara</h3>
                        <HeritageCompassRuleSvg />
                      </div>

                      <div className="gh-rundown-list">
                        {rundownItems.map((item, idx) => (
                          <div key={idx} className="gh-rundown-item">
                            {item.time ? (
                              <span className="gh-rundown-time">{item.time}</span>
                            ) : null}
                            <h4 className="gh-rundown-title">{item.title}</h4>
                            {item.desc ? <p className="gh-rundown-desc">{item.desc}</p> : null}
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* DRESSCODE PALETTE */}
                  {showDresscode ? (
                    <section className="gh-block gh-reveal is-right">
                      <div className="gh-section-head">
                        <span className="gh-kicker">Attire Guide</span>
                        <h3 className="gh-section-title">Dresscode</h3>
                        <HeritageCompassRuleSvg />
                      </div>

                      <div className="gh-dresscode-box">
                        <div className="gh-swatch-row">
                          {dresscodeSwatches.map((hex, idx) => (
                            <span
                              key={`${hex}-${idx}`}
                              className="gh-swatch-dot"
                              style={{ backgroundColor: hex }}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <p className="gh-dresscode-note">{dresscodeNote}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* HIBURAN & SAJIAN */}
                  {showHiburan ? (
                    <section className="gh-block gh-reveal is-up">
                      <div className="gh-section-head">
                        <span className="gh-kicker">Night Highlights</span>
                        <h3 className="gh-section-title">Hiburan &amp; Sajian</h3>
                        <HeritageCompassRuleSvg />
                      </div>
                      <div className="gh-hiburan-box">
                        <span className="gh-hiburan-ico">
                          <HeritageIconSvg name="sparkles" size={18} />
                        </span>
                        <p>{hiburanText}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* CTA LANJUT KE SECTION 2 */}
                  <div className="gh-block gh-nav-cta-wrap gh-reveal is-up">
                    <button
                      type="button"
                      onClick={() => handleSwitchSection(2)}
                      className="gh-primary-btn"
                    >
                      <span>Kado Digital &amp; Konfirmasi Kehadiran</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </>
              ) : (
                /* ==================== SECTION 2: TURUT MENGUNDANG, KADO DIGITAL & RSVP ==================== */
                <>
                  {/* TURUT MENGUNDANG (Paling atas Section 2!) */}
                  {showTurutMengundang && turutList.length > 0 ? (
                    <section className="gh-block gh-reveal is-up">
                      <div className="gh-section-head">
                        <span className="gh-kicker">Special Guests &amp; Circle</span>
                        <h3 className="gh-section-title">Turut Mengundang</h3>
                        <HeritageCompassRuleSvg />
                      </div>
                      <div className="gh-turut-card">
                        <ul className="gh-turut-list">
                          {turutList.map((nama, idx) => (
                            <li key={idx} className="gh-turut-item">
                              <span className="gh-turut-ico">
                                <HeritageIconSvg name="users" size={14} />
                              </span>
                              <span>{nama}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </section>
                  ) : null}

                  {/* KADO DIGITAL / AMPLOP DIGITAL */}
                  {showAmplop ? (
                    <section className="gh-block gh-reveal is-left">
                      <div className="gh-section-head">
                        <span className="gh-kicker">Birthday Gift</span>
                        <h3 className="gh-section-title">Kado Digital</h3>
                        <HeritageCompassRuleSvg />
                      </div>

                      <p className="gh-gift-intro">
                        Kehadiran dan doa terbaik dari teman-teman adalah hadiah terindah. Namun bila
                        ingin mengirimkan tanda kasih secara digital, dapat melalui rekening berikut:
                      </p>

                      <div className="gh-acc-tabs" role="tablist" aria-label="Pilih rekening kado">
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
                            className={`gh-acc-tab${selectedAccIdx === idx ? " is-active" : ""}`}
                          >
                            {acc.label}
                          </button>
                        ))}
                      </div>

                      {activeAccount ? (
                        <div className="gh-acc-card">
                          <div className="gh-acc-card-head">
                            <span className="gh-acc-badge">{activeAccount.label}</span>
                            <span className="gh-acc-ico">
                              <HeritageIconSvg name="gift" size={16} />
                            </span>
                          </div>
                          <div className="gh-acc-no">{activeAccount.no}</div>
                          <div className="gh-acc-name">a.n. {activeAccount.name}</div>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="gh-copy-btn"
                          >
                            <HeritageIconSvg name={copiedAcc ? "check" : "copy"} size={14} />
                            <span>{copiedAcc ? "Nomor Tersalin!" : "Salin Nomor Rekening"}</span>
                          </button>
                        </div>
                      ) : null}
                    </section>
                  ) : null}

                  {/* KONFIRMASI KEHADIRAN & UCAPAN (2 OPSI: HADIR / TIDAK HADIR) */}
                  <section className="gh-block gh-reveal is-right">
                    <div className="gh-section-head">
                      <span className="gh-kicker">R.S.V.P &amp; Birthday Wishes</span>
                      <h3 className="gh-section-title">Konfirmasi Kehadiran</h3>
                      <HeritageCompassRuleSvg />
                    </div>

                    <form onSubmit={handleRsvpSubmit} className="gh-rsvp-form">
                      <div className="gh-field">
                        <label htmlFor="gh-rsvp-nama" className="gh-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="gh-rsvp-nama"
                          type="text"
                          required
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          placeholder="Masukkan nama Anda"
                          className="gh-input"
                        />
                      </div>

                      <div className="gh-field">
                        <span className="gh-label">Konfirmasi Kehadiran</span>
                        <div className="gh-rsvp-toggle" role="radiogroup" aria-label="Status kehadiran">
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Hadir"}
                            onClick={() => setRsvpStatus("Hadir")}
                            className={`gh-rsvp-choice${rsvpStatus === "Hadir" ? " is-active" : ""}`}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            role="radio"
                            aria-checked={rsvpStatus === "Tidak Hadir"}
                            onClick={() => setRsvpStatus("Tidak Hadir")}
                            className={`gh-rsvp-choice${rsvpStatus === "Tidak Hadir" ? " is-active" : ""}`}
                          >
                            Tidak Hadir
                          </button>
                        </div>
                      </div>

                      <div className="gh-field">
                        <label htmlFor="gh-rsvp-ucapan" className="gh-label">
                          Ucapan &amp; Doa
                        </label>
                        <textarea
                          id="gh-rsvp-ucapan"
                          rows={3}
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                          placeholder="Tulis ucapan & doa terbaik untuk ulang tahun..."
                          className="gh-textarea"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={rsvpLoading}
                        className="gh-primary-btn"
                      >
                        {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi & Ucapan"}
                      </button>

                      {rsvpMsg ? <p className="gh-rsvp-msg">{rsvpMsg}</p> : null}
                    </form>
                  </section>

                  {/* GRAND CLOSING EMERALD ROOFTOP VISTA */}
                  <footer className="gh-closing-vista gh-reveal is-scale">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/gentlemens-heritage/gh-rooftop-world.jpg"
                      alt=""
                      aria-hidden="true"
                      className="gh-closing-bg"
                    />
                    <div className="gh-closing-scrim" aria-hidden="true" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/gentlemens-heritage/gh-foliage-corner-br.png"
                      alt=""
                      aria-hidden="true"
                      className="gh-closing-foliage"
                    />
                    <div className="gh-closing-content">
                      <HeritageCrestMedallion
                        initial={monogramInitial}
                        age={monogramAge}
                        size={78}
                        className="gh-closing-crest"
                      />
                      <span className="gh-kicker">See You On The Rooftop</span>
                      <h4 className="gh-closing-name">{celebrantName}</h4>
                      <p className="gh-closing-note">{footerText}</p>
                    </div>
                  </footer>
                </>
              )}
            </div>
          </div>

          {/* STICKY 2-SECTION NAVIGATION PILL (NO AUTO SCROLL BADGE) */}
          <nav className="gh-bottom-nav" aria-label="Navigasi bagian undangan">
            <button
              type="button"
              onClick={() => handleSwitchSection(1)}
              className={`gh-bottom-pill${effectiveSection === 1 ? " is-active" : ""}`}
            >
              <HeritageIconSvg name="compass" size={14} />
              <span>Detail Pesta</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection(2)}
              className={`gh-bottom-pill${effectiveSection === 2 ? " is-active" : ""}`}
            >
              <HeritageIconSvg name="gift" size={14} />
              <span>Kado &amp; RSVP</span>
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
