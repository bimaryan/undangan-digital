"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingTerracottaCouture } from "@/themes/shared/FallingTerracottaCouture";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { TerracottaCoutureGallery } from "./TerracottaCoutureGallery";
import "./terracotta-couture.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Keluarga Nayla" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Keluarga Nayla" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Nayla" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#F6EFE4", "#B5481C", "#C99A4E", "#4A2E1F"];

const DEFAULT_RUNDOWN = [
  {
    time: "16.00",
    title: "Welcome Reception & Editorial Photo Corner",
    desc: "Registrasi tamu, sajian teh & canapé hangat, serta sesi foto bersama di sudut bunga.",
  },
  {
    time: "17.30",
    title: "Birthday Toast & Candle Wishes",
    desc: "Sambutan hangat keluarga, doa syukur, pemotongan kue, dan momen tiup lilin.",
  },
  {
    time: "18.30",
    title: "Intimate Dinner & Acoustic Evening",
    desc: "Santap malam bersama dalam suasana hangat, permainan seru, dan berbagi kenangan.",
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

const MONTH_SHORT_ID = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MEI",
  "JUN",
  "JUL",
  "AGU",
  "SEP",
  "OKT",
  "NOV",
  "DES",
];

const UNSEAL_BURST_PETALS = [
  { tx: "-132px", ty: "-136px", rot: "-42deg", delay: "0.02s", scale: 1.1 },
  { tx: "138px", ty: "-124px", rot: "38deg", delay: "0.05s", scale: 1.0 },
  { tx: "-162px", ty: "-22px", rot: "-68deg", delay: "0.08s", scale: 0.92 },
  { tx: "164px", ty: "-16px", rot: "54deg", delay: "0.06s", scale: 0.96 },
  { tx: "-102px", ty: "96px", rot: "-32deg", delay: "0.10s", scale: 0.88 },
  { tx: "112px", ty: "92px", rot: "46deg", delay: "0.11s", scale: 0.92 },
  { tx: "8px", ty: "-174px", rot: "16deg", delay: "0.03s", scale: 1.14 },
  { tx: "-18px", ty: "136px", rot: "-24deg", delay: "0.09s", scale: 0.86 },
];

const UNSEAL_BURST_EMBERS = [
  { tx: "-96px", ty: "-82px", size: 8, delay: "0s" },
  { tx: "88px", ty: "-98px", size: 6, delay: "0.04s" },
  { tx: "-132px", ty: "24px", size: 7, delay: "0.06s" },
  { tx: "126px", ty: "38px", size: 9, delay: "0.03s" },
  { tx: "-48px", ty: "-140px", size: 6, delay: "0.05s" },
  { tx: "54px", ty: "118px", size: 7, delay: "0.08s" },
  { tx: "-62px", ty: "112px", size: 5, delay: "0.09s" },
  { tx: "148px", ty: "-66px", size: 6, delay: "0.07s" },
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

function formatCompactCoverTime(raw: string): string {
  const match = raw.match(/(\d{1,2}[.:]\d{2})/);
  if (match) return `${match[1]} WIB`;
  return raw;
}

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T16:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2027-05-03T16:00:00+07:00");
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
    shortMonthYear: `${MONTH_SHORT_ID[month]} ${year}`,
    dayNumPadded: String(highlightDay).padStart(2, "0"),
    highlightDay,
    cells,
  };
}

function MiniBlossomSvg() {
  return (
    <svg viewBox="0 0 28 28" width="100%" height="100%" fill="none">
      <circle cx="14" cy="6.2" r="4" fill="#C85A26" stroke="#E4C486" strokeWidth="1" />
      <circle cx="21.4" cy="11.6" r="4" fill="#B5481C" stroke="#E4C486" strokeWidth="1" />
      <circle cx="18.6" cy="20.4" r="4" fill="#C85A26" stroke="#E4C486" strokeWidth="1" />
      <circle cx="9.4" cy="20.4" r="4" fill="#9E3A14" stroke="#E4C486" strokeWidth="1" />
      <circle cx="6.6" cy="11.6" r="4" fill="#C85A26" stroke="#E4C486" strokeWidth="1" />
      <circle cx="14" cy="14" r="2.9" fill="#E8C988" />
    </svg>
  );
}

