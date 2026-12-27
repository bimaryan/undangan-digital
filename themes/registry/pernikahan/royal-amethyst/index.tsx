"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingAmethystBlossoms } from "@/themes/shared/FallingAmethystBlossoms";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import {
  extractCoordsFromMapsUrl,
  extractLocationRegion,
} from "../../reuni/locationMeta";
import {
  RoyalAmethystCathedralOverlay,
  type RoyalAmethystOriginRect,
} from "./RoyalAmethystCathedralOverlay";
import { RoyalAmethystGallery } from "./RoyalAmethystGallery";
import {
  RoyalAmethystArrowIcon,
  RoyalAmethystCalendarIcon,
  RoyalAmethystCathedralIcon,
  RoyalAmethystCheckIcon,
  RoyalAmethystClockIcon,
  RoyalAmethystCopyIcon,
  RoyalAmethystCrownMark,
  RoyalAmethystDivider,
  RoyalAmethystGiftIcon,
  RoyalAmethystPinIcon,
  RoyalAmethystQuillIcon,
  RoyalAmethystRingsIcon,
} from "./RoyalAmethystOrnamentsSvg";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import "./royal-amethyst.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Ananda & Amira" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Ananda & Amira" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Ananda & Amira" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#FBF7EE", "#D8BE88", "#A484BC", "#4E2A61"];
const DEFAULT_SWATCH_LABELS = ["Ivory", "Antique Gold", "Wisteria", "Amethyst"];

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
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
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

function GoldenMonogramWreath({
  firstInitial,
  secondInitial,
}: {
  firstInitial: string;
  secondInitial: string;
}) {
  return (
    <div className="ra-wreath-wrap">
      <svg
        viewBox="0 0 130 130"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        aria-hidden="true"
      >
        <circle
          cx="65"
          cy="60"
          r="46"
          fill="none"
          stroke="#C29F5D"
          strokeWidth="1.2"
          strokeDasharray="3 4"
          opacity="0.7"
        />
        <path
          d="M 32 94 C 14 74 16 36 42 20 M 98 94 C 116 74 114 36 88 20"
          fill="none"
          stroke="#B89352"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {[
          { x: 24, y: 66, r: -35 },
          { x: 24, y: 48, r: -10 },
          { x: 33, y: 31, r: 20 },
          { x: 106, y: 66, r: 35 },
          { x: 106, y: 48, r: 10 },
          { x: 97, y: 31, r: -20 },
        ].map((leaf, i) => (
          <ellipse
            key={i}
            cx={leaf.x}
            cy={leaf.y}
            rx="5.5"
            ry="2.6"
            transform={`rotate(${leaf.r} ${leaf.x} ${leaf.y})`}
            fill="#C7AE77"
            opacity="0.72"
          />
        ))}
        <circle cx="29" cy="79" r="3" fill="#9E7CB8" opacity="0.82" />
        <circle cx="101" cy="79" r="3" fill="#9E7CB8" opacity="0.82" />
        <circle cx="65" cy="14" r="2.6" fill="#B89352" />
        <path
          d="M 65 104 C 52 96 42 103 48 110 C 54 115 62 108 65 106 C 68 108 76 115 82 110 C 88 103 78 96 65 104 Z"
          fill="#A988C2"
          stroke="#6A3E86"
          strokeWidth="1"
        />
        <path
          d="M 62 106 L 52 119 M 68 106 L 78 119"
          stroke="#9E7CB8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <div className="ra-script ra-monogram-text" style={{ marginTop: -8 }}>
        <span>{firstInitial}</span>
        <span style={{ fontSize: 18, color: "var(--ra-gold)", margin: "0 2px" }}>&amp;</span>
        <span>{secondInitial}</span>
      </div>
    </div>
  );
}

