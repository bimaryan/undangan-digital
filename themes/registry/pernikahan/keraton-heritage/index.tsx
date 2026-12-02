"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingKeratonGold } from "@/themes/shared/FallingKeratonGold";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { SharedGallery } from "@/themes/shared/SharedGallery";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import "./keraton-heritage.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Rama & Shinta" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Rama & Shinta" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Rama & Shinta" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#231209", "#5c351e", "#d9ae56", "#f8ebd0"];

const DEFAULT_TIMELINE = [
  {
    time: "2022",
    title: "Awal Perjumpaan",
    desc: "Takdir mempertemukan dua langkah dalam harmoni yang hangat, menumbuhkan rasa saling menghormati dan percaya.",
  },
  {
    time: "2025",
    title: "Prosesi Lamaran",
    desc: "Di hadapan sesepuh dan kedua keluarga besar, kami memohon restu untuk mengikat janji suci pernikahan.",
  },
  {
    time: "2026",
    title: "Pahargyan Pernikahan",
    desc: "Dengan memohon rahmat Tuhan Yang Maha Esa, kami menyatukan dua keluarga dalam ikatan pernikahan yang luhur.",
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

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T09:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-12T09:00:00+07:00");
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
    fullDate: `${highlightDay} ${MONTH_NAMES_ID[month].charAt(0)}${MONTH_NAMES_ID[month].slice(1).toLowerCase()} ${year}`,
    highlightDay,
    cells,
  };
}

