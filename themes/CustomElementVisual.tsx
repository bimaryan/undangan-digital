"use client";

import React from "react";
import type { InvitationData } from "./types";
import type { CanvasElement, PhotoMask } from "./customThemeTypes";
import { normalizeImageUrl } from "@/lib/imageUrl";
import { OrnamentSvg } from "./CustomOrnaments";

export { OrnamentSvg };

export type ResolvedCountdown = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
};

export function resolveTemplateText(
  template: string | undefined,
  data?: InvitationData | null,
  guest?: string
): string {
  if (!template) return "";
  const dj = data?.data_json || {};
  const map: Record<string, string> = {
    "{{nama_anak}}": data?.nama_anak || "Aisyah & Farhan",
    "{{tamu}}": guest || "Bpk. & Ibu Tamu Undangan",
    "{{judul_sampul}}":
      (typeof dj.judul_sampul === "string" && dj.judul_sampul) || "UNDANGAN",
    "{{label_acara}}":
      (typeof dj.label_acara === "string" && dj.label_acara) || "Walimatul Ursy",
    "{{tanggal_sampul}}":
      (typeof dj.tanggal_sampul === "string" && dj.tanggal_sampul) || "20 Desember 2026",
    "{{hari_acara}}":
      (typeof dj.hari_acara === "string" && dj.hari_acara) || "Minggu",
    "{{tanggal_acara}}":
      (typeof dj.tanggal_acara === "string" && dj.tanggal_acara) || "20 Desember 2026",
    "{{jam_acara}}":
      (typeof dj.jam_acara === "string" && dj.jam_acara) ||
      (data?.jam ? `${String(data.jam).slice(0, 5)} WIB` : "09.00 WIB – Selesai"),
    "{{lokasi}}":
      data?.lokasi || "Gedung Serbaguna Harmoni, Jl. Merdeka No. 18, Bandung",
    "{{nama_orang_tua}}":
      data?.nama_orang_tua || "Bpk. H. Ahmad & Ibu Hj. Aminah",
    "{{ayat}}":
      data?.ayat ||
      "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup agar kamu cenderung dan merasa tenteram kepadanya.",
    "{{footer_text}}":
      (typeof dj.footer_text === "string" && dj.footer_text) ||
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.",
    "{{musik_judul}}":
      (typeof dj.musik_judul === "string" && dj.musik_judul) || "Instrumen Piano Romantis",
  };

  let out = template;
  for (const [token, val] of Object.entries(map)) {
    out = out.split(token).join(val);
  }
  return out;
}

function getPhotoRadius(mask?: PhotoMask): string {
  if (mask === "circle") return "50%";
  if (mask === "arch") return "999px 999px 18px 18px";
  if (mask === "square") return "4px";
  return "18px";
}

function getShadowCss(shadow?: CanvasElement["shadow"]): string | undefined {
  if (shadow === "elevated") return "0 14px 32px rgba(19, 27, 46, 0.16)";
  if (shadow === "soft") return "0 6px 18px rgba(19, 27, 46, 0.08)";
  return undefined;
}

export function getPagePatternStyle(pattern?: string): React.CSSProperties {
  if (pattern === "dots") {
    return {
      backgroundImage: "radial-gradient(rgba(19,27,46,0.12) 1px, transparent 1px)",
      backgroundSize: "16px 16px",
    };
  }
  if (pattern === "grid") {
    return {
      backgroundImage:
        "linear-gradient(rgba(19,27,46,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(19,27,46,0.06) 1px, transparent 1px)",
      backgroundSize: "20px 20px",
    };
  }
  if (pattern === "linen") {
    return {
      backgroundImage:
        "repeating-linear-gradient(45deg, rgba(19,27,46,0.03) 0px, rgba(19,27,46,0.03) 2px, transparent 2px, transparent 8px)",
    };
  }
  return {};
}

type CustomElementVisualProps = {
  element: CanvasElement;
  data?: InvitationData | null;
  guest?: string;
  interactive?: boolean;
  countdown?: ResolvedCountdown;
  onButtonAction?: (action: CanvasElement["buttonAction"]) => void;
  copiedAcc?: string | null;
  onCopyAccount?: (no: string) => void;
  rsvpNode?: React.ReactNode;
};

