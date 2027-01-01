"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { FallingCornflowerPetals } from "@/themes/shared/FallingCornflowerPetals";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, ThemeProps } from "@/themes/types";
import { CornflowerGatefoldOverlay } from "./CornflowerGatefoldOverlay";
import {
  BrassKeyIconSvg,
  CornflowerAkadIconSvg,
  CornflowerResepsiIconSvg,
  MusicBoxKeyDividerSvg,
  TwinSwanVellumMotifSvg,
  TwinSwanWaxSealSvg,
} from "./CornflowerOrnamentsSvg";
import "./cornflower-childhood.css";

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DAY_NAMES_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const DEFAULT_TIMELINE = [
  {
    time: "Masa Kecil",
    title: "Dua Pondok, Satu Kenangan",
    desc: "Tumbuh dengan tawa sederhana di bawah langit biru muda dan padang bunga liar — tanpa tahu bahwa takdir kelak mempertemukan dua jalan kecil ini.",
    img: "/images/cornflower-childhood/cc-diorama-lake.jpg",
  },
  {
    time: "2022",
    title: "Bertemu Kembali",
    desc: "Sebuah percakapan hangat menghidupkan kembali rasa akrab yang tak pernah pudar, mengalir tenang seperti danau pagi.",
    img: "/images/cornflower-childhood/cc-lakeside-meadow.jpg",
  },
  {
    time: "2025",
    title: "Khitbah & Restu Keluarga",
    desc: "Di hadapan kedua orang tua dan keluarga tercinta, kami mengikat janji dengan doa tulus untuk melangkah menuju rumah tangga sakinah.",
    img: "/images/cornflower-childhood/cc-keepsake-flatlay.jpg",
  },
  {
    time: "2026",
    title: "Hari Bahagia Kami",
    desc: "Dengan memohon rahmat dan ridho Allah SWT, dua kenangan masa kecil kini berlabuh menjadi satu cerita selamanya.",
    img: "/images/cornflower-childhood/cc-diorama-lake.jpg",
  },
];

const DEFAULT_ACCOUNTS: AccountItem[] = [
  {
    id: "bca",
    type: "bank",
    label: "Bank Central Asia (BCA)",
    no: "1234 5678 90",
    name: "Raka Pratama",
  },
  {
    id: "mandiri",
    type: "bank",
    label: "Bank Mandiri",
    no: "0987 6543 21",
    name: "Nadia Putri",
  },
];

