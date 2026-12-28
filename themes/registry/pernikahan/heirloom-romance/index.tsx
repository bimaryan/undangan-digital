"use client";

import React, { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingHearts } from "@/themes/shared/FallingHearts";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import { HeirloomGallery } from "./HeirloomGallery";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import "./heirloom-romance.css";

const CURTAIN_AMBIENT_BOKEH = [
  { id: 1, left: "16%", top: "20%", size: 54, delay: "0s", dur: "7.2s" },
  { id: 2, left: "82%", top: "24%", size: 48, delay: "1.4s", dur: "6.8s" },
  { id: 3, left: "24%", top: "68%", size: 42, delay: "0.7s", dur: "8.1s" },
  { id: 4, left: "78%", top: "64%", size: 52, delay: "2.1s", dur: "7.5s" },
  { id: 5, left: "42%", top: "14%", size: 34, delay: "1.1s", dur: "6.2s" },
  { id: 6, left: "60%", top: "78%", size: 38, delay: "2.6s", dur: "7.8s" },
];

const CURTAIN_MOTES = [
  { id: 1, left: "48%", top: "24%", dx: "-68px", dy: "94px", delay: "0.08s", size: 6, rot: "-32deg", tone: "gold" },
  { id: 2, left: "52%", top: "28%", dx: "74px", dy: "88px", delay: "0.14s", size: 9, rot: "44deg", tone: "rose" },
  { id: 3, left: "49%", top: "42%", dx: "-92px", dy: "48px", delay: "0.18s", size: 8, rot: "-54deg", tone: "rose" },
  { id: 4, left: "51%", top: "46%", dx: "88px", dy: "56px", delay: "0.22s", size: 6, rot: "28deg", tone: "gold" },
  { id: 5, left: "47%", top: "58%", dx: "-78px", dy: "-36px", delay: "0.26s", size: 5, rot: "18deg", tone: "gold" },
  { id: 6, left: "53%", top: "62%", dx: "82px", dy: "-28px", delay: "0.30s", size: 9, rot: "-42deg", tone: "rose" },
  { id: 7, left: "50%", top: "36%", dx: "-42px", dy: "112px", delay: "0.34s", size: 5, rot: "24deg", tone: "gold" },
  { id: 8, left: "50%", top: "52%", dx: "48px", dy: "102px", delay: "0.38s", size: 8, rot: "-36deg", tone: "rose" },
];

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Raka & Nadia" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Raka & Nadia" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Raka & Nadia" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#f7efe3", "#ebdec8", "#851822", "#4b090f"];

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
    const parsed = new Date(`${clean}T08:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2026-12-20T08:00:00+07:00");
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
    title: `${highlightDay} ${MONTH_NAMES_ID[month]} ${year}`,
    highlightDay,
    cells,
  };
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
  return { first: text || "Raka", second: "" };
}

function TwinHeartLocketHero({
  groomPhoto,
  bridePhoto,
  groomLabel,
  brideLabel,
}: {
  groomPhoto?: string;
  bridePhoto?: string;
  groomLabel: string;
  brideLabel: string;
}) {
  const uid = useId().replace(/:/g, "");
  const leftClipId = `hr-left-heart-${uid}`;
  const rightClipId = `hr-right-heart-${uid}`;

  return (
    <div className="hr-locket-wrap">
      <svg
        viewBox="0 0 340 162"
        className="hr-locket-svg"
        role="img"
        aria-label="Ornamen liontin hati ganda"
      >
        <defs>
          <clipPath id={leftClipId}>
            <path d="M 132 117 C 102 97 101 70 119 67 C 127 66 131 74 132 78 C 133 74 137 66 145 67 C 163 70 162 97 132 117 Z" />
          </clipPath>
          <clipPath id={rightClipId}>
            <path d="M 196 123 C 166 103 165 76 183 73 C 191 72 195 80 196 84 C 197 80 201 72 209 73 C 227 76 226 103 196 123 Z" />
          </clipPath>
        </defs>

        {/* Draped antique burgundy beaded chain */}
        <path
          d="M 16 -4 Q 72 48 134 40"
          fill="none"
          stroke="#6E1119"
          strokeWidth="3.2"
          strokeDasharray="2.2 4.6"
          strokeLinecap="round"
        />
        <path
          d="M 182 -4 Q 178 36 192 52"
          fill="none"
          stroke="#6E1119"
          strokeWidth="3"
          strokeDasharray="2.2 4.4"
          strokeLinecap="round"
        />
        <path
          d="M 206 -4 Q 246 46 334 18"
          fill="none"
          stroke="#6E1119"
          strokeWidth="3.2"
          strokeDasharray="2.2 4.6"
          strokeLinecap="round"
        />
        {/* Left hanging tassel chain */}
        <path
          d="M 12 18 Q 22 68 8 118"
          fill="none"
          stroke="#6E1119"
          strokeWidth="2.6"
          strokeDasharray="2 4.2"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Locket clasp loop */}
        <circle cx="195" cy="54" r="5" fill="none" stroke="#6E1119" strokeWidth="2.4" />
        <circle cx="163" cy="88" r="4" fill="#6E1119" />

        {/* Left Heart Locket (Mempelai Pria) */}
        <g transform="rotate(-7 132 90)">
          <path
            d="M 132 132 C 91 106 89 65 114 58 C 125 55 130 65 132 70 C 134 65 139 55 150 58 C 175 65 173 106 132 132 Z"
            fill="#6E1119"
            stroke="#EDE0CA"
            strokeWidth="2.2"
          />
          <path
            d="M 132 125 C 97 102 95 69 116 63 C 125 61 130 70 132 74 C 134 70 139 61 148 63 C 169 69 167 102 132 125 Z"
            fill="none"
            stroke="rgba(247, 239, 227, 0.55)"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <path
            d="M 132 117 C 102 97 101 70 119 67 C 127 66 131 74 132 78 C 133 74 137 66 145 67 C 163 70 162 97 132 117 Z"
            fill="#F4E9D7"
          />
          {groomPhoto ? (
            <image
              href={groomPhoto}
              x="98"
              y="62"
              width="68"
              height="60"
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#${leftClipId})`}
            />
          ) : (
            <g opacity="0.58" fill="#6E1119">
              <circle cx="132" cy="85" r="8" />
              <path d="M 118 106 C 120 96 144 96 146 106 Z" />
            </g>
          )}
          <text
            x="132"
            y="147"
            textAnchor="middle"
            fill="#8C4B50"
            fontSize="11.5"
            fontStyle="italic"
            fontFamily="Cormorant Garamond, Georgia, serif"
          >
            {groomLabel}
          </text>
        </g>

        {/* Right Heart Locket (Mempelai Wanita) */}
        <g transform="rotate(8 196 96)">
          <path
            d="M 196 138 C 155 112 153 71 178 64 C 189 61 194 71 196 76 C 198 71 203 61 214 64 C 239 71 237 112 196 138 Z"
            fill="#7C141D"
            stroke="#EDE0CA"
            strokeWidth="2.2"
          />
          <path
            d="M 196 131 C 161 108 159 75 180 69 C 189 67 194 76 196 80 C 198 76 203 67 212 69 C 233 75 231 108 196 131 Z"
            fill="none"
            stroke="rgba(247, 239, 227, 0.55)"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
          />
          <path
            d="M 196 123 C 166 103 165 76 183 73 C 191 72 195 80 196 84 C 197 80 201 72 209 73 C 227 76 226 103 196 123 Z"
            fill="#F4E9D7"
          />
          {bridePhoto ? (
            <image
              href={bridePhoto}
              x="162"
              y="68"
              width="68"
              height="60"
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#${rightClipId})`}
            />
          ) : (
            <g opacity="0.58" fill="#7C141D">
              <circle cx="196" cy="91" r="8" />
              <path d="M 182 112 C 184 102 208 102 210 112 Z" />
            </g>
          )}
          <text
            x="196"
            y="153"
            textAnchor="middle"
            fill="#8C4B50"
            fontSize="11.5"
            fontStyle="italic"
            fontFamily="Cormorant Garamond, Georgia, serif"
          >
            {brideLabel}
          </text>
        </g>
      </svg>
    </div>
  );
}

