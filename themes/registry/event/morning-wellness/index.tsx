"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type {
  AccountItem,
  CategoryId,
  EventLineupItem,
  HostPerson,
  ThemeProps,
} from "@/themes/types";
import { FallingWellnessLeaves } from "./FallingWellnessLeaves";
import {
  MorningWellnessOverlay,
  type WellnessOriginRect,
} from "./MorningWellnessOverlay";
import { WellnessGallery } from "./WellnessGallery";
import {
  VellumEucalyptusBandSvg,
  WellnessDateIconSvg,
  WellnessLeafDividerSvg,
  WellnessLocationIconSvg,
  WellnessSunriseCrestSvg,
  WellnessTimeIconSvg,
} from "./WellnessOrnamentsSvg";
import "./morning-wellness.css";

const DEFAULT_ACCOUNTS: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "5510 3027 42", name: "Sanctuary Wellness Studio" },
  { id: "mandiri", type: "bank", label: "Bank Mandiri", no: "124 00 3027 815", name: "Mindful Yoga Club Jakarta" },
];

const DEFAULT_DRESSCODE_SWATCHES = ["#768D7D", "#D6C5AE", "#FCF9F3", "#C5A067", "#9DB0A2"];

const DEFAULT_RUNDOWN = [
  {
    time: "07.00",
    title: "Check-In, Aromatherapy & Herbal Welcome",
    desc: "Penyambutan peserta wanita, penataan matras sage & bolster, serta sajian infused water & teh kamomil hangat.",
  },
  {
    time: "07.30",
    title: "Gentle Vinyasa & Sunlit Mobility Flow",
    desc: "Latihan aliran yoga pagi yang ramah untuk semua level guna meregangkan tubuh dan membangkitkan energi pagi.",
  },
  {
    time: "08.30",
    title: "Pranayama Breathwork & Singing Bowl Sound Bath",
    desc: "Sesi olah napas sadar dan relaksasi mendalam diiringi getaran harmonis Tibetan singing bowl.",
  },
  {
    time: "09.15",
    title: "Mindful Journaling, Organic Herbal Tea & Sharing",
    desc: "Menikmati teh bunga organik & camilan sehat, menulis refleksi pagi, dan bertukar cerita bersama komunitas.",
  },
];

const DEFAULT_LINEUP: EventLineupItem[] = [
  {
    nama: "ALINA PRAMESWARI, RYT-500",
    peran: "Lead Instructor — Gentle Vinyasa & Mindful Flow",
    sesi: "07.30 WIB",
  },
  {
    nama: "LARASATI KUSUMA",
    peran: "Breathwork Facilitator & Sound Healing Practitioner",
    sesi: "08.30 WIB",
  },
  {
    nama: "DR. NADIA HANIFAH",
    peran: "Mindful Living Talk — Women's Morning Energy",
    sesi: "09.15 WIB",
  },
  {
    nama: "BOTANICA HERBAL BAR",
    peran: "Organic Chamomile Tea & Plant-Based Morning Bites",
    sesi: "09.35 WIB",
  },
];

const DEFAULT_COMMITTEE: HostPerson[] = [
  {
    nama: "Alya Rahmadhani",
    keterangan: "Founder & Community Host\nMindful Yoga Club Jakarta",
  },
  {
    nama: "Siti Kinanti",
    keterangan: "Studio Experience & Wellness Curator\nSanctuary Wellness Studio",
  },
  {
    nama: "Tiara Maheswari",
    keterangan: "Participant Registration & Hospitality\nWomen's Wellness Circle",
  },
];

