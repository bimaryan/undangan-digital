"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingButtercupPetals } from "@/themes/shared/FallingButtercupPetals";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { ButtercupGallery } from "./ButtercupGallery";
import "./buttercup-garden.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Ananda & Amira" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Ananda & Amira" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Ananda & Amira" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#fbf8ef", "#f6df96", "#82967a", "#5c523c"];

const DEFAULT_TIMELINE = [
  {
    time: "2022",
    title: "Awal Pertemuan",
    desc: "Sebuah perjumpaan sederhana di pagi yang cerah, menumbuhkan rasa hangat dan saling memahami.",
  },
  {
    time: "2025",
    title: "Khitbah & Lamaran",
    desc: "Di hadapan kedua keluarga besar tercinta, kami memohon doa restu untuk melangkah menuju ikatan suci.",
  },
  {
    time: "2026",
    title: "Hari Pernikahan",
    desc: "Dengan memohon rahmat dan ridho Allah SWT, kami menyatukan dua hati dalam ikatan pernikahan yang abadi.",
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
    const parsed = new Date(`${clean}T09:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-09-12T09:00:00+07:00");
}

function buildCalendarMonth(dateObj: Date) {
  const year = dateObj.getFullYear();
  const month = dateObj.getMonth();
  const highlightDay = dateObj.getDate();
  const firstDow = new Date(year, month, 1).getDay(); // Minggu = 0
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

function splitCoupleName(raw?: string) {
  const clean = (raw || "").trim();
  if (!clean) return { first: "Ananda", second: "Amira" };
  const explicitParts = clean
    .split(/\s*(?:&|\+|\/|,|\s-\s|\bdan\b|\band\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (explicitParts.length >= 2) {
    return { first: explicitParts[0], second: explicitParts.slice(1).join(" & ") };
  }
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return { first: words[0], second: words.slice(1).join(" ") };
  }
  return { first: clean, second: "" };
}

/** Karangan bunga buttercup & daun sage melingkari inisial mempelai */
function ButtercupCrestMonogram({
  firstInitial,
  secondInitial,
  compact = false,
}: {
  firstInitial: string;
  secondInitial: string;
  compact?: boolean;
}) {
  return (
    <div className={`bg-monogram${compact ? " is-compact" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 140 132" className="bg-monogram-svg">
        {/* Left Botanical Olive/Sage Branch */}
        <path
          d="M68 114 C40 109 22 86 24 58 C25 38 36 22 52 14"
          fill="none"
          stroke="#b8a16b"
          strokeWidth="1.2"
        />
        {/* Right Botanical Olive/Sage Branch */}
        <path
          d="M72 114 C100 109 118 86 116 58 C115 38 104 22 88 14"
          fill="none"
          stroke="#b8a16b"
          strokeWidth="1.2"
        />
        {/* Crossed stems at bottom */}
        <path
          d="M54 118 L86 110 M86 118 L54 110"
          fill="none"
          stroke="#b8a16b"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        {/* Delicate leaves along left arc */}
        <g fill="rgba(130, 150, 122, 0.28)" stroke="#82967a" strokeWidth="0.9">
          <ellipse cx="26" cy="76" rx="6" ry="2.8" transform="rotate(-38 26 76)" />
          <ellipse cx="20" cy="59" rx="6" ry="2.8" transform="rotate(-14 20 59)" />
          <ellipse cx="27" cy="40" rx="5.5" ry="2.6" transform="rotate(20 27 40)" />
          <ellipse cx="40" cy="24" rx="5" ry="2.5" transform="rotate(42 40 24)" />
          <ellipse cx="38" cy="94" rx="6" ry="2.8" transform="rotate(-58 38 94)" />
        </g>
        {/* Delicate leaves along right arc */}
        <g fill="rgba(130, 150, 122, 0.28)" stroke="#82967a" strokeWidth="0.9">
          <ellipse cx="114" cy="76" rx="6" ry="2.8" transform="rotate(38 114 76)" />
          <ellipse cx="120" cy="59" rx="6" ry="2.8" transform="rotate(14 120 59)" />
          <ellipse cx="113" cy="40" rx="5.5" ry="2.6" transform="rotate(-20 113 40)" />
          <ellipse cx="100" cy="24" rx="5" ry="2.5" transform="rotate(-42 100 24)" />
          <ellipse cx="102" cy="94" rx="6" ry="2.8" transform="rotate(58 102 94)" />
        </g>
        {/* Tiny Buttercup blossoms accenting wreath */}
        <circle cx="52" cy="14" r="3.4" fill="#f3d67d" stroke="#c7a552" strokeWidth="0.7" />
        <circle cx="88" cy="14" r="3.4" fill="#f3d67d" stroke="#c7a552" strokeWidth="0.7" />
        <circle cx="24" cy="68" r="2.6" fill="#f6df96" />
        <circle cx="116" cy="68" r="2.6" fill="#f6df96" />
      </svg>
      <div className="bg-monogram-letters">
        <span className="bg-mono-l">{firstInitial}</span>
        <span className="bg-mono-amp">&amp;</span>
        <span className="bg-mono-r">{secondInitial}</span>
      </div>
    </div>
  );
}

/** Pemisah antar-bab tipis bermotif bunga buttercup & tangkai sage */
function ButtercupSprigMini() {
  return (
    <svg width="46" height="18" viewBox="0 0 46 18" fill="none" aria-hidden="true">
      <path d="M5 10 Q14 7 23 10 Q32 13 41 10" stroke="#82967a" strokeWidth="1" />
      <ellipse cx="13" cy="8.5" rx="4.2" ry="1.8" transform="rotate(-22 13 8.5)" fill="rgba(130,150,122,0.42)" />
      <ellipse cx="33" cy="11.5" rx="4.2" ry="1.8" transform="rotate(22 33 11.5)" fill="rgba(130,150,122,0.42)" />
      <circle cx="23" cy="9" r="3.2" fill="#f3d67d" stroke="#c4a65a" strokeWidth="0.9" />
      <circle cx="23" cy="9" r="1.2" fill="#9c7e35" />
    </svg>
  );
}

/** Bingkai Berlekuk (Notched / Scalloped Garden Box) tajam berbasis vektor untuk Akad & Resepsi */
function ScallopedEventCard({
  title,
  time,
  location,
}: {
  title: string;
  time: string;
  location: string;
}) {
  return (
    <div className="bg-event-box">
      <span className="bg-event-notch tl" aria-hidden="true" />
      <span className="bg-event-notch tr" aria-hidden="true" />
      <span className="bg-event-notch bl" aria-hidden="true" />
      <span className="bg-event-notch br" aria-hidden="true" />
      <div className="bg-event-box-title">{title}</div>
      <span className="bg-event-box-rule" aria-hidden="true" />
      <div className="bg-event-box-time">{time}</div>
      <div className="bg-event-box-loc">{location}</div>
    </div>
  );
}

export default function ButtercupGardenTheme({
  data,
  guest: initialGuest,
  previewMode = false,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps) {
  const searchParams = useSearchParams();
  const guestFromUrl = previewMode ? null : searchParams.get("to");
  const guest = (guestFromUrl || initialGuest || "Tamu Undangan").trim();

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [envelopePhase, setEnvelopePhase] = useState<"sealed" | "unsealing" | "opened">("sealed");
  const [section, setSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [burstKey, setBurstKey] = useState(0);

  const [countdown, setCountdown] = useState({ days: "00", hours: "00", mins: "00", secs: "00" });
  const [selectedAccIdx, setSelectedAccIdx] = useState(0);
  const [copiedAcc, setCopiedAcc] = useState(false);

  const [rsvpNama, setRsvpNama] = useState(guest === "Tamu Undangan" ? "" : guest);
  const [rsvpHadir, setRsvpHadir] = useState<"Hadir" | "Berhalangan">("Hadir");
  const [rsvpUcapan, setRsvpUcapan] = useState("");
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpMsg, setRsvpMsg] = useState<string | null>(null);

  const effectiveShowCover = previewMode ? (previewSection ?? 1) === 1 : !isOpen;
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : section;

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
  const firstInitial = (coupleParts.first.charAt(0) || "A").toUpperCase();
  const secondInitial = (coupleParts.second.charAt(0) || firstInitial).toUpperCase();

  const eventDate = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDate.getTime();
  const cal = buildCalendarMonth(eventDate);

  const judulSampul = dj.judul_sampul || "THE WEDDING OF";
  const hariAcara = dj.hari_acara || "Minggu";
  const tanggalAcara = dj.tanggal_acara || cal.fullDate;
  const akadJam = formatEventTime(dj.akad_jam, "Pukul 09.00 WIB");
  const akadLokasi = dj.akad_lokasi || data?.lokasi || "Masjid Raya Al-Barkah";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 11.00 - 14.00 WIB");
  const resepsiLokasi = dj.resepsi_lokasi || data?.lokasi || "Glasshouse Pavilion Garden";
  const mapsUrl = data?.maps_url || "https://maps.google.com/?q=Jakarta";

  const parentInfo = data?.nama_orang_tua || "Putra & Putri Keluarga Tercinta";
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
    dj.dresscode_note || "Putih Gading, Kuning Mentega (Butter Yellow), Hijau Sage & Warm Olive";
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Buttercup Garden Waltz";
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
    }, 980);
  };

  const handleReseal = () => {
    setIsOpen(false);
    setEnvelopePhase("sealed");
    onPreviewSectionChange?.(1);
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

  const handleSubmitRsvp = async (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpNama.trim() || !rsvpUcapan.trim()) {
      setRsvpMsg("Mohon lengkapi nama tamu dan ucapan doa restu terlebih dahulu.");
      return;
    }
    if (previewMode) {
      setRsvpMsg("Terima kasih, konfirmasi & doa Anda telah tercatat.");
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
          slug: data?.slug || "buttercup-garden",
          nama: rsvpNama.trim(),
          hadir: rsvpHadir,
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim ucapan");
      setRsvpMsg("Terima kasih, konfirmasi & doa Anda telah tercatat.");
      setRsvpUcapan("");
    } catch {
      setRsvpMsg("Gagal mengirim ucapan. Silakan coba beberapa saat lagi.");
    } finally {
      setRsvpLoading(false);
    }
  };

  const waConfirmUrl = `https://wa.me/?text=${encodeURIComponent(
    `Assalamu'alaikum, saya ingin mengonfirmasi pengiriman tanda kasih untuk pernikahan ${coupleDisplay}.`
  )}`;

  return (
    <div className={`theme-buttercup-garden${previewMode ? " is-preview" : ""}`}>
      <FallingButtercupPetals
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

      {/* =============================================================
          COVER: BUTTER YELLOW ENVELOPE + DITSY WILDFLOWER BELLY BAND +
                 VINTAGE STAMPS + SAGE GREEN LEAF WAX SEAL
          ============================================================= */}
      {effectiveShowCover ? (
        <section
          className={`bg-cover${envelopePhase === "unsealing" ? " is-unsealing" : ""}`}
          aria-label="Sampul Amplop Buttercup Garden"
        >
          <div className="bg-cover-stage">
            <div className="bg-cover-top">
              <div className="bg-cover-kicker">{judulSampul}</div>
              <h1 className="bg-cover-couple">{coupleDisplay}</h1>
              <div className="bg-cover-date">
                {hariAcara}, {tanggalAcara}
              </div>
            </div>

            <div className="bg-envelope-scene">
              <div className="bg-envelope">
                {/* Butter Yellow Envelope Body + Ditsy Wildflower Inner Liner */}
                <div className="bg-env-back" />
                <div className="bg-env-liner" aria-hidden="true" />

                {/* Two Vintage Floral Postage Stamps on Top-Right */}
                <div className="bg-env-stamps" aria-hidden="true">
                  <div className="bg-vintage-stamp">
                    <span className="bg-stamp-val">19¢</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="9" r="3" fill="#e8c252" />
                      <circle cx="9" cy="11.5" r="2.6" fill="#f3d67d" />
                      <circle cx="15" cy="11.5" r="2.6" fill="#f3d67d" />
                      <path d="M12 13V20M12 17L9 15" stroke="#6d8364" strokeWidth="1.4" />
                    </svg>
                    <span className="bg-stamp-txt">FLORA</span>
                  </div>
                  <div className="bg-vintage-stamp is-second">
                    <span className="bg-stamp-val">26¢</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 19V7M12 11C9 10 7.5 8 7.5 6C9.5 6.5 11 8 12 11ZM12 14C15 13 16.5 11 16.5 9C14.5 9.5 13 11 12 14Z"
                        stroke="#6d8364"
                        strokeWidth="1.3"
                        fill="rgba(130,150,122,0.35)"
                      />
                    </svg>
                    <span className="bg-stamp-txt">JARDIN</span>
                  </div>
                </div>

                {/* Inner Ivory Deckle-Edge Card Sliding Up on Open */}
                <div className="bg-env-letter">
                  <div className="bg-env-letter-inner">
                    <ButtercupCrestMonogram
                      firstInitial={firstInitial}
                      secondInitial={secondInitial}
                      compact
                    />
                    <div className="bg-env-letter-kicker">{judulSampul}</div>
                    <div className="bg-env-letter-couple">{coupleDisplay}</div>
                    <div className="bg-env-letter-date">{tanggalAcara}</div>
                  </div>
                </div>

                {/* Side & Bottom Envelope Folds */}
                <div className="bg-env-pocket-left" />
                <div className="bg-env-pocket-right" />
                <div className="bg-env-pocket-bottom" />

                {/* Ditsy Wildflower Belly Band Wrapping the Envelope */}
                <div className="bg-env-bellyband" aria-hidden="true" />

                {/* Top Triangular Envelope Flap */}
                <div className="bg-env-flap" />

                {/* Round Embossed Sage-Green Leaf Wax Seal Button */}
                <button
                  type="button"
                  className="bg-wax-seal-btn"
                  onClick={handleOpenEnvelope}
                  aria-label="Buka segel lilin hijau sage untuk membuka undangan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/buttercup-garden-seal.png"
                    alt="Segel lilin hijau sage bermotif tangkai daun"
                    className="bg-wax-seal-img"
                  />
                </button>
              </div>
            </div>

            <div className="bg-cover-guest">
              <div className="bg-cover-guest-label">Kepada Yth. Bapak/Ibu/Saudara/i</div>
              <div className="bg-cover-guest-name">{guest}</div>
            </div>

            <button type="button" className="bg-cover-open-btn" onClick={handleOpenEnvelope}>
              Buka Undangan
            </button>
            <span className="bg-cover-hint">
              Ketuk segel lilin hijau sage atau tombol di atas untuk membuka surat undangan
            </span>
          </div>
        </section>
      ) : null}

      {/* =============================================================
          MAIN INVITATION: UNIFIED IVORY DECKLE-EDGE BUTTERCUP FOLIO
          ============================================================= */}
      {!effectiveShowCover ? (
        <main className="bg-main">
          <div className="bg-folio-stage">
            {/* Peeking Butter Yellow Wildflower-Lined Envelope + Sage Wax Seal */}
            <div className="bg-peeking-env" aria-hidden="true">
              <div className="bg-peeking-liner" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/buttercup-garden-seal.png"
              alt=""
              aria-hidden="true"
              className="bg-peeking-seal"
            />

            <article className="bg-folio" aria-label="Lembar Undangan Buttercup Garden">
              {/* Minimalist Double Line Border + 4 Watercolor Buttercup Rose Corners */}
              <div className="bg-folio-border-outer" aria-hidden="true" />
              <div className="bg-folio-border-inner" aria-hidden="true" />

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/buttercup-garden-corner.png"
                alt=""
                aria-hidden="true"
                className="bg-corner-flora is-tl"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/buttercup-garden-corner.png"
                alt=""
                aria-hidden="true"
                className="bg-corner-flora is-tr"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/buttercup-garden-corner.png"
                alt=""
                aria-hidden="true"
                className="bg-corner-flora is-bl"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/buttercup-garden-corner.png"
                alt=""
                aria-hidden="true"
                className="bg-corner-flora is-br"
              />

              <div className="bg-folio-inner">
                {effectiveSection === 2 ? (
                  <>
                    {/* 1. HERO CHAPTER (Matches Buttercup Garden Flat-Lay Reference) */}
                    <section className="bg-chapter bg-chapter-hero" aria-label="Kartu Utama Buttercup Garden">
                      <ButtercupCrestMonogram
                        firstInitial={firstInitial}
                        secondInitial={secondInitial}
                      />

                      <p className="bg-hero-kicker">{judulSampul}</p>
                      <h1 className="bg-hero-couple">{coupleDisplay}</h1>

                      <p className="bg-hero-date">
                        {hariAcara}, {tanggalAcara}
                      </p>

                      <p className="bg-hero-intro">
                        {data?.ayat ||
                          "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i pada perayaan pernikahan kami:"}
                      </p>

                      {/* Twin Scalloped / Notched Event Frames */}
                      <div className="bg-events-hero-grid">
                        <ScallopedEventCard
                          title="AKAD NIKAH"
                          time={akadJam}
                          location={akadLokasi}
                        />
                        <ScallopedEventCard
                          title="RESEPSI"
                          time={resepsiJam}
                          location={resepsiLokasi}
                        />
                      </div>

                      {/* Monthly Calendar */}
                      <div className="bg-mini-cal">
                        <div className="bg-mini-cal-month">{cal.monthYear}</div>
                        <div className="bg-mini-cal-grid">
                          {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
                            <span key={`dow-${idx}`} className="bg-mini-cal-dow">
                              {d}
                            </span>
                          ))}
                          {cal.cells.map((day, idx) => (
                            <span
                              key={`cell-${idx}`}
                              className={`bg-mini-cal-day${
                                day === cal.highlightDay ? " is-highlight" : ""
                              }`}
                            >
                              {day ?? ""}
                            </span>
                          ))}
                        </div>
                      </div>

                      <p className="bg-hero-closing">
                        Kami yang berbahagia, Keluarga Kedua Mempelai
                      </p>
                    </section>

                    {/* 2. COUNTDOWN */}
                    {showCountdown ? (
                      <section className="bg-countdown-band" aria-label="Hitung Mundur Hari Bahagia">
                        <div className="bg-sec-kicker">Menuju Hari Bahagia</div>
                        <div className="bg-countdown-strip">
                          <div className="bg-cd-cell">
                            <div className="bg-cd-num">{countdown.days}</div>
                            <div className="bg-cd-label">Hari</div>
                          </div>
                          <div className="bg-cd-cell">
                            <div className="bg-cd-num">{countdown.hours}</div>
                            <div className="bg-cd-label">Jam</div>
                          </div>
                          <div className="bg-cd-cell">
                            <div className="bg-cd-num">{countdown.mins}</div>
                            <div className="bg-cd-label">Menit</div>
                          </div>
                          <div className="bg-cd-cell">
                            <div className="bg-cd-num">{countdown.secs}</div>
                            <div className="bg-cd-label">Detik</div>
                          </div>
                        </div>
                      </section>
                    ) : (
                      <div className="bg-chapter-sep" aria-hidden="true">
                        <span />
                        <ButtercupSprigMini />
                        <span />
                      </div>
                    )}

                    {/* 3. PROFIL MEMPELAI (Arch Cards) */}
                    <section className="bg-chapter" aria-label="Profil Mempelai">
                      <div className="bg-sec-head">
                        <div className="bg-sec-kicker">Assalamu&apos;alaikum Wr. Wb.</div>
                        <h2 className="bg-sec-title">Mempelai Berbahagia</h2>
                      </div>

                      <div className="bg-couple-spread">
                        <div className="bg-person">
                          <div className="bg-person-arch">
                            {fotoPria ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={fotoPria}
                                alt={`Foto ${coupleParts.first}`}
                                className="bg-person-avatar"
                              />
                            ) : (
                              <div className="bg-person-placeholder">{firstInitial}</div>
                            )}
                          </div>
                          <span className="bg-person-role">Mempelai Pria</span>
                          <h3 className="bg-person-name">{coupleParts.first}</h3>
                          <p className="bg-person-parents">{groomParents}</p>
                        </div>

                        <div className="bg-couple-amp-center" aria-hidden="true">
                          &amp;
                        </div>

                        <div className="bg-person">
                          <div className="bg-person-arch">
                            {fotoWanita ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={fotoWanita}
                                alt={`Foto ${coupleParts.second || coupleParts.first}`}
                                className="bg-person-avatar"
                              />
                            ) : (
                              <div className="bg-person-placeholder">{secondInitial}</div>
                            )}
                          </div>
                          <span className="bg-person-role">Mempelai Wanita</span>
                          <h3 className="bg-person-name">{coupleParts.second || coupleParts.first}</h3>
                          <p className="bg-person-parents">{brideParents}</p>
                        </div>
                      </div>
                    </section>

                    <div className="bg-chapter-sep" aria-hidden="true">
                      <span />
                      <ButtercupSprigMini />
                      <span />
                    </div>

                    {/* 4. DETAIL ACARA & DRESSCODE */}
                    <section className="bg-chapter" aria-label="Detail Acara dan Lokasi">
                      <div className="bg-sec-head">
                        <div className="bg-sec-kicker">Rangkaian Acara</div>
                        <h2 className="bg-sec-title">Akad &amp; Resepsi</h2>
                      </div>

                      <div className="bg-events-editorial">
                        <div className="bg-event-col">
                          <div className="bg-event-tag">Ijab Qabul</div>
                          <h3 className="bg-event-title">Akad Nikah</h3>
                          <div className="bg-event-meta">
                            {hariAcara}, {tanggalAcara}
                          </div>
                          <div className="bg-event-meta">{akadJam}</div>
                          <p className="bg-event-addr">{akadLokasi}</p>
                        </div>

                        <div className="bg-events-vline" aria-hidden="true" />

                        <div className="bg-event-col">
                          <div className="bg-event-tag">Garden Reception</div>
                          <h3 className="bg-event-title">Resepsi Pernikahan</h3>
                          <div className="bg-event-meta">
                            {hariAcara}, {tanggalAcara}
                          </div>
                          <div className="bg-event-meta">{resepsiJam}</div>
                          <p className="bg-event-addr">{resepsiLokasi}</p>
                        </div>
                      </div>

                      {showMaps ? (
                        <div className="bg-map-action">
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-btn"
                          >
                            Lihat Lokasi di Google Maps ↗
                          </a>
                        </div>
                      ) : null}

                      <div className="bg-dresscode-strip">
                        <div className="bg-dresscode-title">Dresscode</div>
                        <p className="bg-dresscode-text">{dresscodeNote}</p>
                        <div className="bg-swatches" aria-label="Palet warna dresscode">
                          {dresscodeSwatches.map((hex, idx) => (
                            <span
                              key={`sw-${idx}`}
                              className="bg-swatch"
                              style={{ backgroundColor: hex }}
                              title={hex}
                            />
                          ))}
                        </div>
                      </div>
                    </section>

                    <div className="bg-chapter-sep" aria-hidden="true">
                      <span />
                      <ButtercupSprigMini />
                      <span />
                    </div>

                    {/* 5. KISAH CINTA */}
                    <section className="bg-chapter" aria-label="Kisah Cinta">
                      <div className="bg-sec-head">
                        <div className="bg-sec-kicker">Perjalanan Hati</div>
                        <h2 className="bg-sec-title">Kisah Cinta Kami</h2>
                      </div>

                      <div className="bg-story-stem">
                        {timelineItems.map((item, idx) => (
                          <div key={`tl-${idx}`} className="bg-stem-item">
                            <span className="bg-stem-dot" aria-hidden="true" />
                            <div className="bg-stem-year">{item.time}</div>
                            <div className="bg-stem-title">{item.title}</div>
                            <div className="bg-stem-desc">{item.desc}</div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* 6. BESPOKE 8-PHOTO BUTTERCUP GARDEN PREWEDDING GALLERY */}
                    {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                      <>
                        <div className="bg-chapter-sep" aria-hidden="true">
                          <span />
                          <ButtercupSprigMini />
                          <span />
                        </div>
                        <section className="bg-chapter" aria-label="Galeri Foto Prewedding">
                          <div className="bg-sec-head">
                            <div className="bg-sec-kicker">{gridSpec.galleryKicker}</div>
                            <h2 className="bg-sec-title">{gridSpec.galleryTitle}</h2>
                          </div>

                          <ButtercupGallery
                            items={galleryItems}
                            coupleDisplay={coupleDisplay}
                            weddingYear={String(eventDate.getFullYear())}
                            maxSlots={layoutId === "ringkas" ? Math.min(2, gridSpec.gallerySlotCount || 2) : 8}
                            previewMode={previewMode}
                          />
                        </section>
                      </>
                    ) : null}

                    {/* 7. KAMI YANG BERBAHAGIA (Section Keluarga & Doa) */}
                    {orangBerbahagiaList.length > 0 || alamatKeluarga ? (
                      <>
                        <div className="bg-chapter-sep" aria-hidden="true">
                          <span />
                          <ButtercupSprigMini />
                          <span />
                        </div>
                        <section className="bg-chapter" aria-label="Kami yang Berbahagia">
                          <div className="bg-sec-head">
                            <div className="bg-sec-kicker">Keluarga Tuan Rumah</div>
                            <h2 className="bg-sec-title">Kami yang Berbahagia</h2>
                          </div>
                          <div className="bg-family-list">
                            {orangBerbahagiaList.map((p, idx) => (
                              <div key={`host-${idx}`}>
                                {p.nama ? <div className="bg-family-name">{p.nama}</div> : null}
                                {p.keterangan ? (
                                  <div className="bg-family-desc">{p.keterangan}</div>
                                ) : null}
                              </div>
                            ))}
                            {sekeluarga ? (
                              <div className="bg-family-sub">{sekeluarga}</div>
                            ) : null}
                            {alamatKeluarga ? (
                              <p className="bg-family-addr">{alamatKeluarga}</p>
                            ) : null}
                          </div>
                        </section>
                      </>
                    ) : null}

                    <div className="bg-nav-bar">
                      <button
                        type="button"
                        className="bg-btn bg-btn-solid"
                        onClick={() => goSection(3)}
                      >
                        Amplop Digital &amp; Ucapan →
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* SECTION 3: TURUT MENGUNDANG + BACK CARD BOUQUET + AMPLOP DIGITAL + RSVP */}
                    <div className="bg-nav-bar-top">
                      <button
                        type="button"
                        className="bg-btn"
                        onClick={() => goSection(2)}
                      >
                        ← Kembali ke Detail Acara
                      </button>
                    </div>

                    {/* TURUT MENGUNDANG */}
                    {turutMengundangList.length > 0 ? (
                      <>
                        <section className="bg-chapter" aria-label="Turut Mengundang">
                          <div className="bg-sec-head">
                            <div className="bg-sec-kicker">Keluarga Besar</div>
                            <h2 className="bg-sec-title">Turut Mengundang</h2>
                          </div>
                          <ol
                            className="bg-turut-list"
                            style={{
                              listStyle: "decimal",
                              paddingLeft: 22,
                              textAlign: "left",
                            }}
                          >
                            {turutMengundangList.map((nama, idx) => (
                              <li key={`tm-${idx}`}>{nama}</li>
                            ))}
                          </ol>
                        </section>
                        <div className="bg-chapter-sep" aria-hidden="true">
                          <span />
                          <ButtercupSprigMini />
                          <span />
                        </div>
                      </>
                    ) : null}

                    {/* Ilustrasi Buket Bunga Kuning Liar & Pita di Kartu Belakang */}
                    <div className="bg-back-bouquet-card">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/buttercup-garden-bouquet.png"
                        alt="Ilustrasi buket bunga kuning liar berpita Buttercup Garden"
                        className="bg-back-bouquet-img"
                      />
                      <p className="bg-back-bouquet-note">
                        Merupakan kehormatan &amp; kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
                        berkenan hadir memberikan doa restu.
                      </p>
                    </div>

                    {/* AMPLOP DIGITAL */}
                    {showAmplop ? (
                      <section className="bg-chapter" aria-label="Amplop Digital">
                        <div className="bg-sec-head">
                          <div className="bg-sec-kicker">Tanda Kasih</div>
                          <h2 className="bg-sec-title">Amplop Digital</h2>
                        </div>

                        <p className="bg-gift-intro">
                          Doa restu Anda merupakan karunia terindah bagi kami. Namun apabila ingin
                          memberikan tanda kasih, dapat disalurkan melalui rekening berikut:
                        </p>

                        <div className="bg-acc-pills" role="tablist" aria-label="Pilih rekening">
                          {accounts.map((acc, idx) => (
                            <button
                              key={`${acc.label}-${idx}`}
                              type="button"
                              role="tab"
                              aria-selected={idx === selectedAccIdx}
                              className={`bg-acc-pill${idx === selectedAccIdx ? " is-active" : ""}`}
                              onClick={() => {
                                setSelectedAccIdx(idx);
                                setCopiedAcc(false);
                              }}
                            >
                              {acc.label}
                            </button>
                          ))}
                        </div>

                        {activeAccount ? (
                          <div className="bg-gift-panel">
                            <div className="bg-gift-bank">{activeAccount.label}</div>
                            <div className="bg-gift-no">{activeAccount.no}</div>
                            <div className="bg-gift-name">a.n. {activeAccount.name}</div>
                            <div className="bg-gift-actions">
                              <button
                                type="button"
                                className="bg-btn bg-btn-solid"
                                onClick={handleCopyAccount}
                              >
                                {copiedAcc ? "✓ Nomor Rekening Disalin" : "Salin Nomor Rekening"}
                              </button>
                              <a
                                href={waConfirmUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-gift-wa"
                              >
                                Konfirmasi via WhatsApp ↗
                              </a>
                            </div>
                          </div>
                        ) : null}
                      </section>
                    ) : null}

                    {/* RSVP (Unified Heirloom Romance Format) */}
                    {showRsvp ? (
                      <>
                        <div className="bg-chapter-sep" aria-hidden="true">
                          <span />
                          <ButtercupSprigMini />
                          <span />
                        </div>

                        <section className="bg-chapter" aria-label="Konfirmasi Kehadiran">
                          <div className="bg-sec-head">
                            <div className="bg-sec-kicker">RSVP &amp; Doa Restu</div>
                            <h2 className="bg-sec-title">Konfirmasi Kehadiran</h2>
                          </div>

                          <form className="bg-rsvp-form" onSubmit={handleSubmitRsvp}>
                            <div className="bg-field">
                              <label htmlFor="bg-rsvp-nama">Nama Tamu</label>
                              <input
                                id="bg-rsvp-nama"
                                type="text"
                                value={rsvpNama}
                                onChange={(e) => setRsvpNama(e.target.value)}
                                placeholder="Nama lengkap Anda"
                                required
                              />
                            </div>

                            <div className="bg-rsvp-radios" role="radiogroup" aria-label="Kehadiran">
                              <label className="bg-radio-opt">
                                <input
                                  type="radio"
                                  name="bg-hadir"
                                  value="Hadir"
                                  checked={rsvpHadir === "Hadir"}
                                  onChange={() => setRsvpHadir("Hadir")}
                                />
                                <span>Hadir</span>
                              </label>
                              <label className="bg-radio-opt">
                                <input
                                  type="radio"
                                  name="bg-hadir"
                                  value="Berhalangan"
                                  checked={rsvpHadir === "Berhalangan"}
                                  onChange={() => setRsvpHadir("Berhalangan")}
                                />
                                <span>Berhalangan</span>
                              </label>
                            </div>

                            <div className="bg-field">
                              <label htmlFor="bg-rsvp-ucapan">Ucapan &amp; Doa Restu</label>
                              <textarea
                                id="bg-rsvp-ucapan"
                                value={rsvpUcapan}
                                onChange={(e) => setRsvpUcapan(e.target.value)}
                                placeholder={`Tulis doa terbaik untuk ${coupleDisplay}...`}
                                required
                              />
                            </div>

                            <button
                              type="submit"
                              className="bg-btn bg-btn-solid"
                              disabled={rsvpLoading}
                            >
                              {rsvpLoading ? "Mengirim..." : "Kirim Ucapan ✿"}
                            </button>

                            {rsvpMsg ? <div className="bg-rsvp-status">{rsvpMsg}</div> : null}
                          </form>
                        </section>
                      </>
                    ) : null}

                    {/* CLOSING FOOTER */}
                    <footer className="bg-folio-footer">
                      <ButtercupSprigMini />
                      <div className="bg-footer-couple">{coupleDisplay}</div>
                      <p className="bg-footer-sub">
                        {dj.footer_text ||
                          "Terima kasih atas kehadiran, kasih sayang, dan doa restu Bapak/Ibu/Saudara/i."}
                      </p>
                    </footer>
                  </>
                )}
              </div>
            </article>
          </div>
        </main>
      ) : null}

      {!effectiveShowCover && !previewMode ? (
        <button
          type="button"
          className="bg-replay-btn"
          onClick={handleReseal}
          title="Tutup kembali amplop Buttercup Garden"
        >
          ✿ Tutup Amplop
        </button>
      ) : null}
    </div>
  );
}
