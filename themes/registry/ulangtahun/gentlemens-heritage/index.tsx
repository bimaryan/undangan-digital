"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingGentlemensHeritage } from "@/themes/shared/FallingGentlemensHeritage";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import {
  CopperOakLinerSvg,
  extractHeritageMonogram,
  OakShieldCrestSvg,
} from "./GentlemensCrestSvg";
import { GentlemensHeritageGallery } from "./GentlemensHeritageGallery";
import "./gentlemens-heritage.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Raymond Aditya" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Raymond Aditya" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Raymond Aditya" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1B2A25", "#222426", "#B8764C", "#EFE6D5", "#4A2E1B"];

const DEFAULT_RUNDOWN = [
  {
    time: "19.00",
    title: "Welcome Reception & Lounge Social",
    desc: "Penyambutan tamu, minuman pembuka klasik, dan suasana santai bersama sahabat.",
  },
  {
    time: "20.00",
    title: "Milestone Speech & Birthday Toast",
    desc: "Sambutan hangat, doa syukur atas perjalanan usia baru, dan bersulang bersama.",
  },
  {
    time: "21.00",
    title: "Private Dinner & Acoustic Jazz",
    desc: "Santap malam eksklusif diiringi live jazz dan ramah tamah hingga selesai.",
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

const UNSEAL_BURST_LEAVES = [
  { tx: "-116px", ty: "-132px", rot: "-42deg", delay: "0.02s", scale: 1.08 },
  { tx: "128px", ty: "-124px", rot: "38deg", delay: "0.05s", scale: 0.98 },
  { tx: "-148px", ty: "-18px", rot: "-64deg", delay: "0.08s", scale: 0.9 },
  { tx: "156px", ty: "-12px", rot: "52deg", delay: "0.06s", scale: 0.94 },
  { tx: "-96px", ty: "96px", rot: "-30deg", delay: "0.10s", scale: 0.86 },
  { tx: "112px", ty: "88px", rot: "44deg", delay: "0.11s", scale: 0.9 },
  { tx: "12px", ty: "-168px", rot: "14deg", delay: "0.03s", scale: 1.12 },
];

const UNSEAL_BURST_SPARKS = [
  { tx: "-88px", ty: "-78px", size: 7, delay: "0s" },
  { tx: "84px", ty: "-96px", size: 6, delay: "0.04s" },
  { tx: "-124px", ty: "26px", size: 7, delay: "0.06s" },
  { tx: "120px", ty: "36px", size: 8, delay: "0.03s" },
  { tx: "-42px", ty: "-136px", size: 6, delay: "0.05s" },
  { tx: "52px", ty: "114px", size: 7, delay: "0.08s" },
  { tx: "-58px", ty: "108px", size: 5, delay: "0.09s" },
  { tx: "142px", ty: "-62px", size: 6, delay: "0.07s" },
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
    const parsed = new Date(`${clean}T19:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T19:00:00+07:00");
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

function MiniCopperOakSvg({ uid }: { uid: string }) {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
      <defs>
        <linearGradient id={`ghMiniOak-${uid}`} x1="5" y1="2" x2="19" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6A979" />
          <stop offset="55%" stopColor="#B8764C" />
          <stop offset="100%" stopColor="#7C4A2B" />
        </linearGradient>
      </defs>
      <path
        d="M12 2 C10.4 3.4, 9.6 5.2, 10.6 6.4 C8.4 6.1, 6.8 7.8, 8.2 9.6 C6.2 10.2, 5.8 12.6, 8.2 13.8 C6.9 15.6, 8.2 17.8, 10.7 17.5 L11.5 21.8 L12.5 21.8 L13.3 17.5 C15.8 17.8, 17.1 15.6, 15.8 13.8 C18.2 12.6, 17.8 10.2, 15.8 9.6 C17.2 7.8, 15.6 6.1, 13.4 6.4 C14.4 5.2, 13.6 3.4, 12 2 Z"
        fill={`url(#ghMiniOak-${uid})`}
        stroke="#E8B082"
        strokeWidth="0.6"
      />
    </svg>
  );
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
    "Sahabat & Kolega";

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [sealPhase, setSealPhase] = useState<"sealed" | "unsealing" | "opened">(
    previewMode && previewSection && previewSection > 1 ? "opened" : "sealed"
  );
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
    guestName !== "Sahabat & Kolega" ? guestName : ""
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

  // Content fields with authentic Gentlemen's Heritage defaults
  const judulSampul = (dj.judul_sampul || "YOU ARE INVITED TO CELEBRATE THE").trim();
  const celebrantName = (data?.nama_anak || "RAYMOND ADITYA").trim();
  const labelAcara = (dj.label_acara || "40TH BIRTHDAY").replace(/:$/, "").trim();
  const parentName = (data?.nama_orang_tua || "Keluarga Besar Aditya").trim();
  const sekeluargaText = (dj.sekeluarga || "Dengan penuh rasa syukur").trim();
  const ayatOrGreeting =
    data?.ayat?.trim() ||
    "Sebuah kehormatan besar apabila Anda berkenan hadir dalam malam perayaan sederhana penuh kehangatan untuk mensyukuri perjalanan usia dan persahabatan yang berharga.";
  const footerText = (
    dj.footer_text || "Terima kasih atas doa terbaik dan kehormatan kehadiran Anda."
  ).trim();

  // Dynamic monogram shield ([INITIAL] / [AGE]) extracted automatically from celebrantName & labelAcara!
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
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 19.00 WIB");
  const lokasiAcara = (data?.lokasi || "The Oakroom & Whiskey Lounge, Jakarta").trim();
  const mapsUrl = (data?.maps_url || "").trim();
  const hiburanText = (
    data?.hiburan || "Live Smooth Jazz Quartet, Specialty Coffee & Artisan Cigar Bar"
  ).trim();

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Dapper & Smart Casual — Deep Hunter Green, Charcoal, Copper, atau Ivory"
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
      : DEFAULT_ACCOUNTS.map((acc) => ({ ...acc, name: celebrantName }));

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Midnight Oak Jazz";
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
    setBurstKey((k) => k + 1);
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
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      scheduleTimer(() => {
        setPageTurn((prev) => ({ ...prev, phase: "idle" }));
      }, 950);
    }, 1020);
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
          slug: data?.slug || "gentlemens-heritage",
          nama: rsvpNama.trim(),
          hadir: rsvpHadir,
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
    <GentlemensHeritageGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
  ) : null;

  return (
    <div className={`theme-gentlemens-heritage${previewMode ? " is-preview" : ""}`}>
      <FallingGentlemensHeritage
        count={previewMode ? 10 : 18}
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

      {/* ==================== SECTION 1: 1:1 LAYERED GENTLEMEN'S HERITAGE DIORAMA COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`gh-cover${sealPhase === "unsealing" ? " is-unsealing" : ""}`}
          aria-label="Sampul Undangan Gentlemen's Heritage"
        >
          <div className="gh-diorama-stage">
            {/* 1. TOP-LEFT OPEN MATTE CHARCOAL BLACK ENVELOPE WITH COPPER OAK-LEAF LINER */}
            <div className="gh-dio-envelope" aria-hidden="true">
              <div className="gh-dio-env-flap">
                <div className="gh-dio-env-liner">
                  <CopperOakLinerSvg />
                </div>
              </div>
              <div className="gh-dio-env-body" />
            </div>

            {/* CLICKABLE ANTIQUE BRONZE WAX SEAL WITH DYNAMIC [INITIAL]/[AGE] CREST */}
            <div className="gh-dio-wax-wrap">
              <span className="gh-seal-halo" aria-hidden="true" />
              {sealPhase === "unsealing" ? (
                <div className="gh-unseal-burst" aria-hidden="true">
                  {UNSEAL_BURST_LEAVES.map((lf, idx) => (
                    <span
                      key={`lf-${idx}`}
                      className="gh-burst-leaf"
                      style={
                        {
                          "--tx": lf.tx,
                          "--ty": lf.ty,
                          "--rot": lf.rot,
                          "--sc": lf.scale,
                          animationDelay: lf.delay,
                        } as React.CSSProperties
                      }
                    >
                      <MiniCopperOakSvg uid={`burst-${idx}`} />
                    </span>
                  ))}
                  {UNSEAL_BURST_SPARKS.map((sp, idx) => (
                    <span
                      key={`sp-${idx}`}
                      className="gh-burst-spark"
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
                className="gh-dio-wax-btn"
                aria-label="Klik segel lilin perunggu untuk membuka undangan"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gentlemens-heritage-wax-seal.png"
                  alt="Segel Lilin Perunggu"
                  className="gh-wax-seal-img"
                />
                <OakShieldCrestSvg
                  initial={monogramInitial}
                  age={monogramAge}
                  variant="seal"
                  uid="wax-seal"
                  className="gh-wax-seal-crest"
                />
              </button>
            </div>

            {/* 2. CENTER DEEP HUNTER GREEN DECKLE-EDGE HEAVY COTTON CARD */}
            <div className="gh-dio-card-wrap">
              <div className="gh-deckle-card">
                <div className="gh-arch-frame">
                  <div className="gh-arch-frame-inner">
                    <OakShieldCrestSvg
                      initial={monogramInitial}
                      age={monogramAge}
                      variant="card"
                      uid="cover-card"
                      className="gh-crest-svg"
                    />

                    <span className="gh-cover-kicker">{judulSampul}</span>
                    <h2 className="gh-cover-age-title">{labelAcara}</h2>
                    <span className="gh-cover-of-row">OF</span>
                    <h1 className="gh-cover-name">{celebrantName}</h1>

                    <p className="gh-cover-meta">
                      {tanggalSampul} | {jamAcara}
                      <br />
                      {lokasiAcara}
                    </p>

                    <p className="gh-cover-dress">Dress Code: Dapper &amp; Smart Casual</p>

                    <button
                      type="button"
                      onClick={handleOpenInvitation}
                      className="gh-open-btn"
                    >
                      <span>Buka Undangan</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
                <span className="gh-cover-fold-sheen" aria-hidden="true" />
              </div>
            </div>

            {/* 3. BOTTOM-LEFT WARM IVORY ARCH CARD ("Details & R.S.V.P." + Personalized Guest Name) */}
            <div className="gh-dio-arch">
              <div className="gh-dio-arch-inner">
                <div className="gh-dio-arch-title">
                  Details &amp;
                  <br />
                  R.S.V.P.
                </div>
                <div className="gh-dio-arch-sep" aria-hidden="true" />
                <div className="gh-dio-guest-label">Kepada Yth.</div>
                <div className="gh-dio-guest-name">{guestName}</div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <main className="gh-stage">
          {/* Hunter Green & Metallic Copper Silk Veil during Section Switch */}
          {pageTurn.phase !== "idle" && pageTurn.phase !== "cover-enter" ? (
            <div
              key={pageTurn.sweepKey}
              className={`gh-page-veil is-${pageTurn.dir}${previewMode ? " is-contained" : ""}`}
              aria-hidden="true"
            >
              <span className="gh-veil-silk" />
              <span className="gh-veil-oak is-1">
                <MiniCopperOakSvg uid="veil-1" />
              </span>
              <span className="gh-veil-oak is-2">
                <MiniCopperOakSvg uid="veil-2" />
              </span>
              <span className="gh-veil-oak is-3">
                <MiniCopperOakSvg uid="veil-3" />
              </span>
            </div>
          ) : null}

          <div
            className={`gh-main-card-outer${
              pageTurn.phase !== "idle"
                ? ` is-turn-${pageTurn.phase} is-dir-${pageTurn.dir}`
                : ""
            }`}
          >
            <div className="gh-main-card">
              <span className="gh-card-sheen" aria-hidden="true" />
              <div className="gh-main-frame">
                <div className="gh-main-frame-inner">
                  <div
                    key={`sec-${effectiveSection}-${pageTurn.sweepKey}`}
                    className={`gh-body${
                      pageTurn.phase === "entering" || pageTurn.phase === "cover-enter"
                        ? " is-cascade"
                        : ""
                    }`}
                  >
                    {effectiveSection === 2 ? (
                      /* ==================== SECTION 2: DETAIL ACARA, RUNDOWN, DRESSCODE & GALERI ==================== */
                      <>
                        {showProfilUtama ? (
                          <section className="gh-profile-section">
                            <OakShieldCrestSvg
                              initial={monogramInitial}
                              age={monogramAge}
                              variant="card"
                              uid="sec2-crest"
                              className="gh-crest-svg"
                            />

                            {profilePhotoUrl ? (
                              <div className="gh-profile-photo-wrap">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={profilePhotoUrl}
                                  alt={celebrantName}
                                  className="gh-profile-photo"
                                />
                              </div>
                            ) : null}

                            <span className="gh-kicker">{judulSampul}</span>
                            <h2 className="gh-celebrant-name">{celebrantName}</h2>
                            <p className="gh-event-copper">{labelAcara}</p>

                            <div className="gh-copper-rule" aria-hidden="true">
                              <span className="gh-copper-rule-line" />
                              <span className="gh-copper-diamond" />
                              <span className="gh-copper-rule-line" />
                            </div>

                            <p className="gh-parent-line">
                              {sekeluargaText}
                              <strong>{parentName}</strong>
                            </p>

                            <blockquote className="gh-greeting-quote">{ayatOrGreeting}</blockquote>
                          </section>
                        ) : null}

                        {/* COUNTDOWN & WAKTU / LOKASI */}
                        <section>
                          <div className="gh-section-head">
                            <span className="gh-kicker">Save The Evening</span>
                            <h3 className="gh-section-title">Waktu &amp; Lokasi</h3>
                            <div className="gh-copper-rule" aria-hidden="true">
                              <span className="gh-copper-rule-line" />
                              <span className="gh-copper-diamond" />
                              <span className="gh-copper-rule-line" />
                            </div>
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
                              <div className="gh-detail-row">
                                <strong>{tanggalSampul}</strong>
                              </div>
                              <div className="gh-detail-row">{jamAcara}</div>
                              <div className="gh-detail-row">{lokasiAcara}</div>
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

                        {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                        {/* RUNDOWN SESI ACARA (Standard Ulang Tahun, opsional dapat dimatikan) */}
                        {showRundown ? (
                          <section>
                            <div className="gh-section-head">
                              <span className="gh-kicker">Evening Programme</span>
                              <h3 className="gh-section-title">Rundown Acara</h3>
                              <div className="gh-copper-rule" aria-hidden="true">
                                <span className="gh-copper-rule-line" />
                                <span className="gh-copper-diamond" />
                                <span className="gh-copper-rule-line" />
                              </div>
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
                          <section>
                            <div className="gh-section-head">
                              <span className="gh-kicker">Attire Guide</span>
                              <h3 className="gh-section-title">Dresscode</h3>
                              <div className="gh-copper-rule" aria-hidden="true">
                                <span className="gh-copper-rule-line" />
                                <span className="gh-copper-diamond" />
                                <span className="gh-copper-rule-line" />
                              </div>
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

                        {/* HIBURAN */}
                        {showHiburan ? (
                          <section>
                            <div className="gh-section-head">
                              <span className="gh-kicker">Evening Highlights</span>
                              <h3 className="gh-section-title">Hiburan &amp; Sajian</h3>
                              <div className="gh-copper-rule" aria-hidden="true">
                                <span className="gh-copper-rule-line" />
                                <span className="gh-copper-diamond" />
                                <span className="gh-copper-rule-line" />
                              </div>
                            </div>
                            <div className="gh-hiburan-box">{hiburanText}</div>
                          </section>
                        ) : null}

                        {/* TOMBOL LANJUT KE SECTION 3 (TANPA TOMBOL KEMBALI KE SAMPUL) */}
                        <div className="gh-nav-row">
                          <button
                            type="button"
                            onClick={() => goSection(3)}
                            className="gh-nav-btn"
                          >
                            <span>Konfirmasi Kehadiran &amp; Ucapan</span>
                            <span aria-hidden="true">→</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      /* ==================== SECTION 3: TURUT MENGUNDANG, AMPLOP DIGITAL & RSVP ==================== */
                      <>
                        {/* TURUT MENGUNDANG (selalu di bagian paling atas Section 3 bila aktif) */}
                        {showTurutMengundang && turutList.length > 0 ? (
                          <section>
                            <div className="gh-section-head">
                              <span className="gh-kicker">With Esteem</span>
                              <h3 className="gh-section-title">Turut Mengundang</h3>
                              <div className="gh-copper-rule" aria-hidden="true">
                                <span className="gh-copper-rule-line" />
                                <span className="gh-copper-diamond" />
                                <span className="gh-copper-rule-line" />
                              </div>
                            </div>
                            <div className="gh-turut-box">
                              <ul className="gh-turut-list">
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
                            <div className="gh-section-head">
                              <span className="gh-kicker">Milestone Gift</span>
                              <h3 className="gh-section-title">Kirim Hadiah</h3>
                              <div className="gh-copper-rule" aria-hidden="true">
                                <span className="gh-copper-rule-line" />
                                <span className="gh-copper-diamond" />
                                <span className="gh-copper-rule-line" />
                              </div>
                            </div>

                            <div className="gh-gift-box">
                              {accounts.length > 1 ? (
                                <div className="gh-bank-tabs">
                                  {accounts.map((acc, idx) => (
                                    <button
                                      key={`${acc.label}-${idx}`}
                                      type="button"
                                      onClick={() => {
                                        setSelectedAccIdx(idx);
                                        setCopiedAcc(false);
                                      }}
                                      className={`gh-bank-tab${selectedAccIdx === idx ? " is-active" : ""}`}
                                    >
                                      {acc.label}
                                    </button>
                                  ))}
                                </div>
                              ) : null}

                              <div className="gh-bank-number">{activeAccount.no}</div>
                              <div className="gh-bank-holder">
                                {activeAccount.label} · a.n. {activeAccount.name}
                              </div>
                              <button
                                type="button"
                                onClick={handleCopyAccount}
                                className="gh-copy-btn"
                              >
                                {copiedAcc ? "✓ Nomor Disalin" : "Salin Nomor Rekening"}
                              </button>
                            </div>
                          </section>
                        ) : null}

                        {/* RSVP & UCAPAN (tanpa daftar riwayat ucapan publik tamu lain) */}
                        <section>
                          <div className="gh-section-head">
                            <span className="gh-kicker">R.S.V.P.</span>
                            <h3 className="gh-section-title">Konfirmasi &amp; Ucapan</h3>
                            <div className="gh-copper-rule" aria-hidden="true">
                              <span className="gh-copper-rule-line" />
                              <span className="gh-copper-diamond" />
                              <span className="gh-copper-rule-line" />
                            </div>
                          </div>

                          <form onSubmit={handleRsvpSubmit} className="gh-rsvp-form">
                            <div className="gh-field">
                              <label htmlFor="gh-rsvp-nama">Nama Tamu</label>
                              <input
                                id="gh-rsvp-nama"
                                type="text"
                                className="gh-input"
                                value={rsvpNama}
                                onChange={(e) => setRsvpNama(e.target.value)}
                                placeholder="Tuliskan nama Anda"
                                required
                              />
                            </div>

                            <div className="gh-field">
                              <label>Konfirmasi Kehadiran</label>
                              <div className="gh-attend-row">
                                <button
                                  type="button"
                                  onClick={() => setRsvpHadir(true)}
                                  className={`gh-attend-btn${rsvpHadir ? " is-active" : ""}`}
                                >
                                  ✓ Hadir Merayakan
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setRsvpHadir(false)}
                                  className={`gh-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                                >
                                  Maaf Berhalangan
                                </button>
                              </div>
                            </div>

                            <div className="gh-field">
                              <label htmlFor="gh-rsvp-ucapan">Ucapan &amp; Doa</label>
                              <textarea
                                id="gh-rsvp-ucapan"
                                className="gh-textarea"
                                value={rsvpUcapan}
                                onChange={(e) => setRsvpUcapan(e.target.value)}
                                placeholder="Tuliskan doa dan ucapan terbaik Anda..."
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={rsvpLoading}
                              className="gh-submit-btn"
                            >
                              {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi"}
                            </button>

                            {rsvpMsg ? <p className="gh-rsvp-msg">{rsvpMsg}</p> : null}
                          </form>
                        </section>

                        <div className="gh-nav-row">
                          <button
                            type="button"
                            onClick={() => goSection(2)}
                            className="gh-nav-btn is-secondary"
                          >
                            <span aria-hidden="true">←</span>
                            <span>Kembali ke Detail Acara</span>
                          </button>
                        </div>

                        <footer className="gh-footer">
                          <OakShieldCrestSvg
                            initial={monogramInitial}
                            age={monogramAge}
                            variant="card"
                            uid="footer-crest"
                            className="gh-footer-crest"
                          />
                          <p className="gh-footer-text">{footerText}</p>
                        </footer>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