function ScallopedHeartBadge({
  title,
  subtitle,
  time,
  elevated = false,
}: {
  title: string;
  subtitle: string;
  time: string;
  elevated?: boolean;
}) {
  return (
    <div className={`hr-heart-badge${elevated ? " is-elevated" : ""}`}>
      <svg viewBox="0 0 110 102" style={{ width: "100%", height: "auto", display: "block" }}>
        <path
          d="M 55 96 C 12 68 4 28 28 13 C 42 5 51 15 55 23 C 59 15 68 5 82 13 C 106 28 98 68 55 96 Z"
          fill={elevated ? "#7B131C" : "#670E16"}
          stroke="#EBDCC4"
          strokeWidth="1.6"
          strokeDasharray="2.4 2"
        />
        <text
          x="55"
          y="39"
          textAnchor="middle"
          fill="#FAF2E4"
          fontSize="9.5"
          fontWeight="700"
          letterSpacing="1.2"
          fontFamily="Cormorant Garamond, Georgia, serif"
        >
          {title}
        </text>
        <text
          x="55"
          y="53"
          textAnchor="middle"
          fill="#EAD8C0"
          fontSize="7.4"
          fontFamily="Cormorant Garamond, Georgia, serif"
        >
          {subtitle.slice(0, 18)}
        </text>
        <text
          x="55"
          y="69"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="11"
          fontWeight="700"
          fontFamily="Cormorant Garamond, Georgia, serif"
        >
          {time}
        </text>
      </svg>
    </div>
  );
}

