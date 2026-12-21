"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingPrincessElsa } from "@/themes/shared/FallingPrincessElsa";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  BeadedIceCornerSvg,
  CrystalCrownMonogramSvg,
  extractRoyalMonogram,
  IceConstellationLinerSvg,
} from "./FrostOrnamentsSvg";
import { IceShatterOverlay } from "./IceShatterOverlay";
import { PrincessElsaGallery } from "./PrincessElsaGallery";
import "./princess-elsa.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Keluarga Elsa" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Keluarga Elsa" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Elsa" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#CFE6F5", "#FAFDFE", "#C5D1DE", "#D7D2EE", "#2C3F56"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.00",
    title: "Kedatangan Tamu & Arendelle Royal Pass",
    desc: "Penyambutan tamu kecil, pembagian Arendelle Royal Pass berlapis pita organza, dan sesi foto.",
  },
  {
    time: "16.00",
    title: "Tiup Lilin & Potong Kue Istana Es",
    desc: "Sambutan hangat keluarga, doa ulang tahun, dan momen tiup lilin bersama sahabat.",
  },
  {
    time: "17.00",
    title: "Winter Magic Games, Dinner & Goodie Bag",
    desc: "Permainan salju seru, santap bersama, dan pembagian suvenir kristal kenangan.",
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

const UNSEAL_BURST_FLAKES = [
  { tx: "-126px", ty: "-134px", rot: "-52deg", delay: "0.02s", scale: 1.1 },
  { tx: "132px", ty: "-124px", rot: "48deg", delay: "0.05s", scale: 1.0 },
  { tx: "-156px", ty: "-16px", rot: "-72deg", delay: "0.08s", scale: 0.92 },
  { tx: "158px", ty: "-14px", rot: "64deg", delay: "0.06s", scale: 0.96 },
  { tx: "-96px", ty: "96px", rot: "-40deg", delay: "0.10s", scale: 0.88 },
  { tx: "112px", ty: "90px", rot: "54deg", delay: "0.11s", scale: 0.92 },
  { tx: "10px", ty: "-170px", rot: "22deg", delay: "0.03s", scale: 1.14 },
];

const UNSEAL_BURST_SPARKS = [
  { tx: "-88px", ty: "-78px", size: 8, delay: "0s" },
  { tx: "86px", ty: "-94px", size: 7, delay: "0.04s" },
  { tx: "-124px", ty: "26px", size: 8, delay: "0.06s" },
  { tx: "120px", ty: "36px", size: 9, delay: "0.03s" },
  { tx: "-44px", ty: "-138px", size: 7, delay: "0.05s" },
  { tx: "52px", ty: "114px", size: 8, delay: "0.08s" },
  { tx: "-58px", ty: "108px", size: 6, delay: "0.09s" },
  { tx: "142px", ty: "-62px", size: 7, delay: "0.07s" },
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
    monthYear: `${MONTH_NAMES_ID[month]} ${year}`,
    highlightDay,
    cells,
  };
}

