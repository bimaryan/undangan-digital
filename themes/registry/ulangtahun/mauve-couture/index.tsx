"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingMauveCouture } from "@/themes/shared/FallingMauveCouture";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { MauveCoutureGallery } from "./MauveCoutureGallery";
import "./mauve-couture.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Keluarga Clara" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Keluarga Clara" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Clara" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#F6F1EA", "#9E4A6E", "#E6BEC5", "#C69E5B", "#5A4E48"];

const DEFAULT_RUNDOWN = [
  {
    time: "17.30",
    title: "Welcome Tea & Garden Photo Session",
    desc: "Penyambutan tamu, sesi foto bersama di sudut bunga, dan sajian minuman pembuka.",
  },
  {
    time: "18.30",
    title: "Birthday Toast & Tiup Lilin",
    desc: "Sambutan hangat keluarga, doa syukur, pemotongan kue, dan momen tiup lilin.",
  },
  {
    time: "19.30",
    title: "Dinner, Games & Sweet Memories",
    desc: "Santap malam bersama, permainan interaktif, dan berbagi kenangan indah.",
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
    const parsed = new Date(`${clean}T17:30:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-07-15T17:30:00+07:00");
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

const UNSEAL_BURST_BUTTERFLIES = [
  { tx: "-128px", ty: "-135px", rot: "-26deg", delay: "0.02s", scale: 1.05 },
  { tx: "136px", ty: "-122px", rot: "22deg", delay: "0.05s", scale: 0.96 },
  { tx: "-158px", ty: "-28px", rot: "-38deg", delay: "0.08s", scale: 0.85 },
  { tx: "162px", ty: "-14px", rot: "34deg", delay: "0.06s", scale: 0.9 },
  { tx: "-94px", ty: "96px", rot: "-18deg", delay: "0.10s", scale: 0.82 },
  { tx: "108px", ty: "88px", rot: "28deg", delay: "0.12s", scale: 0.88 },
  { tx: "6px", ty: "-172px", rot: "8deg", delay: "0.04s", scale: 1.12 },
];

const UNSEAL_BURST_PEARLS = [
  { tx: "-96px", ty: "-82px", size: 8, delay: "0s" },
  { tx: "88px", ty: "-98px", size: 6, delay: "0.04s" },
  { tx: "-132px", ty: "24px", size: 7, delay: "0.06s" },
  { tx: "126px", ty: "38px", size: 9, delay: "0.03s" },
  { tx: "-48px", ty: "-140px", size: 6, delay: "0.05s" },
  { tx: "54px", ty: "118px", size: 7, delay: "0.08s" },
  { tx: "-62px", ty: "112px", size: 5, delay: "0.09s" },
  { tx: "148px", ty: "-66px", size: 6, delay: "0.07s" },
];

export default function MauveCoutureTheme({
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

  // Derive preview state cleanly without setState in useEffect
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

  // Content fields with authentic Sweet Seventeen / Mauve Couture birthday defaults
  const judulSampul = (dj.judul_sampul || "YOU ARE INVITED TO").trim();
  const celebrantName = (data?.nama_anak || "CLARA").trim();
  const labelAcara = (dj.label_acara || "Sweet Seventeen Celebration").replace(/:$/, "").trim();
  const parentName = (data?.nama_orang_tua || "Keluarga Bpk. Hendra & Ibu Nadia").trim();
  const sekeluargaText = (dj.sekeluarga || "Dengan penuh syukur dan kebahagiaan").trim();
  const ayatOrGreeting =
    data?.ayat?.trim() ||
    "Kehadiran Anda adalah hadiah terindah untuk melengkapi hari istimewa ini. Mari berbagi tawa, doa, dan kenangan hangat bersama dalam perayaan ulang tahun penuh cinta.";
  const footerText = (
    dj.footer_text || "Terima kasih atas doa hangat dan kehadiran Anda di hari spesial ini."
  ).trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Rabu").trim();
  const tanggalAcara = (dj.tanggal_acara || "15 Juli 2026").trim();
  const tanggalSampul = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 17.30 WIB");
  const lokasiAcara = (data?.lokasi || "Glasshouse Garden Pavilion, Jakarta").trim();
  const mapsUrl = (data?.maps_url || "").trim();
  const hiburanText = (
    data?.hiburan || "Acoustic String Trio, Flower Bar & Couture Photo Corner"
  ).trim();

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Sentuhan Ivory Cream, Mauve Rose, Blush Pink, atau Antique Gold"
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Couture Garden Waltz";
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
          slug: data?.slug || "mauve-couture",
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
    <MauveCoutureGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
  ) : null;

  return (
    <div className={`theme-mauve-couture${previewMode ? " is-preview" : ""}`}>
      <FallingMauveCouture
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

      {/* ==================== SECTION 1: INTERACTIVE COUTURE BLIND-EMBOSS & SATIN RIBBON COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`mc-cover${ribbonPhase === "unsealing" ? " is-unsealing" : ""}`}
          aria-label="Sampul Undangan Mauve Couture"
        >
          <div className="mc-cover-stage">
            <div className="mc-cover-env-back" aria-hidden="true" />

            <div className="mc-cover-card">
              <div className="mc-cover-copy">
                <span className="mc-cover-kicker">{judulSampul}</span>
                <h1 className="mc-cover-name">{celebrantName}</h1>
                <p className="mc-cover-script">{labelAcara}</p>
                <p className="mc-cover-date">{tanggalAcara}</p>
                <p className="mc-cover-meta">
                  {hariAcara} · {jamAcara}
                  <br />
                  {lokasiAcara}
                </p>

                {/* Interactive Blush Satin Ribbon + Mauve-Gold Pearl Wax Seal */}
                <div className="mc-ribbon-wrap">
                  <span className="mc-ribbon-band is-left" aria-hidden="true" />
                  <span className="mc-ribbon-band is-right" aria-hidden="true" />
                  <span className="mc-seal-halo" aria-hidden="true" />
                  {ribbonPhase === "unsealing" ? (
                    <div className="mc-unseal-burst" aria-hidden="true">
                      {UNSEAL_BURST_BUTTERFLIES.map((bf, idx) => (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          key={`bf-${idx}`}
                          src="/images/mauve-couture-butterfly.png"
                          alt=""
                          className="mc-burst-butterfly"
                          style={
                            {
                              "--tx": bf.tx,
                              "--ty": bf.ty,
                              "--rot": bf.rot,
                              "--sc": bf.scale,
                              animationDelay: bf.delay,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                      {UNSEAL_BURST_PEARLS.map((p, idx) => (
                        <span
                          key={`prl-${idx}`}
                          className="mc-burst-pearl"
                          style={
                            {
                              width: p.size,
                              height: p.size,
                              "--tx": p.tx,
                              "--ty": p.ty,
                              animationDelay: p.delay,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleOpenInvitation}
                    className="mc-wax-seal-btn"
                    aria-label="Klik segel lilin mutiara untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/mauve-couture-wax-seal.png"
                      alt="Segel Mutiara Mauve Couture"
                      className="mc-wax-seal-img"
                    />
                  </button>
                </div>
              </div>
              <span className="mc-cover-fold-sheen" aria-hidden="true" />
            </div>

            {/* Personal Guest Name & Open CTA Card */}
            <div className="mc-cover-guest-bar">
              <div className="mc-guest-label">Kepada Yth.</div>
              <div className="mc-guest-name">{guestName}</div>
              <button
                type="button"
                onClick={handleOpenInvitation}
                className="mc-open-btn"
              >
                <span>Buka Undangan</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        <main className="mc-stage">
          {/* Silk & Rose-Gold Butterfly Sweep Veil during Section Page-Turn */}
          {pageTurn.phase !== "idle" && pageTurn.phase !== "cover-enter" ? (
            <div
              key={pageTurn.sweepKey}
              className={`mc-page-veil is-${pageTurn.dir}${previewMode ? " is-contained" : ""}`}
              aria-hidden="true"
            >
              <span className="mc-veil-silk" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mauve-couture-butterfly.png"
                alt=""
                className="mc-veil-bf is-1"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mauve-couture-butterfly.png"
                alt=""
                className="mc-veil-bf is-2"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mauve-couture-butterfly.png"
                alt=""
                className="mc-veil-bf is-3"
              />
            </div>
          ) : null}

          <div
            className={`mc-main-card-outer${
              pageTurn.phase !== "idle"
                ? ` is-turn-${pageTurn.phase} is-dir-${pageTurn.dir}`
                : ""
            }`}
          >
            <div className="mc-main-card">
              <span className="mc-card-sheen" aria-hidden="true" />
              {/* Authentic Transparent Beaded Mauve Cosmos Embroidery Corners */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mauve-couture-flower-tr.png"
                alt=""
                aria-hidden="true"
                className="mc-corner-flower is-tr"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mauve-couture-flower-bl.png"
                alt=""
                aria-hidden="true"
                className="mc-corner-flower is-bl"
              />

              <div
                key={`sec-${effectiveSection}-${pageTurn.sweepKey}`}
                className={`mc-body${
                  pageTurn.phase === "entering" || pageTurn.phase === "cover-enter"
                    ? " is-cascade"
                    : ""
                }`}
              >
                {effectiveSection === 2 ? (
                  /* ==================== SECTION 2: DETAIL ACARA, RUNDOWN, DRESSCODE & GALERI ==================== */
                  <>
                    {showProfilUtama ? (
                      <section className="mc-profile-section">
                        {profilePhotoUrl ? (
                          <div className="mc-profile-photo-wrap">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={profilePhotoUrl}
                              alt={celebrantName}
                              className="mc-profile-photo"
                            />
                          </div>
                        ) : null}

                        <span className="mc-kicker">{judulSampul}</span>
                        <h2 className="mc-celebrant-name">{celebrantName}</h2>
                        <p className="mc-event-script">{labelAcara}</p>

                        <div className="mc-pearl-rule" aria-hidden="true">
                          <span className="mc-pearl-rule-line" />
                          <span className="mc-pearl-dot" />
                          <span className="mc-pearl-rule-line" />
                        </div>

                        <p className="mc-parent-line">
                          {sekeluargaText}
                          <strong>{parentName}</strong>
                        </p>

                        <blockquote className="mc-greeting-quote">{ayatOrGreeting}</blockquote>
                      </section>
                    ) : null}

                    {/* COUNTDOWN & DETAIL WAKTU / LOKASI */}
                    <section>
                      <div className="mc-section-head">
                        <span className="mc-kicker">Save The Date</span>
                        <h3 className="mc-section-title">Waktu &amp; Lokasi</h3>
                        <div className="mc-pearl-rule" aria-hidden="true">
                          <span className="mc-pearl-rule-line" />
                          <span className="mc-pearl-dot" />
                          <span className="mc-pearl-rule-line" />
                        </div>
                      </div>

                      {showCountdown ? (
                        <div className="mc-countdown-grid" aria-label="Hitung mundur acara">
                          <div className="mc-count-box">
                            <span className="mc-count-val">{countdown.days}</span>
                            <span className="mc-count-lbl">Hari</span>
                          </div>
                          <div className="mc-count-box">
                            <span className="mc-count-val">{countdown.hours}</span>
                            <span className="mc-count-lbl">Jam</span>
                          </div>
                          <div className="mc-count-box">
                            <span className="mc-count-val">{countdown.mins}</span>
                            <span className="mc-count-lbl">Menit</span>
                          </div>
                          <div className="mc-count-box">
                            <span className="mc-count-val">{countdown.secs}</span>
                            <span className="mc-count-lbl">Detik</span>
                          </div>
                        </div>
                      ) : null}

                      <div className="mc-event-card">
                        <div className="mc-cal-head">{calendar.monthYear}</div>
                        <div className="mc-cal-grid" aria-hidden="true">
                          {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((dow) => (
                            <span key={dow} className="mc-cal-dow">
                              {dow}
                            </span>
                          ))}
                          {calendar.cells.map((day, idx) => (
                            <span
                              key={idx}
                              className={`mc-cal-day${day === calendar.highlightDay ? " is-active" : ""}`}
                            >
                              {day ?? ""}
                            </span>
                          ))}
                        </div>

                        <div className="mc-detail-list">
                          <div className="mc-detail-row">
                            <strong>{tanggalSampul}</strong>
                          </div>
                          <div className="mc-detail-row">{jamAcara}</div>
                          <div className="mc-detail-row">{lokasiAcara}</div>
                        </div>

                        {mapsUrl ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mc-maps-btn"
                          >
                            <span>Buka Google Maps</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        ) : null}
                      </div>
                    </section>

                    {/* GALERI SEBELUM RUNDOWN (jika spec mengatur timelineBeforeGallery = false) */}
                    {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                    {/* RUNDOWN SESI ACARA (Standard Ulang Tahun, opsional dapat dimatikan) */}
                    {showRundown ? (
                      <section>
                        <div className="mc-section-head">
                          <span className="mc-kicker">Event Schedule</span>
                          <h3 className="mc-section-title">Rundown Acara</h3>
                          <div className="mc-pearl-rule" aria-hidden="true">
                            <span className="mc-pearl-rule-line" />
                            <span className="mc-pearl-dot" />
                            <span className="mc-pearl-rule-line" />
                          </div>
                        </div>

                        <div className="mc-rundown-list">
                          {rundownItems.map((item, idx) => (
                            <div key={idx} className="mc-rundown-item">
                              {item.time ? (
                                <span className="mc-rundown-time">{item.time}</span>
                              ) : null}
                              <h4 className="mc-rundown-title">{item.title}</h4>
                              {item.desc ? <p className="mc-rundown-desc">{item.desc}</p> : null}
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null}

                    {/* GALERI SETELAH RUNDOWN (default gridSpec.timelineBeforeGallery = true) */}
                    {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                    {/* DRESSCODE COUTURE PALETTE */}
                    {showDresscode ? (
                      <section>
                        <div className="mc-section-head">
                          <span className="mc-kicker">Attire Guide</span>
                          <h3 className="mc-section-title">Dresscode</h3>
                          <div className="mc-pearl-rule" aria-hidden="true">
                            <span className="mc-pearl-rule-line" />
                            <span className="mc-pearl-dot" />
                            <span className="mc-pearl-rule-line" />
                          </div>
                        </div>

                        <div className="mc-dresscode-box">
                          <div className="mc-swatch-row">
                            {dresscodeSwatches.map((hex, idx) => (
                              <div key={`${hex}-${idx}`} className="mc-swatch-item">
                                <span
                                  className="mc-swatch-dot"
                                  style={{ backgroundColor: hex }}
                                  aria-hidden="true"
                                />
                              </div>
                            ))}
                          </div>
                          <p className="mc-dresscode-note">{dresscodeNote}</p>
                        </div>
                      </section>
                    ) : null}

                    {/* HIBURAN / ENTERTAINMENT */}
                    {showHiburan ? (
                      <section>
                        <div className="mc-section-head">
                          <span className="mc-kicker">Celebration Highlights</span>
                          <h3 className="mc-section-title">Hiburan &amp; Sajian</h3>
                          <div className="mc-pearl-rule" aria-hidden="true">
                            <span className="mc-pearl-rule-line" />
                            <span className="mc-pearl-dot" />
                            <span className="mc-pearl-rule-line" />
                          </div>
                        </div>
                        <div className="mc-hiburan-box">{hiburanText}</div>
                      </section>
                    ) : null}

                    {/* TOMBOL LANJUT KE SECTION 3 (TANPA TOMBOL KEMBALI KE SAMPUL) */}
                    <div className="mc-nav-row">
                      <button
                        type="button"
                        onClick={() => goSection(3)}
                        className="mc-nav-btn"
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
                        <div className="mc-section-head">
                          <span className="mc-kicker">With Warm Regards</span>
                          <h3 className="mc-section-title">Turut Mengundang</h3>
                          <div className="mc-pearl-rule" aria-hidden="true">
                            <span className="mc-pearl-rule-line" />
                            <span className="mc-pearl-dot" />
                            <span className="mc-pearl-rule-line" />
                          </div>
                        </div>
                        <div className="mc-turut-box">
                          <ul className="mc-turut-list">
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
                        <div className="mc-section-head">
                          <span className="mc-kicker">Birthday Gift</span>
                          <h3 className="mc-section-title">Kirim Hadiah</h3>
                          <div className="mc-pearl-rule" aria-hidden="true">
                            <span className="mc-pearl-rule-line" />
                            <span className="mc-pearl-dot" />
                            <span className="mc-pearl-rule-line" />
                          </div>
                        </div>

                        <div className="mc-gift-box">
                          {accounts.length > 1 ? (
                            <div className="mc-bank-tabs">
                              {accounts.map((acc, idx) => (
                                <button
                                  key={`${acc.label}-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    setSelectedAccIdx(idx);
                                    setCopiedAcc(false);
                                  }}
                                  className={`mc-bank-tab${selectedAccIdx === idx ? " is-active" : ""}`}
                                >
                                  {acc.label}
                                </button>
                              ))}
                            </div>
                          ) : null}

                          <div className="mc-bank-number">{activeAccount.no}</div>
                          <div className="mc-bank-holder">
                            {activeAccount.label} · a.n. {activeAccount.name}
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="mc-copy-btn"
                          >
                            {copiedAcc ? "✓ Nomor Disalin" : "Salin Nomor Rekening"}
                          </button>
                        </div>
                      </section>
                    ) : null}

                    {/* RSVP & UCAPAN (tanpa daftar ucapan publik tamu lain) */}
                    <section>
                      <div className="mc-section-head">
                        <span className="mc-kicker">Kindly Reply</span>
                        <h3 className="mc-section-title">RSVP &amp; Ucapan</h3>
                        <div className="mc-pearl-rule" aria-hidden="true">
                          <span className="mc-pearl-rule-line" />
                          <span className="mc-pearl-dot" />
                          <span className="mc-pearl-rule-line" />
                        </div>
                      </div>

                      <form onSubmit={handleRsvpSubmit} className="mc-rsvp-form">
                        <div className="mc-field">
                          <label htmlFor="mc-rsvp-nama">Nama Tamu</label>
                          <input
                            id="mc-rsvp-nama"
                            type="text"
                            className="mc-input"
                            value={rsvpNama}
                            onChange={(e) => setRsvpNama(e.target.value)}
                            placeholder="Tuliskan nama Anda"
                            required
                          />
                        </div>

                        <div className="mc-field">
                          <label>Konfirmasi Kehadiran</label>
                          <div className="mc-attend-row">
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(true)}
                              className={`mc-attend-btn${rsvpHadir ? " is-active" : ""}`}
                            >
                              ✓ Hadir Merayakan
                            </button>
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(false)}
                              className={`mc-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                            >
                              Maaf Berhalangan
                            </button>
                          </div>
                        </div>

                        <div className="mc-field">
                          <label htmlFor="mc-rsvp-ucapan">Ucapan &amp; Doa</label>
                          <textarea
                            id="mc-rsvp-ucapan"
                            className="mc-textarea"
                            value={rsvpUcapan}
                            onChange={(e) => setRsvpUcapan(e.target.value)}
                            placeholder="Tuliskan doa dan ucapan manis untuk yang berulang tahun..."
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={rsvpLoading}
                          className="mc-submit-btn"
                        >
                          {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi"}
                        </button>

                        {rsvpMsg ? <p className="mc-rsvp-msg">{rsvpMsg}</p> : null}
                      </form>
                    </section>

                    <div className="mc-nav-row">
                      <button
                        type="button"
                        onClick={() => goSection(2)}
                        className="mc-nav-btn is-secondary"
                      >
                        <span aria-hidden="true">←</span>
                        <span>Kembali ke Detail Acara</span>
                      </button>
                    </div>

                    <footer className="mc-footer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/mauve-couture-butterfly.png"
                        alt=""
                        aria-hidden="true"
                        className="mc-footer-butterfly"
                      />
                      <p className="mc-footer-text">{footerText}</p>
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
