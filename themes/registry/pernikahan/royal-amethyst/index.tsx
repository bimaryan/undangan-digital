"use client";

import React, { FormEvent, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingAmethystBlossoms } from "@/themes/shared/FallingAmethystBlossoms";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { RoyalAmethystGallery } from "./RoyalAmethystGallery";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import "./royal-amethyst.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Ananda & Amira" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Ananda & Amira" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Ananda & Amira" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#fbf7ee", "#d8be88", "#a484bc", "#4e2a61"];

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
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7; // Senin = 0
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
        {/* Outer botanical golden-olive wreath arc */}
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
        {/* Delicate olive leaves along wreath */}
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
        {/* Tiny lavender accents on wreath */}
        <circle cx="29" cy="79" r="3" fill="#9E7CB8" opacity="0.82" />
        <circle cx="101" cy="79" r="3" fill="#9E7CB8" opacity="0.82" />
        <circle cx="65" cy="14" r="2.6" fill="#B89352" />
        {/* Lavender silk bow at bottom */}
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

  const [scrollState, setScrollState] = useState<
    "closed" | "untying" | "unrolling" | "fading" | "open"
  >(previewMode ? (previewSection === 1 ? "closed" : "open") : "closed");
  const [internalSection, setInternalSection] = useState<2 | 3>(2);
  const [blossomBurstKey, setBlossomBurstKey] = useState(0);

  const activeSection: 1 | 2 | 3 = previewMode ? (previewSection ?? 2) : internalSection;
  const showScrollOverlay = previewMode
    ? activeSection === 1 || scrollState === "untying" || scrollState === "unrolling" || scrollState === "fading"
    : scrollState !== "open";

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

  const handleOpenScroll = () => {
    if (scrollState !== "closed") return;
    // Fase 1: Tali & pita gulungan surat terlepas + semburan kelopak wisteria & kilau emas
    setScrollState("untying");
    setBlossomBurstKey((k) => k + 1);
    // Fase 2: Gulungan perkamen membentang terbuka
    window.setTimeout(() => {
      setScrollState("unrolling");
    }, 520);
    // Fase 3: Transisi halus masuk ke surat kerajaan penuh
    window.setTimeout(() => {
      setScrollState("fading");
    }, 1350);
    window.setTimeout(() => {
      setScrollState("open");
      setInternalSection(2);
      if (previewMode) {
        onPreviewSectionChange?.(2);
      }
    }, 1850);
  };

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
  const showDresscode = hasFeature("dresscode", false);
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
    (typeof dj.foto_mempelai_wanita === "string" && dj.foto_mempelai_wanita.trim()) ||
    data?.foto_cover ||
    "";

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
    "Nuansa Cream, Emas, Lavender, atau Ungu Tua";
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
        Kirim Ucapan ✦
      </button>
      {submitted ? (
        <p style={{ marginTop: 12, textAlign: "center", fontWeight: 700, color: "#246348" }}>
          Terima kasih, konfirmasi &amp; doa Anda telah tercatat.
        </p>
      ) : null}
    </>
  );

  return (
    <div className={`theme-royal-amethyst${previewMode ? " preview-mobile" : ""}`}>
      {/* Guguran kelopak Wisteria, Anggrek, Mawar Krem + kilau serbuk emas */}
      <FallingAmethystBlossoms
        contained={previewMode}
        count={previewMode ? 12 : 20}
        burstKey={blossomBurstKey}
      />

      {musikUrl && showMusik && !previewMode ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* GULUNGAN SURAT KERAJAAN DI ATAS MEJA + ANIMASI LEPAS TALI & BENTANG PERKAMEN */}
      {showScrollOverlay ? (
        <div
          className={`ra-scroll-stage${
            scrollState === "untying"
              ? " is-untying"
              : scrollState === "unrolling"
                ? " is-unrolling"
                : scrollState === "fading"
                  ? " is-unrolling is-fading"
                  : ""
          }`}
          role="region"
          aria-label="Sampul Gulungan Surat Kerajaan Royal Amethyst"
        >
          {/* Judul di atas gulungan */}
          <div className="ra-scroll-header">
            <p className="ra-eyebrow" style={{ color: "#DEC082" }}>
              Royal Invitation · {judulSampul}
            </p>
            <h1
              className="ra-script"
              style={{
                marginTop: 6,
                fontSize: 42,
                lineHeight: 1.06,
                color: "#FBF7EE",
                textShadow: "0 2px 14px rgba(12, 3, 18, 0.72)",
              }}
            >
              {coupleParts.first} <span style={{ color: "#DEC082" }}>&amp;</span>{" "}
              {coupleParts.second}
            </h1>
            <p style={{ marginTop: 4, fontSize: 14, letterSpacing: "0.14em", color: "#E6D4B6" }}>
              {hariAcara}, {tanggalAcara}
            </p>
          </div>

          {/* Gulungan Perkamen Kerajaan Realistis + Pita Satin Ungu & Segel Lilin Emas */}
          <div className="ra-scroll-bundle">
            {/* Bagian atas gulungan perkamen realistis */}
            <div className="ra-scroll-roller-wrap ra-roller-top" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/royal-amethyst-scroll.png" alt="" />
            </div>

            {/* Lembaran perkamen krem yang membentang keluar saat gulungan dibuka */}
            <div className="ra-parchment-body">
              <div className="ra-parchment-peek">
                <p className="ra-eyebrow" style={{ fontSize: 10 }}>
                  {judulSampul}
                </p>
                <div className="ra-script" style={{ fontSize: 34, lineHeight: 1.05, marginTop: 4 }}>
                  {coupleParts.first}{" "}
                  <span style={{ color: "var(--ra-gold)" }}>&amp;</span>{" "}
                  {coupleParts.second}
                </div>
                <p style={{ marginTop: 6, fontSize: 13.5, color: "var(--ra-gold)", fontWeight: 600 }}>
                  {hariAcara}, {tanggalAcara}
                </p>
                <p style={{ marginTop: 8, fontSize: 13, color: "var(--ra-muted)" }}>
                  Membentangkan surat undangan kerajaan...
                </p>
              </div>
            </div>

            {/* Bagian bawah gulungan perkamen realistis */}
            <div className="ra-scroll-roller-wrap ra-roller-bottom" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/royal-amethyst-scroll.png" alt="" />
            </div>

            {/* Tali Pita Satin Ungu melingkar di tengah gulungan */}
            <div className="ra-cord-band" aria-hidden="true" />

            {/* Pita Satin Ungu Realistis & Segel Lilin Emas (terurai kiri-kanan saat diklik!) */}
            <button
              type="button"
              className="ra-knot-btn"
              onClick={handleOpenScroll}
              aria-label="Lepas tali pita gulungan surat untuk membuka undangan"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/royal-amethyst-ribbon.png"
                alt=""
                aria-hidden="true"
                className="ra-ribbon-half ra-ribbon-left"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/royal-amethyst-ribbon.png"
                alt=""
                aria-hidden="true"
                className="ra-ribbon-half ra-ribbon-right"
              />
            </button>
          </div>

          {/* Nama Tamu + Tombol Buka di bawah gulungan */}
          <div className="ra-scroll-footer">
            <div className="ra-cover-guest">
              <small>Kepada Yth. Bapak/Ibu/Saudara/i</small>
              <strong>{guest}</strong>
            </div>

            <button
              type="button"
              onClick={handleOpenScroll}
              className="ra-btn ra-btn-gold"
              style={{ marginTop: 16, minWidth: 230 }}
            >
              <span>Buka Gulungan Surat</span>
              <span aria-hidden="true">✦</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* KERTAS KREM DECKLE-EDGE + BINGKAI EMAS + 5 JENIS BUNGA CAT AIR */}
      <main className="ra-shell">
        <div className="ra-paper">
          <div className="ra-gold-outer">
            <div className="ra-gold-inner">
              {/* 4 Rangkaian Sudut 5 Jenis Bunga (Wisteria, Anggrek Ungu, Mawar Krem, Lavender, Eucalyptus) */}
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
                    <GoldenMonogramWreath
                      firstInitial={firstInitial}
                      secondInitial={secondInitial}
                    />

                    <p className="ra-eyebrow">{judulSampul}</p>
                    <h2 className="ra-script ra-couple-headline">
                      {coupleParts.first} <span>&amp;</span> {coupleParts.second}
                    </h2>

                    {/* Ornamen ranting zaitun emas */}
                    <svg viewBox="0 0 180 24" className="ra-olive-divider" aria-hidden="true">
                      <path
                        d="M 14 14 Q 52 10 86 16 M 166 14 Q 128 10 94 16"
                        fill="none"
                        stroke="#B89352"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                      />
                      {[32, 52, 70, 110, 128, 148].map((x, idx) => (
                        <ellipse
                          key={x}
                          cx={x}
                          cy={idx % 2 === 0 ? 10 : 16}
                          rx="6"
                          ry="2.3"
                          transform={`rotate(${x < 90 ? -18 : 18} ${x} ${idx % 2 === 0 ? 10 : 16})`}
                          fill="#C7AE77"
                          opacity="0.78"
                        />
                      ))}
                      <circle cx="90" cy="15" r="2.2" fill="#9E7CB8" />
                    </svg>

                    <p className="ra-date-gold">
                      {hariAcara}, {tanggalAcara}
                    </p>
                    <p className="ra-opening-copy">
                      Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i
                      dalam perayaan pernikahan kami:
                    </p>

                    {/* DUA KOTAK ORNAMEN EMAS (AKAD NIKAH & RESEPSI) */}
                    {showAkadResepsi ? (
                      <div className="ra-ornate-dual">
                        <div className="ra-ornate-box">
                          <h3>Akad Nikah</h3>
                          <p className="ra-ornate-time">{akadJam}</p>
                          <p className="ra-ornate-loc">{akadLokasi}</p>
                        </div>
                        <div className="ra-ornate-box">
                          <h3>Resepsi</h3>
                          <p className="ra-ornate-time">{resepsiJam}</p>
                          <p className="ra-ornate-loc">{resepsiLokasi}</p>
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
                        href={previewMode ? undefined : mapsUrl}
                        target={previewMode ? undefined : "_blank"}
                        rel={previewMode ? undefined : "noopener noreferrer"}
                        onClick={previewMode ? (e) => e.preventDefault() : undefined}
                        className="ra-btn"
                        style={{ width: "100%" }}
                      >
                        Lihat Lokasi di Google Maps
                      </a>
                      <a
                        href={previewMode ? undefined : `/api/calendar/${data?.slug || "royal-amethyst"}`}
                        onClick={previewMode ? (e) => e.preventDefault() : undefined}
                        className="ra-btn ra-btn-ghost"
                        style={{ width: "100%" }}
                      >
                        Simpan ke Kalender
                      </a>
                    </div>

                    {/* GALERI PREWEDDING BESPOKE ROYAL AMETHYST (8 FOTO) */}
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

                    {/* DRESSCODE */}
                    {showDresscode ? (
                      <div className="ra-card">
                        <p className="ra-eyebrow">Dresscode Tamu</p>
                        <p style={{ marginTop: 6, fontSize: 14.5, color: "var(--ra-muted)" }}>
                          {dresscodeNote}
                        </p>
                        <div className="ra-swatches" aria-hidden="true">
                          {dresscodeColors.map((hex, idx) => (
                            <span key={`${hex}-${idx}`} style={{ background: hex }} />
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

                    {/* KAMI YANG BERBAHAGIA (Section Keluarga & Doa) */}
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
                        Lanjut ke RSVP &amp; Amplop →
                      </button>
                    </div>
                  </>
                ) : null}

                {/* ==================== SECTION 3: PENUTUP, RSVP & AMPLOP ==================== */}
                {showClosingBody ? (
                  <>
                    <div style={{ paddingTop: 4 }}>
                      <button
                        type="button"
                        className="ra-btn ra-btn-ghost"
                        style={{ minHeight: 38, fontSize: 15, padding: "0 18px" }}
                        onClick={() => goToSection(2)}
                      >
                        ← Kembali ke Detail Acara
                      </button>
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
                        marginTop: 22,
                        fontStyle: "italic",
                        fontSize: 16,
                        color: "var(--ra-muted)",
                        padding: "0 8px",
                      }}
                    >
                      ” {ayat} ”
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
                              {copied ? "Nomor Tersalin ✓" : "Salin Nomor Rekening"}
                            </button>
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    <footer style={{ marginTop: 26, fontSize: 14.5, color: "var(--ra-muted)" }}>
                      {footerText}
                      <div
                        className="ra-script"
                        style={{ marginTop: 8, fontSize: 30, color: "var(--ra-amethyst)" }}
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
      </main>
    </div>
  );
}
