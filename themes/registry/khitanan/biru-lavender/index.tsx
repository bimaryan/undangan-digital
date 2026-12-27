"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FallingPetals } from "@/themes/shared/FallingPetals";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import { PhotoFrame } from "@/themes/shared/PhotoFrame";
import { SharedGallery } from "@/themes/shared/SharedGallery";
import { resolveDresscodeColors } from "@/lib/dresscodeColors";
import { getCategoryGridSpec } from "@/lib/orderPresets";
import { extractLocationRegion } from "../../reuni/locationMeta";
import type { AccountItem, CategoryId, ThemeProps } from "@/themes/types";
import { BiruLavenderDoorsOverlay } from "./BiruLavenderDoorsOverlay";
import {
  BiruLavenderCalendarIcon,
  BiruLavenderClockIcon,
  BiruLavenderCrestSvg,
  BiruLavenderDividerSvg,
  BiruLavenderEntertainmentIcon,
  BiruLavenderLocationIcon,
  BiruLavenderVellumBandSvg,
  BiruLavenderWaxSealSvg,
} from "./BiruLavenderOrnamentsSvg";
import "./biru-lavender.css";

const defaultAccounts: AccountItem[] = [
  { id: "bca", type: "bank", label: "BCA", no: "[NO. REKENING]", name: "[NAMA PEMILIK]" },
  { id: "bri", type: "bank", label: "BRI", no: "[NO. REKENING]", name: "[NAMA PEMILIK]" },
  { id: "mandiri", type: "bank", label: "Mandiri", no: "[NO. REKENING]", name: "[NAMA PEMILIK]" },
  { id: "bni", type: "bank", label: "BNI", no: "[NO. REKENING]", name: "[NAMA PEMILIK]" },
  { id: "bsi", type: "bank", label: "BSI", no: "[NO. REKENING]", name: "[NAMA PEMILIK]" },
  { id: "dana", type: "wallet", label: "DANA", no: "[NO. HP]", name: "[NAMA PEMILIK]" },
  { id: "ovo", type: "wallet", label: "OVO", no: "[NO. HP]", name: "[NAMA PEMILIK]" },
  { id: "gopay", type: "wallet", label: "GoPay", no: "[NO. HP]", name: "[NAMA PEMILIK]" },
];

const defaultTurutMengundang = [
  "Bpk. Sardi - Ibu Dariyah, Arahan Kidul",
  "Bpk. Salim - Ibu Sat, Bangkir Gg. Macan",
  "Bpk. Kusen, Alm. - Ibu Rofiah, Lobener Lor blok Masjid",
  "Bpk. H. Tanya, Karanggetas",
];

const defaultOrangBerbahagia = [
  {
    nama: "Bpk. KASTAM",
    keterangan: "Bin Bpk. Rekiwan, Alm. - Ibu Minah, Almh.\n(Telukagung)",
  },
  {
    nama: "Ibu SARINIH",
    keterangan: "Binti Bpk. Kartam, Alm. - Ibu Sari, Almh.\n(Rambatan Kulon-Bangkir)",
  },
];

type FloraVariant = "tl" | "tr" | "bl" | "br";