export function CustomElementVisual({
  element,
  data,
  guest,
  interactive = false,
  countdown = { days: "18", hours: "06", minutes: "42", seconds: "15" },
  onButtonAction,
  copiedAcc,
  onCopyAccount,
  rsvpNode,
}: CustomElementVisualProps) {
  // 1. TEXT
  if (element.type === "text") {
    const resolved = resolveTemplateText(element.text, data, guest);
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent:
            element.textAlign === "left"
              ? "flex-start"
              : element.textAlign === "right"
              ? "flex-end"
              : "center",
          textAlign: element.textAlign || "center",
          fontFamily: element.fontFamily || "Inter, sans-serif",
          fontSize: element.fontSize || 16,
          fontWeight: element.fontWeight || 500,
          fontStyle: element.fontStyle || "normal",
          textTransform: element.textTransform || "none",
          lineHeight: element.lineHeight || 1.35,
          letterSpacing: element.letterSpacing ? `${element.letterSpacing}px` : undefined,
          color: element.color || "#131b2e",
          textShadow: element.textShadow || undefined,
          background: element.fill || "transparent",
          borderRadius: element.borderRadius || 0,
          padding: element.padding ?? 4,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          overflow: "hidden",
        }}
      >
        <span style={{ width: "100%" }}>{resolved}</span>
      </div>
    );
  }

  // 2. SHAPES (12 VARIANTS)
  if (element.type === "shape") {
    const v = element.shapeVariant || "rounded";
    if (v === "line") {
      return (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: "100%",
              height: Math.max(2, element.h),
              background: element.fill || "#a44b5c",
              borderRadius: 999,
            }}
          />
        </div>
      );
    }

    if (v === "glass") {
      return (
        <div
          style={{
            width: "100%",
            height: "100%",
            background: "rgba(255, 255, 255, 0.28)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            border: `1px solid ${element.borderColor || "rgba(255,255,255,0.55)"}`,
            borderRadius: element.borderRadius ?? 20,
            boxShadow: "0 10px 30px rgba(19, 27, 46, 0.12)",
          }}
        />
      );
    }

    if (v === "double-frame") {
      const col = element.borderColor || "#a44b5c";
      return (
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: 5,
            borderRadius: element.borderRadius ?? 18,
            border: `1.5px solid ${col}`,
            background: element.fill || "transparent",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: Math.max(4, (element.borderRadius ?? 18) - 5),
              border: `1px solid ${col}80`,
            }}
          />
        </div>
      );
    }

    if (v === "diamond") {
      return (
        <div
          style={{
            width: "100%",
            height: "100%",
            clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
            background: element.fill || "#a44b5c",
          }}
        />
      );
    }

    if (v === "hexagon") {
      return (
        <div
          style={{
            width: "100%",
            height: "100%",
            clipPath: "polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%)",
            background: element.fill || "#ffffff",
          }}
        />
      );
    }

    if (v === "scallop") {
      return (
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "42% 58% 48% 52% / 54% 44% 56% 46%",
            background: element.fill || "#ffffff",
            border: `${element.borderWidth ?? 1.5}px solid ${element.borderColor || "#a44b5c"}`,
            boxShadow: getShadowCss(element.shadow),
          }}
        />
      );
    }

    if (v === "ribbon") {
      return (
        <div
          style={{
            width: "100%",
            height: "100%",
            clipPath: "polygon(0 0, 100% 0, 93% 50%, 100% 100%, 0 100%, 7% 50%)",
            background: element.fill || "#a44b5c",
          }}
        />
      );
    }

    let radius = `${element.borderRadius ?? 16}px`;
    if (v === "circle") radius = "50%";
    else if (v === "pill") radius = "999px";
    else if (v === "arch") radius = "999px 999px 14px 14px";
    else if (v === "rect") radius = "2px";

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: element.fill || "#ffffff",
          border:
            element.borderWidth && element.borderWidth > 0
              ? `${element.borderWidth}px ${element.borderStyle || "solid"} ${element.borderColor || "#d4cdbd"}`
              : undefined,
          borderRadius: radius,
          boxShadow: getShadowCss(element.shadow),
        }}
      />
    );
  }

  // 3. PHOTO
  if (element.type === "photo") {
    const rawSrc =
      element.photoBinding === "acara"
        ? data?.foto_acara
        : element.photoBinding === "custom"
        ? element.imageUrl
        : data?.foto_cover;
    const src = rawSrc ? normalizeImageUrl(rawSrc).src : "";
    const radius = getPhotoRadius(element.photoMask);

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: radius,
          overflow: "hidden",
          border:
            element.borderWidth && element.borderWidth > 0
              ? `${element.borderWidth}px solid ${element.borderColor || "#a44b5c"}`
              : "2px solid rgba(19,27,46,0.12)",
          boxShadow: getShadowCss(element.shadow),
          background: "linear-gradient(145deg, #ebe4d5, #f7f4ec)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#6b7280",
          fontSize: 11,
          fontWeight: 600,
          textAlign: "center",
        }}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={element.name}
            draggable={false}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        ) : (
          <div style={{ padding: 10 }}>
            <div style={{ fontSize: 22, opacity: 0.55 }}>✦</div>
            <div>
              {element.photoBinding === "acara"
                ? "Foto Acara"
                : element.photoBinding === "custom"
                ? "Gambar Kustom"
                : "Foto Sampul"}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (element.type === "asset") {
    const src = element.imageUrl ? normalizeImageUrl(element.imageUrl).src : "";
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={element.name}
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
              mixBlendMode: element.blendMode || "normal",
              filter: element.imageFilter || undefined,
            }}
          />
        ) : (
          <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textAlign: "center" }}>
            <div style={{ fontSize: 22 }}>✦</div>
            Aset Elemen
          </div>
        )}
      </div>
    );
  }

  // 4. ORNAMENT (18 VARIANTS)
  if (element.type === "ornament") {
    return (
      <div style={{ width: "100%", height: "100%", pointerEvents: "none" }}>
        <OrnamentSvg variant={element.ornamentVariant} color={element.accentColor || "#a44b5c"} />
      </div>
    );
  }

  // 5. BUTTON
  if (element.type === "button") {
    const label = resolveTemplateText(element.text || "Buka Undangan", data, guest);
    const btnStyle: React.CSSProperties = {
      width: "100%",
      height: "100%",
      border:
        element.borderWidth && element.borderWidth > 0
          ? `${element.borderWidth}px solid ${element.borderColor || "transparent"}`
          : "0",
      borderRadius: element.borderRadius ?? 999,
      background: element.fill || "#131b2e",
      color: element.color || "#f7f4ec",
      fontFamily: element.fontFamily || "Inter, sans-serif",
      fontSize: element.fontSize || 12.5,
      fontWeight: element.fontWeight || 600,
      letterSpacing: element.letterSpacing ? `${element.letterSpacing}px` : "0.6px",
      boxShadow: getShadowCss(element.shadow),
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: interactive ? "pointer" : "default",
    };

    if (interactive) {
      return (
        <button type="button" onClick={() => onButtonAction?.(element.buttonAction)} style={btnStyle}>
          {label}
        </button>
      );
    }
    return <div style={btnStyle}>{label}</div>;
  }

  // 6. COUNTDOWN WIDGET
  if (element.type === "countdown") {
    const bg = element.widgetBg || "#ffffff";
    const ink = element.widgetInk || "#131b2e";
    const accent = element.widgetAccent || "#a44b5c";
    const items = [
      { v: countdown.days, l: "Hari" },
      { v: countdown.hours, l: "Jam" },
      { v: countdown.minutes, l: "Menit" },
      { v: countdown.seconds, l: "Detik" },
    ];
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 8,
          alignItems: "center",
        }}
      >
        {items.map((item) => (
          <div
            key={item.l}
            style={{
              height: "100%",
              borderRadius: element.borderRadius ?? 14,
              background: bg,
              border: `1px solid ${accent}40`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "6px 4px",
              boxShadow: "0 4px 12px rgba(19,27,46,0.06)",
            }}
          >
            <strong
              style={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontSize: 22,
                lineHeight: 1.1,
                color: ink,
              }}
            >
              {item.v}
            </strong>
            <span
              style={{
                marginTop: 3,
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: accent,
              }}
            >
              {item.l}
            </span>
          </div>
        ))}
      </div>
    );
  }

  // 7. REKENING / AMPLOP DIGITAL WIDGET
  if (element.type === "rekening") {
    const bg = element.widgetBg || "#ffffff";
    const ink = element.widgetInk || "#131b2e";
    const accent = element.widgetAccent || "#a44b5c";
    const accounts =
      data?.rekening && data.rekening.length > 0
        ? data.rekening
        : [
            { type: "bank" as const, label: "Bank BCA", no: "1234567890", name: "Ahmad & Aisyah" },
            { type: "wallet" as const, label: "DANA", no: "081234567890", name: "Ahmad & Aisyah" },
          ];

    return (
      <div
        className="ct-no-scrollbar"
        style={{
          width: "100%",
          height: "100%",
          borderRadius: element.borderRadius ?? 16,
          background: bg,
          border: `1px solid ${accent}38`,
          padding: "11px 12px",
          display: "flex",
          flexDirection: "column",
          gap: 7,
          overflowY: interactive ? "auto" : "hidden",
          color: ink,
          boxShadow: "0 6px 18px rgba(19,27,46,0.06)",
        }}
      >
        <div
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: accent,
            textAlign: "center",
            lineHeight: 1.2,
          }}
        >
          Amplop Digital
        </div>
        {accounts.slice(0, 3).map((acc, idx) => (
          <div
            key={`${acc.label}-${idx}`}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              padding: "7px 10px",
              borderRadius: 10,
              border: `1px solid ${accent}28`,
              background: "rgba(19,27,46,0.03)",
              lineHeight: 1.25,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: accent }}>{acc.label}</div>
              <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 12.5, fontWeight: 700, color: ink }}>
                {acc.no}
              </div>
              <div style={{ fontSize: 10, opacity: 0.78 }}>a.n. {acc.name}</div>
            </div>
            {interactive ? (
              <button
                type="button"
                onClick={() => onCopyAccount?.(acc.no)}
                style={{
                  padding: "6px 10px",
                  borderRadius: 999,
                  border: 0,
                  background: accent,
                  color: "#ffffff",
                  fontSize: 10.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                {copiedAcc === acc.no ? "Tersalin" : "Salin"}
              </button>
            ) : (
              <span
                style={{
                  padding: "4px 9px",
                  borderRadius: 999,
                  background: accent,
                  color: "#ffffff",
                  fontSize: 10,
                  fontWeight: 600,
                }}
              >
                Salin
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  // 8. RSVP WIDGET
  if (element.type === "rsvp") {
    const bg = element.widgetBg || "#ffffff";
    const ink = element.widgetInk || "#131b2e";
    const accent = element.widgetAccent || "#a44b5c";

    if (interactive && rsvpNode) {
      return (
        <div
          className="ct-no-scrollbar"
          style={{
            width: "100%",
            height: "100%",
            borderRadius: element.borderRadius ?? 16,
            background: bg,
            border: `1px solid ${accent}38`,
            padding: 14,
            overflowY: "auto",
            color: ink,
            boxShadow: "0 6px 18px rgba(19,27,46,0.06)",
          }}
        >
          {rsvpNode}
        </div>
      );
    }

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: element.borderRadius ?? 16,
          background: bg,
          border: `1px solid ${accent}38`,
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          color: ink,
          boxShadow: "0 6px 18px rgba(19,27,46,0.06)",
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: accent,
            textAlign: "center",
          }}
        >
          Konfirmasi Kehadiran &amp; Ucapan
        </div>
        <div style={{ height: 34, borderRadius: 9, border: `1px solid ${accent}30`, padding: "0 10px", display: "flex", alignItems: "center", fontSize: 12, opacity: 0.65 }}>
          Nama Tamu...
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div style={{ height: 32, borderRadius: 9, background: accent, color: "#fff", fontSize: 11.5, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>
            Hadir
          </div>
          <div style={{ height: 32, borderRadius: 9, border: `1px solid ${accent}40`, fontSize: 11.5, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>
            Berhalangan
          </div>
        </div>
        <div style={{ flex: 1, minHeight: 64, borderRadius: 9, border: `1px solid ${accent}30`, padding: 10, fontSize: 12, opacity: 0.65 }}>
          Tulis doa &amp; ucapan terbaik...
        </div>
        <div style={{ height: 36, borderRadius: 999, background: ink, color: "#ffffff", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>
          Kirim Konfirmasi
        </div>
      </div>
    );
  }

  // 9. MAPS CARD WIDGET
  if (element.type === "maps-card") {
    const bg = element.widgetBg || "#ffffff";
    const ink = element.widgetInk || "#131b2e";
    const accent = element.widgetAccent || "#a44b5c";
    const loc = resolveTemplateText(element.text || "{{lokasi}}", data, guest);

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: element.borderRadius ?? 18,
          background: bg,
          border: `1px solid ${accent}38`,
          padding: 14,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 10,
          color: ink,
          boxShadow: "0 6px 18px rgba(19,27,46,0.06)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: `${accent}18`,
              color: accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            ⌖
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: accent }}>
              {element.subText || "Lokasi Acara"}
            </div>
            <div style={{ fontSize: 12, lineHeight: 1.4, opacity: 0.9, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" }}>
              {loc}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => interactive && onButtonAction?.("maps")}
          style={{
            height: 34,
            width: "100%",
            borderRadius: 999,
            border: 0,
            background: accent,
            color: "#ffffff",
            fontSize: 11.5,
            fontWeight: 600,
            cursor: interactive ? "pointer" : "default",
          }}
        >
          Petunjuk Arah Google Maps ↗
        </button>
      </div>
    );
  }

  // 10. CALENDAR REMINDER WIDGET
  if (element.type === "calendar-btn") {
    const bg = element.widgetBg || "#ffffff";
    const ink = element.widgetInk || "#131b2e";
    const accent = element.widgetAccent || "#a44b5c";
    const dateLabel = resolveTemplateText("{{hari_acara}}, {{tanggal_acara}}", data, guest);
    const timeLabel = resolveTemplateText("{{jam_acara}}", data, guest);

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: element.borderRadius ?? 16,
          background: bg,
          border: `1px solid ${accent}38`,
          padding: "10px 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          color: ink,
          boxShadow: "0 4px 14px rgba(19,27,46,0.06)",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: accent }}>
            Simpan Pengingat
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {dateLabel}
          </div>
          <div style={{ fontSize: 11, opacity: 0.78 }}>{timeLabel}</div>
        </div>
        <button
          type="button"
          onClick={() => interactive && onButtonAction?.("calendar")}
          style={{
            padding: "8px 13px",
            borderRadius: 999,
            border: 0,
            background: ink,
            color: "#ffffff",
            fontSize: 11,
            fontWeight: 600,
            cursor: interactive ? "pointer" : "default",
            flexShrink: 0,
          }}
        >
          + Kalender
        </button>
      </div>
    );
  }

  // 11. TIMELINE / RUNDOWN WIDGET
  if (element.type === "timeline") {
    const bg = element.widgetBg || "#ffffff";
    const ink = element.widgetInk || "#131b2e";
    const accent = element.widgetAccent || "#a44b5c";
    const items =
      element.timelineItems && element.timelineItems.length > 0
        ? element.timelineItems
        : [
            { time: "08.00 WIB", title: "Akad / Pembukaan", desc: "Sambutan & doa bersama" },
            { time: "10.00 WIB", title: "Resepsi & Ramah Tamah", desc: "Foto bersama & santap siang" },
            { time: "13.00 WIB", title: "Penutupan", desc: "Selesai & doa penutup" },
          ];

    return (
      <div
        className="ct-no-scrollbar"
        style={{
          width: "100%",
          height: "100%",
          borderRadius: element.borderRadius ?? 18,
          background: bg,
          border: `1px solid ${accent}36`,
          padding: 14,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          overflowY: interactive ? "auto" : "hidden",
          color: ink,
          boxShadow: "0 6px 18px rgba(19,27,46,0.06)",
        }}
      >
        <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: accent }}>
          {element.text || "Susunan Acara"}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingLeft: 10, borderLeft: `2px solid ${accent}45` }}>
          {items.map((item, idx) => (
            <div key={idx} style={{ position: "relative", paddingLeft: 8 }}>
              <span
                style={{
                  position: "absolute",
                  left: -16,
                  top: 4,
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: accent,
                  border: `2px solid ${bg}`,
                }}
              />
              <div style={{ fontSize: 10.5, fontWeight: 700, color: accent }}>{item.time}</div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: ink }}>{item.title}</div>
              {item.desc ? <div style={{ fontSize: 11, opacity: 0.78 }}>{item.desc}</div> : null}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 12. GALLERY WIDGET
  if (element.type === "gallery") {
    const accent = element.widgetAccent || "#a44b5c";
    const bg = element.widgetBg || "#ffffff";
    const coverSrc = data?.foto_cover ? normalizeImageUrl(data.foto_cover).src : "";
    const acaraSrc = data?.foto_acara ? normalizeImageUrl(data.foto_acara).src : "";
    const layout = element.galleryLayout || "grid-2";
    const cols = layout === "grid-3" ? 3 : 2;
    const slots = layout === "grid-3" ? [coverSrc, acaraSrc, coverSrc] : [coverSrc, acaraSrc];

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: 10,
        }}
      >
        {slots.map((src, i) => (
          <div
            key={i}
            style={{
              height: "100%",
              borderRadius: layout === "polaroid" ? 6 : element.borderRadius ?? 14,
              background: bg,
              padding: layout === "polaroid" ? "6px 6px 20px" : 0,
              border: `1px solid ${accent}38`,
              overflow: "hidden",
              boxShadow: "0 6px 16px rgba(19,27,46,0.08)",
              transform: layout === "polaroid" ? `rotate(${i % 2 === 0 ? -2 : 2}deg)` : undefined,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt=""
                draggable={false}
                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: layout === "polaroid" ? 3 : undefined }}
              />
            ) : (
              <span style={{ fontSize: 11, color: accent, fontWeight: 600 }}>Foto {i + 1}</span>
            )}
          </div>
        ))}
      </div>
    );
  }

  // 13. MUSIC VINYL BADGE WIDGET
  if (element.type === "music-badge") {
    const bg = element.widgetBg || "#131b2e";
    const ink = element.widgetInk || "#f7f4ec";
    const accent = element.widgetAccent || "#d4af6a";
    const title = resolveTemplateText(element.text || "{{musik_judul}}", data, guest);

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 999,
          background: bg,
          color: ink,
          border: `1px solid ${accent}55`,
          padding: "6px 12px 6px 7px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          boxShadow: "0 8px 20px rgba(19,27,46,0.16)",
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${accent} 0%, ${accent} 24%, #1f2937 25%, #111827 100%)`,
            border: `1.5px solid ${accent}`,
            flexShrink: 0,
            animation: "ct-loop-spin-slow 6s linear infinite",
          }}
        />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: accent }}>
            Musik Latar
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {title}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 14, paddingRight: 4 }}>
          {[0, 0.2, 0.4].map((d) => (
            <span
              key={d}
              style={{
                width: 2.5,
                height: 12,
                borderRadius: 2,
                background: accent,
                transformOrigin: "bottom",
                animation: `ct-eq-bar 0.9s ease-in-out ${d}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  // 14. QUOTE / AYAT CARD WIDGET
  if (element.type === "quote-card") {
    const bg = element.widgetBg || "#ffffff";
    const ink = element.widgetInk || "#131b2e";
    const accent = element.widgetAccent || "#a44b5c";
    const quoteText = resolveTemplateText(element.text || "{{ayat}}", data, guest);

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: element.borderRadius ?? 18,
          background: bg,
          border: `1px solid ${accent}38`,
          padding: "16px 18px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 8,
          color: ink,
          boxShadow: "0 6px 18px rgba(19,27,46,0.06)",
        }}
      >
        <span style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: 32, lineHeight: 0.7, color: accent }}>
          “
        </span>
        <p
          style={{
            margin: 0,
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontStyle: "italic",
            fontSize: 15.5,
            lineHeight: 1.5,
            color: ink,
          }}
        >
          {quoteText}
        </p>
        {element.subText ? (
          <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: accent }}>
            — {element.subText} —
          </span>
        ) : null}
      </div>
    );
  }

  // 15. FAMILY / TURUT MENGUNDANG CARD WIDGET
  if (element.type === "family-card") {
    const bg = element.widgetBg || "#ffffff";
    const ink = element.widgetInk || "#131b2e";
    const accent = element.widgetAccent || "#a44b5c";
    const mode = element.familyMode || "orang_berbahagia";
    const list =
      mode === "turut_mengundang"
        ? (data?.turut_mengundang && data.turut_mengundang.length > 0
            ? data.turut_mengundang
            : ["Bpk. H. Sulaiman & Keluarga", "Ibu Hj. Fatimah & Keluarga", "Keluarga Besar Bandung"]
          ).map((nama) => ({ nama, keterangan: "" }))
        : data?.orang_berbahagia && data.orang_berbahagia.length > 0
        ? data.orang_berbahagia
        : [
            { nama: "Bpk. H. Ahmad", keterangan: "Keluarga Mempelai Pria" },
            { nama: "Ibu Hj. Aminah", keterangan: "Keluarga Mempelai Wanita" },
          ];

    return (
      <div
        className="ct-no-scrollbar"
        style={{
          width: "100%",
          height: "100%",
          borderRadius: element.borderRadius ?? 18,
          background: bg,
          border: `1px solid ${accent}38`,
          padding: 14,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          overflowY: interactive ? "auto" : "hidden",
          color: ink,
          textAlign: "center",
          boxShadow: "0 6px 18px rgba(19,27,46,0.06)",
        }}
      >
        <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: accent }}>
          {element.text || (mode === "turut_mengundang" ? "Turut Mengundang" : "Keluarga Berbahagia")}
        </div>
        {list.slice(0, 5).map((person, idx) => (
          <div
            key={idx}
            style={{
              padding: "6px 8px",
              borderRadius: 10,
              background: "rgba(19,27,46,0.03)",
              border: `1px solid ${accent}22`,
            }}
          >
            <div style={{ fontSize: 12.5, fontWeight: 700, color: ink }}>{person.nama}</div>
            {person.keterangan ? (
              <div style={{ fontSize: 10.5, opacity: 0.78, whiteSpace: "pre-line" }}>
                {person.keterangan}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    );
  }

  // 15. MINI CALENDAR (LIVE EVENT MONTH GRID)
  if (element.type === "mini-calendar") {
    const bg = element.widgetBg || "rgba(255,255,255,0.88)";
    const ink = element.widgetInk || "#131b2e";
    const accent = element.widgetAccent || "#a44b5c";

    const rawDate =
      typeof data?.tanggal === "string"
        ? data.tanggal
        : data?.tanggal instanceof Date
          ? data.tanggal.toISOString().slice(0, 10)
          : "2026-12-12";
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(rawDate);
    const year = m ? Number(m[1]) : 2026;
    const monthIdx = m ? Math.max(0, Math.min(11, Number(m[2]) - 1)) : 11;
    const highlightDay = m ? Number(m[3]) : 12;

    const monthNames = [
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
    const firstDow = (new Date(year, monthIdx, 1).getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDow; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: element.borderRadius ?? 14,
          background: bg,
          border: `1px solid ${accent}38`,
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 6,
          color: ink,
          boxShadow: "0 6px 18px rgba(19,27,46,0.06)",
        }}
      >
        <div
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.18em",
            textAlign: "center",
            color: accent,
          }}
        >
          {element.text || `${monthNames[monthIdx]} ${year}`}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: 2,
            textAlign: "center",
            fontSize: 8.5,
            fontWeight: 700,
            opacity: 0.65,
          }}
        >
          {["SN", "SL", "RB", "KM", "JM", "SB", "MG"].map((dow) => (
            <span key={dow}>{dow}</span>
          ))}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: 2,
            textAlign: "center",
            fontSize: 10,
          }}
        >
          {cells.map((dayNum, idx) => {
            const isEvent = dayNum === highlightDay;
            return (
              <span
                key={idx}
                style={{
                  height: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 999,
                  background: isEvent ? accent : "transparent",
                  color: isEvent ? "#ffffff" : ink,
                  fontWeight: isEvent ? 700 : 500,
                  opacity: dayNum ? 1 : 0,
                }}
              >
                {dayNum ?? ""}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