const DEFAULT_GALLERY = [
  {
    url: "/images/cornflower-childhood/cc-diorama-lake.jpg",
    caption: "Diorama Dua Pondok Masa Kecil & Sepasang Angsa di Danau",
  },
  {
    url: "/images/cornflower-childhood/cc-lakeside-meadow.jpg",
    caption: "Teras Batu Kapur & Padang Bunga Cornflower–Buttercup",
  },
  {
    url: "/images/cornflower-childhood/cc-childhood-groom.jpg",
    caption: "Potret Kenangan Masa Kecil Mempelai Pria",
  },
  {
    url: "/images/cornflower-childhood/cc-childhood-bride.jpg",
    caption: "Potret Kenangan Masa Kecil Mempelai Wanita",
  },
  {
    url: "/images/cornflower-childhood/cc-keepsake-flatlay.jpg",
    caption: "Amplop Liner Danau, Keepsake Pass & Kunci Kotak Musik",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#6F95BF", "#F5E3A8", "#FBF8F1", "#A68A54"];

type WishItem = {
  id: string;
  nama: string;
  hadir: "Hadir" | "Berhalangan";
  ucapan: string;
};

const DEMO_INITIAL_WISHES: WishItem[] = [
  {
    id: "demo-1",
    nama: "Dimas & Laras",
    hadir: "Hadir",
    ucapan:
      "MasyaAllah, lucu dan hangat sekali konsep masa kecilnya! Semoga menjadi keluarga sakinah, mawaddah, warahmah selamanya.",
  },
  {
    id: "demo-2",
    nama: "Ibu Santi (Tante)",
    hadir: "Hadir",
    ucapan:
      "Teringat waktu kalian masih kecil dulu, kini sudah siap membina rumah tangga. Doa terbaik menyertai langkah kalian berdua.",
  },
];

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T09:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-12-12T09:00:00+07:00");
}

function formatEventTime(raw?: string, fallback = "Pukul 09.00 WIB"): string {
  const clean = (raw || "").trim();
  if (!clean) return fallback;
  const hhmm = clean.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (hhmm) {
    return `Pukul ${hhmm[1].padStart(2, "0")}.${hhmm[2]} WIB`;
  }
  return clean;
}

function splitCoupleName(raw?: string): { first: string; second: string } {
  const text = (raw || "Raka & Nadia").trim();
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
  return { first: text || "Raka", second: "Nadia" };
}

function formatGoogleCalendarUrl(title: string, dateObj: Date, location: string, details: string) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const y = dateObj.getFullYear();
  const m = pad(dateObj.getMonth() + 1);
  const d = pad(dateObj.getDate());
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${y}${m}${d}T090000/${y}${m}${d}T140000`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function CornflowerChildhoodTheme({
  data,
  guest,
  previewMode = false,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps) {
  const searchParams = useSearchParams();
  const dj = data?.data_json ?? {};

  const queryGuest = searchParams?.get("to") || searchParams?.get("guest") || "";
  const guestName = (guest || queryGuest || "Bpk. & Ibu Tamu Undangan").trim();

  // Couple & Parents Metadata
  const coupleRaw = (data?.nama_anak || "Raka & Nadia").trim();
  const { first: groomShort, second: brideShort } = useMemo(
    () => splitCoupleName(coupleRaw),
    [coupleRaw]
  );
  const coupleDisplay = `${groomShort} & ${brideShort}`;

  const rawHosts = data?.orang_berbahagia;
  const hosts = useMemo(() => {
    if (Array.isArray(rawHosts) && rawHosts.length > 0) {
      return rawHosts;
    }
    return [
      { nama: "Bpk. Hendra & Ibu Ratna", keterangan: "Orang Tua Mempelai Pria\n(Bandung)" },
      { nama: "Bpk. Suryadi & Ibu Lestari", keterangan: "Orang Tua Mempelai Wanita\n(Cirebon)" },
    ];
  }, [rawHosts]);

  const groomParents = hosts[0]?.nama || "Bpk. Hendra & Ibu Ratna";
  const brideParents = hosts[1]?.nama || "Bpk. Suryadi & Ibu Lestari";

  // Childhood Cover Photos (buyer customizable via data_json or default vintage childhood portraits)
  const groomChildhoodPhoto =
    (typeof dj.foto_kecil_pria === "string" && dj.foto_kecil_pria.trim()) ||
    "/images/cornflower-childhood/cc-childhood-groom.jpg";
  const brideChildhoodPhoto =
    (typeof dj.foto_kecil_wanita === "string" && dj.foto_kecil_wanita.trim()) ||
    "/images/cornflower-childhood/cc-childhood-bride.jpg";

  // Couple Main Profile Photos (falls back gracefully to childhood keepsake portraits)
  const groomProfilePhoto =
    (typeof dj.foto_mempelai_pria === "string" && dj.foto_mempelai_pria.trim()) ||
    groomChildhoodPhoto;
  const brideProfilePhoto =
    (typeof dj.foto_mempelai_wanita === "string" && dj.foto_mempelai_wanita.trim()) ||
    brideChildhoodPhoto;

  // Date & Schedule
  const eventDateObj = useMemo(() => parseEventDateObj(data?.tanggal), [data?.tanggal]);
  const eventTargetMs = eventDateObj.getTime();
  const formattedDay = DAY_NAMES_ID[eventDateObj.getDay()] || "Sabtu";
  const formattedDate = `${eventDateObj.getDate()} ${
    MONTH_NAMES_ID[eventDateObj.getMonth()]
  } ${eventDateObj.getFullYear()}`;
  const dateFullLabel =
    (typeof dj.tanggal_sampul === "string" && dj.tanggal_sampul.trim()) ||
    `${formattedDay}, ${formattedDate}`;

  const judulSampul =
    (typeof dj.judul_sampul === "string" && dj.judul_sampul.trim()) || "THE WEDDING OF";
  const lokasiUtama =
    (data?.lokasi || "Gedung Graha Kencana, Jl. Soekarno Hatta No. 18, Bandung").trim();
  const mapsUrl = (data?.maps_url || "https://maps.google.com/?q=Bandung").trim();
  const akadJam = formatEventTime(dj.akad_jam || data?.jam, "Pukul 09.00 – 10.30 WIB");
  const akadLokasi = (dj.akad_lokasi || lokasiUtama).trim();
  const resepsiJam = formatEventTime(dj.resepsi_jam, "Pukul 11.00 – 14.00 WIB");
  const resepsiLokasi = (dj.resepsi_lokasi || lokasiUtama).trim();
  const ayatText =
    (data?.ayat ||
      "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.").trim();
  const footerText =
    (typeof dj.footer_text === "string" && dj.footer_text.trim()) ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.";

  // Timeline
  const timelineItems = useMemo(() => {
    if (Array.isArray(dj.timeline) && dj.timeline.length > 0) {
      return dj.timeline.map((item, idx) => ({
        time: item.time,
        title: item.title,
        desc: item.desc,
        img: DEFAULT_TIMELINE[idx % DEFAULT_TIMELINE.length].img,
      }));
    }
    return DEFAULT_TIMELINE;
  }, [dj.timeline]);

  // Gallery
  const galleryItems = useMemo(() => {
    const custom = Array.isArray(dj.gallery)
      ? dj.gallery
          .filter((g) => g && typeof g.url === "string" && g.url.trim())
          .map((g) => ({ url: g.url!.trim(), caption: g.caption || "" }))
      : [];
    if (custom.length > 0) return custom;
    return DEFAULT_GALLERY;
  }, [dj.gallery]);

  // Turut Mengundang (placed at the VERY TOP of Section 2!)
  const rawTurut = data?.turut_mengundang;
  const turutMengundang = useMemo(() => {
    if (Array.isArray(rawTurut) && rawTurut.length > 0) {
      return rawTurut.filter((s) => typeof s === "string" && s.trim());
    }
    return ["Keluarga Besar Bani Hendra", "Keluarga Besar Bani Suryadi"];
  }, [rawTurut]);

  // Rekening / Amplop Digital
  const rawAccounts = data?.rekening;
  const accounts = useMemo(() => {
    if (Array.isArray(rawAccounts) && rawAccounts.length > 0) {
      return rawAccounts;
    }
    return DEFAULT_ACCOUNTS;
  }, [rawAccounts]);

  // Dresscode
  const dresscodeSwatches = useMemo(() => {
    const resolved = resolveDresscodeColors(dj.dresscode_colors);
    return resolved.length > 0 ? resolved : DEFAULT_DRESSCODE_SWATCHES;
  }, [dj.dresscode_colors]);
  const dresscodeNote =
    (typeof dj.dresscode_note === "string" && dj.dresscode_note.trim()) ||
    "Nuansa Cornflower Blue, Buttercup Cream, Ivory, atau Pastel Lembut.";

  // Gatefold Opening & 2-Section State
  const [isOpen, setIsOpen] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [openingActive, setOpeningActive] = useState(false);
  const [activeSection, setActiveSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const mainRef = useRef<HTMLElement | null>(null);

  const effectiveShowCover = previewMode ? (previewSection ?? 1) === 1 : !isOpen;
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : activeSection;

  const handleOpenGatefold = () => {
    if (openingActive) return;
    setOpeningActive(true);
  };

  const handleDoorsPeak = useCallback(() => {
    setIsOpen(true);
    setActiveSection(2);
    if (previewMode) {
      onPreviewSectionChange?.(2);
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [previewMode, onPreviewSectionChange]);

  const handleDoorsComplete = useCallback(() => {
    setOpeningActive(false);
  }, []);

  const handleGoSection = (nextSec: 2 | 3) => {
    if (previewMode && onPreviewSectionChange) {
      onPreviewSectionChange(nextSec);
    } else {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      }
      setActiveSection(nextSec);
    }
  };

  // Live Countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      setCountdown({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const timer = window.setInterval(calc, 1000);
    return () => window.clearInterval(timer);
  }, [eventTargetMs]);

  // Lightbox
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight") {
        setLightboxIdx((p) => (p === null ? null : (p + 1) % galleryItems.length));
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((p) =>
          p === null ? null : (p - 1 + galleryItems.length) % galleryItems.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, galleryItems.length]);

  // Copy Bank Account
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const handleCopyAccount = async (id: string, no: string) => {
    try {
      await navigator.clipboard.writeText(no.replace(/\s+/g, ""));
    } catch {
      // Ignore clipboard permission errors
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
  };

  // RSVP & Wishes (Strictly 2 Actions: "Hadir" & "Tidak Hadir")
  const [rsvpNama, setRsvpNama] = useState(
    guestName !== "Bpk. & Ibu Tamu Undangan" ? guestName : ""
  );
  const [rsvpStatus, setRsvpStatus] = useState<"hadir" | "tidak">("hadir");
  const [rsvpUcapan, setRsvpUcapan] = useState("");
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [wishes, setWishes] = useState<WishItem[]>(
    previewMode || !data?.slug ? DEMO_INITIAL_WISHES : []
  );

  const hadirCount = useMemo(
    () => wishes.filter((w) => w.hadir === "Hadir").length,
    [wishes]
  );
  const absentCount = useMemo(
    () => wishes.filter((w) => w.hadir === "Berhalangan").length,
    [wishes]
  );

  const handleRsvpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRsvpError(null);
    setRsvpSuccess(null);

    const nama = rsvpNama.trim();
    const ucapan = rsvpUcapan.trim();
    if (!nama) {
      setRsvpError("Mohon tuliskan nama Bapak/Ibu/Saudara/i terlebih dahulu.");
      return;
    }

    const hadirValue: "Hadir" | "Berhalangan" =
      rsvpStatus === "hadir" ? "Hadir" : "Berhalangan";

    if (previewMode || !data?.slug) {
      setWishes((prev) => [
        {
          id: `local-${Date.now()}`,
          nama,
          hadir: hadirValue,
          ucapan: ucapan || (hadirValue === "Hadir" ? "Siap hadir dan mendoakan kedua mempelai." : "Mohon maaf belum dapat hadir, semoga berbahagia selalu."),
        },
        ...prev,
      ]);
      setRsvpSuccess(`Terima kasih, ${nama}. Konfirmasi kehadiran Anda tercatat (mode pratinjau).`);
      setRsvpUcapan("");
      return;
    }

    setRsvpLoading(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          nama,
          hadir: hadirValue,
          ucapan,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || "Gagal mengirim konfirmasi.");
      }
      setWishes((prev) => [
        {
          id: `sent-${Date.now()}`,
          nama,
          hadir: hadirValue,
          ucapan: ucapan || (hadirValue === "Hadir" ? "Siap hadir — doa terbaik untuk kedua mempelai." : "Doa terbaik untuk kedua mempelai."),
        },
        ...prev,
      ]);
      setRsvpSuccess(`Terima kasih, ${nama}. Konfirmasi kehadiran & doa restu Anda telah diterima.`);
      setRsvpUcapan("");
    } catch (err) {
      setRsvpError(
        err instanceof Error ? err.message : "Terjadi kendala saat mengirim konfirmasi."
      );
    } finally {
      setRsvpLoading(false);
    }
  };

  // Music Player
  const musicSrc =
    !dj.musik_disabled && typeof dj.musik_url === "string" && dj.musik_url.trim()
      ? dj.musik_url.trim()
      : "";

  const calendarUrl = useMemo(
    () =>
      formatGoogleCalendarUrl(
        `Pernikahan ${coupleDisplay}`,
        eventDateObj,
        lokasiUtama,
        `Undangan Pernikahan ${coupleDisplay} — ${dateFullLabel}`
      ),
    [coupleDisplay, eventDateObj, lokasiUtama, dateFullLabel]
  );

  return (
    <div
      className={[
        "cc-theme-root",
        previewMode ? "is-preview-contained" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="cc-desktop-backdrop" aria-hidden="true" />

      <div className="cc-stage-shell">
        <FallingCornflowerPetals contained={previewMode} />

        {/* 4-Stage Gatefold & 3D Diorama Opening Sequence */}
        <CornflowerGatefoldOverlay
          active={openingActive}
          contained={previewMode}
          dioramaSrc="/images/cornflower-childhood/cc-diorama-lake.jpg"
          groomChildhoodSrc={groomChildhoodPhoto}
          brideChildhoodSrc={brideChildhoodPhoto}
          coupleDisplay={coupleDisplay}
          dateLabel={dateFullLabel}
          onDoorsPeak={handleDoorsPeak}
          onComplete={handleDoorsComplete}
        />

        {/* ================================================================
            COVER SCREEN — 3-PANEL OPEN GATEFOLD SHADOW-BOX & TWIN LOCKETS
           ================================================================ */}
        {effectiveShowCover ? (
          <section className="cc-cover" aria-label="Sampul Undangan">
            <div className="cc-cover-glow" aria-hidden="true" />

            <div className="cc-cover-stage">
              {/* Floating Buttercup Silk Bow & Twin-Swan Silver-Blue Wax Seal Crown */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cornflower-childhood/cc-keepsake-crown.png"
                alt=""
                aria-hidden="true"
                className="cc-cover-crown"
              />

              {/* 3-Panel Open Gatefold Folio */}
              <div className="cc-gatefold-folio">
                {/* Left Deckle-Edge Gatefold Wing */}
                <div className="cc-folio-wing cc-folio-wing-left" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/cornflower-childhood/cc-gatefold-left.png" alt="" />
                </div>

                {/* Center Recessed 3D Diorama + Twin Childhood Lockets + Plinth */}
                <div className="cc-folio-center">
                  {/* Recessed 3D Shadow-Box Diorama Window (Full Vivid Color) */}
                  <div className="cc-cover-diorama-box">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/cornflower-childhood/cc-diorama-lake.jpg"
                      alt="Diorama dua pondok masa kecil dan sepasang angsa di danau"
                      className="cc-cover-diorama-img"
                    />
                    <div className="cc-cover-diorama-vignette" aria-hidden="true" />
                  </div>

                  {/* Hero Centerpiece: Twin Side-by-Side Childhood Portraits overlapping diorama */}
                  <div className="cc-childhood-duo" aria-label="Foto masa kecil kedua mempelai">
                    <figure className="cc-portrait-locket is-groom">
                      <div className="cc-portrait-locket-inner">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={groomChildhoodPhoto} alt={`Masa kecil ${groomShort}`} />
                      </div>
                      <figcaption className="cc-portrait-caption">{groomShort}</figcaption>
                    </figure>

                    <span className="cc-portrait-connector" aria-hidden="true">
                      <TwinSwanWaxSealSvg size={28} />
                    </span>

                    <figure className="cc-portrait-locket is-bride">
                      <div className="cc-portrait-locket-inner">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={brideChildhoodPhoto} alt={`Masa kecil ${brideShort}`} />
                      </div>
                      <figcaption className="cc-portrait-caption">{brideShort}</figcaption>
                    </figure>
                  </div>

                  <p className="cc-cover-eyebrow">{judulSampul}</p>
                  <h1 className="cc-cover-couple">
                    {groomShort} <span className="cc-cover-amp">&amp;</span> {brideShort}
                  </h1>
                  <p className="cc-cover-tagline">
                    Dari kenangan masa kecil menuju janji selamanya
                  </p>
                  <p className="cc-cover-date">{dateFullLabel}</p>

                  {/* Cornflower Leather-Stitched Keepsake Pass Guest Tag */}
                  <div className="cc-keepsake-pass">
                    <span className="cc-keepsake-pass-kicker">KEEPSAKE PASS</span>
                    <span className="cc-keepsake-pass-to">Kepada Yth. Bapak/Ibu/Saudara/i</span>
                    <strong className="cc-keepsake-pass-guest">{guestName}</strong>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenGatefold}
                    className="cc-open-btn"
                  >
                    <BrassKeyIconSvg size={16} />
                    <span>Buka Undangan</span>
                  </button>
                </div>

                {/* Right Deckle-Edge Gatefold Wing */}
                <div className="cc-folio-wing cc-folio-wing-right" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/cornflower-childhood/cc-gatefold-right.png" alt="" />
                </div>
              </div>
            </div>
          </section>
        ) : (
          /* ================================================================
             OPEN INVITATION BODY — SECTION 1 & SECTION 2
             ================================================================ */
          <main ref={mainRef} className="cc-main-body">
            {effectiveSection === 2 ? (
              <>
                {/* SECTION 1 — HERO DIORAMA & COUNTDOWN */}
                <section className="cc-hero">
                  <div className="cc-hero-diorama-frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/cornflower-childhood/cc-diorama-lake.jpg"
                      alt="Diorama dua pondok masa kecil dan sepasang angsa di danau"
                      className="cc-hero-diorama-img"
                    />
                    <div className="cc-hero-diorama-scrim" aria-hidden="true" />
                    <span className="cc-hero-diorama-caption">
                      CHILDHOOD MEMORIES · FOREVER KEEPSAKE
                    </span>
                  </div>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/cornflower-childhood/cc-keepsake-crown.png"
                    alt=""
                    aria-hidden="true"
                    className="cc-hero-crown-mini"
                  />

                  <p className="cc-hero-eyebrow">{judulSampul}</p>
                  <h1 className="cc-hero-couple">{coupleDisplay}</h1>
                  <p className="cc-hero-date">{dateFullLabel}</p>

                  <div className="cc-countdown-grid" aria-label="Hitung mundur hari pernikahan">
                    <div className="cc-count-box">
                      <span className="cc-count-num">{countdown.days}</span>
                      <span className="cc-count-lbl">Hari</span>
                    </div>
                    <div className="cc-count-box">
                      <span className="cc-count-num">{countdown.hours}</span>
                      <span className="cc-count-lbl">Jam</span>
                    </div>
                    <div className="cc-count-box">
                      <span className="cc-count-num">{countdown.minutes}</span>
                      <span className="cc-count-lbl">Menit</span>
                    </div>
                    <div className="cc-count-box">
                      <span className="cc-count-num">{countdown.seconds}</span>
                      <span className="cc-count-lbl">Detik</span>
                    </div>
                  </div>

                  <a
                    href={calendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cc-calendar-btn"
                  >
                    Simpan ke Google Calendar
                  </a>
                </section>

                {/* AYAT SUCI */}
                <section className="cc-band">
                  <div className="cc-verse-card">
                    <TwinSwanVellumMotifSvg size={64} />
                    <p className="cc-verse-text">&ldquo;{ayatText}&rdquo;</p>
                    <p className="cc-verse-ref">QS. AR-RUM : 21</p>
                  </div>
                </section>

                {/* PROFIL MEMPELAI */}
                <section className="cc-band">
                  <div className="cc-section-head">
                    <span className="cc-section-eyebrow">MEMPELAI</span>
                    <h2 className="cc-section-title">Dua Hati yang Bertumbuh</h2>
                    <p className="cc-section-sub">
                      Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan
                      pernikahan putra-putri kami:
                    </p>
                  </div>

                  <div className="cc-couple-grid">
                    <article className="cc-person-card is-groom">
                      <div className="cc-person-photo-wrap">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={groomProfilePhoto}
                          alt={groomShort}
                          className="cc-person-photo"
                        />
                        {groomProfilePhoto !== groomChildhoodPhoto ? (
                          <div className="cc-person-child-thumb" title="Foto masa kecil">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={groomChildhoodPhoto} alt="" />
                          </div>
                        ) : null}
                      </div>
                      <span className="cc-person-role">Mempelai Pria</span>
                      <h3 className="cc-person-name">{groomShort}</h3>
                      <p className="cc-person-parents">Putra tercinta dari {groomParents}</p>
                    </article>

                    <div className="cc-couple-amp" aria-hidden="true">
                      <span className="cc-couple-amp-line" />
                      <span className="cc-couple-amp-mark">&amp;</span>
                      <span className="cc-couple-amp-line" />
                    </div>

                    <article className="cc-person-card is-bride">
                      <div className="cc-person-photo-wrap">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={brideProfilePhoto}
                          alt={brideShort}
                          className="cc-person-photo"
                        />
                        {brideProfilePhoto !== brideChildhoodPhoto ? (
                          <div className="cc-person-child-thumb" title="Foto masa kecil">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={brideChildhoodPhoto} alt="" />
                          </div>
                        ) : null}
                      </div>
                      <span className="cc-person-role">Mempelai Wanita</span>
                      <h3 className="cc-person-name">{brideShort}</h3>
                      <p className="cc-person-parents">Putri tercinta dari {brideParents}</p>
                    </article>
                  </div>
                </section>

                <MusicBoxKeyDividerSvg />

                {/* JEJAK NOSTALGIA / KISAH CINTA */}
                <section className="cc-band">
                  <div className="cc-section-head">
                    <span className="cc-section-eyebrow">ALBUM KENANGAN</span>
                    <h2 className="cc-section-title">Jejak Masa Kecil ke Pelaminan</h2>
                  </div>

                  <div className="cc-timeline-list">
                    {timelineItems.map((item, idx) => (
                      <article key={`${item.time}-${idx}`} className="cc-timeline-card">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.img} alt={item.title} className="cc-timeline-img" />
                        <div className="cc-timeline-body">
                          <span className="cc-timeline-year">{item.time}</span>
                          <h3 className="cc-timeline-title">{item.title}</h3>
                          <p className="cc-timeline-desc">{item.desc}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                {/* RANGKAIAN ACARA & DRESSCODE */}
                <section className="cc-band cc-band-meadow">
                  <div className="cc-section-head">
                    <span className="cc-section-eyebrow">RANGKAIAN ACARA</span>
                    <h2 className="cc-section-title">Waktu &amp; Lokasi Bahagia</h2>
                  </div>

                  <div className="cc-events-grid">
                    <article className="cc-event-card is-akad">
                      <span className="cc-event-icon">
                        <CornflowerAkadIconSvg size={28} />
                      </span>
                      <h3 className="cc-event-title">Akad Nikah</h3>
                      <p className="cc-event-date">{dateFullLabel}</p>
                      <p className="cc-event-time">{akadJam}</p>
                      <p className="cc-event-loc">{akadLokasi}</p>
                      <div className="cc-event-actions">
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cc-map-btn"
                        >
                          Buka Petunjuk Lokasi
                        </a>
                      </div>
                    </article>

                    <article className="cc-event-card is-resepsi">
                      <span className="cc-event-icon">
                        <CornflowerResepsiIconSvg size={28} />
                      </span>
                      <h3 className="cc-event-title">Resepsi Pernikahan</h3>
                      <p className="cc-event-date">{dateFullLabel}</p>
                      <p className="cc-event-time">{resepsiJam}</p>
                      <p className="cc-event-loc">{resepsiLokasi}</p>
                      {data?.hiburan ? (
                        <p className="cc-event-loc" style={{ marginTop: 6 }}>
                          Hiburan: <strong>{data.hiburan}</strong>
                        </p>
                      ) : null}
                      <div className="cc-event-actions">
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cc-map-btn"
                        >
                          Lihat di Google Maps
                        </a>
                      </div>
                    </article>
                  </div>

                  <div className="cc-dresscode-box">
                    <p className="cc-dresscode-label">Palet Busana Tamu (Dresscode)</p>
                    <div className="cc-swatches">
                      {dresscodeSwatches.map((hex) => (
                        <span
                          key={hex}
                          className="cc-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="cc-dresscode-note">{dresscodeNote}</p>
                  </div>
                </section>

                {/* GALERI KENANGAN */}
                <section className="cc-band">
                  <div className="cc-section-head">
                    <span className="cc-section-eyebrow">GALERI FOTO</span>
                    <h2 className="cc-section-title">Potret Kenangan</h2>
                  </div>

                  <div className="cc-gallery-grid">
                    {galleryItems.map((img, idx) => (
                      <button
                        key={`${img.url}-${idx}`}
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        className="cc-gallery-item"
                        aria-label={img.caption || `Buka foto ${idx + 1}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img.url} alt={img.caption || `Galeri ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
                </section>

                <div className="cc-next-section-wrap">
                  <button
                    type="button"
                    onClick={() => handleGoSection(3)}
                    className="cc-next-btn"
                  >
                    <span>Lanjut ke Amplop &amp; Ucapan</span>
                  </button>
                </div>
              </>
            ) : (
              /* ================================================================
                 SECTION 2 — STRICT WEDDING ORDER:
                 1. Turut Mengundang (TOP!)
                 2. Doa Restu & Kehadiran (RSVP — Strictly 2 options: Hadir / Tidak Hadir)
                 3. Amplop Digital
                 4. Ucapan & Doa Tamu
                 5. Kami yang Berbahagia
                 6. Desain Penutup Akhir
                 ================================================================ */
              <>
                <div className="cc-band cc-band-flatlay">
                  {/* 1. TURUT MENGUNDANG (PALING ATAS SECTION 2) */}
                  {turutMengundang.length > 0 ? (
                    <section style={{ marginBottom: 24 }}>
                      <div className="cc-surface-card">
                        <div className="cc-section-head" style={{ marginBottom: 14 }}>
                          <span className="cc-section-eyebrow">TAMU KEHORMATAN</span>
                          <h2 className="cc-section-title">Turut Mengundang</h2>
                        </div>
                        <ul className="cc-turut-list">
                          {turutMengundang.map((item, idx) => (
                            <li key={`${item}-${idx}`} className="cc-turut-item">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </section>
                  ) : null}

                  {/* 2. DOA RESTU & KEHADIRAN (RSVP — 2 AKSI SAJA: HADIR & TIDAK HADIR) */}
                  <section style={{ marginBottom: 24 }}>
                    <div className="cc-surface-card">
                      <div className="cc-section-head" style={{ marginBottom: 14 }}>
                        <span className="cc-section-eyebrow">DOA RESTU &amp; KEHADIRAN</span>
                        <h2 className="cc-section-title">Konfirmasi Kehadiran</h2>
                        <p className="cc-section-sub">
                          Kehadiran dan doa restu Bapak/Ibu/Saudara/i merupakan kado terindah bagi
                          kami.
                        </p>
                      </div>

                      <div className="cc-rsvp-stats">
                        <div className="cc-rsvp-stat">
                          <strong>{hadirCount}</strong>
                          <span>Hadir</span>
                        </div>
                        <div className="cc-rsvp-stat">
                          <strong>{absentCount}</strong>
                          <span>Tidak Hadir</span>
                        </div>
                      </div>

                      <form onSubmit={handleRsvpSubmit} className="cc-form">
                        <div>
                          <label htmlFor="cc-rsvp-name" className="cc-field-label">
                            Nama Tamu
                          </label>
                          <input
                            id="cc-rsvp-name"
                            type="text"
                            value={rsvpNama}
                            onChange={(e) => setRsvpNama(e.target.value)}
                            placeholder="Tuliskan nama Anda"
                            className="cc-input"
                          />
                        </div>

                        <div>
                          <span className="cc-field-label">Konfirmasi Kehadiran</span>
                          <div className="cc-attendance-pair" role="radiogroup" aria-label="Status kehadiran">
                            <button
                              type="button"
                              role="radio"
                              aria-checked={rsvpStatus === "hadir"}
                              onClick={() => setRsvpStatus("hadir")}
                              className={`cc-att-btn ${rsvpStatus === "hadir" ? "is-active" : ""}`}
                            >
                              Hadir
                            </button>
                            <button
                              type="button"
                              role="radio"
                              aria-checked={rsvpStatus === "tidak"}
                              onClick={() => setRsvpStatus("tidak")}
                              className={`cc-att-btn is-decline ${
                                rsvpStatus === "tidak" ? "is-active" : ""
                              }`}
                            >
                              Tidak Hadir
                            </button>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="cc-rsvp-msg" className="cc-field-label">
                            Ucapan &amp; Doa Restu
                          </label>
                          <textarea
                            id="cc-rsvp-msg"
                            value={rsvpUcapan}
                            onChange={(e) => setRsvpUcapan(e.target.value)}
                            placeholder="Tuliskan doa terbaik untuk kedua mempelai..."
                            className="cc-textarea"
                          />
                        </div>

                        {rsvpError ? (
                          <p className="cc-feedback is-err">{rsvpError}</p>
                        ) : null}
                        {rsvpSuccess ? (
                          <p className="cc-feedback is-ok">{rsvpSuccess}</p>
                        ) : null}

                        <button
                          type="submit"
                          disabled={rsvpLoading}
                          className="cc-submit-btn"
                        >
                          {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi & Ucapan"}
                        </button>
                      </form>
                    </div>
                  </section>

                  {/* 3. AMPLOP DIGITAL */}
                  <section style={{ marginBottom: 24 }}>
                    <div className="cc-surface-card">
                      <div className="cc-section-head" style={{ marginBottom: 14 }}>
                        <span className="cc-section-eyebrow">TANDA KASIH</span>
                        <h2 className="cc-section-title">Amplop Digital</h2>
                        <p className="cc-section-sub">
                          Doa restu Anda sangat berarti. Apabila berkenan memberikan tanda kasih,
                          dapat disalurkan melalui rekening berikut:
                        </p>
                      </div>

                      <div className="cc-gift-list">
                        {accounts.map((acc, idx) => {
                          const accKey = acc.id || `${acc.label}-${idx}`;
                          const isCopied = copiedId === accKey;
                          return (
                            <div key={accKey} className="cc-gift-card">
                              <p className="cc-gift-bank">{acc.label}</p>
                              <p className="cc-gift-no">{acc.no}</p>
                              <p className="cc-gift-name">a.n. {acc.name}</p>
                              <button
                                type="button"
                                onClick={() => handleCopyAccount(accKey, acc.no)}
                                className={`cc-copy-btn ${isCopied ? "is-copied" : ""}`}
                              >
                                {isCopied ? "Tersalin" : "Salin Nomor Rekening"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </section>

                  {/* 4. UCAPAN & DOA TAMU */}
                  <section style={{ marginBottom: 24 }}>
                    <div className="cc-surface-card">
                      <div className="cc-section-head" style={{ marginBottom: 14 }}>
                        <span className="cc-section-eyebrow">BUKU TAMU</span>
                        <h2 className="cc-section-title">Ucapan &amp; Doa</h2>
                      </div>

                      {wishes.length === 0 ? (
                        <p className="cc-section-sub" style={{ textAlign: "center" }}>
                          Belum ada ucapan. Jadilah yang pertama mengirimkan doa restu untuk kedua
                          mempelai.
                        </p>
                      ) : (
                        <div className="cc-wishes-list">
                          {wishes.map((w) => (
                            <article key={w.id} className="cc-wish-item">
                              <div className="cc-wish-top">
                                <span className="cc-wish-name">{w.nama}</span>
                                <span
                                  className={`cc-wish-badge ${
                                    w.hadir === "Hadir" ? "is-hadir" : "is-absent"
                                  }`}
                                >
                                  {w.hadir === "Hadir" ? "Hadir" : "Tidak Hadir"}
                                </span>
                              </div>
                              <p className="cc-wish-msg">{w.ucapan}</p>
                            </article>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>

                  {/* 5. KAMI YANG BERBAHAGIA */}
                  <section>
                    <div className="cc-surface-card">
                      <div className="cc-section-head" style={{ marginBottom: 14 }}>
                        <span className="cc-section-eyebrow">KELUARGA BESAR</span>
                        <h2 className="cc-section-title">
                          {(typeof dj.sekeluarga === "string" && dj.sekeluarga.trim()) ||
                            "Kami yang Berbahagia"}
                        </h2>
                      </div>
                      <div className="cc-hosts-grid">
                        {hosts.map((h, idx) => (
                          <div key={`${h.nama}-${idx}`} className="cc-host-card">
                            <p className="cc-host-name">{h.nama}</p>
                            {h.keterangan ? (
                              <p className="cc-host-note">{h.keterangan}</p>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>
                </div>

                {/* 6. DESAIN PENUTUP AKHIR */}
                <footer className="cc-closing">
                  <div className="cc-closing-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/cornflower-childhood/cc-keepsake-crown.png"
                      alt=""
                      aria-hidden="true"
                      className="cc-closing-crown"
                    />
                    <TwinSwanVellumMotifSvg size={60} />
                    <p className="cc-closing-note">{footerText}</p>
                    <p className="cc-closing-couple">{coupleDisplay}</p>
                    <p className="cc-closing-sub">CORNFLOWER CHILDHOOD · {dateFullLabel}</p>
                  </div>
                </footer>
              </>
            )}

            {/* Floating Bottom 2-Section Switcher */}
            <nav className="cc-bottom-nav" aria-label="Navigasi bagian undangan">
              <button
                type="button"
                onClick={() => handleGoSection(2)}
                className={`cc-nav-pill ${effectiveSection === 2 ? "is-active" : ""}`}
              >
                Kisah &amp; Acara
              </button>
              <button
                type="button"
                onClick={() => handleGoSection(3)}
                className={`cc-nav-pill ${effectiveSection === 3 ? "is-active" : ""}`}
              >
                Amplop &amp; Ucapan
              </button>
            </nav>
          </main>
        )}

        {/* Lightbox Modal */}
        {lightboxIdx !== null && galleryItems[lightboxIdx] ? (
          <div
            className="cc-lightbox"
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="cc-lightbox-close"
              aria-label="Tutup galeri"
            >
              ×
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={galleryItems[lightboxIdx].url}
              alt={galleryItems[lightboxIdx].caption || "Foto galeri"}
              className="cc-lightbox-img"
              onClick={(e) => e.stopPropagation()}
            />
            {galleryItems[lightboxIdx].caption ? (
              <p className="cc-lightbox-caption">{galleryItems[lightboxIdx].caption}</p>
            ) : null}
          </div>
        ) : null}

        {/* Audio MusicPlayer (only when opened and src configured) */}
        {!effectiveShowCover && musicSrc ? (
          <MusicPlayer
            src={musicSrc}
            title={dj.musik_judul}
            startTime={dj.musik_start}
            endTime={dj.musik_end}
          />
        ) : null}
      </div>
    </div>
  );
}