function SilverSnowflakeSvg() {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
      <g stroke="#9EB9D6" strokeWidth="1.4" strokeLinecap="round">
        <line x1="12" y1="2" x2="12" y2="22" />
        <line x1="3.3" y1="7" x2="20.7" y2="17" />
        <line x1="20.7" y1="7" x2="3.3" y2="17" />
        <path d="M9.5 5 L12 7.5 L14.5 5" />
        <path d="M9.5 19 L12 16.5 L14.5 19" />
      </g>
      <circle cx="12" cy="12" r="2.4" fill="#FFFFFF" stroke="#B6AEDB" strokeWidth="1" />
    </svg>
  );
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
    searchParams?.get("to")?.trim() ||
    searchParams?.get("tamu")?.trim() ||
    "Sahabat & Keluarga";

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [sealPhase, setSealPhase] = useState<"sealed" | "unsealing" | "opened">(
    previewMode && previewSection && previewSection > 1 ? "opened" : "sealed"
  );
  const [iceShatterActive, setIceShatterActive] = useState(false);
  const [section, setSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [burstKey, setBurstKey] = useState(0);
  const [pageTurn, setPageTurn] = useState<{
    phase: "idle" | "leaving" | "entering" | "cover-enter";
    dir: "next" | "prev";
    sweepKey: number;
  }>({ phase: "idle", dir: "next", sweepKey: 0 });
  const timersRef = useRef<number[]>([]);
  const [selectedAccIdx, setSelectedAccIdx] = useState(0);
  const [copiedAcc, setCopiedAcc] = useState(false);

  const [rsvpNama, setRsvpNama] = useState(
    guestName !== "Sahabat & Keluarga" ? guestName : ""
  );
  const [rsvpHadir, setRsvpHadir] = useState(true);
  const [rsvpUcapan, setRsvpUcapan] = useState("");
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpMsg, setRsvpMsg] = useState<string | null>(null);

  const [countdown, setCountdown] = useState({
    days: "00",
    hours: "00",
    mins: "00",
    secs: "00",
  });

  const effectiveIsOpen = previewMode && previewSection ? previewSection > 1 : isOpen;
  const effectiveSection: 2 | 3 =
    previewMode && previewSection ? (previewSection === 3 ? 3 : 2) : section;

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
  const showHiburan = isOn("hiburan", false);
  const showAmplop = isOn("amplop", false);
  const showTurutMengundang = isOn("turut_mengundang", false);
  const showMusik = isOn("musik", true) && dj.musik_disabled !== true;

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "ulangtahun") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "editorial" || dj.layout_id === "galeri"
      ? dj.layout_id
      : "galeri";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Content fields with ethereal Princess Elsa birthday defaults
  const judulSampul = (dj.judul_sampul || "YOU ARE INVITED TO").trim();
  const celebrantName = (data?.nama_anak || "ELSA").trim();
  const labelAcara = (dj.label_acara || "6th Royal Birthday").replace(/:$/, "").trim();
  const parentName = (data?.nama_orang_tua || "Keluarga Bpk. Dimas & Ibu Clara").trim();
  const sekeluargaText = (dj.sekeluarga || "Dengan penuh sukacita & keajaiban").trim();
  const ayatOrGreeting =
    data?.ayat?.trim() ||
    "Mari melangkah masuk ke dalam keajaiban istana salju untuk merayakan hari ulang tahun yang penuh tawa, doa hangat, dan kenangan indah bersama sahabat!";
  const footerText = (
    dj.footer_text || "Terima kasih telah hadir dan berbagi keajaiban di hari istimewa ini."
  ).trim();

  // Dynamic Royal Monogram ([INITIAL] / [AGE], e.g. E / 6)
  const { initial: monogramInitial, age: monogramAge } = extractRoyalMonogram(
    celebrantName,
    labelAcara
  );

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 Desember 2026").trim();
  const tanggalSampul = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 15.00 WIB");
  const lokasiAcara = (data?.lokasi || "Crystal Ballroom Arendelle, Jakarta").trim();
  const mapsUrl = (data?.maps_url || "").trim();
  const hiburanText = (
    data?.hiburan || "Snowflake Magic Show, Princess Face Painting & Crystal Photo Booth"
  ).trim();

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Sentuhan Glacier Ice Blue, Snow White, Silver, atau Frosty Lavender"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];
  const profilePhotoUrl = (data?.foto_acara || data?.foto_cover || "").trim();
  const turutList = Array.isArray(data?.turut_mengundang)
    ? data.turut_mengundang.filter((s) => Boolean(s && s.trim()))
    : [];

  const accounts =
    Array.isArray(data?.rekening) && data.rekening.length > 0
      ? data.rekening
      : DEFAULT_ACCOUNTS.map((acc) => ({ ...acc, name: parentName }));

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Crystal Snow Waltz";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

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

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const handleOpenInvitation = () => {
    if (sealPhase !== "sealed") return;
    setSealPhase("unsealing");
    setIceShatterActive(true);

    // Beat 1 (0ms-230ms): Canvas freezes & glowing glacial fracture web races outward
    // Beat 2 (230ms-440ms): All 16 crystal shards shatter cleanly at 60-120fps; swap to Section 2 right behind shards!
    scheduleTimer(() => {
      setSealPhase("opened");
      setIsOpen(true);
      setSection(2);
      setPageTurn((prev) => ({
        phase: "cover-enter",
        dir: "next",
        sweepKey: prev.sweepKey + 1,
      }));
      onPreviewSectionChange?.(2);
      if (!previewMode) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      scheduleTimer(() => {
        setPageTurn((prev) => ({ ...prev, phase: "idle" }));
      }, 880);
    }, 440);

    // Beat 3 (1250ms): Clean up canvas overlay after all ice shards clear viewport
    scheduleTimer(() => {
      setIceShatterActive(false);
    }, 1250);
  };

  const goSection = (next: 2 | 3) => {
    if (pageTurn.phase === "leaving" || next === effectiveSection) return;
    const dir: "next" | "prev" = next > effectiveSection ? "next" : "prev";
    setBurstKey((k) => k + 1);
    setPageTurn((prev) => ({
      phase: "leaving",
      dir,
      sweepKey: prev.sweepKey + 1,
    }));

    scheduleTimer(() => {
      setSection(next);
      onPreviewSectionChange?.(next);
      setPageTurn((prev) => ({
        ...prev,
        phase: "entering",
      }));
      if (!previewMode) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      scheduleTimer(() => {
        setPageTurn((prev) => ({ ...prev, phase: "idle" }));
      }, 720);
    }, 430);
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
          slug: data?.slug || "princess-elsa",
          nama: rsvpNama.trim(),
          hadir: rsvpHadir,
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim RSVP");
      setRsvpMsg("Terima kasih! Konfirmasi kehadiran & ucapan hangat Anda sudah tercatat.");
      setRsvpUcapan("");
    } catch {
      setRsvpMsg("Gagal mengirim ucapan. Silakan coba beberapa saat lagi.");
    } finally {
      setRsvpLoading(false);
    }
  };

  const gallerySectionBlock = showGallery ? (
    <PrincessElsaGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
  ) : null;

  return (
    <div className={`theme-princess-elsa${previewMode ? " is-preview" : ""}`}>
      <FallingPrincessElsa
        count={previewMode ? 12 : 20}
        contained={previewMode}
        burstKey={burstKey}
      />

      {showMusik && musikUrl && !previewMode ? (
        <MusicPlayer
          src={musikUrl}
          title={musikJudul}
          startTime={musikStart}
          endTime={musikEnd}
        />
      ) : null}

      {/* ==================== 3D SHATTERING ICE CRYSTAL OPENING ANIMATION ==================== */}
      <IceShatterOverlay active={iceShatterActive} contained={previewMode} />

      {/* ==================== SECTION 1: 1:1 FROSTED WINTER COUTURE DIORAMA COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`pe-cover${sealPhase === "unsealing" ? " is-unsealing" : ""}`}
          aria-label="Sampul Undangan Princess Elsa"
        >
          <div className="pe-diorama-stage">
            {/* 1. TOP-LEFT OPEN MATTE GLACIER ICE BLUE ENVELOPE WITH CONSTELLATION LINER */}
            <div className="pe-dio-envelope" aria-hidden="true">
              <div className="pe-dio-env-flap">
                <div className="pe-dio-env-liner">
                  <IceConstellationLinerSvg uid="cover-env" />
                </div>
              </div>
              <div className="pe-dio-env-body" />
            </div>

            {/* CLICKABLE METALLIC SILVER & PEARL SNOWFLAKE WAX SEAL */}
            <div className="pe-dio-wax-wrap">
              <span className="pe-seal-halo" aria-hidden="true" />
              {sealPhase === "unsealing" ? (
                <div className="pe-unseal-burst" aria-hidden="true">
                  {UNSEAL_BURST_FLAKES.map((fl, idx) => (
                    <span
                      key={`fl-${idx}`}
                      className="pe-burst-flake"
                      style={
                        {
                          "--tx": fl.tx,
                          "--ty": fl.ty,
                          "--rot": fl.rot,
                          "--sc": fl.scale,
                          animationDelay: fl.delay,
                        } as React.CSSProperties
                      }
                    >
                      <SilverSnowflakeSvg />
                    </span>
                  ))}
                  {UNSEAL_BURST_SPARKS.map((sp, idx) => (
                    <span
                      key={`sp-${idx}`}
                      className="pe-burst-spark"
                      style={
                        {
                          width: sp.size,
                          height: sp.size,
                          "--tx": sp.tx,
                          "--ty": sp.ty,
                          animationDelay: sp.delay,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              ) : null}
              <button
                type="button"
                onClick={handleOpenInvitation}
                className="pe-dio-wax-btn"
                aria-label="Klik segel lilin perak kepingan salju untuk membuka undangan"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/princess-elsa-wax-seal.png"
                  alt="Segel Perak Kepingan Salju"
                  className="pe-wax-seal-img"
                />
              </button>
            </div>

            {/* 2. CENTER SCALLOPED CRYSTAL-ARCH DIE-CUT SNOW WHITE CARD + FROSTED VELLUM OVERLAY */}
            <div className="pe-dio-card-wrap">
              <div className="pe-crystal-arch-card">
                <BeadedIceCornerSvg className="pe-ice-corner is-bl" />
                <BeadedIceCornerSvg className="pe-ice-corner is-br" />

                <CrystalCrownMonogramSvg
                  initial={monogramInitial}
                  age={monogramAge}
                  uid="cover"
                  className="pe-crown-monogram"
                />

                <div className="pe-elsa-portrait-wrap">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/princess-elsa-hero.jpg"
                    alt="Princess Elsa"
                    className="pe-elsa-portrait-img"
                  />
                </div>

                <span className="pe-cover-kicker">{judulSampul}</span>
                <h1 className="pe-cover-name">{celebrantName}</h1>
                <p className="pe-cover-sub">{labelAcara}</p>
                <p className="pe-cover-meta">
                  {tanggalSampul} | {jamAcara}
                  <br />
                  {lokasiAcara}
                </p>

                {/* Interactive Frosted Vellum Mist Curtain + Shimmering Organza Ribbon */}
                <div className="pe-vellum-wrap">
                  <span className="pe-vellum-half is-left" aria-hidden="true" />
                  <span className="pe-vellum-half is-right" aria-hidden="true" />
                  <span className="pe-organza-band is-left" aria-hidden="true" />
                  <span className="pe-organza-band is-right" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={handleOpenInvitation}
                    className="pe-open-btn"
                  >
                    <span aria-hidden="true">❄</span>
                    <span>Buka Undangan</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                <span className="pe-cover-fold-sheen" aria-hidden="true" />
              </div>
            </div>

            {/* 3. BOTTOM-LEFT FROSTED PEARL GUEST TAG */}
            <div className="pe-dio-guest-tag">
              <div className="pe-dio-guest-label">Kepada Yth.</div>
              <div className="pe-dio-guest-name">{guestName}</div>
            </div>

            {/* 4. BOTTOM-RIGHT "ARENDELLE ROYAL PASS" ORGANZA LANYARD + CRYSTAL PENDANT */}
            <div className="pe-dio-royal-pass" aria-hidden="true">
              <div className="pe-pass-ribbon" />
              <div className="pe-pass-clasp" />
              <div className="pe-pass-shield">
                <div className="pe-pass-flake">❄</div>
                <div className="pe-pass-title">
                  ARENDELLE
                  <br />
                  ROYAL PASS
                </div>
                <div className="pe-pass-sub">
                  {monogramInitial} / {monogramAge}
                </div>
              </div>
              <div className="pe-crystal-pendant" />
            </div>
          </div>
        </section>
      ) : (
        <main className="pe-stage">
          {/* Glacier Ice Mist & Frosty Lavender Sweep Veil during Section Switch */}
          {pageTurn.phase !== "idle" && pageTurn.phase !== "cover-enter" ? (
            <div
              key={pageTurn.sweepKey}
              className={`pe-page-veil is-${pageTurn.dir}${previewMode ? " is-contained" : ""}`}
              aria-hidden="true"
            >
              <span className="pe-veil-mist" />
              <span className="pe-veil-flake is-1">
                <SilverSnowflakeSvg />
              </span>
              <span className="pe-veil-flake is-2">
                <SilverSnowflakeSvg />
              </span>
              <span className="pe-veil-flake is-3">
                <SilverSnowflakeSvg />
              </span>
            </div>
          ) : null}

          <div
            className={`pe-main-card-outer${
              pageTurn.phase !== "idle"
                ? ` is-turn-${pageTurn.phase} is-dir-${pageTurn.dir}`
                : ""
            }`}
          >
            <div className="pe-main-card">
              <span className="pe-card-sheen" aria-hidden="true" />
              <BeadedIceCornerSvg className="pe-ice-corner is-tl" />
              <BeadedIceCornerSvg className="pe-ice-corner is-tr" />
              <BeadedIceCornerSvg className="pe-ice-corner is-bl" />
              <BeadedIceCornerSvg className="pe-ice-corner is-br" />

              <div
                key={`sec-${effectiveSection}-${pageTurn.sweepKey}`}
                className={`pe-body${
                  pageTurn.phase === "entering" || pageTurn.phase === "cover-enter"
                    ? " is-cascade"
                    : ""
                }`}
              >
                {effectiveSection === 2 ? (
                  /* ==================== SECTION 2: DETAIL ACARA, RUNDOWN, DRESSCODE & GALERI ==================== */
                  <>
                    {showProfilUtama ? (
                      <section className="pe-profile-section">
                        <CrystalCrownMonogramSvg
                          initial={monogramInitial}
                          age={monogramAge}
                          uid="sec2"
                          className="pe-crown-monogram"
                        />

                        {profilePhotoUrl ? (
                          <div className="pe-profile-photo-wrap">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={profilePhotoUrl}
                              alt={celebrantName}
                              className="pe-profile-photo"
                            />
                          </div>
                        ) : (
                          <div className="pe-elsa-portrait-wrap">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src="/images/princess-elsa-hero.jpg"
                              alt="Princess Elsa"
                              className="pe-elsa-portrait-img"
                            />
                          </div>
                        )}

                        <span className="pe-kicker">{judulSampul}</span>
                        <h2 className="pe-celebrant-name">{celebrantName}</h2>
                        <p className="pe-event-script">{labelAcara}</p>

                        <div className="pe-silver-rule" aria-hidden="true">
                          <span className="pe-silver-rule-line" />
                          <span className="pe-silver-flake">❄</span>
                          <span className="pe-silver-rule-line" />
                        </div>

                        <p className="pe-parent-line">
                          {sekeluargaText}
                          <strong>{parentName}</strong>
                        </p>

                        <blockquote className="pe-greeting-quote">{ayatOrGreeting}</blockquote>
                      </section>
                    ) : null}

                    {/* COUNTDOWN & WAKTU / LOKASI */}
                    <section>
                      <div className="pe-section-head">
                        <span className="pe-kicker">Save The Royal Date</span>
                        <h3 className="pe-section-title">Waktu &amp; Lokasi</h3>
                        <div className="pe-silver-rule" aria-hidden="true">
                          <span className="pe-silver-rule-line" />
                          <span className="pe-silver-flake">❄</span>
                          <span className="pe-silver-rule-line" />
                        </div>
                      </div>

                      {showCountdown ? (
                        <div className="pe-countdown-grid" aria-label="Hitung mundur acara">
                          <div className="pe-count-box">
                            <span className="pe-count-val">{countdown.days}</span>
                            <span className="pe-count-lbl">Hari</span>
                          </div>
                          <div className="pe-count-box">
                            <span className="pe-count-val">{countdown.hours}</span>
                            <span className="pe-count-lbl">Jam</span>
                          </div>
                          <div className="pe-count-box">
                            <span className="pe-count-val">{countdown.mins}</span>
                            <span className="pe-count-lbl">Menit</span>
                          </div>
                          <div className="pe-count-box">
                            <span className="pe-count-val">{countdown.secs}</span>
                            <span className="pe-count-lbl">Detik</span>
                          </div>
                        </div>
                      ) : null}

                      <div className="pe-event-card">
                        <div className="pe-cal-head">{calendar.monthYear}</div>
                        <div className="pe-cal-grid" aria-hidden="true">
                          {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((dow) => (
                            <span key={dow} className="pe-cal-dow">
                              {dow}
                            </span>
                          ))}
                          {calendar.cells.map((day, idx) => (
                            <span
                              key={idx}
                              className={`pe-cal-day${day === calendar.highlightDay ? " is-active" : ""}`}
                            >
                              {day ?? ""}
                            </span>
                          ))}
                        </div>

                        <div className="pe-detail-list">
                          <div className="pe-detail-row">
                            <strong>{tanggalSampul}</strong>
                          </div>
                          <div className="pe-detail-row">{jamAcara}</div>
                          <div className="pe-detail-row">{lokasiAcara}</div>
                        </div>

                        {mapsUrl ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pe-maps-btn"
                          >
                            <span>Buka Google Maps</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        ) : null}
                      </div>
                    </section>

                    {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                    {/* RUNDOWN SESI ACARA (Standard Ulang Tahun, opsional dapat dimatikan) */}
                    {showRundown ? (
                      <section>
                        <div className="pe-section-head">
                          <span className="pe-kicker">Royal Programme</span>
                          <h3 className="pe-section-title">Rundown Acara</h3>
                          <div className="pe-silver-rule" aria-hidden="true">
                            <span className="pe-silver-rule-line" />
                            <span className="pe-silver-flake">❄</span>
                            <span className="pe-silver-rule-line" />
                          </div>
                        </div>

                        <div className="pe-rundown-list">
                          {rundownItems.map((item, idx) => (
                            <div key={idx} className="pe-rundown-item">
                              {item.time ? (
                                <span className="pe-rundown-time">{item.time}</span>
                              ) : null}
                              <h4 className="pe-rundown-title">{item.title}</h4>
                              {item.desc ? <p className="pe-rundown-desc">{item.desc}</p> : null}
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null}

                    {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                    {/* DRESSCODE PALETTE */}
                    {showDresscode ? (
                      <section>
                        <div className="pe-section-head">
                          <span className="pe-kicker">Winter Attire</span>
                          <h3 className="pe-section-title">Dresscode</h3>
                          <div className="pe-silver-rule" aria-hidden="true">
                            <span className="pe-silver-rule-line" />
                            <span className="pe-silver-flake">❄</span>
                            <span className="pe-silver-rule-line" />
                          </div>
                        </div>

                        <div className="pe-dresscode-box">
                          <div className="pe-swatch-row">
                            {dresscodeSwatches.map((hex, idx) => (
                              <span
                                key={`${hex}-${idx}`}
                                className="pe-swatch-dot"
                                style={{ backgroundColor: hex }}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <p className="pe-dresscode-note">{dresscodeNote}</p>
                        </div>
                      </section>
                    ) : null}

                    {/* HIBURAN */}
                    {showHiburan ? (
                      <section>
                        <div className="pe-section-head">
                          <span className="pe-kicker">Frozen Magic</span>
                          <h3 className="pe-section-title">Hiburan &amp; Sajian</h3>
                          <div className="pe-silver-rule" aria-hidden="true">
                            <span className="pe-silver-rule-line" />
                            <span className="pe-silver-flake">❄</span>
                            <span className="pe-silver-rule-line" />
                          </div>
                        </div>
                        <div className="pe-hiburan-box">{hiburanText}</div>
                      </section>
                    ) : null}

                    {/* TOMBOL LANJUT KE SECTION 3 (TANPA TOMBOL KEMBALI KE SAMPUL) */}
                    <div className="pe-nav-row">
                      <button
                        type="button"
                        onClick={() => goSection(3)}
                        className="pe-nav-btn"
                      >
                        <span>Konfirmasi Kehadiran &amp; Ucapan</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </>
                ) : (
                  /* ==================== SECTION 3: TURUT MENGUNDANG, AMPLOP DIGITAL & RSVP ==================== */
                  <>
                    {/* TURUT MENGUNDANG (selalu paling atas Section 3 bila aktif) */}
                    {showTurutMengundang && turutList.length > 0 ? (
                      <section>
                        <div className="pe-section-head">
                          <span className="pe-kicker">With Warmth</span>
                          <h3 className="pe-section-title">Turut Mengundang</h3>
                          <div className="pe-silver-rule" aria-hidden="true">
                            <span className="pe-silver-rule-line" />
                            <span className="pe-silver-flake">❄</span>
                            <span className="pe-silver-rule-line" />
                          </div>
                        </div>
                        <div className="pe-turut-box">
                          <ul className="pe-turut-list">
                            {turutList.map((name, idx) => (
                              <li key={idx}>{name}</li>
                            ))}
                          </ul>
                        </div>
                      </section>
                    ) : null}

                    {/* AMPLOP DIGITAL / BIRTHDAY GIFT */}
                    {showAmplop && activeAccount ? (
                      <section>
                        <div className="pe-section-head">
                          <span className="pe-kicker">Royal Gift</span>
                          <h3 className="pe-section-title">Kirim Hadiah</h3>
                          <div className="pe-silver-rule" aria-hidden="true">
                            <span className="pe-silver-rule-line" />
                            <span className="pe-silver-flake">❄</span>
                            <span className="pe-silver-rule-line" />
                          </div>
                        </div>

                        <div className="pe-gift-box">
                          {accounts.length > 1 ? (
                            <div className="pe-bank-tabs">
                              {accounts.map((acc, idx) => (
                                <button
                                  key={`${acc.label}-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    setSelectedAccIdx(idx);
                                    setCopiedAcc(false);
                                  }}
                                  className={`pe-bank-tab${selectedAccIdx === idx ? " is-active" : ""}`}
                                >
                                  {acc.label}
                                </button>
                              ))}
                            </div>
                          ) : null}

                          <div className="pe-bank-number">{activeAccount.no}</div>
                          <div className="pe-bank-holder">
                            {activeAccount.label} · a.n. {activeAccount.name}
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="pe-copy-btn"
                          >
                            {copiedAcc ? "✓ Nomor Disalin" : "Salin Nomor Rekening"}
                          </button>
                        </div>
                      </section>
                    ) : null}

                    {/* RSVP & UCAPAN (tanpa daftar riwayat ucapan publik tamu lain) */}
                    <section>
                      <div className="pe-section-head">
                        <span className="pe-kicker">Royal Reply</span>
                        <h3 className="pe-section-title">RSVP &amp; Ucapan</h3>
                        <div className="pe-silver-rule" aria-hidden="true">
                          <span className="pe-silver-rule-line" />
                          <span className="pe-silver-flake">❄</span>
                          <span className="pe-silver-rule-line" />
                        </div>
                      </div>

                      <form onSubmit={handleRsvpSubmit} className="pe-rsvp-form">
                        <div className="pe-field">
                          <label htmlFor="pe-rsvp-nama">Nama Tamu</label>
                          <input
                            id="pe-rsvp-nama"
                            type="text"
                            className="pe-input"
                            value={rsvpNama}
                            onChange={(e) => setRsvpNama(e.target.value)}
                            placeholder="Tuliskan nama Anda"
                            required
                          />
                        </div>

                        <div className="pe-field">
                          <label>Konfirmasi Kehadiran</label>
                          <div className="pe-attend-row">
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(true)}
                              className={`pe-attend-btn${rsvpHadir ? " is-active" : ""}`}
                            >
                              ❄ Hadir Merayakan
                            </button>
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(false)}
                              className={`pe-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                            >
                              Maaf Berhalangan
                            </button>
                          </div>
                        </div>

                        <div className="pe-field">
                          <label htmlFor="pe-rsvp-ucapan">Ucapan &amp; Doa</label>
                          <textarea
                            id="pe-rsvp-ucapan"
                            className="pe-textarea"
                            value={rsvpUcapan}
                            onChange={(e) => setRsvpUcapan(e.target.value)}
                            placeholder="Tuliskan doa dan ucapan manis untuk yang berulang tahun..."
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={rsvpLoading}
                          className="pe-submit-btn"
                        >
                          {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi"}
                        </button>

                        {rsvpMsg ? <p className="pe-rsvp-msg">{rsvpMsg}</p> : null}
                      </form>
                    </section>

                    <div className="pe-nav-row">
                      <button
                        type="button"
                        onClick={() => goSection(2)}
                        className="pe-nav-btn is-secondary"
                      >
                        <span aria-hidden="true">←</span>
                        <span>Kembali ke Detail Acara</span>
                      </button>
                    </div>

                    <footer className="pe-footer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/princess-elsa-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="pe-footer-seal"
                      />
                      <p className="pe-footer-text">{footerText}</p>
                    </footer>
                  </>
                )}
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
