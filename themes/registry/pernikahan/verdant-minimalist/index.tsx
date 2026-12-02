"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingBotanicalLeaves } from "@/themes/shared/FallingBotanicalLeaves";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { SharedGallery } from "@/themes/shared/SharedGallery";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import "./verdant-minimalist.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Ananda & Amira" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Ananda & Amira" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Ananda & Amira" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#faf7f0", "#8da997", "#2c5449", "#c5aa74"];

const DEFAULT_TIMELINE = [
  {
    time: "2022",
    title: "Pertemuan Pertama",
    desc: "Berawal dari perjumpaan sederhana yang perlahan menumbuhkan rasa nyaman dan saling memahami.",
  },
  {
    time: "2025",
    title: "Lamaran & Khitbah",
    desc: "Di hadapan kedua keluarga tercinta, kami mengikat janji untuk melangkah menuju babak baru kehidupan.",
  },
  {
    time: "2026",
    title: "Hari Bahagia",
    desc: "Dengan memohon rahmat Allah SWT, kami menyatukan dua hati dalam ikatan suci pernikahan.",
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
  // Sunday = 0 (matching reference S M T W T F S header)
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
  const text = (raw || "Ananda & Amira").trim();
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
  return { first: text || "Ananda", second: "" };
}

function OliveWreathMonogram({
  firstInitial,
  secondInitial,
}: {
  firstInitial: string;
  secondInitial: string;
}) {
  return (
    <div className="vm-monogram-wrap" aria-label={`Monogram ${firstInitial} & ${secondInitial}`}>
      {/* Left Champagne-Gold Olive Branch */}
      <svg width="46" height="72" viewBox="0 0 46 72" fill="none" aria-hidden="true">
        <path
          d="M36 66 C14 52 12 24 30 6"
          stroke="#B89B67"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <ellipse cx="22" cy="15" rx="7" ry="2.7" transform="rotate(-48 22 15)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="32" cy="18" rx="6.5" ry="2.5" transform="rotate(24 32 18)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="14" cy="28" rx="7.5" ry="2.8" transform="rotate(-24 14 28)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="26" cy="34" rx="7" ry="2.6" transform="rotate(35 26 34)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="14" cy="44" rx="7.5" ry="2.8" transform="rotate(8 14 44)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="25" cy="52" rx="7" ry="2.6" transform="rotate(42 25 52)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="20" cy="60" rx="6.5" ry="2.5" transform="rotate(22 20 60)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
      </svg>

      <div className="vm-monogram-letters">
        <span className="vm-monogram-top">{firstInitial}</span>
        <span className="vm-monogram-amp">&amp;</span>
        <span className="vm-monogram-bot">{secondInitial}</span>
      </div>

      {/* Right Champagne-Gold Olive Branch (mirrored) */}
      <svg
        width="46"
        height="72"
        viewBox="0 0 46 72"
        fill="none"
        style={{ transform: "scaleX(-1)" }}
        aria-hidden="true"
      >
        <path
          d="M36 66 C14 52 12 24 30 6"
          stroke="#B89B67"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <ellipse cx="22" cy="15" rx="7" ry="2.7" transform="rotate(-48 22 15)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="32" cy="18" rx="6.5" ry="2.5" transform="rotate(24 32 18)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="14" cy="28" rx="7.5" ry="2.8" transform="rotate(-24 14 28)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="26" cy="34" rx="7" ry="2.6" transform="rotate(35 26 34)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="14" cy="44" rx="7.5" ry="2.8" transform="rotate(8 14 44)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="25" cy="52" rx="7" ry="2.6" transform="rotate(42 25 52)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
        <ellipse cx="20" cy="60" rx="6.5" ry="2.5" transform="rotate(22 20 60)" stroke="#B89B67" strokeWidth="1" fill="rgba(184,155,103,0.12)" />
      </svg>
    </div>
  );
}

function OliveSprigMini() {
  return (
    <svg width="24" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true">
      <path d="M2 7 H22" stroke="#B89B67" strokeWidth="1" strokeLinecap="round" />
      <ellipse cx="9" cy="4" rx="3.4" ry="1.6" transform="rotate(-22 9 4)" fill="#B89B67" opacity="0.7" />
      <ellipse cx="15" cy="10" rx="3.4" ry="1.6" transform="rotate(-22 15 10)" fill="#B89B67" opacity="0.7" />
    </svg>
  );
}

export default function VerdantMinimalistTheme({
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
  const firstInitial = (coupleParts.first.charAt(0) || "A").toUpperCase();
  const secondInitial = (coupleParts.second.charAt(0) || firstInitial).toUpperCase();

  const eventDate = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDate.getTime();
  const cal = buildCalendarMonth(eventDate);

  const judulSampul = dj.judul_sampul || "The Wedding of";
  const hariAcara = dj.hari_acara || "Minggu";
  const tanggalAcara = dj.tanggal_acara || cal.fullDate;
  const akadJam = dj.akad_jam || "09.00 WIB";
  const akadLokasi = dj.akad_lokasi || data?.lokasi || "Masjid Agung Al-Barkah";
  const resepsiJam = dj.resepsi_jam || data?.jam || "11.00 - 14.00 WIB";
  const resepsiLokasi = dj.resepsi_lokasi || data?.lokasi || "Grand Ballroom Glasshouse, Jakarta";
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
    dj.dresscode_note || "Nuansa Putih Gading, Hijau Sage, Emerald & Champagne Gold";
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Botanical Serenade";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;
  const footerText = dj.footer_text || "Merupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.";

  // Cover opening choreography: closed -> unsealing -> flap-open -> revealed
  const [envPhase, setEnvPhase] = useState<"closed" | "unsealing" | "flap-open" | "revealed">(
    previewMode && previewSection && previewSection > 1 ? "revealed" : "closed"
  );
  const [activeSection, setActiveSection] = useState<2 | 3>(
    previewSection === 3 ? 3 : 2
  );
  const [leafBurstKey, setLeafBurstKey] = useState(0);

  // Sync with previewSection tab switches in Step 2 preview
  const effectiveShowCover = previewMode
    ? (previewSection ?? 1) === 1
    : envPhase !== "revealed";
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : activeSection;

  const handleOpenEnvelope = () => {
    if (envPhase !== "closed" && !(previewMode && effectiveShowCover)) return;
    setEnvPhase("unsealing");
    setLeafBurstKey((k) => k + 1);

    window.setTimeout(() => {
      setEnvPhase("flap-open");
    }, 340);

    window.setTimeout(() => {
      setEnvPhase("revealed");
      if (previewMode && onPreviewSectionChange) {
        onPreviewSectionChange(2);
      } else {
        setActiveSection(2);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 1220);
  };

  const handleReplayCover = () => {
    setEnvPhase("closed");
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

  // Live countdown timer (depends on primitive timestamp so Date identity never triggers loops)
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

  // Copy bank account feedback & active digital envelope tab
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

  // RSVP state (identical to Heirloom Romance: Nama Tamu + Hadir/Berhalangan radios + Ucapan)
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
      <div className="vm-field">
        <label htmlFor={previewMode ? "vm-prev-nama" : "vm-rsvp-nama"}>Nama Tamu</label>
        <input
          id={previewMode ? "vm-prev-nama" : "vm-rsvp-nama"}
          type="text"
          value={rsvpName}
          onChange={(e) => setRsvpName(e.target.value)}
          placeholder="Nama lengkap Anda"
          required={!previewMode}
        />
      </div>
      <div className="vm-rsvp-radios" role="radiogroup" aria-label="Konfirmasi Kehadiran">
        <label className="vm-radio-opt">
          <input
            type="radio"
            name={previewMode ? "vm-prev-hadir" : "vm-hadir"}
            value="Hadir"
            checked={rsvpHadir === "Hadir"}
            onChange={() => setRsvpHadir("Hadir")}
          />
          <span>Hadir</span>
        </label>
        <label className="vm-radio-opt">
          <input
            type="radio"
            name={previewMode ? "vm-prev-hadir" : "vm-hadir"}
            value="Berhalangan"
            checked={rsvpHadir === "Berhalangan"}
            onChange={() => setRsvpHadir("Berhalangan")}
          />
          <span>Berhalangan</span>
        </label>
      </div>
      <div className="vm-field">
        <label htmlFor={previewMode ? "vm-prev-ucapan" : "vm-rsvp-ucapan"}>
          Ucapan &amp; Doa Restu
        </label>
        <textarea
          id={previewMode ? "vm-prev-ucapan" : "vm-rsvp-ucapan"}
          value={rsvpMsg}
          onChange={(e) => setRsvpMsg(e.target.value)}
          placeholder={`Tulis doa terbaik untuk ${coupleDisplay}...`}
        />
      </div>
      <button
        type={previewMode ? "button" : "submit"}
        onClick={previewMode ? () => handleSubmitRsvp() : undefined}
        disabled={rsvpSending}
        className="vm-btn"
        style={{ width: "100%" }}
      >
        {rsvpSending ? "Mengirim..." : "Kirim Ucapan ✦"}
      </button>
      {rsvpFeedback ? <div className="vm-rsvp-status">{rsvpFeedback}</div> : null}
    </>
  );

  const coverClass = [
    "vm-cover",
    envPhase === "unsealing" ? "is-unsealing" : "",
    envPhase === "flap-open" ? "is-unsealing is-flap-open" : "",
    envPhase === "revealed" && !effectiveShowCover ? "is-unsealing is-flap-open is-revealed" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`theme-verdant-minimalist${previewMode ? " is-preview" : ""}`}>
      {/* Gentle drifting botanical leaves + breeze burst when envelope opens */}
      <FallingBotanicalLeaves
        contained={previewMode}
        count={previewMode ? 12 : 18}
        burstKey={leafBurstKey}
      />

      {musikUrl && showMusik && !previewMode && !effectiveShowCover ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* =============================================================
          COVER: EMERALD ENVELOPE ON WOODEN TABLE WITH BOTANICAL LEAVES
          ============================================================= */}
      {effectiveShowCover ? (
        <section className={coverClass} aria-label="Sampul Amplop Emerald Verdant Minimalist">
          <div className="vm-cover-heading">
            <span className="vm-cover-kicker">
              <span aria-hidden="true">✦</span>
              {judulSampul}
              <span aria-hidden="true">✦</span>
            </span>
          </div>

          {/* Interactive 3D Photorealistic Matte Emerald Cotton Envelope */}
          <div className="vm-envelope-stage">
            <div className="vm-envelope">
              {/* 1. Envelope Back Interior Wall (real shadowed emerald cotton) */}
              <div className="vm-env-back" aria-hidden="true" />

              {/* 2. Inner Handmade Deckled Cream Card (rises out of real cotton pocket) */}
              <div className="vm-env-letter">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/verdant-minimalist-tr.png"
                  alt=""
                  aria-hidden="true"
                  className="vm-env-letter-tr"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/verdant-minimalist-bl.png"
                  alt=""
                  aria-hidden="true"
                  className="vm-env-letter-bl"
                />
                <span className="vm-env-letter-monogram">
                  {firstInitial} &amp; {secondInitial}
                </span>
                <span className="vm-env-letter-kicker">{judulSampul}</span>
                <div className="vm-env-letter-names">
                  {coupleParts.first} &amp; {coupleParts.second}
                </div>
                <span className="vm-env-letter-date">
                  {hariAcara}, {tanggalAcara}
                </span>
              </div>

              {/* 3. Front Photorealistic Emerald Matte Cotton Pocket */}
              <div className="vm-env-pocket" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/verdant-minimalist-env-pocket.png"
                  alt=""
                  className="vm-env-img"
                />
              </div>

              {/* 4. Photorealistic 3D Euro-Flap with Handmade Cream Inner Liner */}
              <div className="vm-env-flap-wrap" aria-hidden="true">
                <div className="vm-env-flap-front">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/verdant-minimalist-env-flap.png"
                    alt=""
                    className="vm-env-img"
                  />
                </div>
                <div className="vm-env-flap-back">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/verdant-minimalist-env-flap-liner.png"
                    alt=""
                    className="vm-env-img"
                  />
                </div>
              </div>

              {/* 5. Photorealistic Sage Green Wax Seal with Olive Branch */}
              <button
                type="button"
                className="vm-wax-seal-btn"
                onClick={handleOpenEnvelope}
                aria-label="Buka segel lilin hijau sage untuk membuka undangan"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/verdant-minimalist-seal.png"
                  alt="Segel Lilin Hijau Sage Ranting Zaitun"
                  className="vm-wax-seal-img"
                />
              </button>
            </div>
          </div>

          <div className="vm-cover-meta">
            <div className="vm-cover-couple-pill">
              <div className="vm-cover-couple-name">
                {coupleParts.first} &amp; {coupleParts.second}
              </div>
              <div className="vm-cover-couple-date">
                {hariAcara}, {tanggalAcara}
              </div>
              <div className="vm-cover-guest-line">
                <span className="vm-cover-guest-label">Kepada Yth. Bapak/Ibu/Saudara/i</span>
                <span className="vm-cover-guest-name">{guestName}</span>
              </div>
            </div>

            <button type="button" onClick={handleOpenEnvelope} className="vm-open-btn">
              <span>Buka Amplop Undangan</span>
              <span aria-hidden="true">↗</span>
            </button>
            <span className="vm-cover-hint">
              Ketuk segel lilin hijau sage atau tombol di atas untuk membuka
            </span>
          </div>
        </section>
      ) : null}

      {/* =============================================================
          MAIN INVITATION: ONE UNIFIED CONTINUOUS HANDMADE BOTANICAL FOLIO
          ============================================================= */}
      {!effectiveShowCover ? (
        <main className="vm-main">
          <div className="vm-folio-stage">
            {/* Tilted real emerald cotton envelope + sage wax seal peeking behind the upper-right of the folio */}
            <div className="vm-folio-peeking-env" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/verdant-minimalist-seal.png"
              alt=""
              aria-hidden="true"
              className="vm-folio-peeking-seal"
            />

            <article className="vm-folio" aria-label="Lembar Undangan Verdant Minimalist">
              <div className="vm-folio-frame">
                {/* Botanical watercolor corners framing the unified handmade stationery sheet */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/verdant-minimalist-tr.png"
                  alt=""
                  aria-hidden="true"
                  className="vm-botanical-tr"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/verdant-minimalist-tr.png"
                  alt=""
                  aria-hidden="true"
                  className="vm-botanical-mid-left"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/verdant-minimalist-bl.png"
                  alt=""
                  aria-hidden="true"
                  className="vm-botanical-bl"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/verdant-minimalist-tr.png"
                  alt=""
                  aria-hidden="true"
                  className="vm-botanical-br"
                />

                <div className="vm-folio-body">
                  {effectiveSection === 2 ? (
                    <>
                      {/* 1. HERO CHAPTER (Reference-Faithful Botanical Stationery) */}
                      <section className="vm-chapter vm-chapter-hero" aria-label="Kartu Utama Undangan">
                        <OliveWreathMonogram
                          firstInitial={firstInitial}
                          secondInitial={secondInitial}
                        />

                        <p className="vm-hero-kicker">{judulSampul}</p>

                        <h1 className="vm-hero-couple">
                          <div>{coupleParts.first}</div>
                          <div>
                            <span className="vm-hero-couple-amp">&amp;</span>
                            {coupleParts.second}
                          </div>
                        </h1>

                        <p className="vm-hero-date">
                          {hariAcara}, {tanggalAcara}
                        </p>

                        <p className="vm-hero-intro">
                          {data?.ayat ||
                            "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i pada perayaan pernikahan kami:"}
                        </p>

                        {/* Minimalist Akad & Resepsi Summary */}
                        <div className="vm-hero-schedule">
                          <div className="vm-hero-sched-item">
                            <div className="vm-hero-sched-title">AKAD NIKAH • {akadJam}</div>
                            <div className="vm-hero-sched-loc">{akadLokasi}</div>
                          </div>
                          <div className="vm-hero-sched-item">
                            <div className="vm-hero-sched-title">RESEPSI • {resepsiJam}</div>
                            <div className="vm-hero-sched-loc">{resepsiLokasi}</div>
                          </div>
                        </div>

                        {/* Minimalist Monthly Calendar with Champagne-Gold Olive Ring */}
                        <div className="vm-mini-cal">
                          <div className="vm-mini-cal-month">{cal.monthYear}</div>
                          <div className="vm-mini-cal-grid">
                            {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
                              <span key={`dow-${idx}`} className="vm-mini-cal-dow">
                                {d}
                              </span>
                            ))}
                            {cal.cells.map((day, idx) => (
                              <span
                                key={`cell-${idx}`}
                                className={`vm-mini-cal-day${
                                  day === cal.highlightDay ? " is-highlight" : ""
                                }`}
                              >
                                {day ?? ""}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="vm-hero-closing">
                          Kami yang berbahagia,
                          <strong>Kedua Mempelai &amp; Keluarga</strong>
                        </div>
                      </section>

                      {/* 2. SEAMLESS SAGE-MIST COUNTDOWN BAND */}
                      {showCountdown ? (
                        <section className="vm-countdown-band" aria-label="Hitung Mundur Hari Bahagia">
                          <div className="vm-sec-kicker">Menuju Hari Bahagia</div>
                          <div className="vm-countdown-strip">
                            <div className="vm-cd-cell">
                              <div className="vm-cd-num">{countdown.days}</div>
                              <div className="vm-cd-label">Hari</div>
                            </div>
                            <div className="vm-cd-cell">
                              <div className="vm-cd-num">{countdown.hours}</div>
                              <div className="vm-cd-label">Jam</div>
                            </div>
                            <div className="vm-cd-cell">
                              <div className="vm-cd-num">{countdown.mins}</div>
                              <div className="vm-cd-label">Menit</div>
                            </div>
                            <div className="vm-cd-cell">
                              <div className="vm-cd-num">{countdown.secs}</div>
                              <div className="vm-cd-label">Detik</div>
                            </div>
                          </div>
                        </section>
                      ) : (
                        <div className="vm-chapter-sep" aria-hidden="true">
                          <span />
                          <OliveSprigMini />
                          <span />
                        </div>
                      )}

                      {/* 3. PROFIL MEMPELAI (Sculptural Botanical Arch Portraits) */}
                      <section className="vm-chapter" aria-label="Profil Mempelai">
                        <div className="vm-sec-head">
                          <div className="vm-sec-kicker">Assalamu&apos;alaikum Wr. Wb.</div>
                          <h2 className="vm-sec-title">Mempelai Berbahagia</h2>
                        </div>

                        <div className="vm-couple-spread">
                          <div className="vm-person-editorial">
                            <div className="vm-person-arch">
                              {fotoPria ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={fotoPria}
                                  alt={`Foto ${coupleParts.first}`}
                                  className="vm-person-avatar"
                                />
                              ) : (
                                <div className="vm-person-placeholder">{firstInitial}</div>
                              )}
                            </div>
                            <span className="vm-person-role">Mempelai Pria</span>
                            <h3 className="vm-person-name">{coupleParts.first}</h3>
                            <p className="vm-person-parents">{groomParents}</p>
                          </div>

                          <div className="vm-couple-amp-center" aria-hidden="true">
                            &amp;
                          </div>

                          <div className="vm-person-editorial">
                            <div className="vm-person-arch">
                              {fotoWanita ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={fotoWanita}
                                  alt={`Foto ${coupleParts.second}`}
                                  className="vm-person-avatar"
                                />
                              ) : (
                                <div className="vm-person-placeholder">{secondInitial}</div>
                              )}
                            </div>
                            <span className="vm-person-role">Mempelai Wanita</span>
                            <h3 className="vm-person-name">{coupleParts.second}</h3>
                            <p className="vm-person-parents">{brideParents}</p>
                          </div>
                        </div>
                      </section>

                      <div className="vm-chapter-sep" aria-hidden="true">
                        <span />
                        <OliveSprigMini />
                        <span />
                      </div>

                      {/* 4. DETAIL ACARA & DRESSCODE (Editorial Split Columns) */}
                      <section className="vm-chapter" aria-label="Detail Acara dan Lokasi">
                        <div className="vm-sec-head">
                          <div className="vm-sec-kicker">Rangkaian Acara</div>
                          <h2 className="vm-sec-title">Akad &amp; Resepsi</h2>
                        </div>

                        <div className="vm-events-editorial">
                          <div className="vm-event-col">
                            <div className="vm-event-tag">Ijab Qabul</div>
                            <h3 className="vm-event-title">Akad Nikah</h3>
                            <div className="vm-event-meta">
                              {hariAcara}, {tanggalAcara}
                            </div>
                            <div className="vm-event-meta">Pukul {akadJam}</div>
                            <p className="vm-event-addr">{akadLokasi}</p>
                          </div>

                          <div className="vm-events-vline" aria-hidden="true" />

                          <div className="vm-event-col">
                            <div className="vm-event-tag">Walimatul Ursy</div>
                            <h3 className="vm-event-title">Resepsi Pernikahan</h3>
                            <div className="vm-event-meta">
                              {hariAcara}, {tanggalAcara}
                            </div>
                            <div className="vm-event-meta">Pukul {resepsiJam}</div>
                            <p className="vm-event-addr">{resepsiLokasi}</p>
                          </div>
                        </div>

                        {showMaps ? (
                          <div className="vm-map-action">
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="vm-btn"
                            >
                              Lihat Lokasi di Google Maps ↗
                            </a>
                          </div>
                        ) : null}

                        <div className="vm-dresscode-strip">
                          <div className="vm-dresscode-title">Dresscode</div>
                          <p className="vm-dresscode-text">{dresscodeNote}</p>
                          <div className="vm-swatches" aria-label="Palet warna dresscode">
                            {dresscodeSwatches.map((hex, idx) => (
                              <span
                                key={`sw-${idx}`}
                                className="vm-swatch"
                                style={{ backgroundColor: hex }}
                                title={hex}
                              />
                            ))}
                          </div>
                        </div>
                      </section>

                      <div className="vm-chapter-sep" aria-hidden="true">
                        <span />
                        <OliveSprigMini />
                        <span />
                      </div>

                      {/* 5. KISAH CINTA (Vertical Olive-Stem Timeline) */}
                      <section className="vm-chapter" aria-label="Kisah Cinta">
                        <div className="vm-sec-head">
                          <div className="vm-sec-kicker">Our Botanical Story</div>
                          <h2 className="vm-sec-title">Kisah Perjalanan Kami</h2>
                        </div>

                        <div className="vm-story-stem">
                          {timelineItems.map((item, idx) => (
                            <div key={`tl-${idx}`} className="vm-stem-item">
                              <span className="vm-stem-dot" aria-hidden="true" />
                              <div className="vm-stem-year">{item.time}</div>
                              <div className="vm-stem-title">{item.title}</div>
                              <div className="vm-stem-desc">{item.desc}</div>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* 6. GALERI PREWEDDING (Embedded seamlessly into the unified folio) */}
                      {showGaleri && gridSpec.gallerySlotCount > 0 ? (
                        <>
                          <div className="vm-chapter-sep" aria-hidden="true">
                            <span />
                            <OliveSprigMini />
                            <span />
                          </div>

                          <section className="vm-chapter" aria-label="Galeri Foto Prewedding">
                            <div className="vm-sec-head">
                              <div className="vm-sec-kicker">{gridSpec.galleryKicker}</div>
                              <h2 className="vm-sec-title">{gridSpec.galleryTitle}</h2>
                            </div>

                            <SharedGallery
                              spec={gridSpec}
                              items={galleryItems}
                              previewMode={previewMode}
                              tokens={{
                                ink: "#24423a",
                                muted: "#567067",
                                accent: "#2d5a4f",
                                cardBg: "#fdfbf6",
                                cardBorder: "rgba(38, 74, 65, 0.14)",
                                photoBg: "#e6eee9",
                                headingFont: '"Cormorant Garamond", Georgia, serif',
                                scriptFont: '"Cormorant Garamond", Georgia, serif',
                              }}
                            />
                          </section>
                        </>
                      ) : null}

                      {/* KAMI YANG BERBAHAGIA (Section Keluarga & Doa) */}
                      {orangBerbahagiaList.length > 0 || alamatKeluarga ? (
                        <>
                          <div className="vm-chapter-sep" aria-hidden="true">
                            <span />
                            <OliveSprigMini />
                            <span />
                          </div>
                          <section className="vm-chapter" aria-label="Kami yang Berbahagia">
                            <div className="vm-sec-head">
                              <div className="vm-sec-kicker">Keluarga Tuan Rumah</div>
                              <h2 className="vm-sec-title">Kami yang Berbahagia</h2>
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
                                        fontSize: 22,
                                        fontWeight: 600,
                                        color: "var(--vm-emerald)",
                                      }}
                                    >
                                      {p.nama}
                                    </div>
                                  ) : null}
                                  {p.keterangan ? (
                                    <div
                                      style={{
                                        fontSize: 13,
                                        color: "var(--vm-muted)",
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
                                    color: "var(--vm-gold)",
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
                                    borderTop: "1px solid rgba(38, 74, 65, 0.14)",
                                    fontSize: 12.5,
                                    color: "var(--vm-muted)",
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
                      <div className="vm-chapter-sep" aria-hidden="true">
                        <span />
                        <OliveSprigMini />
                        <span />
                      </div>
                      <div className="vm-nav-bar">
                        <button
                          type="button"
                          onClick={() => handleGoSection(3)}
                          className="vm-btn"
                        >
                          Lanjut ke RSVP &amp; Amplop →
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* SECTION 3 INSIDE THE EXACT SAME UNIFIED BOTANICAL FOLIO */}
                      <div className="vm-nav-bar-top">
                        <button
                          type="button"
                          onClick={() => handleGoSection(2)}
                          className="vm-btn vm-btn-outline"
                        >
                          ← Kembali ke Detail Acara
                        </button>
                      </div>

                      {/* TURUT MENGUNDANG (Section Keluarga & Doa) */}
                      {turutMengundangList.length > 0 ? (
                        <>
                          <section className="vm-chapter" aria-label="Turut Mengundang">
                            <div className="vm-sec-head">
                              <div className="vm-sec-kicker">Keluarga Besar</div>
                              <h2 className="vm-sec-title">Turut Mengundang</h2>
                            </div>
                            <ol
                              style={{
                                maxWidth: 420,
                                margin: "0 auto",
                                paddingLeft: 20,
                                fontSize: 13.5,
                                color: "var(--vm-ink)",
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
                          <div className="vm-chapter-sep" aria-hidden="true">
                            <span />
                            <OliveSprigMini />
                            <span />
                          </div>
                        </>
                      ) : null}

                      {/* 7. AMPLOP DIGITAL (Single Luxury Tabbed Emerald Cotton Card) */}
                      {showAmplop && safeActiveAcc ? (
                        <section className="vm-chapter" aria-label="Amplop Digital">
                          <div className="vm-sec-head">
                            <div className="vm-sec-kicker">Tanda Kasih</div>
                            <h2 className="vm-sec-title">Amplop Digital</h2>
                          </div>
                          <p
                            style={{
                              textAlign: "center",
                              fontSize: 13,
                              color: "var(--vm-muted)",
                              margin: "-10px auto 20px",
                              maxWidth: 420,
                            }}
                          >
                            Doa restu Bapak/Ibu/Saudara/i merupakan karunia terindah bagi kami. Namun
                            jika berkenan memberikan tanda kasih, dapat disalurkan melalui rekening
                            berikut:
                          </p>

                          {accounts.length > 1 ? (
                            <div className="vm-acc-tabs" role="tablist" aria-label="Pilih rekening">
                              {accounts.map((acc, idx) => (
                                <button
                                  key={acc.id || `${acc.label}-${idx}`}
                                  type="button"
                                  role="tab"
                                  aria-selected={idx === activeAccIdx}
                                  className={`vm-acc-tab${idx === activeAccIdx ? " is-active" : ""}`}
                                  onClick={() => setActiveAccIdx(idx)}
                                >
                                  {acc.label}
                                </button>
                              ))}
                            </div>
                          ) : null}

                          <div className="vm-gift-card">
                            <div className="vm-gift-type">
                              {safeActiveAcc.type === "wallet" ? "E-Wallet" : "Transfer Bank"}
                            </div>
                            <div className="vm-gift-bank">
                              {safeActiveAcc.type === "wallet"
                                ? safeActiveAcc.label
                                : `Bank ${safeActiveAcc.label}`}
                            </div>
                            <div className="vm-gift-no">{safeActiveAcc.no}</div>
                            <div className="vm-gift-name">a.n. {safeActiveAcc.name}</div>
                            <div className="vm-gift-actions">
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyAccount(
                                    safeActiveAcc.id || `${safeActiveAcc.label}-${activeAccIdx}`,
                                    safeActiveAcc.no
                                  )
                                }
                                className="vm-btn vm-btn-gold"
                                style={{ width: "100%" }}
                              >
                                {copiedId ===
                                (safeActiveAcc.id || `${safeActiveAcc.label}-${activeAccIdx}`)
                                  ? "Nomor Tersalin ✓"
                                  : "Salin Nomor Rekening"}
                              </button>
                              <a
                                href={`https://wa.me/?text=${encodeURIComponent(
                                  `Halo ${coupleParts.first} & ${coupleParts.second}, saya ${guestName} ingin mengonfirmasi tanda kasih ke ${safeActiveAcc.label} (${safeActiveAcc.no}). Selamat berbahagia!`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="vm-gift-wa"
                              >
                                Konfirmasi Bukti Transfer via WhatsApp ↗
                              </a>
                            </div>
                          </div>
                        </section>
                      ) : null}

                      {showAmplop && showRsvp ? (
                        <div className="vm-chapter-sep" aria-hidden="true">
                          <span />
                          <OliveSprigMini />
                          <span />
                        </div>
                      ) : null}

                      {/* 8. RSVP & UCAPAN DOA (Ink-on-Paper Stationery Style) */}
                      {showRsvp ? (
                        <section className="vm-chapter" aria-label="Konfirmasi Kehadiran dan Ucapan">
                          <div className="vm-sec-head">
                            <div className="vm-sec-kicker">Konfirmasi Kehadiran</div>
                            <h2 className="vm-sec-title">RSVP &amp; Doa Restu</h2>
                          </div>

                          {previewMode ? (
                            <div className="vm-rsvp-form">{rsvpFields}</div>
                          ) : (
                            <form className="vm-rsvp-form" onSubmit={handleSubmitRsvp}>
                              {rsvpFields}
                            </form>
                          )}
                        </section>
                      ) : null}

                      {/* EDITORIAL FOOTER INSIDE FOLIO */}
                      <div className="vm-chapter-sep" aria-hidden="true">
                        <span />
                        <OliveSprigMini />
                        <span />
                      </div>
                      <footer className="vm-folio-footer">
                        <OliveWreathMonogram
                          firstInitial={firstInitial}
                          secondInitial={secondInitial}
                        />
                        <div className="vm-footer-couple">
                          {coupleParts.first} &amp; {coupleParts.second}
                        </div>
                        <p className="vm-footer-sub">{footerText}</p>
                      </footer>
                    </>
                  )}
                </div>
              </div>
            </article>
          </div>
        </main>
      ) : null}

      {/* Replay Emerald Envelope button on live view */}
      {!previewMode && !effectiveShowCover ? (
        <button
          type="button"
          className="vm-replay-btn"
          onClick={handleReplayCover}
          title="Lihat kembali sampul amplop emerald"
        >
          ✉ Sampul Amplop
        </button>
      ) : null}
    </div>
  );
}
