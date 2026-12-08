"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingCrimsonSpider } from "@/themes/shared/FallingCrimsonSpider";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { CrimsonSpiderGallery } from "./CrimsonSpiderGallery";
import "./crimson-spider.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Keluarga Kenzo" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Keluarga Kenzo" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Kenzo" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#C81E2B", "#202D48", "#D5DCE6", "#FAFBFD"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.00",
    title: "Open Gate & Photo Booth",
    desc: "Registrasi tamu, pemakaian topeng superhero & sesi foto bersama.",
  },
  {
    time: "16.00",
    title: "Sambutan & Tiup Lilin",
    desc: "Doa ulang tahun, potong kue spesial, dan tiup lilin bersama sahabat.",
  },
  {
    time: "17.00",
    title: "Games, Makan & Goodie Bag",
    desc: "Permainan seru bertema superhero, makan bersama, dan pembagian suvenir.",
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
    const parsed = new Date(`${clean}T15:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-19T15:00:00+07:00");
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

/** Crisp Metallic Silver Corner Spiderweb SVG */
function SilverCornerWeb({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <g stroke="#D5DCE6" strokeWidth="1.2" strokeLinecap="round">
        <line x1="0" y1="0" x2="116" y2="10" />
        <line x1="0" y1="0" x2="102" y2="48" />
        <line x1="0" y1="0" x2="78" y2="82" />
        <line x1="0" y1="0" x2="42" y2="106" />
        <line x1="0" y1="0" x2="10" y2="116" />
        <path d="M 30 3 Q 27 14 25 14 Q 20 20 18 22 Q 11 26 3 30" />
        <path d="M 58 6 Q 52 24 48 25 Q 39 39 36 42 Q 21 51 6 58" />
        <path d="M 88 8 Q 78 36 74 37 Q 60 59 56 62 Q 33 77 8 88" />
        <path d="M 112 10 Q 98 46 94 48 Q 76 74 72 78 Q 44 96 10 112" />
      </g>
    </svg>
  );
}

/** Metallic Silver Spiderweb Pattern for 3D Crimson Envelope Liner */
function SilverWebLinerSvg() {
  return (
    <svg
      viewBox="0 0 300 180"
      fill="none"
      style={{ width: "100%", height: "100%", display: "block" }}
      aria-hidden="true"
    >
      <g stroke="rgba(120, 134, 156, 0.52)" strokeWidth="1.3">
        <line x1="150" y1="90" x2="20" y2="0" />
        <line x1="150" y1="90" x2="85" y2="0" />
        <line x1="150" y1="90" x2="150" y2="0" />
        <line x1="150" y1="90" x2="215" y2="0" />
        <line x1="150" y1="90" x2="280" y2="0" />
        <line x1="150" y1="90" x2="0" y2="48" />
        <line x1="150" y1="90" x2="300" y2="48" />
        <path d="M 118 65 Q 134 55 150 62 Q 166 55 182 65" />
        <path d="M 88 45 Q 118 28 150 38 Q 182 28 212 45" />
        <path d="M 55 24 Q 102 6 150 16 Q 198 6 245 24" />
        <path d="M 122 80 Q 150 72 178 80" />
      </g>
    </svg>
  );
}

export default function CrimsonSpiderTheme({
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
  const [envelopePhase, setEnvelopePhase] = useState<"sealed" | "unsealing" | "opened">(
    previewMode && previewSection && previewSection > 1 ? "opened" : "sealed"
  );
  const [section, setSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [burstKey, setBurstKey] = useState(0);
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

  // Derive active view directly in previewMode (avoids cascading setState in effects)
  const effectiveIsOpen = previewMode && previewSection ? previewSection > 1 : isOpen;
  const effectiveSection: 2 | 3 =
    previewMode && previewSection ? (previewSection === 3 ? 3 : 2) : section;

  // Feature flags (100% compatible with ulangtahun personalization checklist)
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

  // Content fields with authentic Crimson Spider birthday defaults
  const judulSampul = (dj.judul_sampul || "YOU ARE INVITED TO").trim();
  const celebrantName = (data?.nama_anak || "KENZO'S").trim();
  const labelAcara = (dj.label_acara || "5TH BIRTHDAY PARTY").replace(/:$/, "").trim();
  const parentName = (data?.nama_orang_tua || "Keluarga Bpk. Arif & Ibu Sari").trim();
  const sekeluargaText = (dj.sekeluarga || "Dengan penuh sukacita").trim();
  const ayatOrGreeting =
    data?.ayat?.trim() ||
    "Mari bergabung untuk makanan lezat, permainan seru, dan petualangan ulang tahun bertema superhero bersama sahabat dan keluarga!";
  const footerText = (
    dj.footer_text || "Sampai jumpa dan mari rayakan momen spesial ini bersama!"
  ).trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const tanggalSampul = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 15.00 WIB");
  const lokasiAcara = (data?.lokasi || "Atrium Party Hall, Jakarta").trim();
  const mapsUrl = (data?.maps_url || "").trim();
  const hiburanText = (data?.hiburan || "Live Acoustic, Superhero Games & Photo Booth").trim();

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Nuansa Crimson Red, Deep Royal Navy, atau Metallic Silver"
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Birthday Hero Theme";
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

  const handleOpenEnvelope = () => {
    if (envelopePhase !== "sealed") return;
    setEnvelopePhase("unsealing");
    setBurstKey((k) => k + 1);
    window.setTimeout(() => {
      setEnvelopePhase("opened");
      setIsOpen(true);
      setSection(2);
      onPreviewSectionChange?.(2);
      if (!previewMode) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 820);
  };

  const goSection = (next: 2 | 3) => {
    setSection(next);
    onPreviewSectionChange?.(next);
    if (!previewMode) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const activeAccount = accounts[selectedAccIdx] || accounts[0];
  const handleCopyAccount = async () => {
    if (!activeAccount?.no) return;
    try {
      await navigator.clipboard.writeText(activeAccount.no.replace(/\s+/g, ""));
      setCopiedAcc(true);
      window.setTimeout(() => setCopiedAcc(false), 2000);
    } catch {
      setCopiedAcc(false);
    }
  };

  const googleCalendarUrl = (() => {
    const startStr = `${eventDateObj.getFullYear()}${String(eventDateObj.getMonth() + 1).padStart(
      2,
      "0"
    )}${String(eventDateObj.getDate()).padStart(2, "0")}T080000Z`;
    const endStr = `${eventDateObj.getFullYear()}${String(eventDateObj.getMonth() + 1).padStart(
      2,
      "0"
    )}${String(eventDateObj.getDate()).padStart(2, "0")}T120000Z`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      `${celebrantName} - ${labelAcara}`
    )}&dates=${startStr}/${endStr}&location=${encodeURIComponent(lokasiAcara)}`;
  })();

  const handleSubmitRsvp = async (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpNama.trim() || !rsvpUcapan.trim()) {
      setRsvpMsg("Mohon lengkapi nama tamu dan ucapan ulang tahun terlebih dahulu.");
      return;
    }
    if (previewMode) {
      setRsvpMsg("Terima kasih! Konfirmasi kehadiran & ucapan Anda sudah tercatat.");
      setRsvpUcapan("");
      return;
    }
    setRsvpLoading(true);
    setRsvpMsg(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data?.slug || "crimson-spider",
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

  // Gallery block positioned dynamically according to gridSpec.timelineBeforeGallery
  const gallerySectionBlock = showGallery ? (
    <CrimsonSpiderGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
  ) : null;

  return (
    <div className={`theme-crimson-spider${previewMode ? " is-preview" : ""}`}>
      <FallingCrimsonSpider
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

      {/* ==================== SECTION 1: 1:1 LAYERED STATIONERY DIORAMA COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`cs-cover${envelopePhase === "unsealing" ? " is-unsealing" : ""}`}
          aria-label="Sampul Diorama Crimson Spider"
        >
          <div className="cs-diorama-stage">
            {/* 1. TOP-LEFT CRISP WHITE ARCH CARD ("Kindly Reply / Details & Activities") */}
            <div className="cs-dio-arch" aria-hidden="true">
              <div className="cs-dio-arch-inner">
                <span className="cs-dio-arch-label">Kindly Reply</span>
                <div className="cs-dio-arch-lines">
                  <span />
                  <span />
                </div>
                <span className="cs-dio-arch-label" style={{ marginTop: 4 }}>
                  Details &amp; Activities
                </span>
                <div className="cs-dio-arch-lines">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>

            {/* 2. TOP-RIGHT OPEN CRIMSON ENVELOPE WITH SILVER FOIL WEB LINER */}
            <div className="cs-dio-envelope" aria-hidden="true">
              <div className="cs-dio-env-flap">
                <div className="cs-dio-env-liner">
                  <SilverWebLinerSvg />
                </div>
              </div>
              <div className="cs-dio-env-body" />
            </div>

            {/* CLICKABLE RED SPIDER WAX SEAL */}
            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="cs-dio-wax-btn"
              aria-label="Klik segel lilin laba-laba untuk membuka undangan"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/crimson-spider-wax-seal.png"
                alt="Segel Laba-Laba Merah"
                className="cs-wax-seal-img"
              />
            </button>

            {/* 3. MID-LEFT DIE-CUT SPIDER-WEB "VIP PASS" TAG */}
            <div className="cs-dio-vip-tag" aria-hidden="true">
              <svg viewBox="0 0 110 110" className="cs-dio-vip-svg">
                <polygon
                  points="55,6 68,20 88,16 86,36 104,50 90,66 96,86 76,84 62,104 48,88 28,94 30,74 10,60 24,44 18,24 38,26"
                  fill="#FAFBFD"
                  stroke="#202D48"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <circle cx="55" cy="55" r="30" fill="none" stroke="rgba(32,45,72,0.22)" strokeWidth="1.2" />
                <circle cx="55" cy="14" r="3.5" fill="#162647" />
              </svg>
              <div className="cs-dio-vip-text">
                <span className="cs-dio-vip-title">VIP PASS</span>
                <span className="cs-dio-vip-sub">BIRTHDAY</span>
              </div>
            </div>

            {/* 4. CENTER CRISP WHITE FRAMED DEEP ROYAL NAVY MAIN CARD */}
            <div className="cs-dio-card-outer">
              <div className="cs-dio-card">
                <div className="cs-dio-card-art">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/crimson-spider-hero.png?v=2"
                    alt="Crimson Spider"
                  />
                </div>

                <div className="cs-dio-card-body">
                  <span className="cs-invited-kicker">{judulSampul}</span>
                  <h1 className="cs-hero-name">{celebrantName}</h1>
                  <p className="cs-hero-sub">{labelAcara}</p>
                  <p className="cs-dio-meta">
                    {tanggalSampul} | {jamAcara}
                    <br />
                    {lokasiAcara}
                  </p>

                  <button
                    type="button"
                    onClick={handleOpenEnvelope}
                    className="cs-open-btn"
                    style={{ marginTop: 12 }}
                  >
                    <span>Buka Undangan</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 5. BOTTOM-LEFT DEEP ROYAL NAVY ENVELOPE FOR PERSONAL GUEST NAME */}
            <div className="cs-dio-navy-env">
              <div className="cs-dio-guest-label">Kepada Yth.</div>
              <div className="cs-dio-guest-name">{guestName}</div>
            </div>
          </div>
        </section>
      ) : (
        <main className="cs-stage">
          <div className="cs-main-card-outer">
            <div className="cs-main-card">
              <SilverCornerWeb className="cs-corner-web is-bl" />
              <SilverCornerWeb className="cs-corner-web is-br" />
              {effectiveSection === 2 ? (
              /* ==================== SECTION 2: ISI ACARA, RUNDOWN, DRESSCODE & GALERI ==================== */
              <>
                <div className="cs-hero-art-wrap is-compact">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/crimson-spider-hero.png?v=2"
                    alt="Crimson Spider"
                    className="cs-hero-art-img"
                  />
                </div>

                <div className="cs-body">
                  {/* PROFIL UTAMA */}
                  {showProfilUtama ? (
                    <section>
                      {profilePhotoUrl ? (
                        <div className="cs-profile-photo-wrap">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={profilePhotoUrl}
                            alt={celebrantName}
                            className="cs-profile-photo"
                          />
                        </div>
                      ) : null}
                      <span className="cs-invited-kicker">{judulSampul}</span>
                      <h2 className="cs-hero-name" style={{ fontSize: "clamp(32px, 8vw, 44px)" }}>
                        {celebrantName}
                      </h2>
                      <p className="cs-hero-sub">{labelAcara}</p>
                      <p className="cs-welcome-quote">{ayatOrGreeting}</p>
                    </section>
                  ) : null}

                  {/* COUNTDOWN */}
                  {showCountdown ? (
                    <section className="cs-countdown-card">
                      <span className="cs-kicker">Menuju Hari Perayaan</span>
                      <div className="cs-countdown-grid">
                        {[
                          { v: countdown.days, l: "Hari" },
                          { v: countdown.hours, l: "Jam" },
                          { v: countdown.mins, l: "Menit" },
                          { v: countdown.secs, l: "Detik" },
                        ].map((c) => (
                          <div key={c.l} className="cs-cd-box">
                            <span className="cs-cd-num">{c.v}</span>
                            <span className="cs-cd-label">{c.l}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {/* DETAIL ACARA & MINI KALENDER */}
                  <section>
                    <div className="cs-section-head">
                      <span className="cs-kicker">Save The Date</span>
                      <h3 className="cs-section-title">Waktu &amp; Lokasi</h3>
                      <div className="cs-silver-rule" aria-hidden="true">
                        <span className="cs-silver-rule-line" />
                        <span className="cs-silver-rule-dot" />
                        <span className="cs-silver-rule-line" />
                      </div>
                    </div>

                    <div className="cs-detail-panel">
                      <div className="cs-detail-row">
                        <span className="cs-detail-key">Hari</span>
                        <span className="cs-detail-val">{hariAcara}</span>
                      </div>
                      <div className="cs-detail-row">
                        <span className="cs-detail-key">Tanggal</span>
                        <span className="cs-detail-val">{tanggalAcara}</span>
                      </div>
                      <div className="cs-detail-row">
                        <span className="cs-detail-key">Waktu</span>
                        <span className="cs-detail-val">{jamAcara}</span>
                      </div>
                      <div className="cs-detail-row">
                        <span className="cs-detail-key">Tempat</span>
                        <span className="cs-detail-val">{lokasiAcara}</span>
                      </div>

                      <div className="cs-calendar">
                        <div className="cs-calendar-month">{calendar.monthYear}</div>
                        <div className="cs-calendar-grid">
                          {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                            <span key={i} className="cs-cal-dow">
                              {d}
                            </span>
                          ))}
                          {calendar.cells.map((day, idx) => (
                            <span
                              key={idx}
                              className={`cs-cal-day${day === calendar.highlightDay ? " is-highlight" : ""}`}
                            >
                              {day ?? ""}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="cs-btn-row">
                      {mapsUrl ? (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cs-btn-primary"
                        >
                          Buka Google Maps
                        </a>
                      ) : null}
                      <a
                        href={googleCalendarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cs-btn-silver"
                      >
                        Simpan Kalender
                      </a>
                    </div>
                  </section>

                  {/* GALERI (jika kategori non-rundown-first) */}
                  {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* RUNDOWN ACARA — CRISP WHITE ARCH CARD ("DETAILS & ACTIVITIES") */}
                  {showRundown ? (
                    <section className="cs-arch-card">
                      <div className="cs-arch-card-inner">
                        <h3 className="cs-arch-heading">Details &amp; Activities</h3>
                        <p className="cs-arch-sub">Rangkaian Seru Acara Ulang Tahun</p>
                        <div className="cs-rundown-list">
                          {rundownItems.map((item, idx) => (
                            <div key={idx} className="cs-rundown-item">
                              <span className="cs-rundown-time">{item.time || `Sesi ${idx + 1}`}</span>
                              <div>
                                <div className="cs-rundown-title">{item.title}</div>
                                {item.desc ? (
                                  <div className="cs-rundown-desc">{item.desc}</div>
                                ) : null}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  ) : null}

                  {/* DRESSCODE */}
                  {showDresscode ? (
                    <section className="cs-dresscode-card">
                      <span className="cs-kicker">Hero Dresscode</span>
                      <h3 className="cs-section-title" style={{ fontSize: 22 }}>
                        Palet Busana Tamu
                      </h3>
                      <p className="cs-dresscode-note">{dresscodeNote}</p>
                      <div className="cs-swatch-row">
                        {dresscodeSwatches.map((hex, i) => (
                          <span
                            key={`${hex}-${i}`}
                            className="cs-swatch"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {/* GALERI POLAROID / RINGKAS PARTY (untuk ulangtahun tampil rapi setelah rundown & dresscode) */}
                  {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* HIBURAN */}
                  {showHiburan ? (
                    <section className="cs-hiburan-pill">
                      <div className="cs-hiburan-label">Hiburan &amp; Aktivitas</div>
                      <div className="cs-hiburan-val">{hiburanText}</div>
                    </section>
                  ) : null}

                  {/* HOST SIGN-OFF & TRANSITION TO SECTION 3 (RSVP & KADO DIGITAL) */}
                  <section style={{ paddingTop: 4 }}>
                    <div style={{ fontSize: 12.5, color: "rgba(213, 220, 230, 0.8)" }}>
                      {sekeluargaText}
                    </div>
                    <div
                      style={{
                        marginTop: 4,
                        fontFamily: '"Montserrat", sans-serif',
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#FAFBFD",
                      }}
                    >
                      {parentName}
                    </div>

                    <div className="cs-btn-row" style={{ marginTop: 18 }}>
                      <button
                        type="button"
                        onClick={() => goSection(3)}
                        className="cs-btn-primary"
                        style={{ width: "100%" }}
                      >
                        <span>
                          {showAmplop
                            ? "RSVP, Ucapan & Kado Digital →"
                            : "Konfirmasi Kehadiran & Ucapan →"}
                        </span>
                      </button>
                    </div>
                  </section>
                </div>
              </>
            ) : (
              /* ==================== SECTION 3: TURUT MENGUNDANG, ARCH RSVP CARD & AMPLOP DIGITAL ==================== */
              <>
                <SilverCornerWeb className="cs-corner-web is-tl" />
                <SilverCornerWeb className="cs-corner-web is-tr" />

                <div className="cs-body" style={{ paddingTop: 28 }}>
                  {/* TURUT MENGUNDANG (konsisten di bagian atas Section 3 setelah tombol transisi) */}
                  {showTurutMengundang && turutList.length > 0 ? (
                    <section className="cs-turut-card">
                      <span className="cs-kicker">Turut Mengundang</span>
                      <ul className="cs-turut-list">
                        {turutList.map((name, i) => (
                          <li key={i}>{name}</li>
                        ))}
                      </ul>
                    </section>
                  ) : null}

                  {/* ARCH RSVP CARD ("KINDLY REPLY" — CRISP WHITE WITH DOUBLE CRIMSON & NAVY BORDER) */}
                  <section className="cs-arch-card">
                    <div className="cs-arch-card-inner">
                      <h3 className="cs-arch-heading">Kindly Reply</h3>
                      <p className="cs-arch-sub">
                        Konfirmasi Kehadiran &amp; Ucapan untuk {celebrantName}
                      </p>

                      <form onSubmit={handleSubmitRsvp} className="cs-rsvp-form">
                        <div>
                          <label htmlFor="cs-rsvp-nama" className="cs-field-label">
                            Nama Tamu
                          </label>
                          <input
                            id="cs-rsvp-nama"
                            type="text"
                            value={rsvpNama}
                            onChange={(e) => setRsvpNama(e.target.value)}
                            placeholder="Nama lengkap Anda"
                            className="cs-input"
                          />
                        </div>

                        <div>
                          <span className="cs-field-label">Kehadiran</span>
                          <div className="cs-radio-row">
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(true)}
                              className={`cs-radio-pill${rsvpHadir ? " is-active" : ""}`}
                            >
                              ✓ Hadir
                            </button>
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(false)}
                              className={`cs-radio-pill${!rsvpHadir ? " is-active" : ""}`}
                            >
                              ✕ Berhalangan
                            </button>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="cs-rsvp-ucapan" className="cs-field-label">
                            Ucapan &amp; Doa Terbaik
                          </label>
                          <textarea
                            id="cs-rsvp-ucapan"
                            rows={3}
                            value={rsvpUcapan}
                            onChange={(e) => setRsvpUcapan(e.target.value)}
                            placeholder="Tulis ucapan selamat ulang tahun..."
                            className="cs-textarea"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={rsvpLoading}
                          className="cs-btn-primary"
                          style={{ width: "100%" }}
                        >
                          {rsvpLoading ? "Mengirim..." : "Kirim Ucapan & RSVP"}
                        </button>

                        {rsvpMsg ? <p className="cs-rsvp-feedback">{rsvpMsg}</p> : null}
                      </form>
                    </div>
                  </section>

                  {/* AMPLOP / KADO DIGITAL (bila aktif) */}
                  {showAmplop ? (
                    <section className="cs-gift-card">
                      <span className="cs-kicker" style={{ color: "#FFD6DA" }}>
                        Birthday Gift
                      </span>
                      <h3 className="cs-section-title" style={{ fontSize: 22 }}>
                        Kado &amp; Amplop Digital
                      </h3>
                      <p style={{ margin: "6px 0 0", fontSize: 13, color: "rgba(255,255,255,0.88)" }}>
                        Kehadiran Anda adalah kado terindah. Bila berkenan mengirimkan tanda kasih:
                      </p>

                      <div className="cs-bank-tabs">
                        {accounts.map((acc, idx) => (
                          <button
                            key={acc.id ?? `${acc.label}-${idx}`}
                            type="button"
                            onClick={() => {
                              setSelectedAccIdx(idx);
                              setCopiedAcc(false);
                            }}
                            className={`cs-bank-tab${idx === selectedAccIdx ? " is-active" : ""}`}
                          >
                            {acc.label}
                          </button>
                        ))}
                      </div>

                      {activeAccount ? (
                        <div className="cs-bank-box">
                          <div
                            style={{
                              fontSize: 11,
                              letterSpacing: "0.16em",
                              textTransform: "uppercase",
                              color: "#D5DCE6",
                            }}
                          >
                            {activeAccount.type === "wallet" ? "E-Wallet" : "Transfer Bank"} ·{" "}
                            {activeAccount.label}
                          </div>
                          <div className="cs-bank-no">{activeAccount.no}</div>
                          <div style={{ fontSize: 13, color: "rgba(250,251,253,0.9)" }}>
                            a.n. {activeAccount.name}
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleCopyAccount()}
                            className="cs-btn-silver"
                            style={{ marginTop: 12, minHeight: 38, fontSize: 11.5 }}
                          >
                            {copiedAcc ? "✓ Nomor Tersalin" : "Salin Nomor Rekening"}
                          </button>
                        </div>
                      ) : null}
                    </section>
                  ) : null}

                  <div className="cs-btn-row" style={{ marginTop: 4 }}>
                    <button
                      type="button"
                      onClick={() => goSection(2)}
                      className="cs-btn-silver"
                      style={{ width: "100%" }}
                    >
                      ← Kembali ke Detail Acara
                    </button>
                  </div>

                  <footer className="cs-footer">{footerText}</footer>
                </div>
              </>
            )}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
