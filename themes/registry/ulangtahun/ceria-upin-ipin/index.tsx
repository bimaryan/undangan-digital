"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { FallingCeriaUpinIpin } from "@/themes/shared/FallingCeriaUpinIpin";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { CeriaUpinIpinGallery } from "./CeriaUpinIpinGallery";
import { TropicalCornerGarlandSvg, TropicalSkyLinerSvg } from "./TropicalOrnamentsSvg";
import "./ceria-upin-ipin.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "1234 5678 90", name: "Keluarga Kenzo" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "0987 6543 21", name: "Keluarga Kenzo" },
  { id: "dana", type: "wallet", label: "DANA", no: "0812 3456 7890", name: "Keluarga Kenzo" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#F7C927", "#4FA9E3", "#2E8B57", "#E85D4A", "#FAF4E8"];

const DEFAULT_RUNDOWN = [
  {
    time: "15.00",
    title: "Open Gate & Kampung Durian VIP Pass",
    desc: "Registrasi tamu, pemakaian lanyard VIP Pass, dan sesi foto ceria bersama teman-teman.",
  },
  {
    time: "16.00",
    title: "Doa, Tiup Lilin & Potong Kue",
    desc: "Sambutan hangat keluarga, doa ulang tahun, dan tiup lilin meriah bersama.",
  },
  {
    time: "17.00",
    title: "Games Gasing, Ayam Goreng & Goodie Bag",
    desc: "Permainan tradisional seru, santap ayam goreng favorit, dan pembagian suvenir pesta.",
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

const UNSEAL_BURST_STARS = [
  { tx: "-126px", ty: "-132px", rot: "-42deg", delay: "0.02s", scale: 1.1 },
  { tx: "132px", ty: "-122px", rot: "38deg", delay: "0.05s", scale: 1.0 },
  { tx: "-156px", ty: "-16px", rot: "-64deg", delay: "0.08s", scale: 0.92 },
  { tx: "158px", ty: "-14px", rot: "52deg", delay: "0.06s", scale: 0.96 },
  { tx: "-96px", ty: "96px", rot: "-30deg", delay: "0.10s", scale: 0.88 },
  { tx: "110px", ty: "90px", rot: "44deg", delay: "0.11s", scale: 0.92 },
  { tx: "10px", ty: "-168px", rot: "16deg", delay: "0.03s", scale: 1.14 },
];

const UNSEAL_BURST_DOTS = [
  { tx: "-88px", ty: "-78px", size: 8, color: "#4FA9E3", delay: "0s" },
  { tx: "86px", ty: "-94px", size: 7, color: "#E85D4A", delay: "0.04s" },
  { tx: "-124px", ty: "26px", size: 8, color: "#F7C927", delay: "0.06s" },
  { tx: "120px", ty: "36px", size: 9, color: "#2E8B57", delay: "0.03s" },
  { tx: "-44px", ty: "-138px", size: 7, color: "#E85D4A", delay: "0.05s" },
  { tx: "52px", ty: "114px", size: 8, color: "#4FA9E3", delay: "0.08s" },
  { tx: "-58px", ty: "108px", size: 6, color: "#F7C927", delay: "0.09s" },
  { tx: "142px", ty: "-62px", size: 7, color: "#2E8B57", delay: "0.07s" },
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

function SunnyStarSvg() {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
      <path
        d="M12 2 L14.9 8.2 L21.8 9 L16.7 13.8 L18.1 20.6 L12 17.2 L5.9 20.6 L7.3 13.8 L2.2 9 L9.1 8.2 Z"
        fill="#F7C927"
        stroke="#E59A17"
        strokeWidth="1"
      />
    </svg>
  );
}

export default function CeriaUpinIpinTheme({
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
  const [sealPhase, setSealPhase] = useState<"sealed" | "unsealing" | "opened">(
    previewMode && previewSection && previewSection > 1 ? "opened" : "sealed"
  );
  const [beckonStage, setBeckonStage] = useState<"hidden" | "active" | "exiting">("hidden");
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

  // Content fields with cheerful Ceria Upin & Ipin defaults
  const judulSampul = (dj.judul_sampul || "YOU ARE INVITED TO").trim();
  const celebrantName = (data?.nama_anak || "KENZO'S").trim();
  const labelAcara = (dj.label_acara || "5TH BIRTHDAY PARTY").replace(/:$/, "").trim();
  const parentName = (data?.nama_orang_tua || "Keluarga Bpk. Arif & Ibu Sari").trim();
  const sekeluargaText = (dj.sekeluarga || "Betul, betul, betul! Yuk rayakan bersama").trim();
  const ayatOrGreeting =
    data?.ayat?.trim() ||
    "Mari bermain gasing, seru-seruan bareng sahabat Kampung Durian, dan nikmati ayam goreng serta kue ulang tahun spesial bersama kami!";
  const footerText = (
    dj.footer_text || "Terima kasih sudah datang dan ikut memeriahkan hari ulang tahun ini!"
  ).trim();

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendar = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "19 September 2026").trim();
  const tanggalSampul = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const jamAcara = formatEventTime(dj.jam_acara || data?.jam, "Pukul 15.00 WIB");
  const lokasiAcara = (data?.lokasi || "Taman Bermain Kampung Durian, Jakarta").trim();
  const mapsUrl = (data?.maps_url || "").trim();
  const hiburanText = (
    data?.hiburan || "Lomba Gasing Kayu, Badut Ceria, Photo Booth & Pojok Ayam Goreng"
  ).trim();

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const dresscodeNote = (
    dj.dresscode_note || "Warna ceria Sunny Yellow, Sky Blue, Hijau Tropis, atau Coral"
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
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "Ceria Kampung Durian";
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
    if (sealPhase !== "sealed") return;
    setSealPhase("unsealing");
    setBurstKey((k) => k + 1);

    // Beat 1 (180ms): Upin & Ipin pop forward to center stage performing lively "Mari sini!" beckoning gesture
    scheduleTimer(() => {
      setBeckonStage("active");
    }, 180);

    // Beat 2 (1550ms): Upin & Ipin hop cheerfully as Section 2 blooms into place
    scheduleTimer(() => {
      setBeckonStage("exiting");
      setSealPhase("opened");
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
        setBeckonStage("hidden");
      }, 420);
      scheduleTimer(() => {
        setPageTurn((prev) => ({ ...prev, phase: "idle" }));
      }, 980);
    }, 1580);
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
    }, 420);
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
          slug: data?.slug || "ceria-upin-ipin",
          nama: rsvpNama.trim(),
          hadir: rsvpHadir,
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim RSVP");
      setRsvpMsg("Hore! Konfirmasi kehadiran & ucapan Anda sudah tercatat.");
      setRsvpUcapan("");
    } catch {
      setRsvpMsg("Gagal mengirim ucapan. Silakan coba beberapa saat lagi.");
    } finally {
      setRsvpLoading(false);
    }
  };

  const gallerySectionBlock = showGallery ? (
    <CeriaUpinIpinGallery spec={gridSpec} items={galleryItems} previewMode={previewMode} />
  ) : null;

  return (
    <div className={`theme-ceria-upin-ipin${previewMode ? " is-preview" : ""}`}>
      <FallingCeriaUpinIpin
        count={previewMode ? 12 : 18}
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

      {/* ==================== LIVE ANIMATED UPIN & IPIN "MARI SINI!" OPENING WELCOME STAGE ==================== */}
      {beckonStage !== "hidden" ? (
        <div
          className={`ui-beckon-stage is-${beckonStage}${previewMode ? " is-contained" : ""}`}
          aria-live="polite"
        >
          <div className="ui-beckon-sunburst" aria-hidden="true" />

          <div className="ui-beckon-actor">
            {/* Joyful Comic Speech Bubble */}
            <div className="ui-beckon-bubble">
              <span className="ui-beckon-bubble-main">Mari sini! Yuk masuk ke pesta!</span>
              <span className="ui-beckon-bubble-sub">Betul, betul, betul! ★</span>
            </div>

            {/* Ultra-Sharp Animated Beckoning Pose + Dynamic Hand Motion Arcs */}
            <div className="ui-beckon-character-wrap">
              {/* Left & Right Comic Beckoning Motion Lines pulsing beside their curled hands */}
              <svg
                viewBox="0 0 60 60"
                className="ui-beckon-arc is-left"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M42 12 C24 20, 22 40, 38 48"
                  stroke="#F7C927"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path
                  d="M28 16 C14 23, 13 38, 25 45"
                  stroke="#4FA9E3"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
              <svg
                viewBox="0 0 60 60"
                className="ui-beckon-arc is-right"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M18 12 C36 20, 38 40, 22 48"
                  stroke="#F7C927"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path
                  d="M32 16 C46 23, 47 38, 35 45"
                  stroke="#4FA9E3"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ceria-upin-ipin-beckon.png"
                alt="Upin & Ipin mengajak mari sini"
                className="ui-beckon-img"
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* ==================== SECTION 1: 1:1 LAYERED CERIA UPIN & IPIN DIORAMA COVER ==================== */}
      {!effectiveIsOpen ? (
        <section
          className={`ui-cover${sealPhase === "unsealing" ? " is-unsealing" : ""}`}
          aria-label="Sampul Undangan Ceria Upin & Ipin"
        >
          <div className="ui-diorama-stage">
            {/* 1. TOP-LEFT OPEN SUNNY YELLOW ENVELOPE WITH SKY-BLUE TROPICAL LEAF LINER */}
            <div className="ui-dio-envelope" aria-hidden="true">
              <div className="ui-dio-env-flap">
                <div className="ui-dio-env-liner">
                  <TropicalSkyLinerSvg />
                </div>
              </div>
              <div className="ui-dio-env-body" />
            </div>

            {/* CLICKABLE GLOSSY GOLDEN "U&I" WAX SEAL */}
            <div className="ui-dio-wax-wrap">
              <span className="ui-seal-halo" aria-hidden="true" />
              {sealPhase === "unsealing" ? (
                <div className="ui-unseal-burst" aria-hidden="true">
                  {UNSEAL_BURST_STARS.map((st, idx) => (
                    <span
                      key={`st-${idx}`}
                      className="ui-burst-star"
                      style={
                        {
                          "--tx": st.tx,
                          "--ty": st.ty,
                          "--rot": st.rot,
                          "--sc": st.scale,
                          animationDelay: st.delay,
                        } as React.CSSProperties
                      }
                    >
                      <SunnyStarSvg />
                    </span>
                  ))}
                  {UNSEAL_BURST_DOTS.map((dt, idx) => (
                    <span
                      key={`dt-${idx}`}
                      className="ui-burst-dot"
                      style={
                        {
                          width: dt.size,
                          height: dt.size,
                          backgroundColor: dt.color,
                          "--tx": dt.tx,
                          "--ty": dt.ty,
                          animationDelay: dt.delay,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              ) : null}
              <button
                type="button"
                onClick={handleOpenInvitation}
                className="ui-dio-wax-btn"
                aria-label="Klik segel lilin emas U&I untuk membuka undangan"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ceria-upin-ipin-wax-seal.png"
                  alt="Segel Emas U&I"
                  className="ui-wax-seal-img"
                />
              </button>
            </div>

            {/* 2. CENTER DIE-CUT WARM IVORY TROPICAL MAIN CARD */}
            <div className="ui-dio-card-wrap">
              <div className="ui-diecut-card">
                <TropicalCornerGarlandSvg hibiscusColor="coral" className="ui-corner-garland is-tl" />
                <TropicalCornerGarlandSvg hibiscusColor="yellow" className="ui-corner-garland is-tr" />
                <TropicalCornerGarlandSvg hibiscusColor="coral" className="ui-corner-garland is-bl" />
                <TropicalCornerGarlandSvg hibiscusColor="coral" className="ui-corner-garland is-br" />

                <div className="ui-card-inner">
                  <span className="ui-cover-kicker">{judulSampul}</span>

                  {/* Authentic 3D Upin & Ipin + 2 Crispy Fried Chicken Drumsticks */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/ceria-upin-ipin-hero.png?v=2"
                    alt="Upin & Ipin Ceria"
                    className="ui-hero-img"
                  />

                  <h1 className="ui-cover-name">{celebrantName}</h1>
                  <p className="ui-cover-sub">{labelAcara}</p>
                  <p className="ui-cover-meta">
                    {tanggalSampul} | {jamAcara}
                    <br />
                    {lokasiAcara}
                  </p>

                  <button
                    type="button"
                    onClick={handleOpenInvitation}
                    className="ui-open-btn"
                  >
                    <span>Buka Undangan</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
                <span className="ui-cover-fold-sheen" aria-hidden="true" />
              </div>
            </div>

            {/* 3. BOTTOM-LEFT TROPICAL ARCH RSVP & GUEST CARD */}
            <div className="ui-dio-arch">
              <div className="ui-dio-arch-inner">
                <div className="ui-dio-arch-title">RSVP</div>
                <div className="ui-dio-arch-sub">{labelAcara}</div>
                <div className="ui-dio-arch-rule" aria-hidden="true" />
                <div className="ui-dio-guest-label">Kepada Yth.</div>
                <div className="ui-dio-guest-name">{guestName}</div>
              </div>
            </div>

            {/* 4. BOTTOM-RIGHT "KAMPUNG DURIAN VIP PASS" LANYARD BADGE */}
            <div className="ui-dio-vip-pass" aria-hidden="true">
              <div className="ui-lanyard-strap" />
              <div className="ui-lanyard-clip" />
              <div className="ui-vip-badge-body">
                <div className="ui-vip-badge-title">
                  KAMPUNG
                  <br />
                  DURIAN
                </div>
                <div className="ui-vip-badge-sub">VIP PASS</div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ceria-upin-ipin-hero.png?v=2"
                  alt=""
                  className="ui-vip-badge-img"
                />
              </div>
            </div>
          </div>
        </section>
      ) : (
        <main className="ui-stage">
          {/* Sunny Yellow & Sky Blue Tropical Breeze Veil during Section Switch */}
          {pageTurn.phase !== "idle" && pageTurn.phase !== "cover-enter" ? (
            <div
              key={pageTurn.sweepKey}
              className={`ui-page-veil is-${pageTurn.dir}${previewMode ? " is-contained" : ""}`}
              aria-hidden="true"
            >
              <span className="ui-veil-silk" />
              <span className="ui-veil-star is-1">
                <SunnyStarSvg />
              </span>
              <span className="ui-veil-star is-2">
                <SunnyStarSvg />
              </span>
              <span className="ui-veil-star is-3">
                <SunnyStarSvg />
              </span>
            </div>
          ) : null}

          <div
            className={`ui-main-card-outer${
              pageTurn.phase !== "idle"
                ? ` is-turn-${pageTurn.phase} is-dir-${pageTurn.dir}`
                : ""
            }`}
          >
            <div className="ui-main-card">
              <span className="ui-card-sheen" aria-hidden="true" />

              <TropicalCornerGarlandSvg hibiscusColor="coral" className="ui-corner-garland is-tl" />
              <TropicalCornerGarlandSvg hibiscusColor="yellow" className="ui-corner-garland is-tr" />
              <TropicalCornerGarlandSvg hibiscusColor="coral" className="ui-corner-garland is-bl" />
              <TropicalCornerGarlandSvg hibiscusColor="coral" className="ui-corner-garland is-br" />

              <div
                key={`sec-${effectiveSection}-${pageTurn.sweepKey}`}
                className={`ui-body${
                  pageTurn.phase === "entering" || pageTurn.phase === "cover-enter"
                    ? " is-cascade"
                    : ""
                }`}
              >
                {effectiveSection === 2 ? (
                  /* ==================== SECTION 2: DETAIL ACARA, RUNDOWN, DRESSCODE & GALERI ==================== */
                  <>
                    {showProfilUtama ? (
                      <section className="ui-profile-section">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/ceria-upin-ipin-hero.png?v=2"
                          alt="Upin & Ipin"
                          className="ui-hero-compact"
                        />

                        {profilePhotoUrl ? (
                          <div className="ui-profile-photo-wrap">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={profilePhotoUrl}
                              alt={celebrantName}
                              className="ui-profile-photo"
                            />
                          </div>
                        ) : null}

                        <span className="ui-kicker">{judulSampul}</span>
                        <h2 className="ui-celebrant-name">{celebrantName}</h2>
                        <p className="ui-event-sky">{labelAcara}</p>

                        <div className="ui-tropical-rule" aria-hidden="true">
                          <span className="ui-tropical-rule-line" />
                          <span className="ui-tropical-star">★</span>
                          <span className="ui-tropical-rule-line" />
                        </div>

                        <p className="ui-parent-line">
                          {sekeluargaText}
                          <strong>{parentName}</strong>
                        </p>

                        <blockquote className="ui-greeting-quote">{ayatOrGreeting}</blockquote>
                      </section>
                    ) : null}

                    {/* COUNTDOWN & WAKTU / LOKASI */}
                    <section>
                      <div className="ui-section-head">
                        <span className="ui-kicker">Save The Date</span>
                        <h3 className="ui-section-title">Waktu &amp; Lokasi</h3>
                        <div className="ui-tropical-rule" aria-hidden="true">
                          <span className="ui-tropical-rule-line" />
                          <span className="ui-tropical-star">★</span>
                          <span className="ui-tropical-rule-line" />
                        </div>
                      </div>

                      {showCountdown ? (
                        <div className="ui-countdown-grid" aria-label="Hitung mundur acara">
                          <div className="ui-count-box">
                            <span className="ui-count-val">{countdown.days}</span>
                            <span className="ui-count-lbl">Hari</span>
                          </div>
                          <div className="ui-count-box">
                            <span className="ui-count-val">{countdown.hours}</span>
                            <span className="ui-count-lbl">Jam</span>
                          </div>
                          <div className="ui-count-box">
                            <span className="ui-count-val">{countdown.mins}</span>
                            <span className="ui-count-lbl">Menit</span>
                          </div>
                          <div className="ui-count-box">
                            <span className="ui-count-val">{countdown.secs}</span>
                            <span className="ui-count-lbl">Detik</span>
                          </div>
                        </div>
                      ) : null}

                      <div className="ui-event-card">
                        <div className="ui-cal-head">{calendar.monthYear}</div>
                        <div className="ui-cal-grid" aria-hidden="true">
                          {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((dow) => (
                            <span key={dow} className="ui-cal-dow">
                              {dow}
                            </span>
                          ))}
                          {calendar.cells.map((day, idx) => (
                            <span
                              key={idx}
                              className={`ui-cal-day${day === calendar.highlightDay ? " is-active" : ""}`}
                            >
                              {day ?? ""}
                            </span>
                          ))}
                        </div>

                        <div className="ui-detail-list">
                          <div className="ui-detail-row">
                            <strong>{tanggalSampul}</strong>
                          </div>
                          <div className="ui-detail-row">{jamAcara}</div>
                          <div className="ui-detail-row">{lokasiAcara}</div>
                        </div>

                        {mapsUrl ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ui-maps-btn"
                          >
                            <span>Buka Google Maps</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        ) : null}
                      </div>
                    </section>

                    {!gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                    {/* RUNDOWN SESI ACARA (Standard Ulang Tahun, opsional dapat dimatikan) */}
                    {showRundown ? (
                      <section>
                        <div className="ui-section-head">
                          <span className="ui-kicker">Serunya Pesta</span>
                          <h3 className="ui-section-title">Rundown Acara</h3>
                          <div className="ui-tropical-rule" aria-hidden="true">
                            <span className="ui-tropical-rule-line" />
                            <span className="ui-tropical-star">★</span>
                            <span className="ui-tropical-rule-line" />
                          </div>
                        </div>

                        <div className="ui-rundown-list">
                          {rundownItems.map((item, idx) => (
                            <div key={idx} className="ui-rundown-item">
                              {item.time ? (
                                <span className="ui-rundown-time">{item.time}</span>
                              ) : null}
                              <h4 className="ui-rundown-title">{item.title}</h4>
                              {item.desc ? <p className="ui-rundown-desc">{item.desc}</p> : null}
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null}

                    {gridSpec.timelineBeforeGallery ? gallerySectionBlock : null}

                    {/* DRESSCODE PALETTE */}
                    {showDresscode ? (
                      <section>
                        <div className="ui-section-head">
                          <span className="ui-kicker">Kostum Ceria</span>
                          <h3 className="ui-section-title">Dresscode</h3>
                          <div className="ui-tropical-rule" aria-hidden="true">
                            <span className="ui-tropical-rule-line" />
                            <span className="ui-tropical-star">★</span>
                            <span className="ui-tropical-rule-line" />
                          </div>
                        </div>

                        <div className="ui-dresscode-box">
                          <div className="ui-swatch-row">
                            {dresscodeSwatches.map((hex, idx) => (
                              <span
                                key={`${hex}-${idx}`}
                                className="ui-swatch-dot"
                                style={{ backgroundColor: hex }}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <p className="ui-dresscode-note">{dresscodeNote}</p>
                        </div>
                      </section>
                    ) : null}

                    {/* HIBURAN */}
                    {showHiburan ? (
                      <section>
                        <div className="ui-section-head">
                          <span className="ui-kicker">Main &amp; Seru-Seruan</span>
                          <h3 className="ui-section-title">Hiburan &amp; Sajian</h3>
                          <div className="ui-tropical-rule" aria-hidden="true">
                            <span className="ui-tropical-rule-line" />
                            <span className="ui-tropical-star">★</span>
                            <span className="ui-tropical-rule-line" />
                          </div>
                        </div>
                        <div className="ui-hiburan-box">{hiburanText}</div>
                      </section>
                    ) : null}

                    {/* TOMBOL LANJUT KE SECTION 3 (TANPA TOMBOL KEMBALI KE SAMPUL) */}
                    <div className="ui-nav-row">
                      <button
                        type="button"
                        onClick={() => goSection(3)}
                        className="ui-nav-btn"
                      >
                        <span>Konfirmasi Kehadiran &amp; Ucapan</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </>
                ) : (
                  /* ==================== SECTION 3: TURUT MENGUNDANG, AMPLOP DIGITAL & RSVP ==================== */
                  <>
                    {/* TURUT MENGUNDANG (selalu paling atas Section 3 bila aktif) */}
                    {showTurutMengundang && turutList.length > 0 ? (
                      <section>
                        <div className="ui-section-head">
                          <span className="ui-kicker">Keluarga Besar</span>
                          <h3 className="ui-section-title">Turut Mengundang</h3>
                          <div className="ui-tropical-rule" aria-hidden="true">
                            <span className="ui-tropical-rule-line" />
                            <span className="ui-tropical-star">★</span>
                            <span className="ui-tropical-rule-line" />
                          </div>
                        </div>
                        <div className="ui-turut-box">
                          <ul className="ui-turut-list">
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
                        <div className="ui-section-head">
                          <span className="ui-kicker">Birthday Gift</span>
                          <h3 className="ui-section-title">Kirim Hadiah</h3>
                          <div className="ui-tropical-rule" aria-hidden="true">
                            <span className="ui-tropical-rule-line" />
                            <span className="ui-tropical-star">★</span>
                            <span className="ui-tropical-rule-line" />
                          </div>
                        </div>

                        <div className="ui-gift-box">
                          {accounts.length > 1 ? (
                            <div className="ui-bank-tabs">
                              {accounts.map((acc, idx) => (
                                <button
                                  key={`${acc.label}-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    setSelectedAccIdx(idx);
                                    setCopiedAcc(false);
                                  }}
                                  className={`ui-bank-tab${selectedAccIdx === idx ? " is-active" : ""}`}
                                >
                                  {acc.label}
                                </button>
                              ))}
                            </div>
                          ) : null}

                          <div className="ui-bank-number">{activeAccount.no}</div>
                          <div className="ui-bank-holder">
                            {activeAccount.label} · a.n. {activeAccount.name}
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="ui-copy-btn"
                          >
                            {copiedAcc ? "✓ Nomor Disalin" : "Salin Nomor Rekening"}
                          </button>
                        </div>
                      </section>
                    ) : null}

                    {/* RSVP & UCAPAN (tanpa daftar riwayat ucapan publik tamu lain) */}
                    <section>
                      <div className="ui-section-head">
                        <span className="ui-kicker">RSVP Kampung Durian</span>
                        <h3 className="ui-section-title">Konfirmasi &amp; Ucapan</h3>
                        <div className="ui-tropical-rule" aria-hidden="true">
                          <span className="ui-tropical-rule-line" />
                          <span className="ui-tropical-star">★</span>
                          <span className="ui-tropical-rule-line" />
                        </div>
                      </div>

                      <form onSubmit={handleRsvpSubmit} className="ui-rsvp-form">
                        <div className="ui-field">
                          <label htmlFor="ui-rsvp-nama">Nama Tamu</label>
                          <input
                            id="ui-rsvp-nama"
                            type="text"
                            className="ui-input"
                            value={rsvpNama}
                            onChange={(e) => setRsvpNama(e.target.value)}
                            placeholder="Tuliskan nama Anda"
                            required
                          />
                        </div>

                        <div className="ui-field">
                          <label>Konfirmasi Kehadiran</label>
                          <div className="ui-attend-row">
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(true)}
                              className={`ui-attend-btn${rsvpHadir ? " is-active" : ""}`}
                            >
                              ✓ Siap Hadir!
                            </button>
                            <button
                              type="button"
                              onClick={() => setRsvpHadir(false)}
                              className={`ui-attend-btn${!rsvpHadir ? " is-active" : ""}`}
                            >
                              Maaf Berhalangan
                            </button>
                          </div>
                        </div>

                        <div className="ui-field">
                          <label htmlFor="ui-rsvp-ucapan">Ucapan &amp; Doa</label>
                          <textarea
                            id="ui-rsvp-ucapan"
                            className="ui-textarea"
                            value={rsvpUcapan}
                            onChange={(e) => setRsvpUcapan(e.target.value)}
                            placeholder="Tuliskan doa dan ucapan ceria untuk yang berulang tahun..."
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={rsvpLoading}
                          className="ui-submit-btn"
                        >
                          {rsvpLoading ? "Mengirim..." : "Kirim Konfirmasi"}
                        </button>

                        {rsvpMsg ? <p className="ui-rsvp-msg">{rsvpMsg}</p> : null}
                      </form>
                    </section>

                    <div className="ui-nav-row">
                      <button
                        type="button"
                        onClick={() => goSection(2)}
                        className="ui-nav-btn is-secondary"
                      >
                        <span aria-hidden="true">←</span>
                        <span>Kembali ke Detail Acara</span>
                      </button>
                    </div>

                    <footer className="ui-footer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/ceria-upin-ipin-wax-seal.png"
                        alt=""
                        aria-hidden="true"
                        className="ui-footer-seal"
                      />
                      <p className="ui-footer-text">{footerText}</p>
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