const DEFAULT_PARTNERS = [
  "Sanctuary Wellness Studio — Kemang, Jakarta",
  "Mindful Yoga Club (Women's Community)",
  "Botanica Organic Herbal Tea & Linen",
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

function formatWhatsappHref(rawWa: string, eventTitle: string): string {
  const digits = rawWa.replace(/[^\d]/g, "");
  if (!digits) return "";
  const normalized = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("62")
      ? digits
      : `62${digits}`;
  const text = encodeURIComponent(
    `Halo Tim ${eventTitle}, saya ingin menanyakan informasi terkait registrasi / perlengkapan sesi yoga pagi.`
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

function normalizeExternalUrl(rawUrl: string): string {
  const clean = rawUrl.trim();
  if (!clean) return "";
  if (/^https?:\/\//i.test(clean)) return clean;
  return `https://${clean}`;
}

function formatEventTime(raw: unknown, fallback: string): string {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  const sqlTime = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (sqlTime) {
    return `Pukul ${sqlTime[1].padStart(2, "0")}.${sqlTime[2]} WIB – Selesai`;
  }
  return trimmed;
}

function parseEventDateObj(tanggal?: string | Date): Date {
  if (tanggal instanceof Date && !isNaN(tanggal.getTime())) return tanggal;
  if (typeof tanggal === "string" && tanggal.trim()) {
    const clean = tanggal.trim().slice(0, 10);
    const parsed = new Date(`${clean}T07:00:00+07:00`);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date("2027-01-30T07:00:00+07:00");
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

export default function MorningWellnessTheme({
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
    "Tamu Undangan";

  const [isOpen, setIsOpen] = useState(Boolean(previewMode && previewSection && previewSection > 1));
  const [isOpening, setIsOpening] = useState(false);
  const [sanctuaryActive, setSanctuaryActive] = useState(false);
  const [portalOriginRect, setPortalOriginRect] = useState<WellnessOriginRect | null>(null);
  const stageViewportRef = useRef<HTMLDivElement>(null);

  const [activeSection, setActiveSection] = useState<"agenda" | "rsvp">(
    previewSection === 3 ? "rsvp" : "agenda"
  );
  const [turnAnim, setTurnAnim] = useState<"idle" | "out-next" | "out-prev">("idle");
  const [veilKey, setVeilKey] = useState(0);
  const [veilActive, setVeilActive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // RSVP state
  const [rsvpName, setRsvpName] = useState(guestName !== "Tamu Undangan" ? guestName : "");
  const [rsvpOrg, setRsvpOrg] = useState("");
  const [rsvpHadir, setRsvpHadir] = useState(true);
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const timerRefs = useRef<number[]>([]);

  const effectiveIsOpen = previewMode && previewSection ? previewSection > 1 : isOpen;
  const effectiveSection: "agenda" | "rsvp" =
    previewMode && previewSection
      ? previewSection >= 3
        ? "rsvp"
        : "agenda"
      : activeSection;

  // Event Category Feature Flags (100% aligned with lib/orderPresets.ts)
  const rawFitur = Array.isArray(dj.fitur) ? dj.fitur : [];
  const hasFitur = rawFitur.length > 0;
  const fiturSet = new Set<string>(rawFitur);
  const isOn = (id: string, defaultOn: boolean) => (hasFitur ? fiturSet.has(id) : defaultOn);

  const showProfilUtama = isOn("profil_utama", true);
  const showCountdown = isOn("countdown", true);
  const showRundown = isOn("rundown", true);
  const showHiburan = isOn("hiburan", true);
  const showDresscode = isOn("dresscode", true);
  const showCommittee = isOn("susunan_kepanitiaan", true);
  const showGallery = isOn("galeri", true);
  const showMusik = isOn("musik", false) && dj.musik_disabled !== true;
  const showTurutMengundang = isOn("turut_mengundang", true);
  const showAmplop = isOn("amplop", false);

  const activeCategory: CategoryId = (data?.kategori || dj.kategori || "event") as CategoryId;
  const layoutId =
    dj.layout_id === "ringkas" || dj.layout_id === "galeri" || dj.layout_id === "editorial"
      ? dj.layout_id
      : "editorial";
  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);

  // Full 6-Point Event Standard Fields (Women's Morning Yoga & Mindful Wellness)
  const judulSampul = (dj.judul_sampul || "SUNLIT SANCTUARY & LINEN FLOW").trim();
  const namaEvent = (data?.nama_anak || "MORNING WELLNESS & MINDFUL YOGA").trim();
  const labelAcara = (dj.label_acara || "Gentle Vinyasa · Breathwork & Meditation · Herbal Tea")
    .replace(/:$/, "")
    .trim();
  const penyelenggara = (data?.nama_orang_tua || "Mindful Yoga Club Jakarta").trim();
  const kataPembuka = (dj.kata_pembuka || "").trim();
  const eventAccess =
    typeof dj.event_access === "string"
      ? dj.event_access.trim()
      : "Khusus Wanita · Matras, Bolster & Teh Herbal Organik Disediakan";
  const eventCtaLabel = (dj.event_cta_label || "Reservasi Matras / Wellness Pass").trim();
  const eventCtaUrl = normalizeExternalUrl(
    typeof dj.event_cta_url === "string" ? dj.event_cta_url : ""
  );
  const eventContactName = (
    typeof dj.event_contact_name === "string" ? dj.event_contact_name : ""
  ).trim();
  const eventContactWa = (
    typeof dj.event_contact_wa === "string" ? dj.event_contact_wa : ""
  ).trim();
  const eventContactHref = formatWhatsappHref(eventContactWa, namaEvent);

  const eventDateObj = parseEventDateObj(data?.tanggal);
  const eventTargetMs = eventDateObj.getTime();
  const calendarData = buildCalendarMonth(eventDateObj);

  const hariAcara = (dj.hari_acara || "Sabtu").trim();
  const tanggalAcara = (dj.tanggal_acara || "30 Januari 2027").trim();
  const dateDisplay = (dj.tanggal_sampul || `${hariAcara}, ${tanggalAcara}`).trim();
  const timeDisplay = formatEventTime(dj.jam_acara || data?.jam, "Pukul 07.00 – 10.00 WIB");
  const tempatSingkat = (dj.tempat_singkat || "Sanctuary Wellness Studio, Jakarta").trim();
  const lokasi = (
    data?.lokasi || "Sanctuary Wellness Studio, Jl. Kemang Selatan VIII No. 14, Jakarta Selatan"
  ).trim();
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;

  const hasCustomLineup =
    Array.isArray(dj.event_lineup) &&
    dj.event_lineup.some((item) => Boolean(item && (item.nama?.trim() || item.peran?.trim())));
  const structuredLineup: EventLineupItem[] = hasCustomLineup
    ? (dj.event_lineup as EventLineupItem[]).filter((item) =>
        Boolean(item && (item.nama?.trim() || item.peran?.trim()))
      )
    : data?.hiburan?.trim()
      ? []
      : DEFAULT_LINEUP;

  const hiburanList = (data?.hiburan || "")
    .split(/[,\n&]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const alamatPenyelenggara = (
    dj.alamat_keluarga || "Sanctuary Wellness Studio\nJl. Kemang Selatan VIII No. 14, Jakarta Selatan"
  ).trim();
  const sambutanAcara = (
    data?.ayat?.trim() ||
    "Awali pagi dengan napas tenang, gerakan yoga lembut bermandikan cahaya mentari pagi, serta kehangatan teh bunga organik di ruang aman khusus wanita."
  ).trim();
  const footerText = (
    dj.footer_text ||
    "Tarik napas perlahan, lepaskan penat, dan sampai bertemu di atas matras pagi nanti!"
  ).trim();

  const committeeList: HostPerson[] =
    Array.isArray(data?.orang_berbahagia) &&
    data.orang_berbahagia.some((p) => p?.nama?.trim())
      ? data.orang_berbahagia.filter((p) => p?.nama?.trim())
      : DEFAULT_COMMITTEE;

  const partnerList =
    Array.isArray(data?.turut_mengundang) &&
    data.turut_mengundang.some((t) => Boolean(t && t.trim()))
      ? data.turut_mengundang.filter((t) => Boolean(t && t.trim()))
      : DEFAULT_PARTNERS;

  const accounts: AccountItem[] =
    Array.isArray(data?.rekening) && data.rekening.length > 0 ? data.rekening : DEFAULT_ACCOUNTS;

  const rundownItems =
    Array.isArray(dj.timeline) && dj.timeline.length > 0 ? dj.timeline : DEFAULT_RUNDOWN;

  const galleryItems = Array.isArray(dj.gallery) ? dj.gallery : [];

  const dresscodeNote = (
    dj.dresscode_note || "Comfortable Activewear — Sage Green, Warm Sand, Oat Linen & Soft Ivory"
  ).trim();
  const dresscodeSwatches = resolveDresscodeColors(
    dj.dresscode_colors,
    dresscodeNote,
    DEFAULT_DRESSCODE_SWATCHES
  );

  const coverPhoto = (data?.foto_cover || "").trim();
  const acaraPhoto = (data?.foto_acara || coverPhoto || "").trim();
  const heroDisplayPhoto = coverPhoto || "/images/morning-wellness-editorial-cover.jpg";
  const eventYear = String(eventDateObj.getFullYear());
  const locationBadge = extractLocationRegion(tempatSingkat, lokasi, "JAKARTA SELATAN");

  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, eventTargetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, mins, secs });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [eventTargetMs]);

  useEffect(() => {
    const timers = timerRefs.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleOpenSanctuary = () => {
    if (previewMode) {
      onPreviewSectionChange?.(2);
      return;
    }
    if (isOpening || effectiveIsOpen) return;
    const rect = stageViewportRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      setPortalOriginRect({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
    } else {
      setPortalOriginRect(null);
    }
    setIsOpening(true);
    setSanctuaryActive(true);
  };

  const handleSanctuaryPeak = () => {
    setIsOpen(true);
    setIsOpening(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const handleSanctuaryComplete = () => {
    setSanctuaryActive(false);
  };

  const handleSwitchSection = (target: "agenda" | "rsvp") => {
    if (previewMode) {
      onPreviewSectionChange?.(target === "rsvp" ? 3 : 2);
      return;
    }
    if (target === effectiveSection || turnAnim !== "idle") return;
    setTurnAnim(target === "rsvp" ? "out-next" : "out-prev");
    setVeilKey((k) => k + 1);
    setVeilActive(true);

    const t1 = window.setTimeout(() => {
      setActiveSection(target);
      setTurnAnim("idle");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 260);
    const t2 = window.setTimeout(() => {
      setVeilActive(false);
    }, 660);
    timerRefs.current.push(t1, t2);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text.replace(/\s+/g, ""));
      setCopiedId(id);
      const t = window.setTimeout(() => setCopiedId(null), 1800);
      timerRefs.current.push(t);
    } catch {
      setCopiedId(id);
    }
  };

  const handleBuildGoogleCalendarUrl = () => {
    const startIso = eventDateObj.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const endDate = new Date(eventDateObj.getTime() + 3 * 60 * 60 * 1000);
    const endIso = endDate.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${judulSampul} — ${namaEvent}`,
      dates: `${startIso}/${endIso}`,
      location: lokasi,
      details: `${namaEvent} · ${penyelenggara}`,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const handleRsvpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) {
      setRsvpError("Mohon tulis nama Anda terlebih dahulu.");
      return;
    }
    setRsvpError(null);
    setRsvpSubmitting(true);

    if (previewMode || !data?.slug) {
      const t = window.setTimeout(() => {
        setRsvpSubmitting(false);
        setRsvpSubmitted(true);
      }, 360);
      timerRefs.current.push(t);
      return;
    }

    try {
      const formattedName = rsvpOrg.trim()
        ? `${rsvpName.trim()} (${rsvpOrg.trim()})`
        : rsvpName.trim();
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          nama: formattedName,
          hadir: rsvpHadir ? "Hadir" : "Berhalangan",
          ucapan: rsvpMessage.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim konfirmasi.");
      setRsvpSubmitted(true);
    } catch {
      setRsvpError("Konfirmasi belum terkirim, silakan coba lagi sebentar.");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const musicSrc = typeof dj.musik_url === "string" ? dj.musik_url.trim() : "";
  const musicTitle =
    typeof dj.musik_judul === "string" && dj.musik_judul.trim()
      ? dj.musik_judul.trim()
      : "Morning Wellness · Singing Bowl Ambient";

  return (
    <div className={`mwl-root${previewMode ? " is-preview" : ""}`}>
      {/* Full-Bleed Warm Sand Limestone, Raw Linen, Singing Bowl & Chamomile Tea Flat-Lay */}
      <div className="mwl-backdrop" aria-hidden="true" />

      {/* Gently Drifting Pale Eucalyptus Leaves, Oat Petals & Morning Sun-Motes */}
      <FallingWellnessLeaves density={effectiveIsOpen ? "calm" : "normal"} />

      {/* Signature Opening: Singing Bowl Resonance, Sheer Linen Drapes & Morning Sunrise */}
      <MorningWellnessOverlay
        active={sanctuaryActive}
        photoSrc={heroDisplayPhoto}
        isCustomPhoto={Boolean(coverPhoto)}
        originRect={portalOriginRect}
        judulSampul={judulSampul}
        namaEvent={namaEvent}
        tempatSingkat={tempatSingkat}
        onDoorsPeak={handleSanctuaryPeak}
        onComplete={handleSanctuaryComplete}
      />

      {/* Sage Eucalyptus & Champagne Oat Sweep Veil for Section 2 <-> Section 3 Turn */}
      <div
        key={veilKey}
        className={`mwl-sage-veil${veilActive ? " is-sweeping" : ""}`}
        aria-hidden="true"
      />

      {/* Music Player (When audio URL is configured & enabled) */}
      {showMusik && musicSrc && effectiveIsOpen && !previewMode ? (
        <MusicPlayer
          src={musicSrc}
          title={musicTitle}
          startTime={dj.musik_start}
          endTime={dj.musik_end}
        />
      ) : null}

      {/* ================================================================
          SECTION 1: EVENT POCKET-FOLDER COVER — SOFT IVORY, SAGE EUCALYPTUS & MUTED GOLD
          (Exact Locked Event Pocket-Folder Dimensions — Zero Wellness Pass Lanyard)
         ================================================================ */}
      {!effectiveIsOpen ? (
        <main className="mwl-cover-stage">
          <section
            className={`mwl-folder-shell${isOpening ? " is-opening" : ""}`}
            aria-label="Sampul Undangan Yoga Pagi Morning Wellness"
          >
            {/* Top Morning Wellness Status Ribbon */}
            <div className="mwl-folder-topbar">
              <span className="mwl-live-pill">
                <span className="mwl-live-dot" aria-hidden="true" />
                <span>{locationBadge}</span>
              </span>
              <span className="mwl-pass-code">YOGA · {eventYear}</span>
            </div>

            {/* Upper Recessed Widescreen Sunlit Minimalist Yoga Studio Window */}
            <div
              ref={stageViewportRef}
              className="mwl-stage-viewport"
              onClick={handleOpenSanctuary}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenSanctuary();
                }
              }}
              aria-label="Bunyikan singing bowl dan buka pintu studio yoga pagi"
            >
              <div className="mwl-stage-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroDisplayPhoto}
                  alt={
                    coverPhoto
                      ? `Poster ${namaEvent}`
                      : "Studio Yoga Pagi Minimalis dengan Jendela Lengkung, Matras Sage, dan Singing Bowl Kuningan"
                  }
                  className="mwl-stage-cover-photo"
                  style={{ objectPosition: coverPhoto ? "center 24%" : "center 52%" }}
                />
                <div className="mwl-stage-sheen" aria-hidden="true" />
                <div className="mwl-stage-badge">{judulSampul}</div>
              </div>
            </div>

            {/* Middle Morning Wellness Headline & Quick Specs */}
            <div className="mwl-poster-block">
              <h1 className="mwl-cover-title">{namaEvent}</h1>
              <div className="mwl-cover-sub">{labelAcara}</div>

              <div className="mwl-spec-lines">
                <div className="mwl-spec-primary">
                  {dateDisplay} · {timeDisplay}
                </div>
                <div className="mwl-spec-venue">{tempatSingkat}</div>
                {eventAccess ? <div className="mwl-spec-access">{eventAccess}</div> : null}
                {showDresscode ? (
                  <div className="mwl-spec-dress">Dress Code: {dresscodeNote}</div>
                ) : null}
              </div>
            </div>

            {/* Lower Slotted Sage-Eucalyptus Pocket-Folder with Tucked Sesi & Agenda Card */}
            <div className="mwl-pocket-zone">
              {/* Tucked-in Sesi & Agenda Card Wrapped in Frosted Vellum Eucalyptus Band */}
              <div className="mwl-tucked-card">
                <span className="mwl-tucked-kicker">SESI &amp; AGENDA ACARA</span>

                <div className="mwl-vellum-band">
                  <div className="mwl-vellum-art" aria-hidden="true">
                    <VellumEucalyptusBandSvg
                      className="mwl-vellum-svg"
                      label="MINDFUL PRACTICE & RSVP"
                    />
                  </div>
                  <button
                    type="button"
                    className={`mwl-seal-btn${isOpening ? " is-unsealing" : ""}`}
                    onClick={handleOpenSanctuary}
                    aria-label="Ketuk segel lilin daun dan matahari pagi untuk membuka undangan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/morning-wellness-wax-seal.png"
                      alt="Segel Lilin Emas Berukir Daun dan Matahari Pagi"
                      className="mwl-seal-img"
                    />
                  </button>
                </div>
              </div>

              {/* Front Sage-Eucalyptus Pocket Flap with Curved Center Thumb-Notch */}
              <div className="mwl-pocket-front">
                <div className="mwl-pocket-notch" aria-hidden="true" />

                <WellnessSunriseCrestSvg className="mwl-pocket-crest-svg" />

                {/* Personalized Guest Access Plaque */}
                <div className="mwl-guest-plaque" aria-label="Penerima Undangan Morning Wellness">
                  <span className="mwl-guest-kicker">WOMEN&apos;S CIRCLE · MORNING SANCTUARY</span>
                  <strong className="mwl-guest-name">{guestName}</strong>
                  <span className="mwl-guest-note">
                    Tunjukkan undangan ini di meja resepsi studio untuk check-in matras pagi
                  </span>
                </div>

                {/* Champagne Oat & Muted-Gold Open Studio CTA */}
                <button
                  type="button"
                  className="mwl-open-btn"
                  onClick={handleOpenSanctuary}
                  disabled={isOpening}
                >
                  <span>{isOpening ? "Membuka Studio Pagi..." : "Masuk ke Sanctuary"}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="mwl-cta-caption">
                  Ketuk studio yoga, segel daun emas, atau tombol di atas untuk membuka
                </span>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================
           OPENED INVITATION: SECTION 2 (SESI & FLOW) & SECTION 3 (HOST & RSVP)
           ================================================================ */
        <main className="mwl-content-shell">
          {effectiveSection === "agenda" ? (
            <article
              className={`mwl-sheet${turnAnim === "out-next" ? " is-turn-next" : ""}`}
              aria-label="Sesi Yoga dan Agenda Acara Morning Wellness"
            >
              {/* Wellness Masthead Header */}
              <header className="mwl-sheet-head">
                <span className="mwl-sheet-live-tag">
                  <span className="mwl-live-dot" aria-hidden="true" />
                  <span>{judulSampul}</span>
                </span>
                <WellnessSunriseCrestSvg className="mwl-sheet-crest" />
                <h2 className="mwl-sheet-title">{namaEvent}</h2>
                <div className="mwl-sheet-sub">{labelAcara}</div>
                <div className="mwl-sheet-org">Hosted by {penyelenggara}</div>

                {eventAccess ? <div className="mwl-access-pill">{eventAccess}</div> : null}

                {showProfilUtama ? (
                  <p className="mwl-sheet-intro">{kataPembuka || sambutanAcara}</p>
                ) : null}

                <WellnessLeafDividerSvg className="mwl-divider-svg" />

                {/* Optional Banner / Poster Photo */}
                {acaraPhoto ? (
                  <div className="mwl-acara-photo-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={acaraPhoto} alt={namaEvent} className="mwl-acara-photo" />
                  </div>
                ) : null}

                {/* Countdown Timer */}
                {showCountdown ? (
                  <div className="mwl-countdown" aria-label="Hitung mundur menuju sesi yoga pagi">
                    {[
                      { v: countdown.days, l: "Hari" },
                      { v: countdown.hours, l: "Jam" },
                      { v: countdown.mins, l: "Menit" },
                      { v: countdown.secs, l: "Detik" },
                    ].map((unit) => (
                      <div key={unit.l} className="mwl-cd-box">
                        <strong className="mwl-cd-val">{String(unit.v).padStart(2, "0")}</strong>
                        <span className="mwl-cd-lbl">{unit.l}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </header>

              {/* Waktu & Lokasi Studio + Interactive Calendar */}
              <section className="mwl-section" aria-label="Waktu dan Lokasi Studio Yoga">
                <div className="mwl-sec-head">
                  <span className="mwl-sec-kicker">{tempatSingkat}</span>
                  <h3 className="mwl-sec-title">Jadwal &amp; Lokasi Studio</h3>
                </div>

                <div className="mwl-event-grid">
                  <div className="mwl-info-stack">
                    <div className="mwl-info-card">
                      <div className="mwl-info-icon">
                        <WellnessDateIconSvg className="mwl-info-icon-svg" />
                      </div>
                      <div>
                        <span className="mwl-info-lbl">Hari &amp; Tanggal</span>
                        <strong className="mwl-info-val">{dateDisplay}</strong>
                      </div>
                    </div>

                    <div className="mwl-info-card">
                      <div className="mwl-info-icon">
                        <WellnessTimeIconSvg className="mwl-info-icon-svg" />
                      </div>
                      <div>
                        <span className="mwl-info-lbl">Waktu Sesi Pagi</span>
                        <strong className="mwl-info-val">{timeDisplay}</strong>
                      </div>
                    </div>

                    <div className="mwl-info-card">
                      <div className="mwl-info-icon">
                        <WellnessLocationIconSvg className="mwl-info-icon-svg" />
                      </div>
                      <div>
                        <span className="mwl-info-lbl">Lokasi Studio</span>
                        <strong className="mwl-info-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Month Card */}
                  <div className="mwl-cal-card" aria-label={`Kalender ${calendarData.monthYear}`}>
                    <div className="mwl-cal-head">{calendarData.monthYear}</div>
                    <div className="mwl-cal-dow">
                      {["M", "S", "S", "R", "K", "J", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="mwl-cal-days">
                      {calendarData.cells.map((day, idx) => (
                        <span
                          key={idx}
                          className={`mwl-cal-cell${
                            day === calendarData.highlightDay ? " is-active" : ""
                          }${day === null ? " is-empty" : ""}`}
                        >
                          {day ?? ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Google Maps + Google Calendar + Optional External Action CTA */}
                <div className="mwl-action-row">
                  <a
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="mwl-btn-primary"
                  >
                    Petunjuk Arah Maps →
                  </a>
                  <a
                    href={previewMode ? undefined : handleBuildGoogleCalendarUrl()}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                    className="mwl-btn-outline"
                  >
                    Simpan ke Kalender
                  </a>
                  {eventCtaUrl ? (
                    <a
                      href={previewMode ? undefined : eventCtaUrl}
                      target={previewMode ? undefined : "_blank"}
                      rel={previewMode ? undefined : "noopener noreferrer"}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="mwl-btn-outline is-accent"
                    >
                      {eventCtaLabel} ↗
                    </a>
                  ) : null}
                </div>
              </section>

              {/* Priority Event Feature: Rundown / Morning Flow Schedule */}
              {showRundown && rundownItems.length > 0 ? (
                <section className="mwl-section" aria-label="Susunan Sesi Yoga Pagi">
                  <div className="mwl-sec-head">
                    <span className="mwl-sec-kicker">Mindful Flow Timetable</span>
                    <h3 className="mwl-sec-title">Sesi &amp; Agenda Acara</h3>
                  </div>
                  <div className="mwl-timeline">
                    {rundownItems.map((item, idx) => (
                      <div key={idx} className="mwl-tl-item">
                        <span className="mwl-tl-time">{item.time}</span>
                        <div className="mwl-tl-body">
                          <strong>{item.title}</strong>
                          {item.desc ? <p>{item.desc}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Instruktur & Fasilitator Wellness (Structured or Hiburan Fallback) */}
              {showHiburan && (structuredLineup.length > 0 || hiburanList.length > 0) ? (
                <section className="mwl-section" aria-label="Instruktur dan Fasilitator Sesi">
                  <div className="mwl-sec-head">
                    <span className="mwl-sec-kicker">Instructors &amp; Facilitators</span>
                    <h3 className="mwl-sec-title">Instruktur &amp; Pengisi Sesi</h3>
                  </div>
                  {structuredLineup.length > 0 ? (
                    <div className="mwl-lineup-grid">
                      {structuredLineup.map((item, idx) => (
                        <div key={idx} className="mwl-lineup-card is-rich">
                          <div className="mwl-lineup-top">
                            <span className="mwl-lineup-num">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            {item.sesi ? (
                              <span className="mwl-lineup-sesi">{item.sesi}</span>
                            ) : null}
                          </div>
                          <strong>{item.nama || item.peran}</strong>
                          {item.nama && item.peran ? (
                            <span className="mwl-lineup-role">{item.peran}</span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mwl-lineup-grid">
                      {hiburanList.map((item, idx) => (
                        <div key={idx} className="mwl-lineup-card">
                          <span className="mwl-lineup-num">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <strong>{item}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ) : null}

              {/* Dresscode */}
              {showDresscode ? (
                <section className="mwl-section" aria-label="Panduan Busana Yoga Pagi">
                  <div className="mwl-sec-head">
                    <span className="mwl-sec-kicker">Mindful Attire</span>
                    <h3 className="mwl-sec-title">Dress Code</h3>
                  </div>
                  <div className="mwl-dress-box">
                    <div className="mwl-swatch-row">
                      {dresscodeSwatches.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="mwl-swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p className="mwl-dress-note">{dresscodeNote}</p>
                  </div>
                </section>
              ) : null}

              {/* Next Section CTA */}
              <div className="mwl-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("rsvp")}
                  className="mwl-nav-btn"
                >
                  <span>Host, Galeri Studio &amp; RSVP</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ) : (
            /* ================================================================
               SECTION 3: HOST/PANITIA, KONTAK PIC, PARTNER, GALERI, TIKET & RSVP
               ================================================================ */
            <article
              className={`mwl-sheet${turnAnim === "out-prev" ? " is-turn-prev" : ""}`}
              aria-label="Host Komunitas, Galeri Studio, dan Konfirmasi Kehadiran Morning Wellness"
            >
              <header className="mwl-sheet-head">
                <span className="mwl-sec-kicker">COMMUNITY HOSTS, STUDIO &amp; RSVP</span>
                <h2 className="mwl-sheet-title">Penyelenggara &amp; Registrasi</h2>
                <WellnessLeafDividerSvg className="mwl-divider-svg" />
              </header>

              {/* Susunan Host & Tim + Studio Desk + Kontak PIC WA */}
              {showCommittee ? (
                <section className="mwl-section" aria-label="Tim Penyelenggara Morning Wellness">
                  <div className="mwl-sec-head">
                    <span className="mwl-sec-kicker">Wellness Club Hosts</span>
                    <h3 className="mwl-sec-title">Susunan Penyelenggara</h3>
                  </div>
                  <div className="mwl-hosts-grid">
                    {committeeList.map((person, idx) => (
                      <div key={idx} className="mwl-host-card">
                        <strong>{person.nama}</strong>
                        {person.keterangan ? (
                          <p className="mwl-preline">{person.keterangan}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  {alamatPenyelenggara ? (
                    <div className="mwl-address-box">
                      <span className="mwl-info-lbl">Studio &amp; Registration Desk</span>
                      <p className="mwl-preline">{alamatPenyelenggara}</p>
                    </div>
                  ) : null}
                  {eventContactName || eventContactHref ? (
                    <div className="mwl-contact-box">
                      <div>
                        <span className="mwl-info-lbl">Narahubung / PIC Registrasi Matras</span>
                        <strong className="mwl-contact-name">
                          {eventContactName || "Tim Informasi Mindful Yoga Club"}
                        </strong>
                      </div>
                      {eventContactHref ? (
                        <a
                          href={previewMode ? undefined : eventContactHref}
                          target={previewMode ? undefined : "_blank"}
                          rel={previewMode ? undefined : "noopener noreferrer"}
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="mwl-btn-outline is-accent"
                        >
                          Hubungi via WhatsApp →
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </section>
              ) : null}

              {/* Partner, Studio & Komunitas Wanita */}
              {showTurutMengundang && partnerList.length > 0 ? (
                <section className="mwl-section" aria-label="Partner dan Komunitas Pendukung">
                  <div className="mwl-sec-head">
                    <span className="mwl-sec-kicker">Wellness Partners</span>
                    <h3 className="mwl-sec-title">Partner &amp; Komunitas Pendukung</h3>
                  </div>
                  <ul className="mwl-turut-list">
                    {partnerList.map((name, idx) => (
                      <li key={idx}>{name}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Event Showcase Gallery */}
              {showGallery && gridSpec.gallerySlotCount > 0 ? (
                <WellnessGallery spec={gridSpec} items={galleryItems} />
              ) : null}

              {/* Optional Pembayaran Registrasi Sesi / Kontribusi */}
              {showAmplop && accounts.length > 0 ? (
                <section className="mwl-section" aria-label="Pembayaran Registrasi Sesi Yoga">
                  <div className="mwl-sec-head">
                    <span className="mwl-sec-kicker">Session Pass &amp; Booking</span>
                    <h3 className="mwl-sec-title">Rekening Registrasi &amp; Kontribusi</h3>
                  </div>
                  <div className="mwl-family-cols">
                    {accounts.map((acc, idx) => {
                      const accKey = acc.id || `${acc.label}-${idx}`;
                      return (
                        <div key={accKey} className="mwl-bank-card">
                          <span className="mwl-bank-badge">{acc.label}</span>
                          <strong className="mwl-bank-no">{acc.no}</strong>
                          <span className="mwl-bank-name">a.n. {acc.name}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(accKey, acc.no)}
                            className="mwl-copy-btn"
                          >
                            {copiedId === accKey ? "✓ Tersalin" : "Salin Nomor"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* RSVP & Reservasi Matras */}
              <section className="mwl-section" aria-label="Konfirmasi Kehadiran Sesi Yoga Pagi">
                <div className="mwl-sec-head">
                  <span className="mwl-sec-kicker">Mat Reservation &amp; Confirmation</span>
                  <h3 className="mwl-sec-title">Konfirmasi Kehadiran (RSVP)</h3>
                </div>

                {rsvpSubmitted ? (
                  <div className="mwl-rsvp-done" role="status">
                    <h4>Matras Pagi Anda Sudah Tercatat!</h4>
                    <p>
                      Terima kasih telah melakukan konfirmasi kehadiran untuk{" "}
                      <strong>{namaEvent}</strong>. Sampai bertemu dengan napas tenang di studio!
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="mwl-rsvp-form">
                    <div className="mwl-field">
                      <label htmlFor="mwl-rsvp-name">Nama Lengkap</label>
                      <input
                        id="mwl-rsvp-name"
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tuliskan nama lengkap Anda"
                      />
                    </div>

                    <div className="mwl-field">
                      <label htmlFor="mwl-rsvp-org">
                        Komunitas / Level Yoga / Grup (Opsional)
                      </label>
                      <input
                        id="mwl-rsvp-org"
                        type="text"
                        value={rsvpOrg}
                        onChange={(e) => setRsvpOrg(e.target.value)}
                        placeholder="Contoh: Pemula / Mindful Club / Datang bersama teman"
                      />
                    </div>

                    <div className="mwl-field">
                      <span>Status Kehadiran</span>
                      <div className="mwl-rsvp-toggle">
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(true)}
                          className={`mwl-toggle-pill${rsvpHadir ? " is-active" : ""}`}
                        >
                          Siap Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpHadir(false)}
                          className={`mwl-toggle-pill${!rsvpHadir ? " is-active" : ""}`}
                        >
                          Berhalangan Hadir
                        </button>
                      </div>
                    </div>

                    <div className="mwl-field">
                      <label htmlFor="mwl-rsvp-msg">Catatan Khusus / Harapan Sesi</label>
                      <textarea
                        id="mwl-rsvp-msg"
                        rows={3}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Contoh: Butuh pinjam matras, alergi teh herbal tertentu, atau sapaan hangat..."
                      />
                    </div>

                    {rsvpError ? <p className="mwl-rsvp-error">{rsvpError}</p> : null}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="mwl-btn-primary"
                      style={{ width: "100%" }}
                    >
                      {rsvpSubmitting ? "Mengirim..." : "Konfirmasi Kehadiran"}
                    </button>
                  </form>
                )}
              </section>

              {/* Closing Footer */}
              <footer className="mwl-closing">
                <p className="mwl-closing-text">{footerText}</p>
                <div className="mwl-closing-host">{penyelenggara}</div>
              </footer>

              {/* Back to Section 2 */}
              <div className="mwl-nav-row">
                <button
                  type="button"
                  onClick={() => handleSwitchSection("agenda")}
                  className="mwl-nav-btn is-secondary"
                >
                  <span aria-hidden="true">←</span>
                  <span>Kembali ke Sesi &amp; Agenda</span>
                </button>
              </div>
            </article>
          )}

          {/* Sticky Bottom 2-Tab Navigation */}
          <nav className="mwl-bottom-nav" aria-label="Navigasi halaman morning wellness">
            <button
              type="button"
              onClick={() => handleSwitchSection("agenda")}
              className={`mwl-nav-tab${effectiveSection === "agenda" ? " is-active" : ""}`}
            >
              Sesi &amp; Flow
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection("rsvp")}
              className={`mwl-nav-tab${effectiveSection === "rsvp" ? " is-active" : ""}`}
            >
              Host &amp; RSVP
            </button>
          </nav>
        </main>
      )}
    </div>
  );
}