function Flora({ variant = "tl" }: { variant?: FloraVariant }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/flora-${variant}.png`}
      alt=""
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "100%", objectFit: "contain" }}
    />
  );
}

function GalleryFrame({
  src,
  caption,
  badge,
  className = "",
}: {
  src?: string;
  caption: string;
  badge?: string;
  className?: string;
}) {
  return (
    <div className={`frame bl-photo-tile ${className}`.trim()}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={caption} />
      ) : (
        <div className="ph bl-photo-ph">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <circle cx="9" cy="10" r="1.8" />
            <path d="m21 16-5-5-9 9" />
          </svg>
          <span>{caption}</span>
        </div>
      )}
      {badge ? <span className="bl-photo-badge">{badge}</span> : null}
    </div>
  );
}

export default function BiruLavenderTheme({
  data,
  guest: initialGuest,
  previewMode = false,
  previewSection,
  onPreviewSectionChange,
}: ThemeProps) {
  const searchParams = useSearchParams();
  const guestParam = previewMode ? null : searchParams.get("to");
  const guestIdParam = previewMode ? null : searchParams.get("tid") || searchParams.get("tamu_id");
  const guest = guestParam || initialGuest || "[Nama Tamu]";

  const [internalSection, setInternalSection] = useState<1 | 2 | 3>(previewSection ?? 1);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const section: 1 | 2 | 3 = previewMode && previewSection ? previewSection : internalSection;

  const goToSection = useCallback(
    (nextStep: 1 | 2 | 3) => {
      setInternalSection(nextStep);
      if (previewMode) {
        onPreviewSectionChange?.(nextStep);
        return;
      }
      if (typeof window !== "undefined") {
        requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      }
    },
    [previewMode, onPreviewSectionChange]
  );

  const handleOpenConservatory = useCallback(() => {
    if (previewMode) {
      goToSection(2);
      return;
    }
    if (doorsOpen) return;
    setDoorsOpen(true);
    window.setTimeout(() => {
      goToSection(2);
    }, 520);
  }, [doorsOpen, goToSection, previewMode]);

  const handleDoorsComplete = useCallback(() => {
    setDoorsOpen(false);
  }, []);

  const dj = data?.data_json || {};
  const rawFitur = Array.isArray(dj.fitur) && dj.fitur.length > 0 ? dj.fitur : null;
  const fiturSet = useMemo(() => (rawFitur ? new Set(rawFitur) : null), [rawFitur]);
  const hasFeature = (id: string, defaultOn = true) =>
    fiturSet ? fiturSet.has(id) : defaultOn;

  const category = (data?.kategori || dj.kategori || "khitanan") as CategoryId;
  const layoutId: "ringkas" | "galeri" | "editorial" =
    dj.layout_id === "galeri" || dj.layout_id === "editorial" ? dj.layout_id : "ringkas";
  const gridSpec = useMemo(() => getCategoryGridSpec(category, layoutId), [category, layoutId]);

  const showCoupleProfile = hasFeature("profil_mempelai", false);
  const showCountdown = hasFeature("countdown", true);
  const showAkadResepsi = hasFeature("akad_resepsi", false);
  const showHiburan = hasFeature("hiburan", true);
  const showGallery =
    gridSpec.galleryVariant !== "none" &&
    (hasFeature("galeri", false) ||
      (rawFitur !== null && (layoutId !== "ringkas" || gridSpec.gallerySlotCount >= 2)));
  const showLoveStory = hasFeature("love_story", false);
  const showRundown = hasFeature("rundown", false);
  const showDresscode = hasFeature("dresscode", false);
  const showTurutMengundang = hasFeature("turut_mengundang", true);
  const showAmplop = hasFeature("amplop", true);
  const showMusik = hasFeature("musik", true);

  const customCoverPhoto =
    typeof data?.foto_cover === "string" && data.foto_cover.trim() ? data.foto_cover.trim() : "";
  const coverPhotoSrc = customCoverPhoto || "/images/biru-lavender-editorial-cover.jpg";
  const hasCustomCover = Boolean(customCoverPhoto);

  const customEventPhoto =
    typeof data?.foto_acara === "string" && data.foto_acara.trim() ? data.foto_acara.trim() : "";

  const fotoMempelaiPria =
    (typeof dj.foto_mempelai_pria === "string" && dj.foto_mempelai_pria.trim()) ||
    customEventPhoto ||
    "";
  const fotoMempelaiWanita =
    (typeof dj.foto_mempelai_wanita === "string" && dj.foto_mempelai_wanita.trim()) || "";

  const akadJam = (typeof dj.akad_jam === "string" && dj.akad_jam.trim()) || "Pkl. 08.00 – 10.00 WIB";
  const akadLokasi = (typeof dj.akad_lokasi === "string" && dj.akad_lokasi.trim()) || "";
  const resepsiJam =
    (typeof dj.resepsi_jam === "string" && dj.resepsi_jam.trim()) || "Pkl. 11.00 WIB s/d Selesai";
  const resepsiLokasi = (typeof dj.resepsi_lokasi === "string" && dj.resepsi_lokasi.trim()) || "";
  const dresscodeNote =
    (typeof dj.dresscode_note === "string" && dj.dresscode_note.trim()) ||
    "Nuansa lembut Biru Lavender, Ivory, atau Navy";
  const dresscodeColors = useMemo(
    () => resolveDresscodeColors(dj.dresscode_colors, dresscodeNote),
    [dj.dresscode_colors, dresscodeNote]
  );

  const timelineItems = useMemo(() => {
    if (Array.isArray(dj.timeline) && dj.timeline.length > 0) {
      return dj.timeline;
    }
    return showLoveStory
      ? [
          { time: "2022", title: "Awal Pertemuan", desc: "Pertemuan pertama yang penuh makna." },
          { time: "2025", title: "Lamaran", desc: "Mengikat janji bersama kedua keluarga." },
          { time: "2026", title: "Hari Bahagia", desc: "Melangkah menuju lembaran baru." },
        ]
      : [
          { time: "08.00", title: "Pembukaan & Doa", desc: "Penyambutan tamu & pembacaan doa." },
          { time: "09.30", title: "Acara Inti", desc: "Prosesi utama bersama keluarga besar." },
          { time: "11.30", title: "Ramah Tamah", desc: "Foto bersama & santap siang." },
        ];
  }, [dj.timeline, showLoveStory]);

  const galleryItems = useMemo(() => {
    const fromData = Array.isArray(dj.gallery) ? dj.gallery : [];
    return fromData.map((item) => ({
      url: typeof item?.url === "string" ? item.url : "",
      caption: typeof item?.caption === "string" ? item.caption : "",
    }));
  }, [dj.gallery]);

  const judulSampul = dj.judul_sampul || "WALIMATUL KHITAN";
  const tanggalSampul = dj.tanggal_sampul || "Rabu, 18 November 2026";
  const namaAnak = data?.nama_anak || "Rafa Pratama Putra";
  const labelAcara = dj.label_acara || "Khitanan :";
  const hiburan = data?.hiburan || "Hadroh & Musik Islami";
  const tempatSingkat = dj.tempat_singkat || "Indramayu, November 2026";
  const hariAcara = dj.hari_acara || "Rabu";
  const tanggalAcara = dj.tanggal_acara || "18 November 2026";
  const jamAcara =
    dj.jam_acara ||
    (data?.jam ? `Pkl. ${String(data.jam).slice(0, 5)} Wib s/d Selesai` : "Pkl. 08.00 Wib s/d Selesai");
  const lokasi =
    data?.lokasi || "Jl. Melati Indah No. 12, Kec. Indramayu, Kab. Indramayu";
  const dynamicRegion = extractLocationRegion(dj.tempat_singkat, data?.lokasi, "BOTANICAL");
  const mapsUrl =
    data?.maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasi)}`;
  const sekeluarga = dj.sekeluarga || "Sekeluarga";
  const alamatKeluarga =
    dj.alamat_keluarga ||
    "Jl. Melati Indah No. 12\nKec. Indramayu, Kab. Indramayu";
  const ayat =
    data?.ayat ||
    "Ya Tuhanku, anugerahkanlah kepadaku anak yang saleh, berbakti kepada orang tua, serta menjadi penyejuk hati keluarga.";
  const footerText = dj.footer_text || "Terima kasih atas do'a restu Bapak/Ibu/Saudara/i";
  const musikUrl = typeof dj.musik_url === "string" ? dj.musik_url : "";
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : "";
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : "";

  const rekeningData = data?.rekening;
  const accountList = useMemo<AccountItem[]>(() => {
    if (rekeningData && Array.isArray(rekeningData) && rekeningData.length > 0) {
      return rekeningData.map((r, i) => ({
        id: `acc-${i}-${r.label.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
        type: r.type,
        label: r.label,
        no: r.no,
        name: r.name,
      }));
    }
    return defaultAccounts;
  }, [rekeningData]);

  const [countdown, setCountdown] = useState({ days: "00", hours: "00", minutes: "00" });
  const [selectedId, setSelectedId] = useState(defaultAccounts[0].id);
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);

  const isIos = React.useSyncExternalStore(
    () => () => {},
    () =>
      typeof window !== "undefined" &&
      /iPad|iPhone|iPod/.test(window.navigator.userAgent) &&
      !/CriOS/.test(window.navigator.userAgent),
    () => false
  );
  const isAndroid = React.useSyncExternalStore(
    () => () => {},
    () => typeof window !== "undefined" && /Android/.test(window.navigator.userAgent),
    () => false
  );

  const activeSelectedId = accountList.some((a) => a.id === selectedId)
    ? selectedId
    : accountList[0]?.id || "bca";
  const selected = accountList.find((account) => account.id === activeSelectedId) ?? accountList[0];

  useEffect(() => {
    const tick = () => {
      let targetTime = new Date("2026-11-18T08:00:00+07:00").getTime();
      if (data?.tanggal && data?.jam) {
        try {
          const d = data.tanggal instanceof Date ? data.tanggal : new Date(data.tanggal);
          if (!isNaN(d.getTime())) {
            const dateStr = d.toISOString().slice(0, 10);
            const jamStr = String(data.jam).slice(0, 5);
            const customTime = new Date(`${dateStr}T${jamStr}:00+07:00`).getTime();
            if (!isNaN(customTime)) {
              targetTime = customTime;
            }
          }
        } catch {}
      }
      const distance = Math.max(0, targetTime - Date.now());
      const pad = (value: number) => String(value).padStart(2, "0");
      setCountdown({
        days: pad(Math.floor(distance / 86400000)),
        hours: pad(Math.floor((distance % 86400000) / 3600000)),
        minutes: pad(Math.floor((distance % 3600000) / 60000)),
      });
    };
    tick();
    const timer = window.setInterval(tick, 30000);
    return () => window.clearInterval(timer);
  }, [data?.tanggal, data?.jam]);

  const getEventDates = () => {
    let dateObj = new Date("2026-11-18T08:00:00+07:00");
    if (data?.tanggal) {
      try {
        const d = data.tanggal instanceof Date ? data.tanggal : new Date(data.tanggal);
        if (!isNaN(d.getTime())) {
          const dateStr = d.toISOString().slice(0, 10);
          const jamStr = data?.jam ? String(data.jam).slice(0, 5) : "08:00";
          const parsed = new Date(`${dateStr}T${jamStr}:00+07:00`);
          if (!isNaN(parsed.getTime())) {
            dateObj = parsed;
          }
        }
      } catch {}
    }
    const startUtc = new Date(dateObj.getTime());
    const endUtc = new Date(dateObj.getTime() + 5 * 3600 * 1000);
    return { startUtc, endUtc };
  };

  const getGoogleCalendarUrl = () => {
    const { startUtc, endUtc } = getEventDates();
    const formatUtc = (d: Date) =>
      d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

    const cleanTitle = `${labelAcara.replace(/:/g, "").trim()} ${namaAnak}`;
    const title = encodeURIComponent(cleanTitle);
    const dates = `${formatUtc(startUtc)}/${formatUtc(endUtc)}`;
    const currentUrl = typeof window !== "undefined" ? window.location.href : "";
    const details = encodeURIComponent(
      `Syukuran ${cleanTitle}\n\n` +
        `Lokasi:\n${lokasi}\n\n` +
        (mapsUrl ? `Google Maps: ${mapsUrl}\n` : "") +
        (currentUrl ? `Undangan Online: ${currentUrl}\n` : "") +
        `\nKami menantikan kehadiran dan do'a restu Bapak/Ibu/Saudara/i.`
    );
    const loc = encodeURIComponent(lokasi);

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${loc}`;
  };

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
          slug: data?.slug || "khitanan-biru-lavender",
          tamuId: guestIdParam ? Number(guestIdParam) : null,
          nama: form.get("nama"),
          hadir: form.get("hadir"),
          ucapan: form.get("ucapan"),
        }),
      });
    } catch {}
  };

  const copyNumber = async () => {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(selected.no);
    } finally {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const getWaConfirmTransferUrl = () => {
    if (!selected) return "https://api.whatsapp.com/send?phone=6287892603030";
    const cleanLabelAcara = labelAcara.replace(/:/g, "").trim();
    const bankName = selected.type === "bank" ? `Bank ${selected.label}` : selected.label;
    const pengirim = guest && guest !== "[Nama Tamu]" ? guest : "Tamu Undangan";
    const msg =
      `Assalamu'alaikum Warahmatullahi Wabarakatuh,\n\n` +
      `Saya ingin konfirmasi bukti transfer tanda kasih untuk acara ${cleanLabelAcara} ananda *${namaAnak}*.\n\n` +
      `Nama Pengirim: ${pengirim}\n` +
      `Tujuan Transfer: ${bankName} (a.n. ${selected.name})\n\n` +
      `Berikut bukti transfer terlampir. Terima kasih.`;
    return `https://api.whatsapp.com/send?phone=6287892603030&text=${encodeURIComponent(msg)}`;
  };

  const turutMengundangList = useMemo(() => {
    let list: unknown = data?.turut_mengundang;
    if (typeof list === "string") {
      try {
        list = JSON.parse(list);
      } catch {
        list = [];
      }
    }
    if (Array.isArray(list) && list.length > 0) {
      return list as string[];
    }
    return defaultTurutMengundang;
  }, [data]);

  const orangBerbahagiaList = useMemo(() => {
    let list: unknown = data?.orang_berbahagia;
    if (typeof list === "string") {
      try {
        list = JSON.parse(list);
      } catch {
        list = [];
      }
    }
    if (Array.isArray(list) && list.length > 0) {
      return list as Array<{ nama: string; keterangan: string }>;
    }
    if (data?.nama_orang_tua) {
      return [{ nama: data.nama_orang_tua, keterangan: "" }];
    }
    return defaultOrangBerbahagia;
  }, [data]);

  const coupleParts = useMemo(() => {
    if (namaAnak.includes("&")) {
      const [first, second] = namaAnak.split("&").map((s) => s.trim());
      return { first: first || "Mempelai Pria", second: second || "Mempelai Wanita" };
    }
    return { first: "Raka Pratama", second: "Nadia Putri" };
  }, [namaAnak]);

  return (
    <div
      className={`theme-biru-lavender bl-layout-${layoutId}${previewMode ? " preview-mobile" : ""}`}
    >
      <FallingPetals contained={previewMode} count={previewMode ? 12 : 18} />

      {/* Cinema-Grade 3D HD Hinged French Lavender Conservatory Double-Door Overlay */}
      <BiruLavenderDoorsOverlay
        open={doorsOpen}
        contained={previewMode}
        onComplete={handleDoorsComplete}
      />

      {musikUrl && showMusik && !previewMode && section > 1 && (
        <MusicPlayer
          src={musikUrl}
          title={musikJudul}
          startTime={musikStart}
          endTime={musikEnd}
        />
      )}

      {/* =================================================================
          SECTION 1: PRESSED-LAVENDER BOTANICAL CONSERVATORY FOLIO COVER
          ================================================================= */}
      {section === 1 && (
        <header className="bl-cover-stage section-animate" id="sampul">
          <article className={`bl-folio-card${doorsOpen ? " is-opening" : ""}`}>
            {/* Signature Watercolor Botanical Bouquets Framing Corners */}
            <div className="flora bl-folio-flora-tr" aria-hidden="true">
              <Flora variant="tr" />
            </div>
            <div className="flora bl-folio-flora-bl" aria-hidden="true">
              <Flora variant="bl" />
            </div>

            {/* Dynamic Location & Date Masthead Bar */}
            <div className="bl-folio-topbar">
              <span className="bl-folio-pill">{dynamicRegion}</span>
              <span className="bl-folio-date-pill">{tanggalSampul}</span>
            </div>

            {/* Kicker & Crest */}
            <div className="bl-folio-head">
              <BiruLavenderCrestSvg className="bl-folio-crest" />
              <p className="bl-folio-kicker">{judulSampul}</p>
            </div>

            {/* Main Photo Composition (honors Ringkas / Galeri / Editorial layouts) */}
            {layoutId === "galeri" ? (
              <div className="bl-cover-galeri">
                <div className="bl-cover-galeri-hero">
                  <div className="bl-arch-photo-shell">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverPhotoSrc}
                      alt={hasCustomCover ? `Foto ${namaAnak}` : "Taman Konservatori Biru Lavender"}
                      style={hasCustomCover ? { objectPosition: "center 22%" } : undefined}
                    />
                  </div>
                </div>
                <div className="bl-cover-galeri-strip">
                  <GalleryFrame src={galleryItems[0]?.url} caption="Momen 1" />
                  <GalleryFrame src={galleryItems[1]?.url} caption="Momen 2" />
                </div>
              </div>
            ) : layoutId === "editorial" ? (
              <div className="bl-cover-editorial">
                <div className="bl-cover-ed-grid">
                  <div className="bl-cover-ed-copy">
                    <span className="eyebrow bl-ed-kicker">
                      {labelAcara.replace(/:/g, "").trim() || "Walimatul Khitan"}
                    </span>
                    <h1 className="script bl-ed-name">{namaAnak}</h1>
                    <div className="bl-ed-rule" />
                    <p className="small">{tempatSingkat}</p>
                  </div>
                  <div className="bl-cover-ed-photo">
                    <div className="bl-arch-photo-shell">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverPhotoSrc}
                        alt={hasCustomCover ? `Foto ${namaAnak}` : "Taman Konservatori Biru Lavender"}
                        style={hasCustomCover ? { objectPosition: "center 22%" } : undefined}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="bl-arch-showcase"
                onClick={handleOpenConservatory}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenConservatory();
                  }
                }}
                aria-label="Ketuk bingkai taman Biru Lavender untuk membuka undangan"
              >
                {/* Signature Offset Dusty-Slate Backplate */}
                <div className="bl-arch-plate" aria-hidden="true" />
                {/* Sculpted Rounded Botanical Arch Photo Window */}
                <div className="bl-arch-window">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverPhotoSrc}
                    alt={hasCustomCover ? `Foto ${namaAnak}` : "Taman Konservatori Biru Lavender"}
                    className="bl-arch-img"
                    style={hasCustomCover ? { objectPosition: "center 22%" } : undefined}
                  />
                  <div className="bl-arch-sheen" aria-hidden="true" />
                </div>
                <div className="flora bl-arch-flora-bl" aria-hidden="true">
                  <Flora variant="bl" />
                </div>
              </div>
            )}

            {/* Split Frosted Vellum Lavender Ribbon + Clickable Periwinkle Wax Seal */}
            <div className="bl-vellum-sash-wrap">
              <div className="bl-vellum-half is-left" aria-hidden="true">
                <BiruLavenderVellumBandSvg className="bl-vellum-svg" />
              </div>
              <div className="bl-vellum-half is-right" aria-hidden="true">
                <BiruLavenderVellumBandSvg className="bl-vellum-svg" />
              </div>
              <button
                type="button"
                className={`bl-wax-seal-btn${doorsOpen ? " is-unsealing" : ""}`}
                onClick={handleOpenConservatory}
                aria-label="Ketuk segel lilin lavender untuk membuka undangan"
              >
                <BiruLavenderWaxSealSvg className="bl-wax-seal-svg" />
              </button>
            </div>

            {/* Child's Name & Event Summary */}
            {layoutId !== "editorial" && (
              <div className="bl-folio-identity">
                <span className="bl-folio-sublabel">
                  {labelAcara.replace(/:/g, "").trim() || "Walimatul Khitan"}
                </span>
                <h1 className="script bl-folio-child-name">{namaAnak}</h1>
                <BiruLavenderDividerSvg className="bl-folio-divider" />
                <p className="bl-folio-schedule">
                  {hariAcara}, {tanggalAcara} · {jamAcara}
                </p>
              </div>
            )}

            {/* Framed Guest Invitation Plaque & Open CTA */}
            <div className="bl-folio-guest-block">
              <p className="bl-guest-kicker">Kepada Yth. Bapak/Ibu/Saudara/i</p>
              <div className="bl-guest-plaque" id="tamu">
                {guest}
              </div>
              <p className="small bl-guest-note">
                Mohon maaf apabila ada kesalahan penulisan nama/gelar
              </p>
              <button
                type="button"
                className="btn bl-open-cta"
                onClick={handleOpenConservatory}
                disabled={doorsOpen}
              >
                <span>{doorsOpen ? "Membuka Gerbang Taman..." : "Buka Undangan"}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </article>
        </header>
      )}

      {/* =================================================================
          SECTION 2: DETAIL ACARA, WAKTU & LOKASI
          ================================================================= */}
      {section === 2 && (
        <section id="acara" className="bl-interior-stage section-animate">
          <div className="bl-folio-sheet">
            <div className="flora acara-flora-tr" aria-hidden="true">
              <Flora variant="tr" />
            </div>
            <div className="flora acara-flora-bl" aria-hidden="true">
              <Flora variant="bl" />
            </div>

            <div className="bl-sheet-topbar">
              <span>{dynamicRegion}</span>
              <span>{tempatSingkat}</span>
            </div>

            <div className="bl-sheet-header">
              <BiruLavenderCrestSvg className="bl-sheet-crest" />
              {showCoupleProfile ? (
                <div className="bl-couple-grid">
                  <div className="bl-couple-card">
                    <PhotoFrame round src={fotoMempelaiPria} />
                    <h3 className="script bl-couple-name">{coupleParts.first}</h3>
                    <p className="small">Putra Keluarga Besar</p>
                  </div>
                  <span className="script bl-couple-amp" aria-hidden="true">
                    &amp;
                  </span>
                  <div className="bl-couple-card">
                    <PhotoFrame round src={fotoMempelaiWanita} />
                    <h3 className="script bl-couple-name">{coupleParts.second}</h3>
                    <p className="small">Putri Keluarga Besar</p>
                  </div>
                </div>
              ) : (
                <>
                  {customEventPhoto ? (
                    <div className="bl-portrait-medallion">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={customEventPhoto} alt={namaAnak} />
                    </div>
                  ) : hasCustomCover ? (
                    <div className="bl-portrait-medallion">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={customCoverPhoto} alt={namaAnak} />
                    </div>
                  ) : null}
                  <p className="khitan-label">{labelAcara.replace(/:/g, "").trim() || "Walimatul Khitan"}</p>
                  <h2 className="couple script">{namaAnak}</h2>
                  <BiruLavenderDividerSvg className="bl-sheet-divider" />
                </>
              )}
            </div>

            <div className="cols bl-interior-cols">
              <div>
                {showCountdown && (
                  <div className="card countdown-card">
                    <p className="eyebrow countdown-title">Menuju Hari Bahagia</p>
                    <div className="count" aria-live="off">
                      <div>
                        <b>{countdown.days}</b>
                        <small>Hari</small>
                      </div>
                      <div>
                        <b>{countdown.hours}</b>
                        <small>Jam</small>
                      </div>
                      <div>
                        <b>{countdown.minutes}</b>
                        <small>Menit</small>
                      </div>
                    </div>
                  </div>
                )}

                {showHiburan && (
                  <div className="card bl-entertainment-card">
                    <div className="bl-icon-medallion">
                      <BiruLavenderEntertainmentIcon className="bl-custom-icon" />
                    </div>
                    <p className="eyebrow bl-ent-kicker">Hiburan &amp; Semarak Acara</p>
                    <p className="entertainment-name">“ {hiburan} ”</p>
                  </div>
                )}

                <div className="bl-hosts-summary-card">
                  <p className="closing-salam">Wassalamu&apos;alaikum Wr. Wb.</p>
                  <div className="hosts-list">
                    {orangBerbahagiaList.map((p, idx) => (
                      <div key={idx} className="host-item">
                        <p className="parent-names">{p.nama}</p>
                        {p.keterangan && (
                          <p className="host-desc" style={{ whiteSpace: "pre-line" }}>
                            {p.keterangan}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="family-closing">{sekeluarga}</p>
                </div>
              </div>

              <div>
                <p className="salam">Assalamu&apos;alaikum Wr. Wb.</p>
                <p className="opening-copy">
                  Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan{" "}
                  {labelAcara.replace(/:/g, "").trim().toLowerCase() || "walimatul khitan"} putra
                  kami, yang insya Allah akan dilaksanakan pada:
                </p>

                {showAkadResepsi ? (
                  <div className="bl-dual-schedule">
                    <div className="card bl-schedule-card">
                      <p className="eyebrow">Akad Nikah</p>
                      <strong className="bl-schedule-day">{hariAcara}</strong>
                      <p>{tanggalAcara}</p>
                      <p className="bl-schedule-time">{akadJam}</p>
                      <p className="small">{akadLokasi || lokasi}</p>
                    </div>
                    <div className="card bl-schedule-card">
                      <p className="eyebrow">Resepsi</p>
                      <strong className="bl-schedule-day">{hariAcara}</strong>
                      <p>{tanggalAcara}</p>
                      <p className="bl-schedule-time">{resepsiJam}</p>
                      <p className="small">{resepsiLokasi || lokasi}</p>
                    </div>
                  </div>
                ) : (
                  <div className="card bl-detail-list">
                    <div className="bl-detail-row">
                      <span className="bl-icon-medallion" aria-hidden="true">
                        <BiruLavenderCalendarIcon className="bl-custom-icon" />
                      </span>
                      <div className="bl-detail-body">
                        <span className="bl-detail-label">Hari &amp; Tanggal</span>
                        <strong className="bl-detail-val">
                          {hariAcara}, {tanggalAcara}
                        </strong>
                      </div>
                    </div>

                    <div className="bl-detail-row">
                      <span className="bl-icon-medallion" aria-hidden="true">
                        <BiruLavenderClockIcon className="bl-custom-icon" />
                      </span>
                      <div className="bl-detail-body">
                        <span className="bl-detail-label">Waktu Pelaksanaan</span>
                        <strong className="bl-detail-val">{jamAcara}</strong>
                      </div>
                    </div>

                    <div className="bl-detail-row">
                      <span className="bl-icon-medallion" aria-hidden="true">
                        <BiruLavenderLocationIcon className="bl-custom-icon" />
                      </span>
                      <div className="bl-detail-body">
                        <span className="bl-detail-label">Tempat Acara</span>
                        <strong className="bl-detail-val">{lokasi}</strong>
                      </div>
                    </div>
                  </div>
                )}

                <div className="stack">
                  <a
                    className="btn"
                    href={previewMode ? undefined : mapsUrl}
                    target={previewMode ? undefined : "_blank"}
                    rel={previewMode ? undefined : "noopener noreferrer"}
                    onClick={previewMode ? (e) => e.preventDefault() : undefined}
                  >
                    Lihat Lokasi di Google Maps
                  </a>
                  <button
                    className="btn ghost"
                    type="button"
                    onClick={() => {
                      if (!previewMode) setShowCalendarModal(true);
                    }}
                  >
                    Simpan ke Kalender
                  </button>
                </div>

                {/* GALERI FOTO DINAMIS */}
                {showGallery && !gridSpec.timelineBeforeGallery && (
                  <SharedGallery
                    spec={gridSpec}
                    items={galleryItems}
                    previewMode={previewMode}
                    isBannerSingle={category === "reuni"}
                    tokens={{
                      ink: "#1b1f4a",
                      muted: "#4a5078",
                      accent: "#b8164f",
                      cardBg: "rgba(255, 255, 255, 0.94)",
                      cardBorder: "#c5cde5",
                      photoBg: "linear-gradient(155deg, #e2e8f6 0%, #d2dbf0 100%)",
                      headingFont: '"Cormorant Garamond", Georgia, serif',
                      scriptFont: '"Pinyon Script", "Cormorant Garamond", cursive',
                    }}
                  />
                )}

                {/* TIMELINE: KISAH CINTA / RUNDOWN */}
                {(showLoveStory || showRundown) && (
                  <div className="card bl-timeline-card">
                    <p className="eyebrow">
                      {showLoveStory && showRundown
                        ? "Kisah & Rundown Acara"
                        : showLoveStory
                          ? "Kisah Cinta"
                          : "Susunan Acara"}
                    </p>
                    <div className="bl-timeline-list">
                      {timelineItems.map((stepItem, idx) => (
                        <div key={`${stepItem.time}-${idx}`} className="bl-timeline-item">
                          <span className="bl-timeline-dot" aria-hidden="true" />
                          <div>
                            <strong>
                              {stepItem.time ? `${stepItem.time} · ` : ""}
                              {stepItem.title}
                            </strong>
                            {stepItem.desc ? <p className="small">{stepItem.desc}</p> : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* DRESSCODE */}
                {showDresscode && (
                  <div className="card bl-dresscode-card">
                    <p className="eyebrow">Dresscode Tamu</p>
                    <p className="small" style={{ marginTop: 6 }}>
                      {dresscodeNote}
                    </p>
                    <div className="bl-swatches" aria-hidden="true">
                      {dresscodeColors.map((hex, idx) => (
                        <span key={`${hex}-${idx}`} style={{ background: hex }} />
                      ))}
                    </div>
                  </div>
                )}

                {showGallery && gridSpec.timelineBeforeGallery && (
                  <SharedGallery
                    spec={gridSpec}
                    items={galleryItems}
                    previewMode={previewMode}
                    isBannerSingle={category === "reuni"}
                    tokens={{
                      ink: "#1b1f4a",
                      muted: "#4a5078",
                      accent: "#b8164f",
                      cardBg: "rgba(255, 255, 255, 0.94)",
                      cardBorder: "#c5cde5",
                      photoBg: "linear-gradient(155deg, #e2e8f6 0%, #d2dbf0 100%)",
                      headingFont: '"Cormorant Garamond", Georgia, serif',
                      scriptFont: '"Pinyon Script", "Cormorant Garamond", cursive',
                    }}
                  />
                )}

                <p className="honor-copy">
                  Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
                  berkenan hadir untuk memberikan do&apos;a restu.
                </p>
                <p className="thanks-copy">
                  Atas kehadiran serta do&apos;a restunya kami ucapkan terima kasih.
                </p>
              </div>
            </div>

            <div className="nav-section-bar">
              <button type="button" className="btn ghost" onClick={() => goToSection(1)}>
                ← Sampul
              </button>
              <button type="button" className="btn" onClick={() => goToSection(3)}>
                Keluarga, Doa &amp; RSVP →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================
          SECTION 3: KELUARGA, DOA, RSVP & AMPLOP DIGITAL
          ================================================================= */}
      {section === 3 && (
        <section id="keluarga" className="bl-interior-stage section-animate">
          <div className="bl-folio-sheet">
            <div className="flora family-flora" aria-hidden="true">
              <Flora variant="tl" />
            </div>
            <div className="flora acara-flora-bl" aria-hidden="true">
              <Flora variant="br" />
            </div>

            <div className="bl-sheet-header">
              <BiruLavenderCrestSvg className="bl-sheet-crest" />
              <p className="eyebrow">Keluarga &amp; Doa Restu</p>
              <h2 className="couple script">{namaAnak}</h2>
              <BiruLavenderDividerSvg className="bl-sheet-divider" />
            </div>

            <div
              className="cols bl-interior-cols"
              style={
                showTurutMengundang
                  ? undefined
                  : { gridTemplateColumns: "1fr", maxWidth: 520, margin: "0 auto" }
              }
            >
              {showTurutMengundang && (
                <div>
                  <h3 className="eyebrow family-title">Turut Mengundang</h3>
                  <ol className="card list">
                    {turutMengundangList.map((item, idx) => (
                      <li key={idx}>
                        {item.startsWith(`${idx + 1}.`) ? item : `${idx + 1}. ${item}`}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              <div>
                <h3 className="eyebrow family-title">Kami yang Berbahagia</h3>
                <div className="card bl-family-card">
                  {orangBerbahagiaList.map((p, idx) => (
                    <div
                      key={idx}
                      className={idx === 0 ? "parent first-parent" : "parent next-parent"}
                    >
                      <b>{p.nama}</b>
                      <p style={{ whiteSpace: "pre-line" }}>{p.keterangan}</p>
                    </div>
                  ))}
                  <div className="rule" />
                  <p className="family-address" style={{ whiteSpace: "pre-line" }}>
                    {alamatKeluarga}
                  </p>
                </div>
              </div>
            </div>

            <blockquote className="verse">“ {ayat} ”</blockquote>

            {/* RSVP */}
            <div id="rsvp" className="bl-rsvp-block">
              {previewMode ? (
                <div className="card rsvp-form">
                  <h2>Konfirmasi Kehadiran</h2>
                  <label htmlFor="preview-rsvp-nama">Nama</label>
                  <input
                    id="preview-rsvp-nama"
                    name="nama"
                    type="text"
                    placeholder="Nama lengkap"
                    defaultValue={guest !== "[Nama Tamu]" ? guest : ""}
                  />
                  <div className="radios" role="radiogroup" aria-label="Kehadiran">
                    <label>
                      <input type="radio" name="preview-hadir" value="Hadir" defaultChecked />
                      Hadir
                    </label>
                    <label>
                      <input type="radio" name="preview-hadir" value="Berhalangan" />
                      Berhalangan
                    </label>
                  </div>
                  <label htmlFor="preview-rsvp-ucapan">Ucapan dan do&apos;a</label>
                  <textarea
                    id="preview-rsvp-ucapan"
                    name="ucapan"
                    placeholder={`Tulis ucapan dan do'a untuk ${namaAnak.split(" ")[0] || "Rafa"}`}
                  />
                  <button className="btn" type="button" onClick={() => setSubmitted(true)}>
                    Kirim Konfirmasi
                  </button>
                  {submitted && <p id="thanks">Terima kasih, konfirmasi Anda sudah tercatat.</p>}
                </div>
              ) : (
                <form className="card rsvp-form" onSubmit={submitRsvp}>
                  <h2>Konfirmasi Kehadiran</h2>
                  <label htmlFor="nama">Nama</label>
                  <input
                    id="nama"
                    name="nama"
                    type="text"
                    placeholder="Nama lengkap"
                    autoComplete="name"
                    required
                    defaultValue={guest !== "[Nama Tamu]" ? guest : ""}
                  />
                  <div className="radios" role="radiogroup" aria-label="Kehadiran">
                    <label>
                      <input type="radio" name="hadir" value="Hadir" defaultChecked />
                      Hadir
                    </label>
                    <label>
                      <input type="radio" name="hadir" value="Berhalangan" />
                      Berhalangan
                    </label>
                  </div>
                  <label htmlFor="ucapan">Ucapan dan do&apos;a</label>
                  <textarea
                    id="ucapan"
                    name="ucapan"
                    placeholder={`Tulis ucapan dan do'a untuk ${namaAnak.split(" ")[0] || "Rafa"}`}
                  />
                  <button className="btn" type="submit">
                    Kirim Konfirmasi
                  </button>
                  {submitted && <p id="thanks">Terima kasih, konfirmasi Anda sudah tercatat.</p>}
                </form>
              )}
            </div>

            {/* AMPLOP DIGITAL */}
            {showAmplop && (
              <div id="amplop" className="bl-amplop-block">
                <div className="ico">
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 7l9 6 9-6" />
                  </svg>
                </div>
                <h2 className="gift-title">Amplop Digital</h2>
                <div className="gift-rule" />
                <p className="bl-gift-desc">
                  Do&apos;a restu Bapak/Ibu/Saudara/i adalah hadiah terbaik bagi kami. Bagi yang
                  berkenan memberikan tanda kasih, dapat melalui rekening berikut:
                </p>
                <p className="eyebrow transfer-title">Pilih Transfer Melalui</p>
                <p className="account-type-title">Bank</p>
                <div className="chips">
                  {accountList
                    .filter((item) => item.type === "bank")
                    .map((item) => (
                      <button
                        className="chip"
                        type="button"
                        key={item.id}
                        aria-pressed={activeSelectedId === item.id}
                        onClick={() => setSelectedId(item.id)}
                      >
                        {item.label}
                      </button>
                    ))}
                </div>
                <p className="account-type-title wallet-title">E-Wallet</p>
                <div className="chips">
                  {accountList
                    .filter((item) => item.type === "wallet")
                    .map((item) => (
                      <button
                        className="chip"
                        type="button"
                        key={item.id}
                        aria-pressed={activeSelectedId === item.id}
                        onClick={() => setSelectedId(item.id)}
                      >
                        {item.label}
                      </button>
                    ))}
                </div>
                {selected && (
                  <div className="acc" aria-live="polite">
                    <div className="flora" aria-hidden="true">
                      <Flora variant="br" />
                    </div>
                    <div className="g">
                      <span>{selected.type === "bank" ? "Transfer Bank" : "E-Wallet"}</span>
                    </div>
                    <div className="l">
                      {selected.type === "bank" ? `Bank ${selected.label}` : selected.label}
                    </div>
                    <div className="n">{selected.no}</div>
                    <p className="account-owner">
                      a.n. <span>{selected.name}</span>
                    </p>
                    <button className="btn" type="button" onClick={copyNumber}>
                      {copied
                        ? "Tersalin"
                        : selected.type === "bank"
                          ? "Salin Nomor Rekening"
                          : "Salin Nomor"}
                    </button>
                    <a
                      href={previewMode ? undefined : getWaConfirmTransferUrl()}
                      target={previewMode ? undefined : "_blank"}
                      rel={previewMode ? undefined : "noopener noreferrer"}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="btn btn-wa-confirm"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="20"
                        height="20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm.01 1.67c4.54 0 8.24 3.7 8.24 8.24 0 2.2-.86 4.28-2.42 5.84a8.19 8.19 0 01-5.82 2.41c-1.45 0-2.88-.38-4.14-1.11l-.3-.17-3.12.82.83-3.04-.2-.31a8.19 8.19 0 01-1.26-4.44c0-4.54 3.7-8.24 8.24-8.24zm4.52 11.64c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.25-.75-.67-1.26-1.5-1.41-1.75-.14-.25-.02-.39.11-.51.11-.11.25-.29.38-.44.13-.14.17-.25.25-.41.08-.17.04-.32-.02-.44-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.44 1.03 2.61c.13.17 1.78 2.71 4.31 3.8.6.26 1.07.41 1.44.53.61.19 1.16.17 1.6.1.49-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.07-.1-.23-.17-.48-.29z" />
                      </svg>
                      <span>Konfirmasi Bukti Transfer</span>
                    </a>
                  </div>
                )}
                <p className="small gift-note">
                  Setelah mengirim, boleh memberi kabar melalui kolom ucapan di atas. Terima kasih
                  atas kebaikan dan do&apos;a Bapak/Ibu/Saudara/i.
                </p>
              </div>
            )}

            <div className="nav-section-bar">
              <button type="button" className="btn ghost" onClick={() => goToSection(2)}>
                ← Kembali ke Acara &amp; Lokasi
              </button>
            </div>

            <footer>{footerText}</footer>
          </div>
        </section>
      )}

      {/* Sticky Floating Botanical Section Nav (Sections 2 & 3) */}
      {section > 1 && !previewMode && (
        <nav className="bl-floating-nav" aria-label="Navigasi Undangan">
          <button
            type="button"
            className={section === 2 ? "is-active" : ""}
            onClick={() => goToSection(2)}
          >
            Acara &amp; Lokasi
          </button>
          <button
            type="button"
            className={section === 3 ? "is-active" : ""}
            onClick={() => goToSection(3)}
          >
            Keluarga, RSVP &amp; Amplop
          </button>
        </nav>
      )}

      {/* Modal Simpan ke Kalender */}
      {showCalendarModal && (
        <div
          className="calendar-modal-overlay"
          onClick={() => setShowCalendarModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-modal-title"
        >
          <div className="calendar-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="calendar-modal-header">
              <h3 id="calendar-modal-title">Simpan Acara ke Kalender</h3>
              <button
                type="button"
                className="calendar-modal-close"
                onClick={() => setShowCalendarModal(false)}
                aria-label="Tutup"
              >
                ✕
              </button>
            </div>
            <p className="calendar-modal-desc">
              Pilih kalender yang biasa Anda gunakan agar tersimpan otomatis dan ada pengingat
              menjelang hari acara:
            </p>

            <div className="calendar-options">
              <a
                href={getGoogleCalendarUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={`cal-btn gcal-btn${!isIos ? " cal-btn-recommended" : ""}`}
                onClick={() => setShowCalendarModal(false)}
              >
                <span className="cal-icon" aria-hidden="true" />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <strong>Google Calendar</strong>
                    {!isIos && (
                      <span className="cal-badge">
                        {isAndroid ? "Direkomendasikan ✓" : "Direkomendasikan"}
                      </span>
                    )}
                  </div>
                  <small>
                    {isAndroid
                      ? "Ketuk untuk buka langsung di Google Calendar"
                      : "Cocok untuk HP Android & Laptop/PC"}
                  </small>
                </div>
              </a>

              <a
                href={`/api/calendar/${data?.slug || "khitanan-biru-lavender"}`}
                {...(!isIos
                  ? { download: `undangan-${data?.slug || "khitanan-biru-lavender"}.ics` }
                  : {})}
                className={`cal-btn ics-btn${isIos ? " cal-btn-recommended" : ""}`}
                onClick={() => setShowCalendarModal(false)}
              >
                <span className="cal-icon" aria-hidden="true" />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <strong>
                      {isIos ? "Apple Calendar (iPhone/iPad)" : "Apple / Outlook Calendar"}
                    </strong>
                    {isIos && <span className="cal-badge">Direkomendasikan ✓</span>}
                  </div>
                  <small>
                    {isIos
                      ? "Ketuk untuk langsung tambah ke Kalender iPhone dengan pengingat H-1 & 2 jam sebelum"
                      : "Untuk iPhone, iPad, atau Outlook — unduh file .ics lalu buka"}
                  </small>
                </div>
              </a>
            </div>

            <button
              type="button"
              className="calendar-cancel-btn"
              onClick={() => setShowCalendarModal(false)}
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
