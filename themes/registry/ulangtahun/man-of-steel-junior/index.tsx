"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingManOfSteel } from "@/themes/shared/FallingManOfSteel";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { ManOfSteelGallery } from "./ManOfSteelGallery";
import "./man-of-steel-junior.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Keluarga Kenzo" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Keluarga Kenzo" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Kenzo" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#1459B6", "#6FD3F7", "#D9202B", "#FFD13B", "#FFFFFF"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.00",
    title: "Open Gate & Superhero Cape Station",
    desc: "Registrasi tamu, pemakaian Mission Pass berjubah merah & foto di photobooth Metropolis.",
  },
  {
    time: "16.00",
    title: "Sambutan & Tiup Lilin Super",
    desc: "Doa ulang tahun, potong kue spesial, dan menyanyikan lagu selamat ulang tahun bersama.",
  },
  {
    time: "17.00",
    title: "Hero Games, Makan & Goodie Bag",
    desc: "Permainan misi pahlawan cilik, santap sore bersama, dan pembagian suvenir seru.",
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

export default function ManOfSteelJuniorTheme({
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
    "Sahabat Super";

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [envelopePhase, setEnvelopePhase] = useState<"sealed" | "unsealing" | "opened">(
    previewMode && previewSection && previewSection > 1 ? "opened" : "sealed"
  );
  const [section, setSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [burstKey, setBurstKey] = useState(0);
  const [selectedAccIdx, setSelectedAccIdx] = useState(0);
  const [copiedAcc, setCopiedAcc] = useState(false);

  const [rsvpNama, setRsvpNama] = useState(
    guestName !== "Sahabat Super" ? guestName : ""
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

  // Derive active view cleanly during OrderModal Step 2 preview
  const effectiveIsOpen = previewMode && previewSection ? previewSection > 1 : isOpen;
  const effectiveSection: 2 | 3 =
    previewMode && previewSection ? (previewSection === 3 ? 3 : 2) : section;

  // Feature flags (standard ulangtahun personalization — Rundown enabled by default!)
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);

  const showProfilUtama = isOn("profil_utama", true);
  const showCountdown = isOn("countdown", true);
  const showRundown = isOn("rundown", true);
  const showGallery = isOn("galeri", true);
  const showDresscode = isOn("dresscode", true);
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

  // Content with Man of Steel Junior birthday defaults
  const judulSampul = (dj.judul_sampul || "SUPER").trim();
  const celebrantName = (data?.nama_anak || "KENZO").trim();
  const labelAcara = (dj.label_acara || "TURNS 5!").replace(/:$/, "").trim();
  const parentName = (data?.nama_orang_tua || "Keluarga Bpk. Arif & Ibu Sari").trim();
  const sekeluargaText = (dj.sekeluarga || "Dengan penuh sukacita").trim();
  const ayatOrGreeting =
    data?.ayat?.trim() ||
    "Saatnya terbang ke Metropolis! Mari rayakan hari ulang tahun spesial penuh tawa, permainan superhero seru, dan kenangan manis bersama sahabat & keluarga.";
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
  const hiburanText = (data?.hiburan || "Magic Show, Superhero Games & Photo Booth").trim();

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Nuansa Royal Blue, Sky Blue, Crimson Red, atau Golden Yellow"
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Junior Hero March";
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
      setRsvpMsg("Count me in! Konfirmasi kehadiran & ucapan Anda sudah tercatat.");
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
          slug: data?.slug || "man-of-steel-junior",
          nama: rsvpNama.trim(),
          hadir: rsvpHadir,
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim RSVP");
      setRsvpMsg("Count me in! Konfirmasi kehadiran & ucapan Anda sudah tercatat.");
      setRsvpUcapan("");
    } catch {
      setRsvpMsg("Gagal mengirim ucapan. Silakan coba beberapa saat lagi.");
    } finally {
      setRsvpLoading(false);
    }
  };

  const gallerySectionBlock = showGallery ? (
    <ManOfSteelGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
  ) : null;

  return (
    <div className={`theme-man-of-steel${previewMode ? " is-preview" : ""}`}>
      <FallingManOfSteel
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
          className={`mos-cover${envelopePhase === "unsealing" ? " is-unsealing" : ""}`}
          aria-label="Sampul Diorama Man of Steel Junior"
        >
          <div className="mos-diorama-stage">
            {/* 1. TOP-LEFT PEEKING ARCH CARD ("Details & Activities") */}
            <div className="mos-dio-arch" aria-hidden="true">
              <div className="mos-dio-arch-emblems">
                <span className="mos-dio-arch-star">★</span>
                <span className="mos-dio-arch-shield">S</span>
                <span className="mos-dio-arch-star">★</span>
              </div>
              <span className="mos-dio-arch-title">
                Details &amp;
                <br />
                Activities
              </span>
            </div>

            {/* 2. TOP-RIGHT OPEN ENVELOPE WITH METROPOLIS SUNBURST LINER */}
            <div className="mos-dio-envelope" aria-hidden="true">
              <div className="mos-dio-env-flap">
                <div className="mos-dio-env-liner">
                  <svg
                    viewBox="0 0 320 96"
                    preserveAspectRatio="none"
                    className="mos-dio-skyline-svg"
                  >
                    <path
                      d="M0 96 V58 H22 V42 H44 V60 H58 V30 H76 V20 H84 V30 H96 V55 H114 V24 H134 V10 H142 V24 H154 V52 H174 V18 H192 V4 H200 V18 H212 V48 H232 V34 H254 V56 H274 V38 H296 V62 H320 V96 Z"
                      fill="#102548"
                    />
                  </svg>
                </div>
              </div>
              <div className="mos-dio-env-body" />
            </div>

            {/* CLICKABLE RED S-SHIELD WAX SEAL */}
            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="mos-dio-wax-btn"
              aria-label="Klik segel lilin perisai S untuk membuka undangan"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/man-of-steel-wax-seal.png"
                alt="Segel Lilin Perisai S"
                className="mos-wax-seal-img"
              />
            </button>

            {/* 3. CENTER EPIC SUPERMAN POSTER CARD */}
            <div className="mos-dio-poster-outer">
              <div className="mos-dio-poster">
                <div className="mos-dio-poster-top">
                  <span className="mos-super-kicker">{judulSampul}</span>
                  <h1 className="mos-hero-name">{celebrantName}</h1>
                </div>

                <div className="mos-dio-poster-art">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/man-of-steel-hero.png?v=2"
                    alt="Man of Steel Junior"
                  />
                </div>

                <div className="mos-dio-poster-bottom">
                  <p className="mos-hero-sub">{labelAcara}</p>
                  <p className="mos-dio-meta">
                    {tanggalSampul} | {jamAcara}
                  </p>
                  <p className="mos-dio-loc">{lokasiAcara}</p>

                  <button
                    type="button"
                    onClick={handleOpenEnvelope}
                    className="mos-btn-primary"
                    style={{ width: "100%", marginTop: 12, minHeight: 42, fontSize: 13 }}
                  >
                    <span>Buka Undangan</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 4. BOTTOM-LEFT LANYARD SUPERHERO MISSION PASS + MINI RED CAPE (GUEST NAME) */}
            <div className="mos-dio-pass-wrap">
              <div className="mos-lanyard-strap" aria-hidden="true" />
              <div className="mos-lanyard-clip" aria-hidden="true" />
              <div className="mos-mini-cape" aria-hidden="true" />
              <div className="mos-mission-pass">
                <div className="mos-mission-pass-top">★ MISSION PASS</div>
                <div className="mos-mission-pass-body">
                  <div className="mos-mission-pass-label">Kepada Yth.</div>
                  <div className="mos-mission-pass-guest">{guestName}</div>
                </div>
              </div>
            </div>

            {/* 5. RIGHT-CENTER CLICKABLE JAGGED COMIC BURST ("COUNT ME IN!") */}
            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="mos-dio-burst-btn"
              aria-label="Buka undangan"
            >
              <svg viewBox="0 0 120 96" className="mos-cover-burst-svg" aria-hidden="true">
                <polygon
                  points="60,4 72,22 96,12 90,34 116,42 94,58 108,82 80,74 68,94 52,76 26,88 32,64 6,54 28,40 16,18 44,26"
                  fill="#FFFFFF"
                  stroke="#102548"
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="mos-cover-burst-text">
                COUNT
                <br />
                ME IN!
              </span>
            </button>

            {/* 6. BOTTOM DIE-CUT STICKERS ACCENT (POW! + S-SHIELD) */}
            <div className="mos-dio-bottom-stickers" aria-hidden="true">
              <span className="mos-mini-sticker-pow">POW!</span>
              <span className="mos-mini-sticker-shield">S</span>
            </div>
          </div>
        </section>
      ) : (
        <main className="mos-stage">
          <div className="mos-card-outer">
            <div className="mos-card">
              {effectiveSection === 2 ? (
              /* ==================== SECTION 2: ISI ACARA, RUNDOWN SESI, DRESSCODE & GALERI ==================== */
              <>
                <div className="mos-hero-wrap is-compact">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/man-of-steel-hero.png?v=2"
                    alt="Man of Steel Junior"
                    className="mos-hero-img"
                  />
                </div>

                <div className="mos-body">
                  {/* PROFIL UTAMA */}
                  {showProfilUtama ? (
                    <section>
                      {profilePhotoUrl ? (
                        <div className="mos-profile-photo-wrap">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={profilePhotoUrl}
                            alt={celebrantName}
                            className="mos-profile-photo"
                          />
                        </div>
                      ) : null}
                      <span className="mos-super-kicker">{judulSampul}</span>
                      <h2 className="mos-hero-name" style={{ fontSize: "clamp(38px, 9.5vw, 52px)" }}>
                        {celebrantName}
                      </h2>
                      <p className="mos-hero-sub">{labelAcara}</p>
                      <p className="mos-welcome-quote">{ayatOrGreeting}</p>
                    </section>
                  ) : null}

                  {/* COUNTDOWN */}
                  {showCountdown ? (
                    <section className="mos-countdown-card">
                      <span className="mos-kicker">Menuju Misi Perayaan</span>
                      <div className="mos-countdown-grid">
                        {[
                          { v: countdown.days, l: "Hari" },
                          { v: countdown.hours, l: "Jam" },
                          { v: countdown.mins, l: "Menit" },
                          { v: countdown.secs, l: "Detik" },
                        ].map((c) => (
                          <div key={c.l} className="mos-cd-box">
                            <span className="mos-cd-num">{c.v}</span>
                            <span className="mos-cd-label">{c.l}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {/* WAKTU, LOKASI & MINI KALENDER */}
                  <section>
                    <div className="mos-section-head">
                      <span className="mos-kicker">Save The Date</span>
                      <h3 className="mos-section-title">Waktu &amp; Lokasi</h3>
                      <div className="mos-star-rule" aria-hidden="true">
                        <span className="mos-star-rule-line" />
                        <span className="mos-star-rule-icon">★</span>
                        <span className="mos-star-rule-line" />
                      </div>
                    </div>

                    <div className="mos-cloud-panel">
                      <div className="mos-detail-row">
                        <span className="mos-detail-key">Hari</span>
                        <span className="mos-detail-val">{hariAcara}</span>
                      </div>
                      <div className="mos-detail-row">
                        <span className="mos-detail-key">Tanggal</span>
                        <span className="mos-detail-val">{tanggalAcara}</span>
                      </div>
                      <div className="mos-detail-row">
                        <span className="mos-detail-key">Waktu</span>
                        <span className="mos-detail-val">{jamAcara}</span>
                      </div>
                      <div className="mos-detail-row">
                        <span className="mos-detail-key">Tempat</span>
                        <span className="mos-detail-val">{lokasiAcara}</span>
                      </div>

                      <div className="mos-calendar">
                        <div className="mos-cal-month">{calendar.monthYear}</div>
                        <div className="mos-cal-grid">
                          {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                            <span key={i} className="mos-cal-dow">
                              {d}
                            </span>
                          ))}
                          {calendar.cells.map((day, idx) => (
                            <span
                              key={idx}
                              className={`mos-cal-day${day === calendar.highlightDay ? " is-highlight" : ""}`}
                            >
                              {day ?? ""}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mos-btn-row">
                      {mapsUrl ? (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mos-btn-primary"
                        >
                          Buka Google Maps
                        </a>
                      ) : null}
                      <a
                        href={googleCalendarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mos-btn-white"
                      >
                        Simpan Kalender
                      </a>
                    </div>
                  </section>

                  {/* GALERI (jika non-rundown-first) */}
                  {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* RUNDOWN SESI PERAYAAN (STANDAR KATEGORI ULANG TAHUN) */}
                  {showRundown ? (
                    <section className="mos-rundown-card">
                      <span className="mos-pow-badge" aria-hidden="true">
                        POW!
                      </span>
                      <h3 className="mos-rundown-title">Rundown Sesi Perayaan</h3>
                      <p className="mos-rundown-sub">Rangkaian Seru Misi Ulang Tahun</p>
                      <div className="mos-rundown-list">
                        {rundownItems.map((item, idx) => (
                          <div key={idx} className="mos-rundown-item">
                            <span className="mos-rundown-time">{item.time || `Sesi ${idx + 1}`}</span>
                            <div>
                              <div className="mos-rundown-name">{item.title}</div>
                              {item.desc ? (
                                <div className="mos-rundown-desc">{item.desc}</div>
                              ) : null}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {/* DRESSCODE */}
                  {showDresscode ? (
                    <section className="mos-dresscode-card">
                      <span className="mos-kicker">Superhero Dresscode</span>
                      <h3 className="mos-section-title" style={{ fontSize: 25 }}>
                        Palet Warna Tamu
                      </h3>
                      <p className="mos-dresscode-note">{dresscodeNote}</p>
                      <div className="mos-swatch-row">
                        {dresscodeSwatches.map((hex, i) => (
                          <span
                            key={`${hex}-${i}`}
                            className="mos-swatch"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {/* GALERI POLAROID / RINGKAS PARTY (FLEKSIBEL 1 / 4 / 6 FOTO) */}
                  {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                  {/* HIBURAN */}
                  {showHiburan ? (
                    <section className="mos-hiburan-pill">
                      <div className="mos-hiburan-label">Hiburan &amp; Aktivitas Seru</div>
                      <div className="mos-hiburan-val">{hiburanText}</div>
                    </section>
                  ) : null}

                  {/* SALAM PENYELENGGARA & TOMBOL KE SECTION 3 */}
                  <section style={{ paddingTop: 4 }}>
                    <div style={{ fontSize: 12.5, color: "rgba(255, 255, 255, 0.88)" }}>
                      {sekeluargaText}
                    </div>
                    <div
                      style={{
                        marginTop: 3,
                        fontFamily: '"Fredoka", sans-serif',
                        fontSize: 18,
                        fontWeight: 700,
                        color: "#FFD13B",
                        textShadow: "0 2px 0 #102548",
                      }}
                    >
                      {parentName}
                    </div>

                    <div className="mos-btn-row" style={{ marginTop: 18 }}>
                      <button
                        type="button"
                        onClick={() => goSection(3)}
                        className="mos-btn-primary"
                        style={{ width: "100%" }}
                      >
                        <span>
                          {showAmplop
                            ? "Count Me In! RSVP & Kado Digital →"
                            : "Count Me In! Konfirmasi & Ucapan →"}
                        </span>
                      </button>
                    </div>
                  </section>
                </div>
              </>
            ) : (
              /* ==================== SECTION 3: TURUT MENGUNDANG, COMIC RSVP "COUNT ME IN!" & KADO DIGITAL ==================== */
              <div className="mos-body" style={{ paddingTop: 26 }}>
                {/* TURUT MENGUNDANG (konsisten di bagian atas Section 3 setelah klik tombol transisi) */}
                {showTurutMengundang && turutList.length > 0 ? (
                  <section className="mos-turut-card">
                    <span className="mos-kicker">Turut Mengundang</span>
                    <ul className="mos-turut-list">
                      {turutList.map((name, i) => (
                        <li key={i}>{name}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {/* KARTU RSVP BALON KATA KOMIK ("COUNT ME IN!") — TANPA RIWAYAT UCAPAN TAMU LAIN */}
                <section className="mos-comic-rsvp-frame">
                  <div className="mos-comic-rsvp-backdrop">
                    <div className="mos-speech-bubble">
                      <h3 className="mos-comic-rsvp-heading">COUNT ME IN!</h3>
                      <p className="mos-comic-rsvp-sub">
                        Konfirmasi Kehadiran &amp; Ucapan untuk {celebrantName}
                      </p>

                      <form onSubmit={handleSubmitRsvp} className="mos-rsvp-form">
                        <div>
                          <label htmlFor="mos-rsvp-nama" className="mos-field-label">
                            Nama Tamu
                          </label>
                          <input
                            id="mos-rsvp-nama"
                            type="text"
                            value={rsvpNama}
                            onChange={(e) => setRsvpNama(e.target.value)}
                            placeholder="Nama lengkap Anda"
                            className="mos-input"
                          />
                        </div>

                        <div>
                          <span className="mos-field-label">Kehadiran</span>
                          <div className="mos-radio-row">
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(true)}
                              className={`mos-radio-pill${rsvpHadir ? " is-active" : ""}`}
                            >
                              ✓ Hadir!
                            </button>
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(false)}
                              className={`mos-radio-pill${!rsvpHadir ? " is-active" : ""}`}
                            >
                              ✕ Berhalangan
                            </button>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="mos-rsvp-ucapan" className="mos-field-label">
                            Ucapan &amp; Doa Terbaik
                          </label>
                          <textarea
                            id="mos-rsvp-ucapan"
                            rows={3}
                            value={rsvpUcapan}
                            onChange={(e) => setRsvpUcapan(e.target.value)}
                            placeholder="Tulis ucapan ulang tahun untuk pahlawan cilik..."
                            className="mos-textarea"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={rsvpLoading}
                          className="mos-btn-crimson"
                          style={{ width: "100%" }}
                        >
                          {rsvpLoading ? "Mengirim..." : "Kirim Ucapan & RSVP"}
                        </button>

                        {rsvpMsg ? <p className="mos-rsvp-feedback">{rsvpMsg}</p> : null}
                      </form>
                    </div>
                  </div>
                </section>

                {/* KADO / AMPLOP DIGITAL (bila aktif) */}
                {showAmplop ? (
                  <section className="mos-gift-card">
                    <span className="mos-kicker">Super Birthday Gift</span>
                    <h3 className="mos-section-title" style={{ fontSize: 26 }}>
                      Kado &amp; Amplop Digital
                    </h3>
                    <p style={{ margin: "6px 0 0", fontSize: 13, color: "rgba(255,255,255,0.92)" }}>
                      Kehadiran Anda adalah kado terindah. Bila berkenan mengirimkan tanda kasih:
                    </p>

                    <div className="mos-bank-tabs">
                      {accounts.map((acc, idx) => (
                        <button
                          key={acc.id ?? `${acc.label}-${idx}`}
                          type="button"
                          onClick={() => {
                            setSelectedAccIdx(idx);
                            setCopiedAcc(false);
                          }}
                          className={`mos-bank-tab${idx === selectedAccIdx ? " is-active" : ""}`}
                        >
                          {acc.label}
                        </button>
                      ))}
                    </div>

                    {activeAccount ? (
                      <div className="mos-bank-box">
                        <div
                          style={{
                            fontSize: 11,
                            letterSpacing: "0.16em",
                            textTransform: "uppercase",
                            color: "rgba(255,255,255,0.85)",
                          }}
                        >
                          {activeAccount.type === "wallet" ? "E-Wallet" : "Transfer Bank"} ·{" "}
                          {activeAccount.label}
                        </div>
                        <div className="mos-bank-no">{activeAccount.no}</div>
                        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.92)" }}>
                          a.n. {activeAccount.name}
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleCopyAccount()}
                          className="mos-btn-white"
                          style={{ marginTop: 12, minHeight: 38, fontSize: 12 }}
                        >
                          {copiedAcc ? "✓ Nomor Tersalin" : "Salin Nomor Rekening"}
                        </button>
                      </div>
                    ) : null}
                  </section>
                ) : null}

                <div className="mos-btn-row" style={{ marginTop: 4 }}>
                  <button
                    type="button"
                    onClick={() => goSection(2)}
                    className="mos-btn-white"
                    style={{ width: "100%" }}
                  >
                    ← Kembali ke Detail Acara
                  </button>
                </div>

                <footer className="mos-footer">{footerText}</footer>
              </div>
            )}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