export default function TerracottaCoutureTheme({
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
  const [ribbonPhase, setRibbonPhase] = useState<"sealed" | "unsealing" | "opened">(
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

  // Content fields with warm Terracotta Couture birthday defaults
  const judulSampul = (dj.judul_sampul || "BIRTHDAY INVITATION").trim();
  const celebrantName = (data?.nama_anak || "Nayla").trim();
  const labelAcara = (dj.label_acara || "21st Birthday Dinner").replace(/:$/, "").trim();
  const parentName = (data?.nama_orang_tua || "Keluarga Bpk. Aditya & Ibu Laras").trim();
  const sekeluargaText = (dj.sekeluarga || "Dengan penuh syukur dan kehangatan").trim();
  const ayatOrGreeting =
    data?.ayat?.trim() ||
    "Merupakan kebahagiaan tersendiri apabila Anda berkenan hadir untuk merayakan bertambahnya usia, berbagi doa, dan menikmati makan malam penuh kehangatan bersama kami.";
  const footerText = (
    dj.footer_text || "Terima kasih atas doa tulus dan kehadiran Anda di momen istimewa ini."
  ).trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Minggu").trim();
  const tanggalAcara = (dj.tanggal_acara || "03 Mei 2027").trim();
  const tanggalSampul = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 16.00 WIB");
  const compactCoverTime = formatCompactCoverTime(jamAcara);
  const lokasiAcara = (data?.lokasi || "The Terracotta Conservatory, Jakarta").trim();
  const mapsUrl = (data?.maps_url || "").trim();
  const hiburanText = (
    data?.hiburan || "Acoustic Guitar & Cello, Artisan Tea Bar & Polaroid Corner"
  ).trim();

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Nuansa Warm Ivory, Terracotta, Champagne Gold, atau Deep Espresso"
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Golden Hour Serenade";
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
    if (ribbonPhase !== "sealed") return;
    setRibbonPhase("unsealing");
    setBurstKey((k) => k + 1);
    scheduleTimer(() => {
      setRibbonPhase("opened");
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
          slug: data?.slug || "terracotta-couture",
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
    <TerracottaCoutureGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
  ) : null;

  return (
    <div className={`theme-terracotta-couture${previewMode ? " is-preview" : ""}`}>
      <FallingTerracottaCouture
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

      {/* ==================== SECTION 1: EDITORIAL LEANING BLIND-EMBOSS & COPPER WAX SEAL COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`tc-cover${ribbonPhase === "unsealing" ? " is-unsealing" : ""}`}
          aria-label="Sampul Undangan Terracotta Couture"
        >
          <div className="tc-cover-stage">
            <div className="tc-cover-tray-rim" aria-hidden="true" />

            <div className="tc-cover-card">
              <div className="tc-cover-copy">
                <span className="tc-cover-kicker">{judulSampul}</span>
                <span className="tc-cover-subkicker">TOGETHER WITH FAMILY</span>
                <h1 className="tc-cover-name">{celebrantName}</h1>
                <p className="tc-cover-label">{labelAcara}</p>

                {/* Editorial Split Date matching reference */}
                <div className="tc-cover-date-row">
                  <span className="tc-date-wing">{hariAcara}</span>
                  <div className="tc-date-center">
                    <span className="tc-date-daynum">{calendar.dayNumPadded}</span>
                    <span className="tc-date-monthyr">{calendar.shortMonthYear}</span>
                  </div>
                  <span className="tc-date-wing">{compactCoverTime}</span>
                </div>

                <p className="tc-cover-venue">{lokasiAcara}</p>

                {/* Interactive Terracotta Velvet Ribbon + Metallic Copper Wax Seal */}
                <div className="tc-ribbon-wrap">
                  <span className="tc-ribbon-band is-left" aria-hidden="true" />
                  <span className="tc-ribbon-band is-right" aria-hidden="true" />
                  <span className="tc-seal-halo" aria-hidden="true" />
                  {ribbonPhase === "unsealing" ? (
                    <div className="tc-unseal-burst" aria-hidden="true">
                      {UNSEAL_BURST_PETALS.map((pt, idx) => (
                        <span
                          key={`pt-${idx}`}
                          className="tc-burst-petal"
                          style={
                            {
                              "--tx": pt.tx,
                              "--ty": pt.ty,
                              "--rot": pt.rot,
                              "--sc": pt.scale,
                              animationDelay: pt.delay,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                      {UNSEAL_BURST_EMBERS.map((em, idx) => (
                        <span
                          key={`em-${idx}`}
                          className="tc-burst-ember"
                          style={
                            {
                              width: em.size,
                              height: em.size,
                              "--tx": em.tx,
                              "--ty": em.ty,
                              animationDelay: em.delay,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleOpenInvitation}
                    className="tc-wax-seal-btn"
                    aria-label="Klik segel lilin tembaga untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/terracotta-couture-wax-seal.png"
                      alt="Segel Lilin Terracotta Couture"
                      className="tc-wax-seal-img"
                    />
                  </button>
                </div>
              </div>
              <span className="tc-cover-fold-sheen" aria-hidden="true" />
            </div>

            {/* Guest Name Plaque & Open CTA */}
            <div className="tc-cover-guest-bar">
              <div className="tc-guest-label">Kepada Yth.</div>
              <div className="tc-guest-name">{guestName}</div>
              <button
                type="button"
                onClick={handleOpenInvitation}
                className="tc-open-btn"
              >
                <span>Buka Undangan</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        <main className="tc-stage">
          {/* Warm Champagne-Gold Silk & Terracotta Blossoms Sweep Veil during Page-Turn */}
          {pageTurn.phase !== "idle" && pageTurn.phase !== "cover-enter" ? (
            <div
              key={pageTurn.sweepKey}
              className={`tc-page-veil is-${pageTurn.dir}${previewMode ? " is-contained" : ""}`}
              aria-hidden="true"
            >
              <span className="tc-veil-silk" />
              <span className="tc-veil-blossom is-1">
                <MiniBlossomSvg />
              </span>
              <span className="tc-veil-blossom is-2">
                <MiniBlossomSvg />
              </span>
              <span className="tc-veil-blossom is-3">
                <MiniBlossomSvg />
              </span>
            </div>
          ) : null}

          <div
            className={`tc-main-card-outer${
              pageTurn.phase !== "idle"
                ? ` is-turn-${pageTurn.phase} is-dir-${pageTurn.dir}`
                : ""
            }`}
          >
            <div className="tc-main-card">
              <span className="tc-card-sheen" aria-hidden="true" />

              {/* Authentic Transparent Embroidered Terracotta Cosmos Corners */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/terracotta-couture-flower-tr.png"
                alt=""
                aria-hidden="true"
                className="tc-corner-flower is-tr"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/terracotta-couture-flower-bl.png"
                alt=""
                aria-hidden="true"
                className="tc-corner-flower is-bl"
              />

              <div
                key={`sec-${effectiveSection}-${pageTurn.sweepKey}`}
                className={`tc-body${
                  pageTurn.phase === "entering" || pageTurn.phase === "cover-enter"
                    ? " is-cascade"
                    : ""
                }`}
              >
                {effectiveSection === 2 ? (
                  /* ==================== SECTION 2: DETAIL ACARA, RUNDOWN, DRESSCODE & GALERI ==================== */
                  <>
                    {showProfilUtama ? (
                      <section className="tc-profile-section">
                        {profilePhotoUrl ? (
                          <div className="tc-profile-photo-wrap">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={profilePhotoUrl}
                              alt={celebrantName}
                              className="tc-profile-photo"
                            />
                          </div>
                        ) : null}

                        <span className="tc-kicker">{judulSampul}</span>
                        <h2 className="tc-celebrant-name">{celebrantName}</h2>
                        <p className="tc-event-script">{labelAcara}</p>

                        <div className="tc-gold-rule" aria-hidden="true">
                          <span className="tc-gold-rule-line" />
                          <span className="tc-gold-diamond" />
                          <span className="tc-gold-rule-line" />
                        </div>

                        <p className="tc-parent-line">
                          {sekeluargaText}
                          <strong>{parentName}</strong>
                        </p>

                        <blockquote className="tc-greeting-quote">{ayatOrGreeting}</blockquote>
                      </section>
                    ) : null}

                    {/* COUNTDOWN & DETAIL WAKTU / LOKASI */}
                    <section>
                      <div className="tc-section-head">
                        <span className="tc-kicker">Save The Date</span>
                        <h3 className="tc-section-title">Waktu &amp; Lokasi</h3>
                        <div className="tc-gold-rule" aria-hidden="true">
                          <span className="tc-gold-rule-line" />
                          <span className="tc-gold-diamond" />
                          <span className="tc-gold-rule-line" />
                        </div>
                      </div>

                      {showCountdown ? (
                        <div className="tc-countdown-grid" aria-label="Hitung mundur acara">
                          <div className="tc-count-box">
                            <span className="tc-count-val">{countdown.days}</span>
                            <span className="tc-count-lbl">Hari</span>
                          </div>
                          <div className="tc-count-box">
                            <span className="tc-count-val">{countdown.hours}</span>
                            <span className="tc-count-lbl">Jam</span>
                          </div>
                          <div className="tc-count-box">
                            <span className="tc-count-val">{countdown.mins}</span>
                            <span className="tc-count-lbl">Menit</span>
                          </div>
                          <div className="tc-count-box">
                            <span className="tc-count-val">{countdown.secs}</span>
                            <span className="tc-count-lbl">Detik</span>
                          </div>
                        </div>
                      ) : null}

                      <div className="tc-event-card">
                        <div className="tc-cal-head">{calendar.monthYear}</div>
                        <div className="tc-cal-grid" aria-hidden="true">
                          {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((dow) => (
                            <span key={dow} className="tc-cal-dow">
                              {dow}
                            </span>
                          ))}
                          {calendar.cells.map((day, idx) => (
                            <span
                              key={idx}
                              className={`tc-cal-day${day === calendar.highlightDay ? " is-active" : ""}`}
                            >
                              {day ?? ""}
                            </span>
                          ))}
                        </div>

                        <div className="tc-detail-list">
                          <div className="tc-detail-row">
                            <strong>{tanggalSampul}</strong>
                          </div>
                          <div className="tc-detail-row">{jamAcara}</div>
                          <div className="tc-detail-row">{lokasiAcara}</div>
                        </div>

                        {mapsUrl ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tc-maps-btn"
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
                        <div className="tc-section-head">
                          <span className="tc-kicker">Event Schedule</span>
                          <h3 className="tc-section-title">Rundown Acara</h3>
                          <div className="tc-gold-rule" aria-hidden="true">
                            <span className="tc-gold-rule-line" />
                            <span className="tc-gold-diamond" />
                            <span className="tc-gold-rule-line" />
                          </div>
                        </div>

                        <div className="tc-rundown-list">
                          {rundownItems.map((item, idx) => (
                            <div key={idx} className="tc-rundown-item">
                              {item.time ? (
                                <span className="tc-rundown-time">{item.time}</span>
                              ) : null}
                              <h4 className="tc-rundown-title">{item.title}</h4>
                              {item.desc ? <p className="tc-rundown-desc">{item.desc}</p> : null}
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null}

                    {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                    {/* DRESSCODE PALETTE */}
                    {showDresscode ? (
                      <section>
                        <div className="tc-section-head">
                          <span className="tc-kicker">Attire Guide</span>
                          <h3 className="tc-section-title">Dresscode</h3>
                          <div className="tc-gold-rule" aria-hidden="true">
                            <span className="tc-gold-rule-line" />
                            <span className="tc-gold-diamond" />
                            <span className="tc-gold-rule-line" />
                          </div>
                        </div>

                        <div className="tc-dresscode-box">
                          <div className="tc-swatch-row">
                            {dresscodeSwatches.map((hex, idx) => (
                              <span
                                key={`${hex}-${idx}`}
                                className="tc-swatch-dot"
                                style={{ backgroundColor: hex }}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <p className="tc-dresscode-note">{dresscodeNote}</p>
                        </div>
                      </section>
                    ) : null}

                    {/* HIBURAN */}
                    {showHiburan ? (
                      <section>
                        <div className="tc-section-head">
                          <span className="tc-kicker">Celebration Highlights</span>
                          <h3 className="tc-section-title">Hiburan &amp; Sajian</h3>
                          <div className="tc-gold-rule" aria-hidden="true">
                            <span className="tc-gold-rule-line" />
                            <span className="tc-gold-diamond" />
                            <span className="tc-gold-rule-line" />
                          </div>
                        </div>
                        <div className="tc-hiburan-box">{hiburanText}</div>
                      </section>
                    ) : null}

                    {/* TOMBOL LANJUT KE SECTION 3 (TANPA TOMBOL KEMBALI KE SAMPUL) */}
                    <div className="tc-nav-row">
                      <button
                        type="button"
                        onClick={() => goSection(3)}
                        className="tc-nav-btn"
                      >
                        <span>Konfirmasi Kehadiran &amp; Ucapan</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </>
                ) : (
                  /* ==================== SECTION 3: TURUT MENGUNDANG, AMPLOP DIGITAL & RSVP ==================== */
                  <>
                    {/* TURUT MENGUNDANG (paling atas Section 3 bila aktif) */}
                    {showTurutMengundang && turutList.length > 0 ? (
                      <section>
                        <div className="tc-section-head">
                          <span className="tc-kicker">With Warm Regards</span>
                          <h3 className="tc-section-title">Turut Mengundang</h3>
                          <div className="tc-gold-rule" aria-hidden="true">
                            <span className="tc-gold-rule-line" />
                            <span className="tc-gold-diamond" />
                            <span className="tc-gold-rule-line" />
                          </div>
                        </div>
                        <div className="tc-turut-box">
                          <ul className="tc-turut-list">
                            {turutList.map((name, idx) => (
                              <li key={idx}>{name}</li>
                            ))}
                          </ul>
                        </div>
                      </section>
                    ) : null}

                    {/* AMPLOP DIGITAL / GIFT */}
                    {showAmplop && activeAccount ? (
                      <section>
                        <div className="tc-section-head">
                          <span className="tc-kicker">Birthday Gift</span>
                          <h3 className="tc-section-title">Kirim Hadiah</h3>
                          <div className="tc-gold-rule" aria-hidden="true">
                            <span className="tc-gold-rule-line" />
                            <span className="tc-gold-diamond" />
                            <span className="tc-gold-rule-line" />
                          </div>
                        </div>

                        <div className="tc-gift-box">
                          {accounts.length > 1 ? (
                            <div className="tc-bank-tabs">
                              {accounts.map((acc, idx) => (
                                <button
                                  key={`${acc.label}-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    setSelectedAccIdx(idx);
                                    setCopiedAcc(false);
                                  }}
                                  className={`tc-bank-tab${selectedAccIdx === idx ? " is-active" : ""}`}
                                >
                                  {acc.label}
                                </button>
                              ))}
                            </div>
                          ) : null}

                          <div className="tc-bank-number">{activeAccount.no}</div>
                          <div className="tc-bank-holder">
                            {activeAccount.label} · a.n. {activeAccount.name}
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="tc-copy-btn"
                          >
                            {copiedAcc ? "✓ Nomor Disalin" : "Salin Nomor Rekening"}
                          </button>
                        </div>
                      </section>
                    ) : null}

                    {/* RSVP & UCAPAN (tanpa daftar riwayat ucapan publik tamu lain) */}
                    <section>
                      <div className="tc-section-head">
                        <span className="tc-kicker">Kindly Reply</span>
                        <h3 className="tc-section-title">RSVP &amp; Ucapan</h3>
                        <div className="tc-gold-rule" aria-hidden="true">
                          <span className="tc-gold-rule-line" />
                          <span className="tc-gold-diamond" />
                          <span className="tc-gold-rule-line" />
                        </div>
                      </div>

                      <form onSubmit={handleRsvpSubmit} className="tc-rsvp-form">
                        <div className="tc-field">
                          <label htmlFor="tc-rsvp-nama">Nama Tamu</label>
                          <input
                            id="tc-rsvp-nama"
                            type="text"
                            className="tc-input"
                            value={rsvpNama}
                            onChange={(e) => setRsvpNama(e.target.value)}
                            placeholder="Tuliskan nama Anda"
                            required
                          />
                        </div>

                        <div className="tc-field">
                          <label>Konfirmasi Kehadiran</label>
                          <div className="tc-attend-row">
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(true)}
                              className={`tc-attend-btn${rsvpHadir ? " is-active" : ""}`}
                            >
                              ✓ Hadir Merayakan
                            </button>
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(false)}
                              className={`tc-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                            >
                              Maaf Berhalangan
                            </button>
                          </div>
                        </div>

                        <div className="tc-field">
                          <label htmlFor="tc-rsvp-ucapan">Ucapan &amp; Doa</label>
                          <textarea
                            id="tc-rsvp-ucapan"
                            className="tc-textarea"
                            value={rsvpUcapan}
                            onChange={(e) => setRsvpUcapan(e.target.value)}
                            placeholder="Tuliskan doa dan ucapan hangat untuk yang berulang tahun..."
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={rsvpLoading}
                          className="tc-submit-btn"
                        >
                          {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi"}
                        </button>

                        {rsvpMsg ? <p className="tc-rsvp-msg">{rsvpMsg}</p> : null}
                      </form>
                    </section>

                    <div className="tc-nav-row">
                      <button
                        type="button"
                        onClick={() => goSection(2)}
                        className="tc-nav-btn is-secondary"
                      >
                        <span aria-hidden="true">←</span>
                        <span>Kembali ke Detail Acara</span>
                      </button>
                    </div>

                    <footer className="tc-footer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/terracotta-couture-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="tc-footer-seal"
                      />
                      <p className="tc-footer-text">{footerText}</p>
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