function splitCoupleName(raw?: string): { first: string; second: string } {
  const text = (raw || "Rama & Shinta").trim();
  const explicitParts = text
    .split(/\s*(?:&|\+|\/|,|\s-\s|\bdan\b|\band\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (explicitParts.length >= 2) {
    return { first: explicitParts[0], second: explicitParts.slice(1).join(" & ") };
  }
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return { first: words[0], second: words.slice(1).join(" ") };
  }
  return { first: text || "Rama", second: "" };
}

function FiligreeSeparator({ flipped = false }: { flipped?: boolean }) {
  return (
    <div className={`kh-filigree-sep${flipped ? " is-flipped" : ""}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/keraton-heritage-divider.png" alt="" />
    </div>
  );
}

export default function KeratonHeritageTheme({
  data,
  guest: guestProp,
  previewMode = false,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps) {
  const searchParams = useSearchParams();
  const queryGuest = previewMode ? null : searchParams.get("to");
  const guestName = (guestProp || queryGuest || "Tamu Undangan").trim();

  const dj = data?.data_json || {};
  const categoryId: CategoryId = (data?.kategori || dj.kategori || "pernikahan") as CategoryId;
  const layoutId = typeof dj.layout_id === "string" ? dj.layout_id : "editorial";
  const gridSpec = getCategoryGridSpec(categoryId, layoutId);

  const features = Array.isArray(dj.fitur) ? dj.fitur : null;
  const hasFeature = (key: string) => (features ? features.includes(key) : true);
  const showMusik = !dj.musik_disabled && hasFeature("musik");
  const showGaleri = hasFeature("galeri");
  const showRsvp = hasFeature("rsvp");
  const showAmplop = hasFeature("amplop");
  const showMaps = hasFeature("maps");
  const showCountdown = hasFeature("countdown");

  const coupleParts = splitCoupleName(data?.nama_anak);
  const coupleDisplay = coupleParts.second
    ? `${coupleParts.first} & ${coupleParts.second}`
    : coupleParts.first;
  const firstInitial = (coupleParts.first.charAt(0) || "R").toUpperCase();
  const secondInitial = (coupleParts.second.charAt(0) || firstInitial).toUpperCase();

  const eventDate = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDate.getTime();
  const cal = buildCalendarMonth(eventDate);

  const judulSampul = dj.judul_sampul || "The Royal Wedding of";
  const hariAcara = dj.hari_acara || "Minggu";
  const tanggalAcara = dj.tanggal_acara || cal.fullDate;
  const akadJam = dj.akad_jam || "09.00 WIB";
  const akadLokasi = dj.akad_lokasi || data?.lokasi || "Pendopo Agung Keraton, Yogyakarta";
  const resepsiJam = dj.resepsi_jam || data?.jam || "11.00 - 14.00 WIB";
  const resepsiLokasi = dj.resepsi_lokasi || data?.lokasi || "Pendopo Agung Keraton, Yogyakarta";
  const mapsUrl = data?.maps_url || "https://maps.google.com/?q=Yogyakarta";

  const parentInfo = data?.nama_orang_tua || "Putra & Putri Keluarga Besar Tercinta";
  const orangBerbahagiaList = Array.isArray(data?.orang_berbahagia)
    ? data.orang_berbahagia.filter((p) => (p?.nama || "").trim() || (p?.keterangan || "").trim())
    : [];
  const alamatKeluarga = (dj.alamat_keluarga || "").trim();
  const sekeluarga = (dj.sekeluarga || "").trim();
  const turutMengundangList = Array.isArray(data?.turut_mengundang)
    ? data.turut_mengundang.map((s) => String(s || "").trim()).filter(Boolean)
    : [];
  const groomParents = orangBerbahagiaList[0]?.keterangan || parentInfo;
  const brideParents = orangBerbahagiaList[1]?.keterangan || parentInfo;

  const fotoPria = typeof dj.foto_mempelai_pria === "string" ? dj.foto_mempelai_pria : "";
  const fotoWanita = typeof dj.foto_mempelai_wanita === "string" ? dj.foto_mempelai_wanita : "";

  const galleryItems = Array.isArray(dj.gallery)
    ? dj.gallery.map((g) => ({
        url: typeof g?.url === "string" ? g.url : "",
        caption: typeof g?.caption === "string" ? g.caption : "",
      }))
    : [];

  const timelineItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_TIMELINE;

  const dresscodeNote =
    dj.dresscode_note || "Busana Batik Sogan, Kebaya Jawa, Coklat Tua & Emas Klasik";
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const accounts =
    Array.isArray(data?.rekening) && data.rekening.length > 0
      ? data.rekening
      : DEFAULT_ACCOUNTS.map((acc) => ({ ...acc, name: coupleDisplay }));

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Gending Keraton";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;
  const footerText =
    dj.footer_text ||
    "Merupakan kehormatan serta kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir memberikan doa restu.";

  // Gebyok door choreography: closed -> ascending -> opening -> revealed
  const [doorPhase, setDoorPhase] = useState<"closed" | "ascending" | "opening" | "revealed">(
    previewMode && previewSection && previewSection > 1 ? "revealed" : "closed"
  );
  const [activeSection, setActiveSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [goldBurstKey, setGoldBurstKey] = useState(0);

  const effectiveShowCover = previewMode
    ? (previewSection ?? 1) === 1
    : doorPhase !== "revealed";
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : activeSection;

  const handleOpenDoors = () => {
    if (doorPhase !== "closed" && !(previewMode && effectiveShowCover)) return;
    setDoorPhase("ascending");
    setGoldBurstKey((k) => k + 1);

    window.setTimeout(() => {
      setDoorPhase("opening");
    }, 280);

    window.setTimeout(() => {
      setDoorPhase("revealed");
      if (previewMode && onPreviewSectionChange) {
        onPreviewSectionChange(2);
      } else {
        setActiveSection(2);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 1150);
  };

  const handleReplayCover = () => {
    setDoorPhase("closed");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGoSection = (nextSec: 2 | 3) => {
    if (previewMode && onPreviewSectionChange) {
      onPreviewSectionChange(nextSec);
    } else {
      setActiveSection(nextSec);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Live countdown timer (primitive timestamp dependency prevents loop)
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, mins, secs });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [eventTargetMs]);

  // Tabbed gift card state
  const [activeAccIdx, setActiveAccIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const safeActiveAcc = accounts[Math.min(activeAccIdx, accounts.length - 1)] || accounts[0];

  const handleCopyAccount = async (key: string, no: string) => {
    try {
      await navigator.clipboard.writeText(no.replace(/\s+/g, ""));
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // RSVP form state (identical to Heirloom Romance: Nama Tamu + Hadir/Berhalangan radios + Ucapan)
  const [rsvpName, setRsvpName] = useState(guestName === "Tamu Undangan" ? "" : guestName);
  const [rsvpHadir, setRsvpHadir] = useState<"Hadir" | "Berhalangan">("Hadir");
  const [rsvpMsg, setRsvpMsg] = useState("");
  const [rsvpFeedback, setRsvpFeedback] = useState<string | null>(null);
  const [rsvpSending, setRsvpSending] = useState(false);

  const handleSubmitRsvp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpFeedback("Mohon isi nama Anda terlebih dahulu.");
      return;
    }
    if (previewMode || !data?.slug) {
      setRsvpFeedback("Terima kasih, konfirmasi & doa Anda telah tercatat.");
      setRsvpMsg("");
      return;
    }

    setRsvpSending(true);
    setRsvpFeedback(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          nama: cleanName,
          hadir: rsvpHadir,
          ucapan: rsvpMsg.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim RSVP");
      setRsvpFeedback("Terima kasih, konfirmasi & doa Anda telah tercatat.");
      setRsvpMsg("");
    } catch {
      setRsvpFeedback("Maaf, terjadi kendala saat mengirim konfirmasi. Silakan coba lagi.");
    } finally {
      setRsvpSending(false);
    }
  };

  const rsvpFields = (
    <>
      <div className="kh-field">
        <label htmlFor={previewMode ? "kh-prev-nama" : "kh-rsvp-nama"}>Nama Tamu</label>
        <input
          id={previewMode ? "kh-prev-nama" : "kh-rsvp-nama"}
          type="text"
          value={rsvpName}
          onChange={(e) => setRsvpName(e.target.value)}
          placeholder="Nama lengkap Anda"
          required={!previewMode}
        />
      </div>
      <div className="kh-rsvp-radios" role="radiogroup" aria-label="Konfirmasi Kehadiran">
        <label className="kh-radio-opt">
          <input
            type="radio"
            name={previewMode ? "kh-prev-hadir" : "kh-hadir"}
            value="Hadir"
            checked={rsvpHadir === "Hadir"}
            onChange={() => setRsvpHadir("Hadir")}
          />
          <span>Hadir</span>
        </label>
        <label className="kh-radio-opt">
          <input
            type="radio"
            name={previewMode ? "kh-prev-hadir" : "kh-hadir"}
            value="Berhalangan"
            checked={rsvpHadir === "Berhalangan"}
            onChange={() => setRsvpHadir("Berhalangan")}
          />
          <span>Berhalangan</span>
        </label>
      </div>
      <div className="kh-field">
        <label htmlFor={previewMode ? "kh-prev-ucapan" : "kh-rsvp-ucapan"}>
          Ucapan &amp; Doa Restu
        </label>
        <textarea
          id={previewMode ? "kh-prev-ucapan" : "kh-rsvp-ucapan"}
          value={rsvpMsg}
          onChange={(e) => setRsvpMsg(e.target.value)}
          placeholder={`Tulis doa terbaik untuk ${coupleDisplay}...`}
        />
      </div>
      <button
        type={previewMode ? "button" : "submit"}
        onClick={previewMode ? () => handleSubmitRsvp() : undefined}
        disabled={rsvpSending}
        className="kh-btn"
        style={{ width: "100%" }}
      >
        {rsvpSending ? "Mengirim..." : "Kirim Ucapan ✦"}
      </button>
      {rsvpFeedback ? <div className="kh-rsvp-status">{rsvpFeedback}</div> : null}
    </>
  );

  const coverClass = [
    "kh-cover",
    doorPhase === "ascending" ? "is-ascending" : "",
    doorPhase === "opening" ? "is-ascending is-opening" : "",
    doorPhase === "revealed" && !effectiveShowCover ? "is-ascending is-opening is-revealed" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`theme-keraton-heritage${previewMode ? " is-preview" : ""}`}>
      <FallingKeratonGold
        contained={previewMode}
        count={previewMode ? 12 : 20}
        burstKey={goldBurstKey}
      />

      {musikUrl && showMusik && !previewMode && !effectiveShowCover ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* =============================================================
          COVER: 3D PINTU GEBYOK KERATON & GUNUNGAN WAYANG EMAS
          ============================================================= */}
      {effectiveShowCover ? (
        <section className={coverClass} aria-label="Sampul Pintu Gebyok Keraton Heritage">
          <div className="kh-cover-glow" aria-hidden="true" />

          {/* Left Carved Gebyok Door */}
          <div className="kh-door kh-door-left" aria-hidden="true">
            <div className="kh-door-panel" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-corner.png"
              alt=""
              className="kh-door-corner kh-dc-top"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-corner.png"
              alt=""
              className="kh-door-corner kh-dc-bot"
            />
            <span className="kh-door-ring" />
          </div>

          {/* Right Carved Gebyok Door */}
          <div className="kh-door kh-door-right" aria-hidden="true">
            <div className="kh-door-panel" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-corner.png"
              alt=""
              className="kh-door-corner kh-dc-top"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-corner.png"
              alt=""
              className="kh-door-corner kh-dc-bot"
            />
            <span className="kh-door-ring" />
          </div>

          {/* Center Gunungan Wayang Emblem & Royal Title */}
          <div className="kh-cover-center">
            <button
              type="button"
              className="kh-cover-gunungan-btn"
              onClick={handleOpenDoors}
              aria-label="Ketuk Gunungan Wayang untuk membuka pintu Keraton"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/keraton-heritage-gunungan.png"
                alt="Gunungan Wayang Keraton Heritage"
                className="kh-cover-gunungan-img"
              />
            </button>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-divider.png"
              alt=""
              aria-hidden="true"
              className="kh-cover-divider"
            />

            <span className="kh-cover-kicker">{judulSampul}</span>
            <h1 className="kh-cover-couple">
              {coupleParts.first}
              {coupleParts.second ? (
                <>
                  <span className="kh-cover-amp">&amp;</span>
                  {coupleParts.second}
                </>
              ) : null}
            </h1>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-divider.png"
              alt=""
              aria-hidden="true"
              className="kh-cover-divider"
              style={{ transform: "scaleY(-1)" }}
            />

            <span className="kh-cover-date">
              {hariAcara}, {tanggalAcara}
            </span>

            <div className="kh-cover-guest">
              <small>Kepada Yth. Bapak/Ibu/Saudara/i</small>
              <strong>{guestName}</strong>
            </div>

            <button type="button" onClick={handleOpenDoors} className="kh-open-btn">
              <span>Buka Pintu Keraton</span>
              <span aria-hidden="true">✦</span>
            </button>
          </div>
        </section>
      ) : null}

      {/* =============================================================
          MAIN INVITATION: ONE UNIFIED ROYAL KERATON FOLIO
          ============================================================= */}
      {!effectiveShowCover ? (
        <main className="kh-main">
          <article className="kh-folio" aria-label="Lembar Undangan Keraton Heritage">
            {/* Authentic carved gold outer border strips from reference artwork */}
            <div className="kh-edge-top" aria-hidden="true" />
            <div className="kh-edge-bottom" aria-hidden="true" />
            <div className="kh-edge-left" aria-hidden="true" />
            <div className="kh-edge-right" aria-hidden="true" />

            <div className="kh-folio-frame">
              <div className="kh-folio-inner">
                {/* 4 Gilded Javanese Corner Filigree Carvings */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/keraton-heritage-corner.png"
                  alt=""
                  aria-hidden="true"
                  className="kh-corner kh-corner-tl"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/keraton-heritage-corner.png"
                  alt=""
                  aria-hidden="true"
                  className="kh-corner kh-corner-tr"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/keraton-heritage-corner.png"
                  alt=""
                  aria-hidden="true"
                  className="kh-corner kh-corner-bl"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/keraton-heritage-corner.png"
                  alt=""
                  aria-hidden="true"
                  className="kh-corner kh-corner-br"
                />

                <div className="kh-folio-body">
                  {effectiveSection === 2 ? (
                    <>
                      {/* 1. HERO CHAPTER (1:1 Reference Layout: Gunungan + Gold Filigree Bands) */}
                      <section className="kh-chapter kh-chapter-hero" aria-label="Kartu Utama Keraton">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/keraton-heritage-gunungan.png"
                          alt="Gunungan Wayang Emas"
                          className="kh-hero-gunungan"
                        />

                        <FiligreeSeparator />

                        <p className="kh-hero-kicker">{judulSampul}</p>
                        <h1 className="kh-hero-couple">
                          {coupleParts.first}
                          {coupleParts.second ? (
                            <>
                              <span className="kh-hero-amp">&amp;</span>
                              {coupleParts.second}
                            </>
                          ) : null}
                        </h1>

                        <FiligreeSeparator flipped />

                        <p className="kh-hero-date">
                          {hariAcara}, {tanggalAcara}
                        </p>

                        <p className="kh-hero-intro">
                          {data?.ayat ||
                            "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pahargyan pernikahan putra-putri kami:"}
                        </p>

                        <div className="kh-hero-schedule">
                          <div className="kh-hero-sched-item">
                            <div className="kh-hero-sched-title">AKAD NIKAH • {akadJam}</div>
                            <div className="kh-hero-sched-loc">{akadLokasi}</div>
                          </div>
                          <div className="kh-hero-sched-item">
                            <div className="kh-hero-sched-title">RESEPSI • {resepsiJam}</div>
                            <div className="kh-hero-sched-loc">{resepsiLokasi}</div>
                          </div>
                        </div>

                        <div className="kh-mini-cal">
                          <div className="kh-mini-cal-month">{cal.monthYear}</div>
                          <div className="kh-mini-cal-grid">
                            {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
                              <span key={`dow-${idx}`} className="kh-mini-cal-dow">
                                {d}
                              </span>
                            ))}
                            {cal.cells.map((day, idx) => (
                              <span
                                key={`cell-${idx}`}
                                className={`kh-mini-cal-day${
                                  day === cal.highlightDay ? " is-highlight" : ""
                                }`}
                              >
                                {day ?? ""}
                              </span>
                            ))}
                          </div>
                        </div>
                      </section>

                      {/* 2. SEAMLESS ROYAL GOLD COUNTDOWN BAND */}
                      {showCountdown ? (
                        <section className="kh-countdown-band" aria-label="Hitung Mundur Hari Bahagia">
                          <div className="kh-sec-kicker">Menuju Hari Pahargyan</div>
                          <div className="kh-countdown-strip">
                            <div className="kh-cd-cell">
                              <div className="kh-cd-num">{countdown.days}</div>
                              <div className="kh-cd-label">Hari</div>
                            </div>
                            <div className="kh-cd-cell">
                              <div className="kh-cd-num">{countdown.hours}</div>
                              <div className="kh-cd-label">Jam</div>
                            </div>
                            <div className="kh-cd-cell">
                              <div className="kh-cd-num">{countdown.mins}</div>
                              <div className="kh-cd-label">Menit</div>
                            </div>
                            <div className="kh-cd-cell">
                              <div className="kh-cd-num">{countdown.secs}</div>
                              <div className="kh-cd-label">Detik</div>
                            </div>
                          </div>
                        </section>
                      ) : (
                        <FiligreeSeparator />
                      )}

                      {/* 3. PROFIL MEMPELAI (Gunungan-Arch Portraits) */}
                      <section className="kh-chapter" aria-label="Profil Mempelai">
                        <div className="kh-sec-head">
                          <div className="kh-sec-kicker">Assalamu&apos;alaikum Wr. Wb.</div>
                          <h2 className="kh-sec-title">Mempelai Berbahagia</h2>
                        </div>

                        <div className="kh-couple-spread">
                          <div className="kh-person">
                            <div className="kh-person-arch">
                              {fotoPria ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={fotoPria}
                                  alt={`Foto ${coupleParts.first}`}
                                  className="kh-person-avatar"
                                />
                              ) : (
                                <div className="kh-person-placeholder">{firstInitial}</div>
                              )}
                            </div>
                            <span className="kh-person-role">Mempelai Pria</span>
                            <h3 className="kh-person-name">{coupleParts.first}</h3>
                            <p className="kh-person-parents">{groomParents}</p>
                          </div>

                          <div className="kh-couple-amp-center" aria-hidden="true">
                            &amp;
                          </div>

                          <div className="kh-person">
                            <div className="kh-person-arch">
                              {fotoWanita ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={fotoWanita}
                                  alt={`Foto ${coupleParts.second || coupleParts.first}`}
                                  className="kh-person-avatar"
                                />
                              ) : (
                                <div className="kh-person-placeholder">{secondInitial}</div>
                              )}
                            </div>
                            <span className="kh-person-role">Mempelai Wanita</span>
                            <h3 className="kh-person-name">
                              {coupleParts.second || coupleParts.first}
                            </h3>
                            <p className="kh-person-parents">{brideParents}</p>
                          </div>
                        </div>
                      </section>

                      <FiligreeSeparator />

                      {/* 4. DETAIL ACARA & DRESSCODE */}
                      <section className="kh-chapter" aria-label="Detail Acara dan Lokasi">
                        <div className="kh-sec-head">
                          <div className="kh-sec-kicker">Rangkaian Pahargyan</div>
                          <h2 className="kh-sec-title">Akad &amp; Resepsi</h2>
                        </div>

                        <div className="kh-events-editorial">
                          <div className="kh-event-col">
                            <div className="kh-event-tag">Ijab Qabul</div>
                            <h3 className="kh-event-title">Akad Nikah</h3>
                            <div className="kh-event-meta">
                              {hariAcara}, {tanggalAcara}
                            </div>
                            <div className="kh-event-meta">Pukul {akadJam}</div>
                            <p className="kh-event-addr">{akadLokasi}</p>
                          </div>

                          <div className="kh-events-vline" aria-hidden="true" />

                          <div className="kh-event-col">
                            <div className="kh-event-tag">Pahargyan</div>
                            <h3 className="kh-event-title">Resepsi Pernikahan</h3>
                            <div className="kh-event-meta">
                              {hariAcara}, {tanggalAcara}
                            </div>
                            <div className="kh-event-meta">Pukul {resepsiJam}</div>
                            <p className="kh-event-addr">{resepsiLokasi}</p>
                          </div>
                        </div>

                        {showMaps ? (
                          <div className="kh-map-action">
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="kh-btn"
                            >
                              Lihat Lokasi di Google Maps ↗
                            </a>
                          </div>
                        ) : null}

                        <div className="kh-dresscode-strip">
                          <div className="kh-dresscode-title">Dresscode</div>
                          <p className="kh-dresscode-text">{dresscodeNote}</p>
                          <div className="kh-swatches" aria-label="Palet warna dresscode">
                            {dresscodeSwatches.map((hex, idx) => (
                              <span
                                key={`sw-${idx}`}
                                className="kh-swatch"
                                style={{ backgroundColor: hex }}
                                title={hex}
                              />
                            ))}
                          </div>
                        </div>
                      </section>

                      <FiligreeSeparator flipped />

                      {/* 5. KISAH CINTA */}
                      <section className="kh-chapter" aria-label="Kisah Cinta">
                        <div className="kh-sec-head">
                          <div className="kh-sec-kicker">Jejak Kasih</div>
                          <h2 className="kh-sec-title">Kisah Perjalanan Kami</h2>
                        </div>

                        <div className="kh-story-stem">
                          {timelineItems.map((item, idx) => (
                            <div key={`tl-${idx}`} className="kh-stem-item">
                              <span className="kh-stem-dot" aria-hidden="true" />
                              <div className="kh-stem-year">{item.time}</div>
                              <div className="kh-stem-title">{item.title}</div>
                              <div className="kh-stem-desc">{item.desc}</div>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* 6. GALERI PREWEDDING (Dark Sogan & Gold SharedGallery) */}
                      {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                        <>
                          <FiligreeSeparator />
                          <section className="kh-chapter" aria-label="Galeri Foto Prewedding">
                            <div className="kh-sec-head">
                              <div className="kh-sec-kicker">{gridSpec.galleryKicker}</div>
                              <h2 className="kh-sec-title">{gridSpec.galleryTitle}</h2>
                            </div>

                            <SharedGallery
                              spec={gridSpec}
                              items={galleryItems}
                              previewMode={previewMode}
                              tokens={{
                                ink: "#f8ebd0",
                                muted: "#cab38a",
                                accent: "#d9ae56",
                                cardBg: "#2c170c",
                                cardBorder: "rgba(217, 174, 86, 0.52)",
                                photoBg: "linear-gradient(155deg, #3a2011 0%, #241209 100%)",
                                photoBorder: "rgba(217, 174, 86, 0.65)",
                                badgeBg: "rgba(28, 14, 7, 0.88)",
                                badgeInk: "#f4d999",
                                frameBg: "#2c170c",
                                headingFont: '"Cormorant Garamond", Georgia, serif',
                                scriptFont: '"Cormorant Garamond", Georgia, serif',
                              }}
                            />
                          </section>
                        </>
                      ) : null}

                      {/* 7. KAMI YANG BERBAHAGIA (Section Keluarga & Doa) */}
                      {orangBerbahagiaList.length > 0 || alamatKeluarga ? (
                        <>
                          <FiligreeSeparator flipped />
                          <section className="kh-chapter" aria-label="Kami yang Berbahagia">
                            <div className="kh-sec-head">
                              <div className="kh-sec-kicker">Keluarga Tuan Rumah</div>
                              <h2 className="kh-sec-title">Kami yang Berbahagia</h2>
                            </div>
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 14,
                                textAlign: "center",
                                maxWidth: 440,
                                margin: "0 auto",
                              }}
                            >
                              {orangBerbahagiaList.map((p, idx) => (
                                <div key={`host-${idx}`}>
                                  {p.nama ? (
                                    <div
                                      style={{
                                        fontFamily: '"Cormorant Garamond", Georgia, serif',
                                        fontSize: 23,
                                        fontWeight: 700,
                                        color: "var(--kh-gold-bright)",
                                      }}
                                    >
                                      {p.nama}
                                    </div>
                                  ) : null}
                                  {p.keterangan ? (
                                    <div
                                      style={{
                                        fontSize: 13,
                                        color: "var(--kh-muted)",
                                        marginTop: 2,
                                        whiteSpace: "pre-line",
                                        lineHeight: 1.55,
                                      }}
                                    >
                                      {p.keterangan}
                                    </div>
                                  ) : null}
                                </div>
                              ))}
                              {sekeluarga ? (
                                <div
                                  style={{
                                    fontFamily: '"Cormorant Garamond", Georgia, serif',
                                    fontStyle: "italic",
                                    fontSize: 18,
                                    color: "var(--kh-gold)",
                                    marginTop: 2,
                                  }}
                                >
                                  {sekeluarga}
                                </div>
                              ) : null}
                              {alamatKeluarga ? (
                                <p
                                  style={{
                                    marginTop: 8,
                                    paddingTop: 12,
                                    borderTop: "1px solid rgba(217, 174, 86, 0.22)",
                                    fontSize: 12.5,
                                    color: "var(--kh-muted)",
                                    whiteSpace: "pre-line",
                                    lineHeight: 1.6,
                                  }}
                                >
                                  {alamatKeluarga}
                                </p>
                              ) : null}
                            </div>
                          </section>
                        </>
                      ) : null}

                      {/* PAGINATION CTA TO SECTION 3 */}
                      <FiligreeSeparator />
                      <div className="kh-nav-bar">
                        <button
                          type="button"
                          onClick={() => handleGoSection(3)}
                          className="kh-btn"
                        >
                          Lanjut ke RSVP &amp; Amplop →
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* SECTION 3 INSIDE THE EXACT SAME UNIFIED ROYAL KERATON FOLIO */}
                      <div className="kh-nav-bar-top">
                        <button
                          type="button"
                          onClick={() => handleGoSection(2)}
                          className="kh-btn kh-btn-outline"
                        >
                          ← Kembali ke Detail Acara
                        </button>
                      </div>

                      {/* TURUT MENGUNDANG */}
                      {turutMengundangList.length > 0 ? (
                        <>
                          <section className="kh-chapter" aria-label="Turut Mengundang">
                            <div className="kh-sec-head">
                              <div className="kh-sec-kicker">Keluarga Besar</div>
                              <h2 className="kh-sec-title">Turut Mengundang</h2>
                            </div>
                            <ol
                              style={{
                                maxWidth: 420,
                                margin: "0 auto",
                                paddingLeft: 20,
                                fontSize: 13.5,
                                color: "var(--kh-ivory)",
                                lineHeight: 1.75,
                              }}
                            >
                              {turutMengundangList.map((item, idx) => (
                                <li key={`tm-${idx}`} style={{ padding: "2px 0" }}>
                                  {item}
                                </li>
                              ))}
                            </ol>
                          </section>
                          <FiligreeSeparator />
                        </>
                      ) : null}

                      {/* AMPLOP DIGITAL (Tabbed Royal Keraton Gold Card) */}
                      {showAmplop && safeActiveAcc ? (
                        <section className="kh-chapter" aria-label="Amplop Digital">
                          <div className="kh-sec-head">
                            <div className="kh-sec-kicker">Tanda Kasih</div>
                            <h2 className="kh-sec-title">Amplop Digital</h2>
                          </div>
                          <p
                            style={{
                              textAlign: "center",
                              fontSize: 13,
                              color: "var(--kh-muted)",
                              margin: "-10px auto 20px",
                              maxWidth: 420,
                            }}
                          >
                            Doa restu Bapak/Ibu/Saudara/i merupakan karunia terindah bagi kami. Namun
                            jika berkenan memberikan tanda kasih, dapat disalurkan melalui rekening
                            berikut:
                          </p>

                          {accounts.length > 1 ? (
                            <div className="kh-acc-tabs" role="tablist" aria-label="Pilih rekening">
                              {accounts.map((acc, idx) => (
                                <button
                                  key={acc.id || `${acc.label}-${idx}`}
                                  type="button"
                                  role="tab"
                                  aria-selected={idx === activeAccIdx}
                                  className={`kh-acc-tab${idx === activeAccIdx ? " is-active" : ""}`}
                                  onClick={() => setActiveAccIdx(idx)}
                                >
                                  {acc.label}
                                </button>
                              ))}
                            </div>
                          ) : null}

                          <div className="kh-gift-card">
                            <div className="kh-gift-type">
                              {safeActiveAcc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                            </div>
                            <div className="kh-gift-bank">
                              {safeActiveAcc.type === "wallet"
                                ? safeActiveAcc.label
                                : `Bank ${safeActiveAcc.label}`}
                            </div>
                            <div className="kh-gift-no">{safeActiveAcc.no}</div>
                            <div className="kh-gift-name">a.n. {safeActiveAcc.name}</div>
                            <div className="kh-gift-actions">
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyAccount(
                                    safeActiveAcc.id || `${safeActiveAcc.label}-${activeAccIdx}`,
                                    safeActiveAcc.no
                                  )
                                }
                                className="kh-btn"
                                style={{ width: "100%" }}
                              >
                                {copiedId ===
                                (safeActiveAcc.id || `${safeActiveAcc.label}-${activeAccIdx}`)
                                  ? "Nomor Tersalin ✓"
                                  : "Salin Nomor Rekening"}
                              </button>
                              <a
                                href={`https://wa.me/?text=${encodeURIComponent(
                                  `Halo ${coupleDisplay}, saya ${guestName} ingin mengonfirmasi tanda kasih ke ${safeActiveAcc.label} (${safeActiveAcc.no}). Selamat berbahagia!`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="kh-gift-wa"
                              >
                                Konfirmasi Bukti Transfer via WhatsApp ↗
                              </a>
                            </div>
                          </div>
                        </section>
                      ) : null}

                      {showAmplop && showRsvp ? <FiligreeSeparator flipped /> : null}

                      {/* RSVP & DOA RESTU */}
                      {showRsvp ? (
                        <section className="kh-chapter" aria-label="Konfirmasi Kehadiran dan Doa">
                          <div className="kh-sec-head">
                            <div className="kh-sec-kicker">Konfirmasi Kehadiran</div>
                            <h2 className="kh-sec-title">RSVP &amp; Doa Restu</h2>
                          </div>

                          {previewMode ? (
                            <div className="kh-rsvp-form">{rsvpFields}</div>
                          ) : (
                            <form className="kh-rsvp-form" onSubmit={handleSubmitRsvp}>
                              {rsvpFields}
                            </form>
                          )}
                        </section>
                      ) : null}

                      {/* ROYAL GUNUNGAN CLOSING FOOTER */}
                      <FiligreeSeparator />
                      <footer className="kh-folio-footer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/keraton-heritage-gunungan.png"
                          alt=""
                          aria-hidden="true"
                          className="kh-footer-gunungan"
                        />
                        <div className="kh-footer-couple">{coupleDisplay}</div>
                        <p className="kh-footer-sub">{footerText}</p>
                      </footer>
                    </>
                  )}
                </div>
              </div>
            </div>
          </article>
        </main>
      ) : null}

      {/* Floating Replay Gebyok Door Button */}
      {!previewMode && !effectiveShowCover ? (
        <button
          type="button"
          className="kh-replay-btn"
          onClick={handleReplayCover}
          title="Lihat kembali sampul pintu Gebyok Keraton"
        >
          ✦ Sampul Keraton
        </button>
      ) : null}
    </div>
  );
}
