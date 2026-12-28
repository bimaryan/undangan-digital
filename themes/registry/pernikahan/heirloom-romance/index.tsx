"use client";

import React, {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { resolveWeddingCoverPhoto } from "@/themes/shared/WeddingCoverBlank";
import type { CategoryId, ThemeProps } from "@/themes/types";
import {
  FallingHeirloomPetals,
  HeirloomChandelierLampSvg,
  HeirloomEventIconSvg,
  HeirloomLaceDividerSvg,
  HeirloomManorCrestSvg,
  HeirloomWalnutPillarSvg,
  HeirloomWaxSealSvg,
} from "./HeirloomOrnamentsSvg";
import { HeirloomCurtainOverlay } from "./HeirloomCurtainOverlay";
import "./heirloom-romance.css";

const DAY_NAMES_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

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

const DEFAULT_STORY = [
  {
    year: "2022",
    title: "Surat Pertama di Ruang Senja",
    desc: "Sebuah perjumpaan sederhana di bawah cahaya lentera senja membuka percakapan hangat yang tak pernah terasa usai.",
    image: "/images/heirloom-romance/hr-rose-conservatory.jpg",
  },
  {
    year: "2024",
    title: "Ikatan Restu Dua Keluarga",
    desc: "Dengan doa orang tua dan ketulusan hati, kedua keluarga besar merangkai niat suci menuju ikatan pernikahan.",
    image: "/images/heirloom-romance/hr-manor-courtyard.jpg",
  },
  {
    year: "2026",
    title: "Janji Abadi Heirloom Romance",
    desc: "Di hadapan keluarga dan sahabat terkasih, kami melangkah bersama menuju babak kehidupan baru penuh kasih & berkah.",
    image: "/images/heirloom-romance/hr-candlelit-pavilion.jpg",
  },
];

const DEFAULT_ACCOUNTS = [
  {
    id: "bca",
    label: "Bank BCA",
    no: "2810 4920 18",
    name: "Ananda Pratama",
    type: "bank" as const,
  },
  {
    id: "mandiri",
    label: "Bank Mandiri",
    no: "1310 0092 8412 0",
    name: "Amira Larasati",
    type: "bank" as const,
  },
];

const DEFAULT_GALLERY = [
  {
    url: "/images/heirloom-romance/hr-manor-ballroom.jpg",
    caption: "Aula Bercahaya Lilin & Lengkungan Mawar Burgundy",
  },
  {
    url: "/images/heirloom-romance/hr-manor-courtyard.jpg",
    caption: "Halaman Klasik Manor di Senja Keemasan",
  },
  {
    url: "/images/heirloom-romance/hr-rose-conservatory.jpg",
    caption: "Teras Surat Cinta & Pita Beludru Burgundy",
  },
  {
    url: "/images/heirloom-romance/hr-candlelit-pavilion.jpg",
    caption: "Paviliun Lentera Tepi Kolam Senja",
  },
  {
    url: "/images/heirloom-romance/hr-mantle-ledge.jpg",
    caption: "Detail Renda Gading, Mawar & Segel Lilin",
  },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#4B090F", "#6E1119", "#F7EFE3", "#C59F61"];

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
  return { first: text || "Ananda", second: "Amira" };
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

export default function HeirloomRomanceTheme({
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
  const showCountdown = hasFeature("countdown");
  const showMaps = hasFeature("maps");
  const showGaleri = hasFeature("galeri");
  const showAmplop = hasFeature("amplop");
  const showRsvp = hasFeature("rsvp");

  const coupleDisplay = (data?.nama_anak || "Ananda & Amira").trim();
  const coupleParts = splitCoupleName(coupleDisplay);
  const firstInitial = (coupleParts.first.charAt(0) || "A").toUpperCase();
  const secondInitial = (coupleParts.second.charAt(0) || "A").toUpperCase();
  const monogram = `${firstInitial}&${secondInitial}`;

  const eventDate = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDate.getTime();
  const hariAcara = dj.hari_acara || DAY_NAMES_ID[eventDate.getDay()];
  const tanggalAcara =
    dj.tanggal_acara ||
    `${eventDate.getDate()} ${MONTH_NAMES_ID[eventDate.getMonth()]} ${eventDate.getFullYear()}`;
  const fullDateLabel = `${hariAcara}, ${tanggalAcara}`;
  const dateCode = `${String(eventDate.getDate()).padStart(2, "0")} · ${String(
    eventDate.getMonth() + 1
  ).padStart(2, "0")} · ${eventDate.getFullYear()}`;

  const judulSampul = dj.judul_sampul || "THE WEDDING OF";
  const akadJam = formatEventTime(dj.akad_jam || data?.jam, "Pukul 09.00 WIB");
  const akadLokasi =
    dj.akad_lokasi || data?.lokasi || "Heirloom Manor Grand Hall, Bandung";
  const resepsiJam = formatEventTime(dj.resepsi_jam || data?.jam, "Pukul 11.00 WIB");
  const resepsiLokasi =
    dj.resepsi_lokasi || data?.lokasi || "Candlelit Rose Pavilion, Bandung";
  const mapsUrl =
    data?.maps_url || `https://maps.google.com/?q=${encodeURIComponent(akadLokasi)}`;

  const orangBerbahagiaList = Array.isArray(data?.orang_berbahagia)
    ? data.orang_berbahagia.filter((p) => p && (p.nama || p.keterangan))
    : [];
  const groomParents =
    orangBerbahagiaList[0]?.nama
      ? `Putra dari pasangan ${orangBerbahagiaList[0].nama}`
      : data?.nama_orang_tua
        ? `Putra dari ${data.nama_orang_tua}`
        : "Putra pertama dari Bapak Hendra Wijaya & Ibu Ratna";
  const brideParents =
    orangBerbahagiaList[1]?.nama
      ? `Putri dari pasangan ${orangBerbahagiaList[1].nama}`
      : "Putri kedua dari Bapak Suryadi & Ibu Lestari";

  const fotoPria =
    typeof dj.foto_mempelai_pria === "string" && dj.foto_mempelai_pria.trim()
      ? dj.foto_mempelai_pria.trim()
      : "";
  const fotoWanita =
    typeof dj.foto_mempelai_wanita === "string" && dj.foto_mempelai_wanita.trim()
      ? dj.foto_mempelai_wanita.trim()
      : "";

  const turutMengundangList = Array.isArray(data?.turut_mengundang)
    ? data.turut_mengundang.filter(Boolean)
    : [];
  const alamatKeluarga = typeof dj.alamat_keluarga === "string" ? dj.alamat_keluarga.trim() : "";
  const sekeluarga = dj.sekeluarga || "Kami yang Berbahagia";
  const footerText =
    dj.footer_text ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.";

  const dresscodeNote =
    dj.dresscode_note || "Deep Wine Burgundy, Heirloom Ivory Cream & Antique Brass";
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const timelineItems = useMemo(() => {
    if (Array.isArray(dj.timeline) && dj.timeline.length > 0) {
      return dj.timeline.map((t, idx) => ({
        time: t.time || "",
        title: t.title || `Babak ${idx + 1}`,
        desc: t.desc || "",
        image: DEFAULT_STORY[idx % DEFAULT_STORY.length].image,
      }));
    }
    return DEFAULT_STORY.map((s) => ({
      time: s.year,
      title: s.title,
      desc: s.desc,
      image: s.image,
    }));
  }, [dj.timeline]);

  const galleryItems = useMemo(() => {
    const raw = Array.isArray(dj.gallery)
      ? dj.gallery
          .filter((item) => item && typeof item.url === "string" && item.url.trim())
          .map((item) => ({ url: item.url!.trim(), caption: (item.caption || "").trim() }))
      : [];
    const source = raw.length > 0 ? raw : DEFAULT_GALLERY;
    const cap = layoutId === "ringkas" ? Math.min(3, gridSpec.gallerySlotCount || 3) : 6;
    return source.slice(0, Math.max(2, cap));
  }, [dj.gallery, gridSpec.gallerySlotCount, layoutId]);

  const accounts =
    Array.isArray(data?.rekening) && data.rekening.length > 0
      ? data.rekening
      : DEFAULT_ACCOUNTS.map((acc, idx) => ({
          ...acc,
          name: idx === 0 ? coupleParts.first : coupleParts.second || coupleDisplay,
        }));

  const resolvedCoverPhoto = resolveWeddingCoverPhoto({
    data,
    previewMode,
    demoSrc: "",
  });

  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Heirloom Romance";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : undefined;
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : undefined;

  // Interactive Stage & Section State
  const [isOpen, setIsOpen] = useState<boolean>(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [isOpening, setIsOpening] = useState(false);
  const [openingActive, setOpeningActive] = useState(false);
  const [activeSection, setActiveSection] = useState<2 | 3>(previewSection === 3 ? 3 : 2);
  const [burstKey, setBurstKey] = useState(0);
  const mainRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const effectiveShowCover = previewMode ? (previewSection ?? 1) === 1 : !isOpen;
  const effectiveSection: 2 | 3 = previewMode
    ? previewSection === 3
      ? 3
      : 2
    : activeSection;

  const handleOpenDoors = () => {
    if (openingActive) return;
    setIsOpening(true);
    setBurstKey((k) => k + 1);
    setOpeningActive(true);
  };

  const handleDoorsPeak = useCallback(() => {
    setIsOpen(true);
    setIsOpening(false);
    setActiveSection(2);
    if (previewMode) {
      onPreviewSectionChange?.(2);
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [previewMode, onPreviewSectionChange]);

  const handleDoorsComplete = useCallback(() => {
    setOpeningActive(false);
    setIsOpening(false);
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

  // Top Deep Burgundy & Antique Brass Reading Progress Bar
  useEffect(() => {
    if (effectiveShowCover || previewMode) return;
    let rafId = 0;
    const updateBar = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateBar);
    };
    updateBar();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [effectiveShowCover, effectiveSection, previewMode]);

  // 2-Frame Settled IntersectionObserver Scroll-Reveal
  useEffect(() => {
    if (effectiveShowCover) return;
    const root = mainRef.current;
    if (!root) return;

    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-hr-reveal]"));
    if (nodes.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || previewMode || typeof IntersectionObserver === "undefined") {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    nodes.forEach((n) => n.classList.remove("is-visible"));

    let observer: IntersectionObserver | null = null;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        const vh = window.innerHeight || 800;
        nodes.forEach((n) => {
          const rect = n.getBoundingClientRect();
          if (rect.top < vh * 0.94 && rect.bottom > 0) {
            n.classList.add("is-visible");
          }
        });

        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer?.unobserve(entry.target);
              }
            });
          },
          { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
        );

        nodes.forEach((n) => {
          if (!n.classList.contains("is-visible")) {
            observer?.observe(n);
          }
        });
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      observer?.disconnect();
    };
  }, [effectiveShowCover, effectiveSection, previewMode]);

  // Live Countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    if (!showCountdown) return;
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
    const id = window.setInterval(calc, 1000);
    return () => window.clearInterval(id);
  }, [eventTargetMs, showCountdown]);

  // Gallery Lightbox
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % galleryItems.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + galleryItems.length) % galleryItems.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, galleryItems.length]);

  // Copy Bank Account State
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const handleCopyAccount = async (id: string, text: string) => {
    const clean = text.replace(/\s+/g, "");
    try {
      await navigator.clipboard.writeText(clean);
    } catch {
      // Fallback
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
  };

  // Clean RSVP Form State (No dummy wishes list)
  const [rsvpNama, setRsvpNama] = useState(
    guestName !== "Tamu Undangan" ? guestName : ""
  );
  const [rsvpStatus, setRsvpStatus] = useState<"hadir" | "tidak">("hadir");
  const [rsvpJumlah, setRsvpJumlah] = useState(1);
  const [rsvpUcapan, setRsvpUcapan] = useState("");
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const handleRsvpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRsvpError(null);
    setRsvpSuccess(null);

    const nama = rsvpNama.trim();
    if (!nama) {
      setRsvpError("Mohon tuliskan nama Bapak/Ibu/Saudara/i terlebih dahulu.");
      return;
    }

    if (previewMode || !data?.slug) {
      setRsvpSuccess(
        `Terima kasih, ${nama}. Konfirmasi kehadiran Anda telah tercatat (mode pratinjau).`
      );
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
          hadir: rsvpStatus === "hadir" ? "Hadir" : "Berhalangan",
          jumlah: rsvpStatus === "hadir" ? rsvpJumlah : 0,
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || "Gagal mengirim konfirmasi.");
      }
      setRsvpSuccess(
        `Terima kasih, ${nama}. Konfirmasi kehadiran & doa restu Anda telah kami terima.`
      );
      setRsvpUcapan("");
    } catch (err) {
      setRsvpError(
        err instanceof Error ? err.message : "Terjadi kendala saat mengirim konfirmasi."
      );
    } finally {
      setRsvpLoading(false);
    }
  };

  const gcalUrl = formatGoogleCalendarUrl(
    `Pernikahan ${coupleDisplay}`,
    eventDate,
    akadLokasi,
    `Akad Nikah: ${akadJam} (${akadLokasi}) | Resepsi: ${resepsiJam} (${resepsiLokasi})`
  );

  return (
    <div
      className={[
        "theme-heirloom-romance",
        previewMode ? "is-preview" : "",
        effectiveShowCover ? "is-cover-view" : "is-content-view",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* 60 FPS Falling Burgundy Rose Petals & Candlelit Gold Motes */}
      <FallingHeirloomPetals burstKey={burstKey} />

      {/* Background Music Player */}
      {musikUrl && showMusik && !previewMode && (isOpen || openingActive) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* 4-Stage Full-Bleed Burgundy Velvet Curtain Parting & Manor Plunge Overlay */}
      <HeirloomCurtainOverlay
        active={openingActive}
        contained={previewMode}
        photoSrc="/images/heirloom-romance/hr-manor-ballroom.jpg"
        monogram={monogram}
        judulSampul={judulSampul}
        coupleDisplay={coupleDisplay}
        dateLabel={fullDateLabel}
        akadJam={akadJam}
        resepsiJam={resepsiJam}
        onDoorsPeak={handleDoorsPeak}
        onComplete={handleDoorsComplete}
      />

      {effectiveShowCover ? (
        /* ===================================================================
           COVER — 1-SCREEN (100dvh) CANDLELIT BURGUNDY OPERA & HEIRLOOM MANOR
           =================================================================== */
        <main className="hr-cover-viewport" aria-label="Sampul Undangan Heirloom Romance">
          <div className={`hr-cover-shell${isOpening ? " is-opening" : ""}`}>
            <div
              className="hr-cover-theater"
              role="button"
              tabIndex={0}
              aria-label="Buka undangan Heirloom Romance"
              onClick={handleOpenDoors}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenDoors();
                }
              }}
            >
              {/* Carved Dark Walnut & Crushed Burgundy Velvet Proscenium Arch Crown */}
              <div className="hr-cover-arch-top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/heirloom-romance/hr-velvet-arch.png"
                  alt=""
                  aria-hidden="true"
                  className="hr-cover-arch-img"
                />
              </div>

              {/* Living Candlelit Manor Stage Framed by Carved Walnut Pilasters & Parted Velvet Drapes */}
              <div className="hr-cover-stage-body">
                <HeirloomWalnutPillarSvg side="left" className="hr-cover-pilaster is-left" />
                <HeirloomWalnutPillarSvg side="right" className="hr-cover-pilaster is-right" />

                <div className="hr-opera-window">
                  {/* Breathing Candlelit Heirloom Manor Gallery */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/heirloom-romance/hr-manor-ballroom.jpg"
                    alt=""
                    aria-hidden="true"
                    className="hr-cover-world-bg"
                  />
                  <div className="hr-cover-candle-glow" aria-hidden="true" />

                  {/* Signature Gently Swaying Parted Crushed Burgundy Velvet Side Curtains */}
                  <div className="hr-cover-drape is-left" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/heirloom-curtain-left.jpg"
                      alt=""
                      className="hr-cover-drape-img"
                    />
                  </div>
                  <div className="hr-cover-drape is-right" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/heirloom-curtain-right.jpg"
                      alt=""
                      className="hr-cover-drape-img"
                    />
                  </div>

                  {/* Hanging Brass Candelabra Chandelier */}
                  <HeirloomChandelierLampSvg className="hr-cover-lamp" />

                  {/* Luminous Antique Parchment & Lace Center Medallion Plaque */}
                  <div className="hr-cover-plaque">
                    {resolvedCoverPhoto.hasCustomPhoto && resolvedCoverPhoto.src ? (
                      <div className="hr-cover-custom-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolvedCoverPhoto.src}
                          alt={`Foto ${coupleDisplay}`}
                          className="hr-cover-custom-img"
                        />
                      </div>
                    ) : null}

                    <div className="hr-cover-monogram" aria-hidden="true">
                      ✦ HEIRLOOM ROMANCE ✦
                    </div>
                    <div className="hr-cover-kicker">{judulSampul}</div>
                    <h1 className="hr-cover-couple">{coupleDisplay}</h1>
                    <div className="hr-cover-date">{fullDateLabel}</div>

                    <div className="hr-cover-sched">
                      <div className="hr-cover-sched-col">
                        <span className="hr-cover-sched-lbl">AKAD NIKAH</span>
                        <span className="hr-cover-sched-time">{akadJam}</span>
                      </div>
                      <span className="hr-cover-sched-div" aria-hidden="true" />
                      <div className="hr-cover-sched-col">
                        <span className="hr-cover-sched-lbl">RESEPSI</span>
                        <span className="hr-cover-sched-time">{resepsiJam}</span>
                      </div>
                    </div>
                  </div>

                  {/* Twin Fluted Travertine & Brass-Urn Rose Pedestals + Central Wax Seal */}
                  <div className="hr-cover-pillars" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/heirloom-romance/hr-rose-pillar-left.png"
                      alt=""
                      className="hr-cover-pillar-img is-left"
                    />
                    <HeirloomWaxSealSvg className="hr-cover-seal" monogram={monogram} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/heirloom-romance/hr-rose-pillar-right.png"
                      alt=""
                      className="hr-cover-pillar-img is-right"
                    />
                  </div>
                </div>
              </div>

              {/* Grounded Carved Walnut, Travertine & Antique Lace Mantle Ledge */}
              <div className="hr-cover-ledge">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/heirloom-romance/hr-mantle-ledge.jpg"
                  alt=""
                  aria-hidden="true"
                  className="hr-ledge-img"
                />
              </div>
            </div>

            {/* Bottom Floating Antique Cream Parchment Guest Card */}
            <div className="hr-guest-card">
              <span className="hr-guest-label">KEPADA YTH.</span>
              <div className="hr-guest-name">{guestName}</div>
              <button
                type="button"
                className="hr-open-btn"
                onClick={handleOpenDoors}
                disabled={isOpening}
              >
                <span aria-hidden="true">✉</span>
                <span>{isOpening ? "Membuka Tirai..." : "Buka Undangan"}</span>
              </button>
            </div>
          </div>
        </main>
      ) : (
        /* ===================================================================
           MAIN INVITATION CONTENT — ONE CONTINUOUS SEAMLESS FOLIO SHEET
           Section 2 (index 2): Acara & Kisah
           Section 3 (index 3): Amplop & Ucapan
           =================================================================== */
        <main className="hr-main-shell" ref={mainRef}>
          {/* Top Deep Burgundy & Antique Brass Reading Progress Bar */}
          {!previewMode && (
            <div className="hr-progress-track" aria-hidden="true">
              <div className="hr-progress-fill" ref={progressBarRef} />
            </div>
          )}

          <div className="hr-folio-column">
            {effectiveSection === 2 ? (
              /* =============================================================
                 SECTION 1: ACARA & KISAH
                 ============================================================= */
              <div className="hr-section-stack" key="sec-acara">
                {/* 1. GRAND LIVING HEIRLOOM MANOR HERO STAGE */}
                <section className="hr-hero-stage" data-hr-reveal="fade-up">
                  <div className="hr-hero-arch-top">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/heirloom-romance/hr-velvet-arch.png"
                      alt=""
                      aria-hidden="true"
                      className="hr-hero-arch-img"
                    />
                  </div>
                  <div className="hr-hero-vista">
                    <HeirloomWalnutPillarSvg side="left" className="hr-hero-pilaster is-left" />
                    <HeirloomWalnutPillarSvg side="right" className="hr-hero-pilaster is-right" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/heirloom-romance/hr-manor-courtyard.jpg"
                      alt="Halaman Depan Manor Klasik Heirloom Romance"
                      className="hr-hero-vista-img"
                    />
                    <div className="hr-hero-vista-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/heirloom-romance/hr-rose-pillar-left.png"
                      alt=""
                      className="hr-hero-pillar is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/heirloom-romance/hr-rose-pillar-right.png"
                      alt=""
                      className="hr-hero-pillar is-right"
                    />
                  </div>

                  <div className="hr-hero-body">
                    <HeirloomManorCrestSvg className="hr-crest-svg" />
                    <span className="hr-eyebrow">{judulSampul}</span>
                    <h2 className="hr-hero-couple">{coupleDisplay}</h2>
                    <div className="hr-hero-date-pill">{dateCode}</div>
                    <p className="hr-hero-subdate">{fullDateLabel}</p>

                    {showCountdown && (
                      <div className="hr-countdown-grid" aria-label="Hitung mundur acara">
                        {[
                          { val: countdown.days, lbl: "Hari" },
                          { val: countdown.hours, lbl: "Jam" },
                          { val: countdown.minutes, lbl: "Menit" },
                          { val: countdown.seconds, lbl: "Detik" },
                        ].map((item) => (
                          <div className="hr-cd-box" key={item.lbl}>
                            <span className="hr-cd-num">
                              {String(item.val).padStart(2, "0")}
                            </span>
                            <span className="hr-cd-lbl">{item.lbl}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                {/* 2. SALAM & AYAT SUCI */}
                <section className="hr-cream-section hr-quote-card" data-hr-reveal="fade-up">
                  <p className="hr-salam-arabic">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</p>
                  <p className="hr-salam-latin">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
                  <HeirloomLaceDividerSvg className="hr-divider-svg" />
                  <blockquote className="hr-verse-quote">
                    &ldquo;Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan
                    untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan
                    Dia menjadikan di antaramu rasa kasih dan sayang.&rdquo;
                  </blockquote>
                  <p className="hr-verse-source">— QS. Ar-Rum : 21 —</p>
                </section>

                {/* 3. PROFIL MEMPELAI */}
                <section className="hr-cream-section" data-hr-reveal="fade-up">
                  <div className="hr-sec-head">
                    <span className="hr-eyebrow">MEMPELAI BERBAHAGIA</span>
                    <h3 className="hr-sec-title">Pasangan Mempelai</h3>
                    <HeirloomLaceDividerSvg className="hr-divider-svg" />
                  </div>

                  <div className="hr-couple-grid">
                    <div className="hr-person-card" data-hr-reveal="slide-left">
                      <div className="hr-portrait-ring">
                        {fotoPria ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={fotoPria}
                            alt={coupleParts.first}
                            className="hr-portrait-img"
                          />
                        ) : (
                          <div className="hr-portrait-fallback">{firstInitial}</div>
                        )}
                      </div>
                      <span className="hr-person-role">MEMPELAI PRIA</span>
                      <h4 className="hr-person-name">{coupleParts.first}</h4>
                      <p className="hr-person-parents">{groomParents}</p>
                    </div>

                    <div className="hr-couple-amp" aria-hidden="true">
                      <HeirloomWaxSealSvg className="hr-amp-seal" monogram="&" />
                    </div>

                    <div className="hr-person-card" data-hr-reveal="slide-right">
                      <div className="hr-portrait-ring">
                        {fotoWanita ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={fotoWanita}
                            alt={coupleParts.second}
                            className="hr-portrait-img"
                          />
                        ) : (
                          <div className="hr-portrait-fallback">{secondInitial}</div>
                        )}
                      </div>
                      <span className="hr-person-role">MEMPELAI WANITA</span>
                      <h4 className="hr-person-name">{coupleParts.second}</h4>
                      <p className="hr-person-parents">{brideParents}</p>
                    </div>
                  </div>
                </section>

                {/* 4. RANGKAIAN ACARA + DRESS CODE */}
                <section className="hr-cream-section" data-hr-reveal="fade-up">
                  <div className="hr-sec-head">
                    <span className="hr-eyebrow">SAVE THE DATE</span>
                    <h3 className="hr-sec-title">Rangkaian Acara</h3>
                    <HeirloomLaceDividerSvg className="hr-divider-svg" />
                  </div>

                  <div className="hr-events-grid">
                    <div className="hr-event-card" data-hr-reveal="scale-in">
                      <div className="hr-event-icon-wrap">
                        <HeirloomEventIconSvg kind="rings" className="hr-event-icon-svg" />
                      </div>
                      <h4 className="hr-event-title">AKAD NIKAH</h4>
                      <p className="hr-event-date">{fullDateLabel}</p>
                      <p className="hr-event-time">{akadJam}</p>
                      <p className="hr-event-loc">{akadLokasi}</p>
                    </div>

                    <div className="hr-event-card" data-hr-reveal="scale-in">
                      <div className="hr-event-icon-wrap">
                        <HeirloomEventIconSvg kind="champagne" className="hr-event-icon-svg" />
                      </div>
                      <h4 className="hr-event-title">RESEPSI</h4>
                      <p className="hr-event-date">{fullDateLabel}</p>
                      <p className="hr-event-time">{resepsiJam}</p>
                      <p className="hr-event-loc">{resepsiLokasi}</p>
                    </div>
                  </div>

                  <div className="hr-event-actions">
                    {showMaps && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hr-btn-burgundy"
                      >
                        Buka Google Maps
                      </a>
                    )}
                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hr-btn-outline"
                    >
                      Simpan ke Kalender
                    </a>
                  </div>

                  {dresscodeSwatches.length > 0 && (
                    <div className="hr-dresscode-box" data-hr-reveal="fade-up">
                      <span className="hr-eyebrow">NUANSA BUSANA · DRESS CODE</span>
                      <p className="hr-dresscode-note">{dresscodeNote}</p>
                      <div className="hr-swatch-row">
                        {dresscodeSwatches.map((hex, i) => (
                          <span
                            key={`${hex}-${i}`}
                            className="hr-swatch-dot"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                {/* 5. KISAH CINTA */}
                {timelineItems.length > 0 && (
                  <section className="hr-cream-section" data-hr-reveal="fade-up">
                    <div className="hr-sec-head">
                      <span className="hr-eyebrow">LOVE CHRONICLE</span>
                      <h3 className="hr-sec-title">Kisah Cinta Kami</h3>
                      <HeirloomLaceDividerSvg className="hr-divider-svg" />
                    </div>

                    <div className="hr-timeline-list">
                      {timelineItems.map((item, idx) => (
                        <article
                          className="hr-story-card"
                          key={`${item.title}-${idx}`}
                          data-hr-reveal={idx % 2 === 0 ? "slide-left" : "slide-right"}
                        >
                          <div className="hr-story-media">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={item.image} alt={item.title} className="hr-story-img" />
                            <div className="hr-story-media-fade" />
                          </div>
                          <div className="hr-story-body">
                            {item.time && <span className="hr-story-year">{item.time}</span>}
                            <h4 className="hr-story-title">{item.title}</h4>
                            <p className="hr-story-desc">{item.desc}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* 6. GALERI KENANGAN */}
                {showGaleri && galleryItems.length > 0 && (
                  <section className="hr-cream-section" data-hr-reveal="fade-up">
                    <div className="hr-sec-head">
                      <span className="hr-eyebrow">ALBUM KENANGAN</span>
                      <h3 className="hr-sec-title">Galeri Momen</h3>
                      <HeirloomLaceDividerSvg className="hr-divider-svg" />
                    </div>

                    <div className="hr-gallery-grid">
                      {galleryItems.map((photo, idx) => (
                        <button
                          key={`${photo.url}-${idx}`}
                          type="button"
                          className={`hr-gallery-tile${idx === 0 ? " is-featured" : ""}`}
                          onClick={() => setLightboxIdx(idx)}
                          data-hr-reveal="scale-in"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.url}
                            alt={photo.caption || `Galeri ${idx + 1}`}
                            className="hr-gallery-img"
                          />
                          <div className="hr-gallery-overlay">
                            <span className="hr-gallery-cap">
                              {photo.caption || "Lihat foto"}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* 7. NEXT SECTION BRIDGE */}
                <div className="hr-next-bridge" data-hr-reveal="fade-up">
                  <button
                    type="button"
                    className="hr-btn-burgundy is-wide"
                    onClick={() => handleGoSection(3)}
                  >
                    Lanjut ke Amplop Digital &amp; Ucapan →
                  </button>
                </div>
              </div>
            ) : (
              /* =============================================================
                 SECTION 2: AMPLOP & UCAPAN
                 ============================================================= */
              <div className="hr-section-stack" key="sec-amplop">
                {/* 1. TURUT MENGUNDANG (TAMU KEHORMATAN — PALING ATAS DI SECTION 2) */}
                {turutMengundangList.length > 0 && (
                  <section
                    className="hr-cream-section hr-turut-section"
                    data-hr-reveal="fade-up"
                    aria-label="Turut Mengundang"
                  >
                    <div className="hr-sec-head">
                      <span className="hr-eyebrow">TAMU KEHORMATAN</span>
                      <h3 className="hr-sec-title">Turut Mengundang</h3>
                      <HeirloomLaceDividerSvg className="hr-divider-svg" />
                    </div>
                    <div className="hr-turut-box">
                      <ul className="hr-turut-list">
                        {turutMengundangList.map((item, idx) => (
                          <li key={`${item}-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </section>
                )}

                {/* 2. CONSISTENT GRATITUDE WELCOME CARD + CANDLELIT PAVILION STAGE */}
                <section className="hr-cream-section hr-gratitude-section" data-hr-reveal="fade-up">
                  <div className="hr-gratitude-stage">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/heirloom-romance/hr-candlelit-pavilion.jpg"
                      alt="Paviliun Taman Lentera Senja Heirloom Romance"
                      className="hr-gratitude-bg-img"
                    />
                    <div className="hr-gratitude-scrim" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/heirloom-romance/hr-rose-pillar-left.png"
                      alt=""
                      className="hr-gratitude-pillar is-left"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/heirloom-romance/hr-rose-pillar-right.png"
                      alt=""
                      className="hr-gratitude-pillar is-right"
                    />
                    <div className="hr-gratitude-seal">
                      <HeirloomWaxSealSvg
                        className="hr-gratitude-seal-svg"
                        monogram={monogram}
                      />
                    </div>
                  </div>

                  <div className="hr-gratitude-copy">
                    <span className="hr-eyebrow">DOA RESTU &amp; KEHADIRAN</span>
                    <p className="hr-gratitude-quote">
                      &ldquo;Merupakan kehormatan &amp; kebahagiaan bagi kami apabila
                      Bapak/Ibu/Saudara/i berkenan hadir memberikan doa restu.&rdquo;
                    </p>
                    <HeirloomLaceDividerSvg className="hr-divider-svg" />
                  </div>
                </section>

                {/* 3. AMPLOP DIGITAL */}
                {showAmplop && (
                  <section className="hr-cream-section" data-hr-reveal="fade-up">
                    <div className="hr-sec-head">
                      <span className="hr-eyebrow">TANDA KASIH</span>
                      <h3 className="hr-sec-title">Amplop Digital</h3>
                      <p className="hr-sec-sub">
                        Doa restu Anda merupakan karunia terindah bagi kami. Namun apabila
                        berkenan memberikan tanda kasih, dapat disalurkan melalui rekening berikut:
                      </p>
                      <HeirloomLaceDividerSvg className="hr-divider-svg" />
                    </div>

                    <div className="hr-accounts-list">
                      {accounts.map((acc, idx) => {
                        const accKey = acc.id || `${acc.label}-${idx}`;
                        const isCopied = copiedId === accKey;
                        return (
                          <div className="hr-account-card" key={accKey} data-hr-reveal="scale-in">
                            <div className="hr-account-top">
                              <span className="hr-account-bank">{acc.label}</span>
                              <span className="hr-account-chip">
                                {acc.type === "wallet" ? "E-WALLET" : "TRANSFER BANK"}
                              </span>
                            </div>
                            <div className="hr-account-number">{acc.no}</div>
                            <div className="hr-account-bottom">
                              <span className="hr-account-holder">a.n. {acc.name}</span>
                              <button
                                type="button"
                                className={`hr-copy-btn${isCopied ? " is-copied" : ""}`}
                                onClick={() => handleCopyAccount(accKey, acc.no)}
                              >
                                {isCopied ? "✓ Tersalin" : "Salin Nomor"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* 4. KONFIRMASI KEHADIRAN & DOA RESTU (CLEAN RSVP FORM ONLY — NO DUMMY WISHES) */}
                {showRsvp && (
                  <section className="hr-cream-section" data-hr-reveal="fade-up">
                    <div className="hr-sec-head">
                      <span className="hr-eyebrow">RESERVASI &amp; DOA</span>
                      <h3 className="hr-sec-title">RSVP &amp; Doa Restu</h3>
                      <p className="hr-sec-sub">
                        Konfirmasikan kehadiran Bapak/Ibu/Saudara/i beserta doa terbaik untuk kedua
                        mempelai.
                      </p>
                      <HeirloomLaceDividerSvg className="hr-divider-svg" />
                    </div>

                    <form className="hr-rsvp-form" onSubmit={handleRsvpSubmit}>
                      <div className="hr-field">
                        <label htmlFor="hr-rsvp-nama" className="hr-label">
                          Nama Lengkap
                        </label>
                        <input
                          id="hr-rsvp-nama"
                          type="text"
                          className="hr-input"
                          placeholder="Tuliskan nama Anda"
                          value={rsvpNama}
                          onChange={(e) => setRsvpNama(e.target.value)}
                          required
                        />
                      </div>

                      <div className="hr-field">
                        <span className="hr-label">Konfirmasi Kehadiran</span>
                        <div className="hr-status-row">
                          {[
                            { key: "hadir" as const, label: "Hadir" },
                            { key: "tidak" as const, label: "Tidak Hadir" },
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              type="button"
                              className={`hr-status-btn${rsvpStatus === opt.key ? " is-active" : ""}`}
                              onClick={() => setRsvpStatus(opt.key)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {rsvpStatus === "hadir" && (
                        <div className="hr-field">
                          <label htmlFor="hr-rsvp-jumlah" className="hr-label">
                            Jumlah Tamu
                          </label>
                          <select
                            id="hr-rsvp-jumlah"
                            className="hr-input"
                            value={rsvpJumlah}
                            onChange={(e) => setRsvpJumlah(Number(e.target.value))}
                          >
                            {[1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n} Orang
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="hr-field">
                        <label htmlFor="hr-rsvp-ucapan" className="hr-label">
                          Ucapan &amp; Doa Restu
                        </label>
                        <textarea
                          id="hr-rsvp-ucapan"
                          className="hr-textarea"
                          rows={4}
                          placeholder="Tuliskan ucapan selamat & doa terbaik untuk mempelai..."
                          value={rsvpUcapan}
                          onChange={(e) => setRsvpUcapan(e.target.value)}
                        />
                      </div>

                      {rsvpError && <p className="hr-form-msg is-error">{rsvpError}</p>}
                      {rsvpSuccess && <p className="hr-form-msg is-success">{rsvpSuccess}</p>}

                      <button
                        type="submit"
                        className="hr-btn-burgundy is-wide"
                        disabled={rsvpLoading}
                      >
                        {rsvpLoading ? "Mengirim Konfirmasi..." : "Kirim Konfirmasi & Doa"}
                      </button>
                    </form>
                  </section>
                )}

                {/* 5. TERIMA KASIH -> KAMI YANG BERBAHAGIA -> GRAND CLOSING STAGE */}
                <footer className="hr-closing-footer" data-hr-reveal="fade-up" aria-label="Terima Kasih">
                  <div className="hr-cream-section hr-closing-text-card">
                    <HeirloomManorCrestSvg className="hr-crest-svg" />
                    <h2 className="hr-closing-script">Terima Kasih</h2>
                    <p className="hr-closing-text">{footerText}</p>

                    <div className="hr-closing-sig">
                      <span className="hr-closing-family-lbl">{sekeluarga}</span>
                      <h3 className="hr-closing-couple">{coupleDisplay}</h3>
                      <div className="hr-closing-date">{dateCode}</div>
                      <p className="hr-closing-salam">
                        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
                      </p>
                      {alamatKeluarga && <p className="hr-closing-addr">{alamatKeluarga}</p>}
                    </div>
                  </div>

                  {/* Grand Living Closing Burgundy Opera & Heirloom Manor Proscenium Stage */}
                  <div className="hr-closing-theater" data-hr-reveal="scale-in">
                    <div className="hr-closing-arch-top">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/heirloom-romance/hr-velvet-arch.png"
                        alt=""
                        aria-hidden="true"
                        className="hr-closing-arch-crown"
                      />
                    </div>

                    <div className="hr-closing-window">
                      <HeirloomWalnutPillarSvg side="left" className="hr-closing-pilaster is-left" />
                      <HeirloomWalnutPillarSvg side="right" className="hr-closing-pilaster is-right" />

                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/heirloom-romance/hr-manor-ballroom.jpg"
                        alt="Aula Manor Heirloom Romance"
                        className="hr-closing-bg-img"
                      />
                      <div className="hr-closing-window-scrim" />

                      {/* Softly Parted Velvet Side Drapes */}
                      <div className="hr-closing-drape is-left" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/heirloom-curtain-left.jpg"
                          alt=""
                          className="hr-cover-drape-img"
                        />
                      </div>
                      <div className="hr-closing-drape is-right" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/heirloom-curtain-right.jpg"
                          alt=""
                          className="hr-cover-drape-img"
                        />
                      </div>

                      <HeirloomChandelierLampSvg className="hr-closing-lamp" />

                      <div className="hr-closing-trio" aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/heirloom-romance/hr-rose-pillar-left.png"
                          alt=""
                          className="hr-closing-pillar is-left"
                        />
                        <HeirloomWaxSealSvg
                          className="hr-closing-seal-svg"
                          monogram={monogram}
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/heirloom-romance/hr-rose-pillar-right.png"
                          alt=""
                          className="hr-closing-pillar is-right"
                        />
                      </div>
                    </div>

                    <div className="hr-closing-ledge">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/heirloom-romance/hr-mantle-ledge.jpg"
                        alt=""
                        aria-hidden="true"
                        className="hr-closing-ledge-img"
                      />
                    </div>
                  </div>

                  {/* Closing Romantic Proverb & Back Button */}
                  <div className="hr-closing-proverb" data-hr-reveal="fade-up">
                    <HeirloomWaxSealSvg className="hr-proverb-seal" monogram={monogram} />
                    <p>
                      &ldquo;Sealed in crimson wax and timeless grace — two hearts bound as an
                      eternal heirloom.&rdquo;
                    </p>
                    <button
                      type="button"
                      className="hr-btn-outline"
                      onClick={() => handleGoSection(2)}
                    >
                      ← Kembali ke Acara &amp; Kisah
                    </button>
                  </div>
                </footer>
              </div>
            )}
          </div>

          {/* Sticky Opaque Deep Burgundy & Antique Brass 2-Tab Bottom Navigation */}
          <nav className="hr-bottom-nav" aria-label="Navigasi section undangan">
            <button
              type="button"
              className={`hr-nav-btn${effectiveSection === 2 ? " is-active" : ""}`}
              onClick={() => handleGoSection(2)}
            >
              Acara &amp; Kisah
            </button>
            <button
              type="button"
              className={`hr-nav-btn${effectiveSection === 3 ? " is-active" : ""}`}
              onClick={() => handleGoSection(3)}
            >
              Amplop &amp; Ucapan
            </button>
          </nav>
        </main>
      )}

      {/* Full-Screen Gallery Lightbox */}
      {lightboxIdx !== null && galleryItems[lightboxIdx] && (
        <div
          className="hr-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto galeri"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="hr-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="hr-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Tutup galeri"
            >
              ✕
            </button>
            {galleryItems.length > 1 && (
              <>
                <button
                  type="button"
                  className="hr-lightbox-nav is-prev"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + galleryItems.length) % galleryItems.length
                    )
                  }
                  aria-label="Foto sebelumnya"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="hr-lightbox-nav is-next"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % galleryItems.length)}
                  aria-label="Foto selanjutnya"
                >
                  ›
                </button>
              </>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={galleryItems[lightboxIdx].url}
              alt={galleryItems[lightboxIdx].caption || "Foto Galeri"}
              className="hr-lightbox-img"
            />
            {galleryItems[lightboxIdx].caption && (
              <p className="hr-lightbox-caption">{galleryItems[lightboxIdx].caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