export default function RoyalAmethystTheme({
  data,
  guest: initialGuest,
  previewMode = false,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps) {
  const searchParams = useSearchParams();
  const guestParam = previewMode ? null : searchParams.get("to");
  const guestIdParam = previewMode ? null : searchParams.get("tid") || searchParams.get("tamu_id");
  const guest = guestParam || initialGuest || "Tamu Undangan";

  const [isOpened, setIsOpened] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [doorOpen, setDoorOpen] = useState(false);
  const [originRect, setOriginRect] = useState<RoyalAmethystOriginRect | null>(null);
  const [internalSection, setInternalSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [blossomBurstKey, setBlossomBurstKey] = useState(0);
  const lancetRef = useRef<HTMLDivElement | null>(null);

  const effectiveShowCover = previewMode ? (previewSection ?? 1) === 1 : !isOpened;
  const activeSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : internalSection;

  const goToSection = (next: 2 | 3) => {
    setInternalSection(next);
    if (previewMode) {
      onPreviewSectionChange?.(next);
      return;
    }
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  };

  const handleOpenCathedral = () => {
    if (doorOpen) return;
    const rect = lancetRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      setOriginRect({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
    } else {
      setOriginRect(null);
    }
    setBlossomBurstKey((k) => k + 1);
    setDoorOpen(true);
  };

  const handleCathedralPeak = useCallback(() => {
    setIsOpened(true);
    setInternalSection(2);
    if (previewMode) {
      onPreviewSectionChange?.(2);
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [previewMode, onPreviewSectionChange]);

  const handleDoorComplete = useCallback(() => {
    setDoorOpen(false);
  }, []);

  const dj = data?.data_json || {};
  const rawFitur = Array.isArray(dj.fitur) && dj.fitur.length > 0 ? dj.fitur : null;
  const fiturSet = useMemo(() => (rawFitur ? new Set(rawFitur) : null), [rawFitur]);
  const hasFeature = (id: string, defaultOn = true) =>
    fiturSet ? fiturSet.has(id) : defaultOn;

  const category = (data?.kategori || dj.kategori || "pernikahan") as CategoryId;
  const layoutId: "ringkas" | "galeri" | "editorial" =
    dj.layout_id === "galeri" || dj.layout_id === "editorial"
      ? dj.layout_id
      : rawFitur
        ? "ringkas"
        : "galeri";
  const gridSpec = useMemo(() => getCategoryGridSpec(category, layoutId), [category, layoutId]);

  const showCoupleProfile = hasFeature("profil_mempelai", true);
  const showCountdown = hasFeature("countdown", true);
  const showAkadResepsi = hasFeature("akad_resepsi", true);
  const showGallery =
    gridSpec.galleryVariant !== "none" &&
    (hasFeature("galeri", true) || layoutId !== "ringkas" || gridSpec.gallerySlotCount >= 2);
  const showLoveStory = hasFeature("love_story", false);
  const showRundown = hasFeature("rundown", false);
  const showDresscode = hasFeature("dresscode", true);
  const showAmplop = hasFeature("amplop", true);
  const showMusik = hasFeature("musik", true);

  const orangBerbahagiaList = Array.isArray(data?.orang_berbahagia)
    ? data.orang_berbahagia.filter((p) => (p?.nama || "").trim() || (p?.keterangan || "").trim())
    : [];
  const alamatKeluarga = (dj.alamat_keluarga || "").trim();
  const sekeluarga = (dj.sekeluarga || "").trim();
  const turutMengundangList = Array.isArray(data?.turut_mengundang)
    ? data.turut_mengundang.map((s) => String(s || "").trim()).filter(Boolean)
    : [];

  const namaPasangan = data?.nama_anak || "Ananda & Amira";
  const coupleParts = (() => {
    const explicitParts = namaPasangan
      .trim()
      .split(/\s*(?:&|\+|\/|,|\s-\s|\bdan\b|\band\b)\s*/i)
      .map((s) => s.trim())
      .filter(Boolean);
    if (explicitParts.length >= 2) {
      return { first: explicitParts[0], second: explicitParts.slice(1).join(" & ") };
    }
    const words = namaPasangan.trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      return { first: words[0], second: words.slice(1).join(" ") };
    }
    return { first: namaPasangan.trim() || "Ananda", second: "" };
  })();
  const coupleDisplay = coupleParts.second
    ? `${coupleParts.first} & ${coupleParts.second}`
    : coupleParts.first;

  const firstInitial = (coupleParts.first.trim().charAt(0) || "A").toUpperCase();
  const secondInitial = (coupleParts.second.trim().charAt(0) || "M").toUpperCase();

  const eventDateObj = useMemo(() => parseEventDateObj(data?.tanggal), [data?.tanggal]);
  const calendarData = useMemo(() => buildCalendarMonth(eventDateObj), [eventDateObj]);
  const weddingYear = String(eventDateObj.getFullYear());

  const judulSampul = dj.judul_sampul || "The Wedding of";
  const hariAcara = dj.hari_acara || "Minggu";
  const tanggalAcara = dj.tanggal_acara || calendarData.fullDate;
  const jamAcara =
    dj.jam_acara ||
    (data?.jam ? `Pkl. ${String(data.jam).slice(0, 5)} WIB s/d Selesai` : "Pukul 09.00 WIB s/d Selesai");
  const lokasi = data?.lokasi || "Grand Ballroom Hotel Amethyst";
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;
  const akadJam = (typeof dj.akad_jam === "string" && dj.akad_jam.trim()) || "Pukul 09.00 WIB";
  const akadLokasi =
    (typeof dj.akad_lokasi === "string" && dj.akad_lokasi.trim()) || "Masjid Agung Al-Barkah";
  const resepsiJam =
    (typeof dj.resepsi_jam === "string" && dj.resepsi_jam.trim()) || "Pukul 11.00 – 14.00 WIB";
  const resepsiLokasi =
    (typeof dj.resepsi_lokasi === "string" && dj.resepsi_lokasi.trim()) || lokasi;

  // 100% Dynamic Location Region & Coordinates from Admin input (ZERO hardcoded city/GPS!)
  const dynamicRegion = extractLocationRegion(
    resepsiLokasi || lokasi || akadLokasi,
    "ROYAL WISTERIA GARDEN"
  );
  const dynamicCoords = extractCoordsFromMapsUrl(mapsUrl);

  const ayat =
    data?.ayat ||
    "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.";
  const footerText =
    dj.footer_text || "Kami yang berbahagia, Keluarga Kedua Mempelai.";

  const fotoMempelaiPria =
    (typeof dj.foto_mempelai_pria === "string" && dj.foto_mempelai_pria.trim()) ||
    data?.foto_acara ||
    "";
  const fotoMempelaiWanita =
    (typeof dj.foto_mempelai_wanita === "string" && dj.foto_mempelai_wanita.trim()) || "";

  const galleryItems = useMemo(() => {
    const fromData = Array.isArray(dj.gallery) ? dj.gallery : [];
    return fromData.map((item) => ({
      url: typeof item?.url === "string" ? item.url : "",
      caption: typeof item?.caption === "string" ? item.caption : "",
    }));
  }, [dj.gallery]);

  const timelineItems = useMemo(() => {
    if (Array.isArray(dj.timeline) && dj.timeline.length > 0) return dj.timeline;
    return showLoveStory
      ? [
          { time: "2022", title: "Awal Pertemuan", desc: "Pertemuan hangat yang menumbuhkan rasa." },
          { time: "2025", title: "Lamaran", desc: "Mengikat janji bersama doa kedua keluarga." },
          { time: "2026", title: "Hari Bahagia", desc: "Bersatu dalam ikatan suci pernikahan." },
        ]
      : [
          { time: "09.00", title: "Akad Nikah", desc: "Prosesi ijab kabul khidmat di masjid." },
          { time: "11.00", title: "Resepsi", desc: "Ramah tamah & perjamuan bersama tamu." },
        ];
  }, [dj.timeline, showLoveStory]);

  const dresscodeNote =
    (typeof dj.dresscode_note === "string" && dj.dresscode_note.trim()) ||
    "Nuansa Ivory Cream, Antique Gold, Wisteria & Royal Amethyst";
  const dresscodeColors = useMemo(
    () => resolveDresscodeColors(dj.dresscode_colors, dresscodeNote, DEFAULT_DRESSCODE_SWATCHES),
    [dj.dresscode_colors, dresscodeNote]
  );

  const rekeningData = data?.rekening;
  const accountList = useMemo<AccountItem[]>(() => {
    if (rekeningData && Array.isArray(rekeningData) && rekeningData.length > 0) {
      return rekeningData.map((r, i) => ({
        id: `ra-acc-${i}`,
        type: r.type,
        label: r.label,
        no: r.no,
        name: r.name,
      }));
    }
    return DEFAULT_ACCOUNTS.map((acc) => ({ ...acc, name: coupleDisplay }));
  }, [rekeningData, coupleDisplay]);

  const [selectedAccId, setSelectedAccId] = useState(DEFAULT_ACCOUNTS[0].id);
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [countdown, setCountdown] = useState({ days: "14", hours: "06", minutes: "20" });

  const activeAcc = accountList.find((item) => item.id === selectedAccId) ?? accountList[0];

  useEffect(() => {
    const tick = () => {
      const targetMs = eventDateObj.getTime();
      const diff = Math.max(0, targetMs - Date.now());
      const pad = (v: number) => String(v).padStart(2, "0");
      setCountdown({
        days: pad(Math.floor(diff / 86400000)),
        hours: pad(Math.floor((diff % 86400000) / 3600000)),
        minutes: pad(Math.floor((diff % 3600000) / 60000)),
      });
    };
    tick();
    const timer = window.setInterval(tick, 30000);
    return () => window.clearInterval(timer);
  }, [eventDateObj]);

  const submitRsvp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (previewMode) return;
    const form = new FormData(event.currentTarget);
    try {
      await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data?.slug || "royal-amethyst",
          tamuId: guestIdParam ? Number(guestIdParam) : null,
          nama: form.get("nama"),
          hadir: form.get("hadir"),
          ucapan: form.get("ucapan"),
        }),
      });
    } catch {}
  };

  const copyAccount = async () => {
    if (!activeAcc) return;
    try {
      await navigator.clipboard.writeText(activeAcc.no);
    } finally {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : "";
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : "";

  const galleryMaxSlots = layoutId === "ringkas" ? Math.min(2, gridSpec.gallerySlotCount || 2) : 8;

  const showMainBody = activeSection === 2;
  const showClosingBody = activeSection === 3;

  const rsvpInner = (
    <>
      <h2 style={{ textAlign: "center", fontSize: 27, color: "var(--ra-amethyst)" }}>
        Konfirmasi Kehadiran
      </h2>
      <label htmlFor={previewMode ? "ra-prev-nama" : "ra-nama"}>Nama Tamu</label>
      <input
        id={previewMode ? "ra-prev-nama" : "ra-nama"}
        name="nama"
        type="text"
        placeholder="Nama lengkap Anda"
        required={!previewMode}
        defaultValue={guest !== "Tamu Undangan" ? guest : ""}
      />
      <div style={{ display: "flex", gap: 20, margin: "12px 0 6px", fontSize: 16 }}>
        <label style={{ display: "flex", alignItems: "center", gap: 6, margin: 0, cursor: "pointer" }}>
          <input type="radio" name={previewMode ? "ra-prev-hadir" : "hadir"} value="Hadir" defaultChecked />
          Hadir
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 6, margin: 0, cursor: "pointer" }}>
          <input type="radio" name={previewMode ? "ra-prev-hadir" : "hadir"} value="Berhalangan" />
          Berhalangan
        </label>
      </div>
      <label htmlFor={previewMode ? "ra-prev-ucapan" : "ra-ucapan"}>Ucapan &amp; Doa Restu</label>
      <textarea
        id={previewMode ? "ra-prev-ucapan" : "ra-ucapan"}
        name="ucapan"
        placeholder={`Tulis doa terbaik untuk ${coupleParts.first} & ${coupleParts.second}...`}
      />
      <button
        type={previewMode ? "button" : "submit"}
        onClick={previewMode ? () => setSubmitted(true) : undefined}
        className="ra-btn"
        style={{ width: "100%", marginTop: 16 }}
      >
        <span>Kirim Ucapan &amp; Doa</span>
        <RoyalAmethystArrowIcon size={14} />
      </button>
      {submitted ? (
        <p style={{ marginTop: 12, textAlign: "center", fontWeight: 700, color: "#246348" }}>
          Terima kasih, konfirmasi &amp; doa Anda telah tercatat.
        </p>
      ) : null}
    </>
  );

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "/images/royal-amethyst-editorial-cover.jpg",
  });
  const coverPhotoSrc = resolvedCoverPhoto.src || "/images/royal-amethyst-editorial-cover.jpg";

  return (
    <div className={`theme-royal-amethyst${previewMode ? " preview-mobile" : ""}`}>
      {/* Guguran kelopak Wisteria, Anggrek, Mawar Krem + kilau serbuk emas */}
      <FallingAmethystBlossoms
        contained={previewMode}
        count={previewMode ? 12 : 20}
        burstKey={blossomBurstKey}
      />

      {/* Signature Royal Amethyst Living Cover Opening — Wisteria Promenade & Sunlit Château */}
      <RoyalAmethystCathedralOverlay
        open={doorOpen}
        contained={previewMode}
        photoSrc={coverPhotoSrc}
        isCustomPhoto={resolvedCoverPhoto.hasCustomPhoto}
        originRect={originRect}
        judulSampul={judulSampul}
        coupleLabel={coupleDisplay}
        tempatSingkat={dynamicRegion}
        onPeak={handleCathedralPeak}
        onComplete={handleDoorComplete}
      />

      {musikUrl && showMusik && !previewMode && !effectiveShowCover ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* =================================================================
          SECTION 1: IMPERIAL GOTHIC CATHEDRAL LANCET ARCH VELVET COVER
          ================================================================= */}
      {effectiveShowCover ? (
        <section className="ra-cover-stage" aria-label="Sampul Undangan Royal Amethyst">
          <div className="ra-cover-damask" aria-hidden="true" />

          <article className="ra-velvet-folio" aria-label="Kartu Sampul Taman Wisteria Royal Amethyst">
            {/* Signature 5-Flower Wisteria, Orchid, Rose & Lavender Corner Accents */}
            <div className="ra-cover-flora ra-cover-flora-tl" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/royal-amethyst-tl.jpg" alt="" />
            </div>
            <div className="ra-cover-flora ra-cover-flora-tr" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/royal-amethyst-tr.jpg" alt="" />
            </div>
            <div className="ra-cover-flora ra-cover-flora-bl" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/royal-amethyst-bl.jpg" alt="" />
            </div>
            <div className="ra-cover-flora ra-cover-flora-br" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/royal-amethyst-br.jpg" alt="" />
            </div>

            {/* Top Royal Garden Index Bar */}
            <div className="ra-velvet-topbar">
              <span className="ra-velvet-region">{dynamicRegion}</span>
              <RoyalAmethystCrownMark size={17} color="#B89352" />
              <span className="ra-velvet-coords">
                {dynamicCoords || `${firstInitial}·${secondInitial} / ${weddingYear}`}
              </span>
            </div>

            {/* Sculpted Gothic Garden Pergola Pointed Lancet Arch Photo Window */}
            <div
              ref={lancetRef}
              className="ra-lancet-frame-wrap"
              onClick={handleOpenCathedral}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenCathedral();
                }
              }}
              aria-label="Ketuk gerbang taman wisteria untuk membuka undangan"
            >
              <svg
                viewBox="0 0 260 296"
                className="ra-lancet-svg"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="ra-stage-lancet-clip">
                    <path d="M 22 280 L 22 128 Q 22 50 130 18 Q 238 50 238 128 L 238 280 Z" />
                  </clipPath>
                  <linearGradient id="ra-stage-gold-stroke" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#D9B97A" />
                    <stop offset="50%" stopColor="#A67E3E" />
                    <stop offset="100%" stopColor="#D9B97A" />
                  </linearGradient>
                </defs>

                {/* Outer pointed garden pergola gold rim */}
                <path
                  d="M 14 286 L 14 126 Q 14 42 130 10 Q 246 42 246 126 L 246 286 Z"
                  fill="#FAF4E8"
                  stroke="url(#ra-stage-gold-stroke)"
                  strokeWidth="2.2"
                />

                {/* Admin Couple Cover Photo or Built-In Royal Wisteria Garden Cover Art */}
                <image
                  href={coverPhotoSrc}
                  x="18"
                  y="14"
                  width="224"
                  height="270"
                  preserveAspectRatio={
                    resolvedCoverPhoto.hasCustomPhoto ? "xMidYMin slice" : "xMidYMid slice"
                  }
                  clipPath="url(#ra-stage-lancet-clip)"
                />

                {/* Inner crisp gilt arch line */}
                <path
                  d="M 22 280 L 22 128 Q 22 50 130 18 Q 238 50 238 128 L 238 280 Z"
                  fill="none"
                  stroke="rgba(184, 147, 82, 0.88)"
                  strokeWidth="1.4"
                />

                {/* Apex amethyst-gold diamond finial */}
                <path
                  d="M 130 3 L 136 10 L 130 17 L 124 10 Z"
                  fill="#9E7CB8"
                  stroke="#B89352"
                  strokeWidth="1.1"
                />
              </svg>
            </div>

            {/* Couple Name & Date Cartouche */}
            <div className="ra-velvet-title-block">
              <p className="ra-eyebrow">
                {judulSampul}
              </p>
              <h1 className="ra-script ra-velvet-couple">
                {coupleParts.first} <span>&amp;</span> {coupleParts.second}
              </h1>
              <p className="ra-velvet-date">
                {hariAcara}, {tanggalAcara}
              </p>
            </div>

            {/* Guest Invitation Plaque */}
            <div className="ra-cover-guest">
              <small>Kepada Yth. Bapak/Ibu/Saudara/i</small>
              <strong>{guest}</strong>
            </div>

            {/* Open CTA */}
            <button
              type="button"
              onClick={handleOpenCathedral}
              className="ra-btn ra-open-cta"
              disabled={doorOpen}
            >
              <span>Buka Undangan</span>
              <RoyalAmethystArrowIcon size={15} />
            </button>
          </article>
        </section>
      ) : null}

      {/* =================================================================
          SECTION 2 & 3: IMPERIAL ROYAL AMETHYST SOVEREIGN FOLIO
          ================================================================= */}
      {!effectiveShowCover ? (
        <main className="ra-shell">
          <div className="ra-paper">
            <div className="ra-gold-outer">
              <div className="ra-gold-inner">
                {/* 4 Signature Wisteria, Orchid, Rose, Lavender & Olive Corner Botanicals */}
                <div className="ra-flora ra-flora-tl" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/royal-amethyst-tl.jpg" alt="" />
                </div>
                <div className="ra-flora ra-flora-tr" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/royal-amethyst-tr.jpg" alt="" />
                </div>
                <div className="ra-flora ra-flora-bl" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/royal-amethyst-bl.jpg" alt="" />
                </div>
                <div className="ra-flora ra-flora-br" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/royal-amethyst-br.jpg" alt="" />
                </div>

                <div key={activeSection} className="ra-content ra-animate">
                  {/* ==================== SECTION 2: KARTU UTAMA & GALERI ==================== */}
                  {showMainBody ? (
                    <>
                      {/* Imperial Sanctuary Masthead Header Bar */}
                      <div className="ra-masthead-bar">
                        <span>{dynamicRegion}</span>
                        <span className="ra-masthead-line" aria-hidden="true" />
                        <span>{dynamicCoords || `ROYAL FOLIO ${weddingYear}`}</span>
                      </div>

                      {/* Crisp Sunlit Royal Wisteria Garden Vignette */}
                      <div className="ra-hero-vignette">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/royal-amethyst-editorial-cover.jpg"
                          alt="Taman Wisteria & Lavender Royal Amethyst"
                          className="ra-hero-vignette-img"
                        />
                        <div className="ra-hero-vignette-pill">
                          <RoyalAmethystCrownMark size={14} color="#DEC082" />
                          <span>{judulSampul}</span>
                        </div>
                      </div>

                      <GoldenMonogramWreath
                        firstInitial={firstInitial}
                        secondInitial={secondInitial}
                      />

                      <h2 className="ra-script ra-couple-headline">
                        {coupleParts.first} <span>&amp;</span> {coupleParts.second}
                      </h2>

                      <div style={{ margin: "10px 0 12px" }}>
                        <RoyalAmethystDivider />
                      </div>

                      <p className="ra-date-gold">
                        {hariAcara}, {tanggalAcara}
                      </p>
                      <p className="ra-opening-copy">
                        Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i
                        dalam perayaan pernikahan kami:
                      </p>

                      {/* DUA KOTAK ORNAMEN EMAS (AKAD NIKAH & RESEPSI) DENGAN IKON SVG KHUSUS */}
                      {showAkadResepsi ? (
                        <div className="ra-ornate-dual">
                          <div className="ra-ornate-box">
                            <div className="ra-ornate-icon">
                              <RoyalAmethystRingsIcon size={20} />
                            </div>
                            <h3>Akad Nikah</h3>
                            <p className="ra-ornate-time">
                              <RoyalAmethystClockIcon size={13} />
                              <span>{akadJam}</span>
                            </p>
                            <p className="ra-ornate-loc">
                              <RoyalAmethystPinIcon size={13} />
                              <span>{akadLokasi}</span>
                            </p>
                          </div>
                          <div className="ra-ornate-box">
                            <div className="ra-ornate-icon">
                              <RoyalAmethystCathedralIcon size={20} />
                            </div>
                            <h3>Resepsi</h3>
                            <p className="ra-ornate-time">
                              <RoyalAmethystClockIcon size={13} />
                              <span>{resepsiJam}</span>
                            </p>
                            <p className="ra-ornate-loc">
                              <RoyalAmethystPinIcon size={13} />
                              <span>{resepsiLokasi}</span>
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="ra-card">
                          <p className="ra-eyebrow">Waktu &amp; Lokasi</p>
                          <strong style={{ display: "block", marginTop: 6, fontSize: 19 }}>
                            {hariAcara}, {tanggalAcara}
                          </strong>
                          <p style={{ fontSize: 16, fontWeight: 700, color: "var(--ra-gold)", marginTop: 2 }}>
                            {jamAcara}
                          </p>
                          <p style={{ fontSize: 15, color: "var(--ra-muted)", marginTop: 6 }}>
                            {lokasi}
                          </p>
                        </div>
                      )}

                      {/* MINI KALENDER DENGAN CINCIN EMAS PADA HARI-H */}
                      <div className="ra-cal-box">
                        <div className="ra-cal-title">{calendarData.monthYear}</div>
                        <div className="ra-cal-grid">
                          {["SN", "SL", "RB", "KM", "JM", "SB", "MG"].map((d) => (
                            <span key={d} className="ra-cal-dow">
                              {d}
                            </span>
                          ))}
                          {calendarData.cells.map((dayNum, idx) => (
                            <span
                              key={idx}
                              className={`ra-cal-day${
                                dayNum === calendarData.highlightDay ? " is-wedding" : ""
                              }`}
                            >
                              {dayNum ?? ""}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* COUNTDOWN */}
                      {showCountdown ? (
                        <div className="ra-card">
                          <p className="ra-eyebrow">Menuju Hari Bahagia</p>
                          <div className="ra-countdown">
                            <div className="ra-countdown-box">
                              <b>{countdown.days}</b>
                              <small>Hari</small>
                            </div>
                            <div className="ra-countdown-box">
                              <b>{countdown.hours}</b>
                              <small>Jam</small>
                            </div>
                            <div className="ra-countdown-box">
                              <b>{countdown.minutes}</b>
                              <small>Menit</small>
                            </div>
                          </div>
                        </div>
                      ) : null}

                      {/* PROFIL 2 MEMPELAI */}
                      {showCoupleProfile ? (
                        <div className="ra-couple-grid">
                          <div>
                            <div className="ra-avatar">
                              {fotoMempelaiPria ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={fotoMempelaiPria} alt={coupleParts.first} />
                              ) : (
                                <span style={{ fontSize: 13, fontWeight: 700 }}>Pria</span>
                              )}
                            </div>
                            <h3
                              className="ra-script"
                              style={{ marginTop: 8, fontSize: 28, color: "var(--ra-amethyst)" }}
                            >
                              {coupleParts.first}
                            </h3>
                            <p style={{ fontSize: 13, color: "var(--ra-muted)" }}>
                              Putra Keluarga Besar
                            </p>
                          </div>
                          <span
                            className="ra-script"
                            style={{ fontSize: 32, color: "var(--ra-gold)", marginTop: -24 }}
                            aria-hidden="true"
                          >
                            &amp;
                          </span>
                          <div>
                            <div className="ra-avatar">
                              {fotoMempelaiWanita ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={fotoMempelaiWanita} alt={coupleParts.second} />
                              ) : (
                                <span style={{ fontSize: 13, fontWeight: 700 }}>Wanita</span>
                              )}
                            </div>
                            <h3
                              className="ra-script"
                              style={{ marginTop: 8, fontSize: 28, color: "var(--ra-amethyst)" }}
                            >
                              {coupleParts.second}
                            </h3>
                            <p style={{ fontSize: 13, color: "var(--ra-muted)" }}>
                              Putri Keluarga Besar
                            </p>
                          </div>
                        </div>
                      ) : null}

                      {/* TOMBOL MAPS & KALENDER */}
                      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
                        <a
                          href={previewMode ? undefined : mapsUrl || "#"}
                          target={previewMode ? undefined : "_blank"}
                          rel={previewMode ? undefined : "noopener noreferrer"}
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="ra-btn"
                          style={{ width: "100%" }}
                        >
                          <RoyalAmethystPinIcon size={15} />
                          <span>Lihat Lokasi di Google Maps</span>
                        </a>
                        <a
                          href={previewMode ? undefined : `/api/calendar/${data?.slug || "royal-amethyst"}`}
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="ra-btn ra-btn-ghost"
                          style={{ width: "100%" }}
                        >
                          <RoyalAmethystCalendarIcon size={15} />
                          <span>Simpan ke Kalender</span>
                        </a>
                      </div>

                      {/* GALERI PREWEDDING BESPOKE ROYAL AMETHYST (8 FOTO — 100% UTUH) */}
                      {showGallery && !gridSpec.timelineBeforeGallery ? (
                        <RoyalAmethystGallery
                          items={galleryItems}
                          kicker={gridSpec.galleryKicker}
                          title={gridSpec.galleryTitle}
                          coupleDisplay={coupleDisplay}
                          maxSlots={galleryMaxSlots}
                          previewMode={previewMode}
                        />
                      ) : null}

                      {/* KISAH CINTA / RUNDOWN */}
                      {showLoveStory || showRundown ? (
                        <div className="ra-card">
                          <p className="ra-eyebrow">
                            {showLoveStory ? "Kisah Cinta Kami" : "Susunan Acara"}
                          </p>
                          <div className="ra-timeline">
                            {timelineItems.map((item, idx) => (
                              <div key={`${item.time}-${idx}`} className="ra-timeline-item">
                                <span className="ra-timeline-dot" aria-hidden="true" />
                                <strong style={{ display: "block", fontSize: 16 }}>
                                  {item.time ? `${item.time} · ` : ""}
                                  {item.title}
                                </strong>
                                {item.desc ? (
                                  <p style={{ fontSize: 14, color: "var(--ra-muted)" }}>{item.desc}</p>
                                ) : null}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {/* DRESSCODE WITH LABELED SWATCH PILLS */}
                      {showDresscode ? (
                        <div className="ra-card">
                          <p className="ra-eyebrow">Panduan Busana &amp; Palet Warna</p>
                          <p style={{ marginTop: 6, fontSize: 14.5, color: "var(--ra-muted)" }}>
                            {dresscodeNote}
                          </p>
                          <div className="ra-swatches" aria-label="Palet warna dresscode">
                            {dresscodeColors.map((hex, idx) => (
                              <div key={`${hex}-${idx}`} className="ra-swatch-pill">
                                <span className="ra-swatch-dot" style={{ background: hex }} />
                                <span className="ra-swatch-label">
                                  {DEFAULT_SWATCH_LABELS[idx] || hex}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {showGallery && gridSpec.timelineBeforeGallery ? (
                        <RoyalAmethystGallery
                          items={galleryItems}
                          kicker={gridSpec.galleryKicker}
                          title={gridSpec.galleryTitle}
                          coupleDisplay={coupleDisplay}
                          maxSlots={galleryMaxSlots}
                          previewMode={previewMode}
                        />
                      ) : null}

                      {/* KAMI YANG BERBAHAGIA */}
                      {orangBerbahagiaList.length > 0 || alamatKeluarga ? (
                        <div className="ra-card" style={{ textAlign: "center" }}>
                          <p className="ra-eyebrow" style={{ marginBottom: 10 }}>
                            Kami yang Berbahagia
                          </p>
                          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {orangBerbahagiaList.map((p, idx) => (
                              <div key={`host-${idx}`}>
                                {p.nama ? (
                                  <div
                                    style={{
                                      fontFamily: '"Cormorant Garamond", Georgia, serif',
                                      fontSize: 20,
                                      fontWeight: 700,
                                      color: "var(--ra-amethyst)",
                                    }}
                                  >
                                    {p.nama}
                                  </div>
                                ) : null}
                                {p.keterangan ? (
                                  <div
                                    style={{
                                      fontSize: 14.5,
                                      color: "var(--ra-muted)",
                                      marginTop: 2,
                                      whiteSpace: "pre-line",
                                    }}
                                  >
                                    {p.keterangan}
                                  </div>
                                ) : null}
                              </div>
                            ))}
                          </div>
                          {sekeluarga ? (
                            <p
                              style={{
                                marginTop: 10,
                                fontFamily: '"Cormorant Garamond", Georgia, serif',
                                fontStyle: "italic",
                                fontSize: 17,
                                color: "var(--ra-amethyst)",
                              }}
                            >
                              {sekeluarga}
                            </p>
                          ) : null}
                          {alamatKeluarga ? (
                            <p
                              style={{
                                marginTop: 10,
                                paddingTop: 10,
                                borderTop: "1px solid rgba(184, 147, 82, 0.25)",
                                fontSize: 13.5,
                                color: "var(--ra-muted)",
                                whiteSpace: "pre-line",
                              }}
                            >
                              {alamatKeluarga}
                            </p>
                          ) : null}
                        </div>
                      ) : null}

                      <div style={{ marginTop: 24 }}>
                        <button
                          type="button"
                          className="ra-btn"
                          style={{ width: "100%" }}
                          onClick={() => goToSection(3)}
                        >
                          <span>Lanjut ke Amplop &amp; RSVP</span>
                          <RoyalAmethystArrowIcon size={15} />
                        </button>
                      </div>
                    </>
                  ) : null}

                  {/* ==================== SECTION 3: PENUTUP, RSVP & AMPLOP ==================== */}
                  {showClosingBody ? (
                    <>
                      {/* Themed Section 3 Royal Guestbook Masthead */}
                      <div className="ra-s3-masthead">
                        <div className="ra-s3-badge">
                          <RoyalAmethystQuillIcon size={18} />
                        </div>
                        <p className="ra-eyebrow">Buku Tamu &amp; Tanda Kasih</p>
                        <h2 className="ra-script ra-s3-title">
                          {coupleParts.first} &amp; {coupleParts.second}
                        </h2>
                        <p className="ra-s3-sub">
                          {dynamicRegion} · {hariAcara}, {tanggalAcara}
                        </p>
                      </div>

                      <div style={{ margin: "6px 0 18px" }}>
                        <RoyalAmethystDivider />
                      </div>

                      {turutMengundangList.length > 0 ? (
                        <div className="ra-card" style={{ textAlign: "left" }}>
                          <p className="ra-eyebrow" style={{ textAlign: "center", marginBottom: 10 }}>
                            Turut Mengundang
                          </p>
                          <ol style={{ margin: 0, paddingLeft: 18, fontSize: 15.5, color: "var(--ra-ink)" }}>
                            {turutMengundangList.map((item, idx) => (
                              <li key={idx} style={{ padding: "4px 0" }}>
                                {item}
                              </li>
                            ))}
                          </ol>
                        </div>
                      ) : null}

                      <p
                        style={{
                          marginTop: 18,
                          fontStyle: "italic",
                          fontSize: 16,
                          color: "var(--ra-muted)",
                          padding: "0 8px",
                        }}
                      >
                        &ldquo;{ayat}&rdquo;
                      </p>

                      <div className="ra-card ra-rsvp-box">
                        {previewMode ? (
                          <div>{rsvpInner}</div>
                        ) : (
                          <form onSubmit={submitRsvp}>{rsvpInner}</form>
                        )}
                      </div>

                      {showAmplop ? (
                        <div className="ra-card">
                          <div className="ra-s3-gift-icon">
                            <RoyalAmethystGiftIcon size={20} />
                          </div>
                          <p className="ra-eyebrow">Tanda Kasih</p>
                          <h2 style={{ fontSize: 27, marginTop: 4, color: "var(--ra-amethyst)" }}>
                            Amplop Digital
                          </h2>
                          <p style={{ marginTop: 6, fontSize: 14.5, color: "var(--ra-muted)" }}>
                            Doa restu Bapak/Ibu adalah hadiah terindah. Bila berkenan memberi tanda kasih:
                          </p>
                          <div className="ra-chips">
                            {accountList.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                className="ra-chip"
                                aria-pressed={activeAcc?.id === item.id}
                                onClick={() => setSelectedAccId(item.id)}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                          {activeAcc ? (
                            <div className="ra-acc-card">
                              <div
                                style={{
                                  fontSize: 11,
                                  letterSpacing: "0.2em",
                                  textTransform: "uppercase",
                                  color: "#DEC082",
                                }}
                              >
                                {activeAcc.type === "bank" ? "Transfer Bank" : "E-Wallet"}
                              </div>
                              <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>
                                {activeAcc.type === "bank" ? `Bank ${activeAcc.label}` : activeAcc.label}
                              </div>
                              <div
                                style={{
                                  fontSize: 24,
                                  fontWeight: 700,
                                  letterSpacing: "0.08em",
                                  marginTop: 4,
                                }}
                              >
                                {activeAcc.no}
                              </div>
                              <div style={{ fontSize: 15, color: "#E9D9BA", marginTop: 4 }}>
                                a.n. {activeAcc.name}
                              </div>
                              <button
                                type="button"
                                onClick={copyAccount}
                                className="ra-btn ra-btn-gold"
                                style={{ width: "100%", marginTop: 14 }}
                              >
                                {copied ? (
                                  <>
                                    <RoyalAmethystCheckIcon size={14} />
                                    <span>Nomor Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <RoyalAmethystCopyIcon size={14} />
                                    <span>Salin Nomor Rekening</span>
                                  </>
                                )}
                              </button>
                            </div>
                          ) : null}
                        </div>
                      ) : null}

                      <footer style={{ marginTop: 26, fontSize: 14.5, color: "var(--ra-muted)" }}>
                        <RoyalAmethystCrownMark size={18} color="#B89352" />
                        <p style={{ marginTop: 8 }}>{footerText}</p>
                        <div
                          className="ra-script"
                          style={{ marginTop: 6, fontSize: 30, color: "var(--ra-amethyst)" }}
                        >
                          {coupleParts.first} &amp; {coupleParts.second}
                        </div>
                      </footer>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Sleek Sticky Bottom Navigation (NO Back-to-Cover button!) */}
          <nav
            className={`ra-sticky-nav${previewMode ? " is-preview" : ""}`}
            aria-label="Navigasi Halaman Undangan"
          >
            <button
              type="button"
              onClick={() => goToSection(2)}
              className={`ra-sticky-tab${activeSection === 2 ? " is-active" : ""}`}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              onClick={() => goToSection(3)}
              className={`ra-sticky-tab${activeSection === 3 ? " is-active" : ""}`}
            >
              Amplop &amp; RSVP
            </button>
          </nav>
        </main>
      ) : null}
    </div>
  );
}