export default function HeirloomRomanceTheme({
  data,
  guest: initialGuest,
  previewMode = false,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps) {
  const searchParams = useSearchParams();
  const coverHeartUid = useId().replace(/:/g, "");
  const coverHeartClipId = `hr-cover-heart-clip-${coverHeartUid}`;
  const guestParam = previewMode ? null : searchParams.get("to");
  const guestIdParam = previewMode ? null : searchParams.get("tid") || searchParams.get("tamu_id");
  const guest = guestParam || initialGuest || "Tamu Undangan";

  const [isOpened, setIsOpened] = useState(
    Boolean(previewMode && previewSection && previewSection > 1)
  );
  const [curtainPhase, setCurtainPhase] = useState<"idle" | "unclasp" | "parting" | "settling">(
    "idle"
  );
  const [internalSection, setInternalSection] = useState<2 | 3>(2);
  const [heartBurstKey, setHeartBurstKey] = useState(0);
  const curtainTimersRef = useRef<number[]>([]);
  const shellRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const clearCurtainTimers = () => {
    curtainTimersRef.current.forEach((id) => window.clearTimeout(id));
    curtainTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      curtainTimersRef.current.forEach((id) => window.clearTimeout(id));
      curtainTimersRef.current = [];
    };
  }, []);

  // Sinkronkan section antara mode pratinjau dan halaman undangan asli:
  // 1 = Tirai Sampul, 2 = Isi & Galeri, 3 = Penutup, RSVP & Amplop
  const activeSection: 1 | 2 | 3 = previewMode ? (previewSection ?? 2) : internalSection;
  const isAnimatingCurtain = curtainPhase !== "idle";
  const showCurtainOverlay = previewMode
    ? activeSection === 1 || isAnimatingCurtain
    : !isOpened || isAnimatingCurtain;

  // Content is actively visible once the velvet curtains start parting or have opened
  const isContentLive =
    !showCurtainOverlay || curtainPhase === "parting" || curtainPhase === "settling";

  // 1. Choreographed Scroll-Triggered Reveal Observer ("Heirloom Keepsake & Velvet Love-Letter")
  useEffect(() => {
    if (!isContentLive) return;
    const container = shellRef.current;
    if (!container) return;

    // Guarantee top=0 instantly on slide switch (overriding global html { scroll-behavior: smooth })
    if (!previewMode && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }

    const nodes = Array.from(container.querySelectorAll<HTMLElement>("[data-hr-reveal]"));
    if (nodes.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      nodes.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    nodes.forEach((el) => el.classList.remove("is-revealed"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    let raf1 = 0;
    let raf2 = 0;
    let foldTimer = 0;

    raf1 = window.requestAnimationFrame(() => {
      if (!previewMode && window.scrollY > 2) {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      }
      raf2 = window.requestAnimationFrame(() => {
        nodes.forEach((el) => observer.observe(el));

        foldTimer = window.setTimeout(() => {
          const vh = window.innerHeight || 800;
          nodes.forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.top >= -20 && r.top < vh * 0.74 && r.bottom > 0) {
              el.classList.add("is-revealed");
              observer.unobserve(el);
            }
          });
        }, 70);
      });
    });

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (foldTimer) window.clearTimeout(foldTimer);
      observer.disconnect();
    };
  }, [isContentLive, activeSection, previewMode]);

  // 2. Smooth 60 FPS Burgundy-Gold Silk Ribbon Scroll Progress Thread (cached maxScroll)
  useEffect(() => {
    if (showCurtainOverlay) return;
    let raf = 0;
    let maxScroll = 1;

    const recalcMaxScroll = () => {
      const docEl = document.documentElement;
      maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    };

    const updateProgress = () => {
      raf = 0;
      const bar = progressBarRef.current;
      if (bar) {
        const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateProgress);
    };

    const onResize = () => {
      recalcMaxScroll();
      onScroll();
    };

    recalcMaxScroll();
    updateProgress();

    let ro: ResizeObserver | null = null;
    if (shellRef.current && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(onResize);
      ro.observe(shellRef.current);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [showCurtainOverlay, activeSection]);

  const goToSection = (next: 2 | 3) => {
    if (previewMode) {
      setInternalSection(next);
      onPreviewSectionChange?.(next);
      return;
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
    setInternalSection(next);
  };

  const handleOpenInvitation = () => {
    if (curtainPhase !== "idle") return;
    clearCurtainTimers();

    if (!previewMode && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setCurtainPhase("settling");
      const t1 = window.setTimeout(() => {
        setIsOpened(true);
        setInternalSection(2);
        if (previewMode) onPreviewSectionChange?.(2);
      }, 180);
      const t2 = window.setTimeout(() => setCurtainPhase("idle"), 320);
      curtainTimersRef.current = [t1, t2];
      return;
    }

    // Phase 1 (0–420ms): Locket & cover text rise away gently while golden seam light blooms
    setCurtainPhase("unclasp");

    // Phase 2 (420–2020ms): Weighted burgundy velvet drapes, sliding brass rings & trailing lace sheers part smoothly
    const tParting = window.setTimeout(() => {
      setCurtainPhase("parting");
      setHeartBurstKey((k) => k + 1);
    }, 420);

    // Phase 3 (2020–2440ms): Brass rod lifts cleanly after drapes fully exit; Section 2 is already in place underneath
    const tSettling = window.setTimeout(() => {
      setCurtainPhase("settling");
    }, 2020);

    const tCommit = window.setTimeout(() => {
      setIsOpened(true);
      setInternalSection(2);
      if (previewMode) {
        onPreviewSectionChange?.(2);
      }
    }, 2280);

    const tDone = window.setTimeout(() => {
      setCurtainPhase("idle");
    }, 2440);

    curtainTimersRef.current = [tParting, tSettling, tCommit, tDone];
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

  const coupleParts = useMemo(() => splitCoupleName(data?.nama_anak), [data?.nama_anak]);
  const coupleDisplay = coupleParts.second
    ? `${coupleParts.first} & ${coupleParts.second}`
    : coupleParts.first;

  const eventDateObj = useMemo(() => parseEventDateObj(data?.tanggal), [data?.tanggal]);
  const calendarData = useMemo(() => buildCalendarMonth(eventDateObj), [eventDateObj]);

  const judulSampul = dj.judul_sampul || "THE WEDDING OF";
  const hariAcara = dj.hari_acara || "Minggu";
  const tanggalAcara = dj.tanggal_acara || calendarData.title;
  const jamAcara =
    dj.jam_acara ||
    (data?.jam ? `Pkl. ${String(data.jam).slice(0, 5)} WIB s/d Selesai` : "Pkl. 09.00 WIB s/d Selesai");
  const lokasi =
    data?.lokasi || "Grand Ballroom Heritage, Jl. Merdeka No. 12, Cirebon";
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;
  const akadJam = (typeof dj.akad_jam === "string" && dj.akad_jam.trim()) || "08:00 WIB";
  const akadLokasi = (typeof dj.akad_lokasi === "string" && dj.akad_lokasi.trim()) || lokasi;
  const resepsiJam = (typeof dj.resepsi_jam === "string" && dj.resepsi_jam.trim()) || "11:00 WIB";
  const resepsiLokasi = (typeof dj.resepsi_lokasi === "string" && dj.resepsi_lokasi.trim()) || lokasi;
  const dynamicRegion = extractLocationRegion(resepsiLokasi || lokasi || akadLokasi, "HEIRLOOM ESTATE");
  const ayat =
    data?.ayat ||
    "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.";
  const footerText = dj.footer_text || "Merupakan kehormatan & kebahagiaan bagi kami atas kehadiran dan doa restu Anda.";

  const fotoCover =
    (typeof data?.foto_cover === "string" && data.foto_cover.trim()) || "";
  const firstInitial = (coupleParts.first.trim().charAt(0) || "R").toUpperCase();
  const secondInitial = (coupleParts.second.trim().charAt(0) || "N").toUpperCase();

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
          { time: "2022", title: "Pertemuan Pertama", desc: "Awal kisah yang mempertemukan dua hati." },
          { time: "2024", title: "Mengikat Janji", desc: "Melangkah bersama restu kedua keluarga." },
          { time: "2026", title: "Hari Pernikahan", desc: "Memulai lembaran baru sebagai sepasang suami istri." },
        ]
      : [
          { time: "08.00", title: "Akad Nikah", desc: "Prosesi ijab kabul penuh khidmat." },
          { time: "11.00", title: "Resepsi", desc: "Ramah tamah & sesi foto bersama." },
        ];
  }, [dj.timeline, showLoveStory]);

  const dresscodeNote =
    (typeof dj.dresscode_note === "string" && dj.dresscode_note.trim()) ||
    "Nuansa Cream, Ivory, atau Maroon Burgundy";
  const dresscodeColors = useMemo(
    () => resolveDresscodeColors(dj.dresscode_colors, dresscodeNote, DEFAULT_DRESSCODE_SWATCHES),
    [dj.dresscode_colors, dresscodeNote]
  );

  const rekeningData = data?.rekening;
  const accountList = useMemo<AccountItem[]>(() => {
    if (rekeningData && Array.isArray(rekeningData) && rekeningData.length > 0) {
      return rekeningData.map((r, i) => ({
        id: `hr-acc-${i}`,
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

  const activeAcc =
    accountList.find((item) => item.id === selectedAccId) ?? accountList[0];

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
          slug: data?.slug || "heirloom-romance",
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

  const weddingYear = String(eventDateObj.getFullYear());
  const galleryMaxSlots = layoutId === "ringkas" ? Math.min(2, gridSpec.gallerySlotCount || 2) : 8;

  const showClosingBody = activeSection === 3 && !showCurtainOverlay;
  // Render Section 2 smoothly underneath the parting velvet curtains so there is ZERO sudden pop/jump!
  const showMainBody = !showClosingBody;

  const rsvpInner = (
    <>
      <div className="hr-rsvp-head-block">
        <h2 style={{ textAlign: "center", fontSize: 27, color: "var(--hr-maroon)" }}>
          Konfirmasi Kehadiran
        </h2>
        <span className="hr-rsvp-lace-rule" aria-hidden="true" />
      </div>
      <div className="hr-rsvp-field-group">
        <label htmlFor={previewMode ? "hr-prev-nama" : "hr-nama"}>Nama Tamu</label>
        <input
          id={previewMode ? "hr-prev-nama" : "hr-nama"}
          name="nama"
          type="text"
          placeholder="Nama lengkap Anda"
          required={!previewMode}
          defaultValue={guest !== "Tamu Undangan" ? guest : ""}
        />
      </div>
      <div
        className="hr-rsvp-field-group"
        style={{ display: "flex", gap: 20, margin: "12px 0 6px", fontSize: 16 }}
      >
        <label style={{ display: "flex", alignItems: "center", gap: 6, margin: 0, cursor: "pointer" }}>
          <input type="radio" name={previewMode ? "hr-prev-hadir" : "hadir"} value="Hadir" defaultChecked />
          Hadir
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 6, margin: 0, cursor: "pointer" }}>
          <input type="radio" name={previewMode ? "hr-prev-hadir" : "hadir"} value="Berhalangan" />
          Berhalangan
        </label>
      </div>
      <div className="hr-rsvp-field-group">
        <label htmlFor={previewMode ? "hr-prev-ucapan" : "hr-ucapan"}>Ucapan &amp; Doa Restu</label>
        <textarea
          id={previewMode ? "hr-prev-ucapan" : "hr-ucapan"}
          name="ucapan"
          placeholder={`Tulis doa terbaik untuk ${coupleParts.first} & ${coupleParts.second}...`}
        />
      </div>
      <div className="hr-rsvp-field-group">
        <button
          type={previewMode ? "button" : "submit"}
          onClick={previewMode ? () => setSubmitted(true) : undefined}
          className="hr-btn"
          style={{ width: "100%", marginTop: 16 }}
        >
          Kirim Ucapan ♥
        </button>
      </div>
      {submitted ? (
        <p style={{ marginTop: 12, textAlign: "center", fontWeight: 700, color: "#246348" }}>
          Terima kasih, konfirmasi &amp; doa Anda telah tercatat.
        </p>
      ) : null}
    </>
  );

  return (
    <div
      className={[
        "theme-heirloom-romance",
        previewMode ? "preview-mobile" : "",
        showCurtainOverlay ? "is-curtain-active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Animasi guguran hati + ledakan hati bermekaran saat tirai terbuka */}
      <FallingHearts contained={previewMode} count={previewMode ? 11 : 18} burstKey={heartBurstKey} />

      {musikUrl && showMusik && !previewMode && (isOpened || isAnimatingCurtain) ? (
        <MusicPlayer src={musikUrl} title={musikJudul} startTime={musikStart} endTime={musikEnd} />
      ) : null}

      {/* TIRAI VELVET BURGUNDY REALISTIS BERLAPIS RENDA KRIM — TERBUKA HALUS TANPA LONCATAN */}
      {showCurtainOverlay ? (
        <div
          className={[
            "hr-curtain-stage",
            curtainPhase !== "idle" ? `phase-${curtainPhase}` : "",
          ]
            .filter(Boolean)
            .join(" ")}
          role="region"
          aria-label="Sampul Tirai Undangan"
        >
          {/* Warm candlelit air gap glowing gently behind center velvet seam */}
          <div className="hr-curtain-breeze-glow" aria-hidden="true" />

          {/* Layer 1 (Trailing +160ms): Translucent Antique Cream Lace Sheer Under-Curtains */}
          <div
            className="hr-curtain-sheer-track hr-curtain-sheer-track-left"
            aria-hidden="true"
          >
            <div className="hr-curtain-sheer hr-curtain-sheer-left" />
          </div>
          <div
            className="hr-curtain-sheer-track hr-curtain-sheer-track-right"
            aria-hidden="true"
          >
            <div className="hr-curtain-sheer hr-curtain-sheer-right" />
          </div>

          {/* Layer 2 (Weighted Primary): Left Crisp HD Burgundy Velvet Drape */}
          <div className="hr-curtain-track hr-curtain-track-left" aria-hidden="true">
            <div className="hr-curtain-wing hr-curtain-wing-left">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/heirloom-curtain-left.jpg"
                alt=""
                decoding="sync"
                className="hr-velvet-img"
              />
              <div className="hr-curtain-wind-shadow is-left" />
              <div className="hr-curtain-edge-glow" />
            </div>
          </div>

          {/* Layer 2 (Weighted Primary): Right Crisp HD Burgundy Velvet Drape */}
          <div className="hr-curtain-track hr-curtain-track-right" aria-hidden="true">
            <div className="hr-curtain-wing hr-curtain-wing-right">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/heirloom-curtain-right.jpg"
                alt=""
                decoding="sync"
                className="hr-velvet-img"
              />
              <div className="hr-curtain-wind-shadow is-right" />
              <div className="hr-curtain-edge-glow" />
            </div>
          </div>

          {/* Candlelit Gold Motes & Velvet Rose Petals sweeping out from the parting seam */}
          <div className="hr-curtain-motes" aria-hidden="true">
            {CURTAIN_MOTES.map((m) => (
              <span
                key={m.id}
                className={`hr-curtain-mote is-${m.tone}`}
                style={
                  {
                    left: m.left,
                    top: m.top,
                    width: `${m.size}px`,
                    height:
                      m.tone === "rose"
                        ? `${Math.round(m.size * 1.4)}px`
                        : `${m.size}px`,
                    "--dx": m.dx,
                    "--dy": m.dy,
                    "--rot": m.rot,
                    animationDelay: m.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          {/* Brushed Antique-Brass Curtain Rod & Synchronized Sliding Brass Rings */}
          <div className="hr-curtain-rod-wrap" aria-hidden="true">
            <div className="hr-curtain-rod" />
            <div className="hr-curtain-rings-half hr-rings-left">
              {Array.from({ length: 6 }).map((_, idx) => (
                <span key={`ring-l-${idx}`} className="hr-curtain-ring" />
              ))}
            </div>
            <div className="hr-curtain-rings-half hr-rings-right">
              {Array.from({ length: 6 }).map((_, idx) => (
                <span key={`ring-r-${idx}`} className="hr-curtain-ring" />
              ))}
            </div>
          </div>

          <div className="hr-curtain-spotlight" aria-hidden="true" />

          {/* Living Candlelit Opera-House Chandelier Bokeh Breathing Across the Velvet Cover */}
          <div className="hr-curtain-ambient-bokeh" aria-hidden="true">
            {CURTAIN_AMBIENT_BOKEH.map((b) => (
              <span
                key={b.id}
                className="hr-ambient-orb"
                style={{
                  left: b.left,
                  top: b.top,
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  animationDelay: b.delay,
                  animationDuration: b.dur,
                }}
              />
            ))}
          </div>

          <div className="hr-curtain-center">
            <div className="hr-curtain-region-pill">{dynamicRegion}</div>
            <button
              type="button"
              onClick={handleOpenInvitation}
              className="hr-heart-locket-btn"
              aria-label="Ketuk liontin foto hati untuk membuka tirai undangan"
            >
              <svg
                viewBox="0 0 210 202"
                className="hr-heart-locket-svg"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id={coverHeartClipId}>
                    <path d="M 105 182 C 30 134 18 68 58 42 C 80 28 97 44 105 58 C 113 44 130 28 152 42 C 192 68 180 134 105 182 Z" />
                  </clipPath>
                  <linearGradient id={`${coverHeartClipId}-gold`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFF0C4" />
                    <stop offset="48%" stopColor="#D4AB5B" />
                    <stop offset="100%" stopColor="#8C6220" />
                  </linearGradient>
                  <radialGradient id={`${coverHeartClipId}-velvet`} cx="36%" cy="28%" r="74%">
                    <stop offset="0%" stopColor="#9E1E2B" />
                    <stop offset="56%" stopColor="#620D16" />
                    <stop offset="100%" stopColor="#350409" />
                  </radialGradient>
                </defs>

                {/* Antique Gold Locket Bail / Pendant Loop at Top */}
                <circle
                  cx="105"
                  cy="16"
                  r="9"
                  fill="none"
                  stroke={`url(#${coverHeartClipId}-gold)`}
                  strokeWidth="3.2"
                />
                <path
                  d="M 98 28 Q 105 20 112 28 L 109 42 L 101 42 Z"
                  fill={`url(#${coverHeartClipId}-gold)`}
                />

                {/* Outer Sculpted Champagne-Gold Heart Bezel */}
                <path
                  d="M 105 194 C 21 141 8 66 54 36 C 79 20 97 38 105 53 C 113 38 131 20 156 36 C 202 66 189 141 105 194 Z"
                  fill={`url(#${coverHeartClipId}-velvet)`}
                  stroke={`url(#${coverHeartClipId}-gold)`}
                  strokeWidth="4.2"
                />

                {/* Inner Antique Cream Lace Filigree Ring */}
                <path
                  d="M 105 187 C 26 137 14 67 56 39 C 80 24 97 41 105 55 C 113 41 130 24 154 39 C 196 67 184 137 105 187 Z"
                  fill="none"
                  stroke="rgba(250, 240, 222, 0.65)"
                  strokeWidth="1.4"
                  strokeDasharray="3.2 2.8"
                />

                {/* Photo Slot (data.foto_cover) or Default Theme Velvet Monogram Crest */}
                {fotoCover ? (
                  <>
                    <path
                      d="M 105 182 C 30 134 18 68 58 42 C 80 28 97 44 105 58 C 113 44 130 28 152 42 C 192 68 180 134 105 182 Z"
                      fill="#2B0408"
                    />
                    <image
                      href={fotoCover}
                      x="18"
                      y="28"
                      width="174"
                      height="158"
                      preserveAspectRatio="xMidYMid slice"
                      clipPath={`url(#${coverHeartClipId})`}
                    />
                    {/* Crisp inner gold specular rim around photo */}
                    <path
                      d="M 105 182 C 30 134 18 68 58 42 C 80 28 97 44 105 58 C 113 44 130 28 152 42 C 192 68 180 134 105 182 Z"
                      fill="none"
                      stroke="rgba(255, 240, 196, 0.55)"
                      strokeWidth="1.6"
                    />
                  </>
                ) : (
                  <g>
                    <path
                      d="M 105 182 C 30 134 18 68 58 42 C 80 28 97 44 105 58 C 113 44 130 28 152 42 C 192 68 180 134 105 182 Z"
                      fill={`url(#${coverHeartClipId}-velvet)`}
                    />
                    <text
                      x="105"
                      y="112"
                      textAnchor="middle"
                      fill="#FBF2E2"
                      fontFamily="Pinyon Script, Cormorant Garamond, Georgia, serif"
                      fontSize="44"
                    >
                      {firstInitial} &amp; {secondInitial}
                    </text>
                    <text
                      x="105"
                      y="138"
                      textAnchor="middle"
                      fill="rgba(244, 217, 153, 0.85)"
                      fontFamily="Cormorant Garamond, Georgia, serif"
                      fontSize="10.5"
                      fontWeight="700"
                      letterSpacing="2.4"
                    >
                      HEIRLOOM
                    </text>
                  </g>
                )}
              </svg>
            </button>
            <p className="hr-curtain-kicker">{judulSampul}</p>
            <h1 className="hr-script hr-curtain-names">
              {coupleParts.first} &amp; {coupleParts.second}
            </h1>
            <p style={{ marginTop: 6, fontSize: 14, letterSpacing: "0.18em", color: "#EBD9BE" }}>
              {tanggalAcara}
            </p>
            <div className="hr-curtain-guest">
              <small>Kepada Yth. Bapak/Ibu/Saudara/i</small>
              <strong>{guest}</strong>
            </div>
            <button
              type="button"
              onClick={handleOpenInvitation}
              className="hr-btn hr-btn-cream"
              style={{ marginTop: 20, minWidth: 228 }}
            >
              <span>Buka Tirai Undangan</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* ISI UNDANGAN BERBINGKAI RENDA KREM ANTIK — TERSINGKAP LANGSUNG DI BALIK TIRAI */}
      <main
        ref={shellRef}
        className={[
          "hr-shell",
          showCurtainOverlay && (curtainPhase === "idle" || curtainPhase === "unclasp")
            ? "is-behind-curtain"
            : "",
          showCurtainOverlay && (curtainPhase === "parting" || curtainPhase === "settling")
            ? "is-unveiling"
            : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {/* Delicate Burgundy-Gold Silk Ribbon Reading Progress Thread */}
        {!previewMode && !showCurtainOverlay ? (
          <div className="hr-scroll-progress-track" aria-hidden="true">
            <div ref={progressBarRef} className="hr-scroll-progress-bar" />
          </div>
        ) : null}

        <div className="hr-lace-frame">
          <div className="hr-sheet">
            {/* Watermark karangan hati samar di belakang kaligrafi */}
            <svg viewBox="0 0 200 200" className="hr-sheet-watermark" aria-hidden="true">
              <circle
                cx="100"
                cy="100"
                r="76"
                fill="none"
                stroke="#8C4B50"
                strokeWidth="6"
                strokeDasharray="2 14"
                strokeLinecap="round"
              />
            </svg>

            <div key={showClosingBody ? "closing" : "main"} className="hr-content">
              {showMainBody ? (
                <>
                  {/* 1. LIONTIN HATI GANDA + KALIGRAFI */}
                  <div data-hr-reveal="locket-swing" data-hr-delay="1">
                    <TwinHeartLocketHero
                      groomPhoto={fotoMempelaiPria}
                      bridePhoto={fotoMempelaiWanita}
                      groomLabel="Mempelai Pria"
                      brideLabel="Mempelai Wanita"
                    />
                  </div>

                  <div
                    className="hr-couple-stagger"
                    data-hr-reveal="calligraphy-sweep"
                    data-hr-delay="2"
                  >
                    <div className="hr-script hr-name-first">{coupleParts.first}</div>
                    <div className="hr-name-amp">&amp;</div>
                    <div className="hr-script hr-name-second">{coupleParts.second}</div>
                  </div>

                  <p className="hr-opening-quote" data-hr-reveal="ribbon-float" data-hr-delay="3">
                    Di hari istimewa ini kami akan mengucap janji suci di hadapan keluarga dan
                    sahabat tercinta. Kami sangat berharap kehadiran &amp; doa restu Anda.
                  </p>

                  {/* 2. MINI KALENDER + DUA MEDALI HATI BURGUNDY (IKONIK!) */}
                  <div className="hr-cal-hearts-grid">
                    <div className="hr-mini-cal" data-hr-reveal="keepsake-flip">
                      <div className="hr-cal-month">{calendarData.title}</div>
                      <div className="hr-cal-grid">
                        {["SN", "SL", "RB", "KM", "JM", "SB", "MG"].map((d) => (
                          <span key={d} className="hr-cal-dow">
                            {d}
                          </span>
                        ))}
                        {calendarData.cells.map((dayNum, idx) => (
                          <span
                            key={idx}
                            className={`hr-cal-day${
                              dayNum === calendarData.highlightDay ? " is-wedding" : ""
                            }`}
                          >
                            <span>{dayNum ?? ""}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="hr-hearts-pair" data-hr-reveal="heart-wax-stamp">
                      <ScallopedHeartBadge
                        title="AKAD"
                        subtitle={hariAcara}
                        time={akadJam.replace(/Pkl\.\s*/i, "").slice(0, 9)}
                      />
                      <ScallopedHeartBadge
                        title="RESEPSI"
                        subtitle={hariAcara}
                        time={resepsiJam.replace(/Pkl\.\s*/i, "").slice(0, 9)}
                        elevated
                      />
                    </div>
                  </div>

                  {/* 3. COUNTDOWN */}
                  {showCountdown ? (
                    <div className="hr-card" data-hr-reveal="countdown-keepsake">
                      <p className="hr-eyebrow">Menuju Hari Bahagia</p>
                      <div className="hr-countdown">
                        <div className="hr-countdown-box">
                          <b>{countdown.days}</b>
                          <small>Hari</small>
                        </div>
                        <div className="hr-countdown-box">
                          <b>{countdown.hours}</b>
                          <small>Jam</small>
                        </div>
                        <div className="hr-countdown-box">
                          <b>{countdown.minutes}</b>
                          <small>Menit</small>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* 4. PROFIL 2 MEMPELAI */}
                  {showCoupleProfile ? (
                    <>
                      <div className="hr-divider" data-hr-reveal="lace-stitch" aria-hidden="true">
                        <span>♥</span>
                      </div>
                      <div className="hr-couple-profiles">
                        <div data-hr-reveal="cameo-left">
                          <div className="hr-profile-avatar">
                            {fotoMempelaiPria ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img src={fotoMempelaiPria} alt={coupleParts.first} />
                            ) : (
                              <span style={{ fontSize: 13, fontWeight: 700 }}>Pria</span>
                            )}
                          </div>
                          <h3
                            className="hr-script"
                            style={{ marginTop: 8, fontSize: 28, color: "var(--hr-maroon)" }}
                          >
                            {coupleParts.first}
                          </h3>
                          <p style={{ fontSize: 13, color: "var(--hr-muted)" }}>
                            Putra Keluarga Besar
                          </p>
                        </div>
                        <span
                          className="hr-script"
                          style={{ fontSize: 32, color: "var(--hr-maroon)", marginTop: -24 }}
                          data-hr-reveal="heart-pop"
                          aria-hidden="true"
                        >
                          &amp;
                        </span>
                        <div data-hr-reveal="cameo-right">
                          <div className="hr-profile-avatar">
                            {fotoMempelaiWanita ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img src={fotoMempelaiWanita} alt={coupleParts.second} />
                            ) : (
                              <span style={{ fontSize: 13, fontWeight: 700 }}>Wanita</span>
                            )}
                          </div>
                          <h3
                            className="hr-script"
                            style={{ marginTop: 8, fontSize: 28, color: "var(--hr-maroon)" }}
                          >
                            {coupleParts.second}
                          </h3>
                          <p style={{ fontSize: 13, color: "var(--hr-muted)" }}>
                            Putri Keluarga Besar
                          </p>
                        </div>
                      </div>
                    </>
                  ) : null}

                  {/* 5. DETAIL JADWAL & LOKASI MAPS */}
                  {showAkadResepsi ? (
                    <div className="hr-dual-cards">
                      <div className="hr-event-card" data-hr-reveal="keepsake-flip">
                        <p className="hr-eyebrow" style={{ fontSize: 11, color: "var(--hr-maroon)" }}>
                          Akad Nikah
                        </p>
                        <strong style={{ display: "block", marginTop: 6, fontSize: 17 }}>
                          {hariAcara}, {tanggalAcara}
                        </strong>
                        <p style={{ fontSize: 15, fontWeight: 700, color: "var(--hr-crimson)", marginTop: 3 }}>
                          {akadJam}
                        </p>
                        <p style={{ fontSize: 13.5, color: "var(--hr-muted)", marginTop: 4 }}>
                          {akadLokasi}
                        </p>
                      </div>
                      <div
                        className="hr-event-card"
                        data-hr-reveal="keepsake-flip"
                        data-hr-delay="2"
                      >
                        <p className="hr-eyebrow" style={{ fontSize: 11, color: "var(--hr-maroon)" }}>
                          Resepsi
                        </p>
                        <strong style={{ display: "block", marginTop: 6, fontSize: 17 }}>
                          {hariAcara}, {tanggalAcara}
                        </strong>
                        <p style={{ fontSize: 15, fontWeight: 700, color: "var(--hr-crimson)", marginTop: 3 }}>
                          {resepsiJam}
                        </p>
                        <p style={{ fontSize: 13.5, color: "var(--hr-muted)", marginTop: 4 }}>
                          {resepsiLokasi}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="hr-card" data-hr-reveal="keepsake-flip">
                      <p className="hr-eyebrow" style={{ color: "var(--hr-maroon)" }}>
                        Waktu &amp; Tempat
                      </p>
                      <strong style={{ display: "block", marginTop: 6, fontSize: 19 }}>
                        {hariAcara}, {tanggalAcara}
                      </strong>
                      <p style={{ fontSize: 16, fontWeight: 700, color: "var(--hr-crimson)", marginTop: 2 }}>
                        {jamAcara}
                      </p>
                      <p style={{ fontSize: 15, color: "var(--hr-muted)", marginTop: 6 }}>{lokasi}</p>
                    </div>
                  )}

                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}
                    data-hr-reveal="ribbon-float"
                  >
                    <a
                      href={previewMode ? undefined : mapsUrl}
                      target={previewMode ? undefined : "_blank"}
                      rel={previewMode ? undefined : "noopener noreferrer"}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="hr-btn"
                      style={{ width: "100%" }}
                    >
                      Lihat Lokasi di Google Maps
                    </a>
                    <a
                      href={previewMode ? undefined : `/api/calendar/${data?.slug || "heirloom-romance"}`}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="hr-btn hr-btn-ghost"
                      style={{ width: "100%" }}
                    >
                      Simpan ke Kalender
                    </a>
                  </div>

                  {/* 6. GALERI PREWEDDING BESPOKE HEIRLOOM ROMANCE (8 FOTO) */}
                  {showGallery && !gridSpec.timelineBeforeGallery ? (
                    <div data-hr-reveal="keepsake-flip">
                      <HeirloomGallery
                        items={galleryItems}
                        kicker={gridSpec.galleryKicker}
                        title={gridSpec.galleryTitle}
                        coupleDisplay={coupleDisplay}
                        weddingYear={weddingYear}
                        maxSlots={galleryMaxSlots}
                        previewMode={previewMode}
                      />
                    </div>
                  ) : null}

                  {/* 7. KISAH CINTA / RUNDOWN */}
                  {showLoveStory || showRundown ? (
                    <div className="hr-card" data-hr-reveal="ribbon-float">
                      <p className="hr-eyebrow" style={{ color: "var(--hr-maroon)" }}>
                        {showLoveStory ? "Kisah Cinta Kami" : "Susunan Acara"}
                      </p>
                      <div className="hr-timeline">
                        {timelineItems.map((item, idx) => (
                          <div
                            key={`${item.time}-${idx}`}
                            className="hr-timeline-item"
                            data-hr-reveal="timeline-stitch"
                            style={{ transitionDelay: `${0.06 + idx * 0.08}s` }}
                          >
                            <span className="hr-timeline-dot" aria-hidden="true" />
                            <strong style={{ display: "block", fontSize: 16 }}>
                              {item.time ? `${item.time} · ` : ""}
                              {item.title}
                            </strong>
                            {item.desc ? (
                              <p style={{ fontSize: 14, color: "var(--hr-muted)" }}>{item.desc}</p>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* 8. DRESSCODE */}
                  {showDresscode ? (
                    <div className="hr-card" data-hr-reveal="ribbon-float">
                      <p className="hr-eyebrow" style={{ color: "var(--hr-maroon)" }}>
                        Dresscode Tamu
                      </p>
                      <p style={{ marginTop: 6, fontSize: 14.5, color: "var(--hr-muted)" }}>
                        {dresscodeNote}
                      </p>
                      <div
                        className="hr-swatches"
                        data-hr-reveal="swatch-beads"
                        aria-hidden="true"
                      >
                        {dresscodeColors.map((hex, idx) => (
                          <span key={`${hex}-${idx}`} style={{ background: hex }} />
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {showGallery && gridSpec.timelineBeforeGallery ? (
                    <div data-hr-reveal="keepsake-flip">
                      <HeirloomGallery
                        items={galleryItems}
                        kicker={gridSpec.galleryKicker}
                        title={gridSpec.galleryTitle}
                        coupleDisplay={coupleDisplay}
                        weddingYear={weddingYear}
                        maxSlots={galleryMaxSlots}
                        previewMode={previewMode}
                      />
                    </div>
                  ) : null}

                  {/* KAMI YANG BERBAHAGIA (Section Keluarga & Doa) */}
                  {orangBerbahagiaList.length > 0 || alamatKeluarga ? (
                    <div
                      className="hr-card"
                      style={{ textAlign: "center" }}
                      data-hr-reveal="keepsake-flip"
                    >
                      <p className="hr-eyebrow" style={{ color: "var(--hr-maroon)", marginBottom: 10 }}>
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
                                  color: "var(--hr-maroon)",
                                }}
                              >
                                {p.nama}
                              </div>
                            ) : null}
                            {p.keterangan ? (
                              <div
                                style={{
                                  fontSize: 14.5,
                                  color: "var(--hr-muted)",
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
                            color: "var(--hr-maroon)",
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
                            borderTop: "1px solid rgba(110, 20, 34, 0.16)",
                            fontSize: 13.5,
                            color: "var(--hr-muted)",
                            whiteSpace: "pre-line",
                          }}
                        >
                          {alamatKeluarga}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <div style={{ marginTop: 24 }} data-hr-reveal="ribbon-float">
                    <button
                      type="button"
                      className="hr-btn"
                      style={{ width: "100%" }}
                      onClick={() => goToSection(3)}
                    >
                      Lanjut ke RSVP &amp; Amplop →
                    </button>
                  </div>
                </>
              ) : null}

              {/* 9. PENUTUP, TURUT MENGUNDANG, RSVP & AMPLOP */}
              {showClosingBody ? (
                <>
                  <div style={{ paddingTop: 18 }} data-hr-reveal="ribbon-float" data-hr-delay="1">
                    <button
                      type="button"
                      className="hr-btn hr-btn-ghost"
                      style={{ minHeight: 38, fontSize: 15, padding: "0 18px" }}
                      onClick={() => goToSection(2)}
                    >
                      ← Kembali ke Detail Acara
                    </button>
                  </div>

                  {turutMengundangList.length > 0 ? (
                    <div
                      className="hr-card"
                      style={{ textAlign: "left" }}
                      data-hr-reveal="turut-letter"
                      data-hr-delay="2"
                    >
                      <p className="hr-eyebrow" style={{ textAlign: "center", color: "var(--hr-maroon)", marginBottom: 10 }}>
                        Turut Mengundang
                      </p>
                      <ol style={{ margin: 0, paddingLeft: 18, fontSize: 15.5, color: "var(--hr-ink)" }}>
                        {turutMengundangList.map((item, idx) => (
                          <li
                            key={idx}
                            style={{ padding: "4px 0", transitionDelay: `${0.06 + idx * 0.065}s` }}
                          >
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
                      color: "var(--hr-muted)",
                      padding: "0 8px",
                    }}
                    data-hr-reveal="ribbon-float"
                    data-hr-delay="2"
                  >
                    ” {ayat} ”
                  </p>

                  {/* RSVP LOVE-LETTER STATIONERY */}
                  <div className="hr-card hr-rsvp-box" data-hr-reveal="rsvp-loveletter">
                    {previewMode ? (
                      <div>{rsvpInner}</div>
                    ) : (
                      <form onSubmit={submitRsvp}>{rsvpInner}</form>
                    )}
                  </div>

                  {/* AMPLOP DIGITAL KEEPSAKE */}
                  {showAmplop ? (
                    <div className="hr-card hr-gift-keepsake" data-hr-reveal="gift-keepsake">
                      <p className="hr-eyebrow" style={{ color: "var(--hr-maroon)" }}>
                        Tanda Kasih
                      </p>
                      <h2 style={{ fontSize: 27, marginTop: 4, color: "var(--hr-maroon)" }}>
                        Amplop Digital
                      </h2>
                      <p style={{ marginTop: 6, fontSize: 14.5, color: "var(--hr-muted)" }}>
                        Doa restu Anda adalah hadiah terindah. Bila berkenan memberi tanda kasih:
                      </p>
                      <div className="hr-chips" data-hr-reveal="chips-wave">
                        {accountList.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            className="hr-chip"
                            aria-pressed={activeAcc?.id === item.id}
                            onClick={() => setSelectedAccId(item.id)}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                      {activeAcc ? (
                        <div className="hr-acc-card" data-hr-reveal="velvet-card">
                          <div style={{ fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "#E6D2B7" }}>
                            {activeAcc.type === "bank" ? "Transfer Bank" : "E-Wallet"}
                          </div>
                          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>
                            {activeAcc.type === "bank" ? `Bank ${activeAcc.label}` : activeAcc.label}
                          </div>
                          <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "0.08em", marginTop: 4 }}>
                            {activeAcc.no}
                          </div>
                          <div style={{ fontSize: 15, color: "#EBD9C1", marginTop: 4 }}>
                            a.n. {activeAcc.name}
                          </div>
                          <button
                            type="button"
                            onClick={copyAccount}
                            className="hr-btn hr-btn-cream"
                            style={{ width: "100%", marginTop: 14 }}
                          >
                            {copied ? "Nomor Tersalin ✓" : "Salin Nomor Rekening"}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <footer
                    className="hr-heirloom-footer"
                    style={{ marginTop: 26, fontSize: 14.5, color: "var(--hr-muted)" }}
                    data-hr-reveal="heirloom-finale"
                  >
                    <div className="hr-footer-seal-wrap" aria-hidden="true">
                      <span className="hr-footer-seal-halo" />
                      <span className="hr-footer-seal-heart">♥</span>
                    </div>
                    <p className="hr-footer-note">{footerText}</p>
                    <div
                      className="hr-script hr-footer-couple"
                      style={{ marginTop: 8, fontSize: 30, color: "var(--hr-maroon)" }}
                    >
                      {coupleParts.first} &amp; {coupleParts.second}
                    </div>
                  </footer>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
