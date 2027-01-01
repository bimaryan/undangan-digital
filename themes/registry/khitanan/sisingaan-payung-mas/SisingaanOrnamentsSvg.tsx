import React from "react";

export function SisingaanDividerSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 26"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ width: "100%", maxWidth: 204, height: 22, display: "block", margin: "8px auto 0" }}
    >
      <defs>
        <linearGradient id="spmDivL" x1="8" y1="13" x2="88" y2="13" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D48814" stopOpacity="0" />
          <stop offset="100%" stopColor="#D48814" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="spmDivR" x1="132" y1="13" x2="212" y2="13" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D48814" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#D48814" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1="8" y1="13" x2="88" y2="13" stroke="url(#spmDivL)" strokeWidth="1.1" />
      <line x1="132" y1="13" x2="212" y2="13" stroke="url(#spmDivR)" strokeWidth="1.1" />
      {/* Mini sculpted Payung Mas canopy icon */}
      <path d="M110 4 L110 21" stroke="#B56E0C" strokeWidth="1.2" />
      <path d="M101 13 C104 8, 116 8, 119 13 Z" fill="#E8A624" stroke="#1E5135" strokeWidth="0.9" />
      <path d="M104.5 9.5 C106.8 6.4, 113.2 6.4, 115.5 9.5 Z" fill="#1E5135" stroke="#E8A624" strokeWidth="0.7" />
      <circle cx="95" cy="13" r="1.7" fill="#D65C3B" />
      <circle cx="125" cy="13" r="1.7" fill="#D65C3B" />
    </svg>
  );
}

export function SisingaanIconSvg({
  name,
  size = 16,
}: {
  name: "calendar" | "clock" | "pin" | "sparkles" | "gift" | "users" | "copy" | "check" | "heart" | "book" | "sun";
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "calendar":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15.5 14" />
        </svg>
      );
    case "pin":
      return (
        <svg {...common}>
          <path d="M12 21s-6.5-5.2-6.5-11a6.5 6.5 0 1 1 13 0c0 5.8-6.5 11-6.5 11z" />
          <circle cx="12" cy="10" r="2.3" />
        </svg>
      );
    case "gift":
      return (
        <svg {...common}>
          <rect x="3" y="8" width="18" height="4" rx="1" />
          <path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8" />
          <line x1="12" y1="8" x2="12" y2="21" />
          <path d="M12 8H8.5a2.5 2.5 0 1 1 0-5C11 3 12 8 12 8z" />
          <path d="M12 8h3.5a2.5 2.5 0 1 0 0-5C13 3 12 8 12 8z" />
        </svg>
      );
    case "users":
      return (
        <svg {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="3.5" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.85" />
          <path d="M16.5 3.6a3.5 3.5 0 0 1 0 6.8" />
        </svg>
      );
    case "copy":
      return (
        <svg {...common}>
          <rect x="9" y="9" width="12" height="12" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
        </svg>
      );
    case "book":
      return (
        <svg {...common}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case "sun":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4.5" />
          <line x1="12" y1="2.5" x2="12" y2="5" />
          <line x1="12" y1="19" x2="12" y2="21.5" />
          <line x1="2.5" y1="12" x2="5" y2="12" />
          <line x1="19" y1="12" x2="21.5" y2="12" />
        </svg>
      );
    case "sparkles":
    default:
      return (
        <svg {...common}>
          <path d="M12 2l2.1 6.2L20 10.3l-5.9 2.1L12 18.6l-2.1-6.2L4 10.3l5.9-2.1L12 2z" />
        </svg>
      );
  }
}

export function VellumSisingaanBarakallahuBandSvg({ className }: { className?: string }) {
  return <SisingaanDividerSvg className={className} />;
}

export const SisingaanDateIconSvg = () => <SisingaanIconSvg name="calendar" size={16} />;
export const SisingaanTimeIconSvg = () => <SisingaanIconSvg name="clock" size={16} />;
export const SisingaanLocationIconSvg = () => <SisingaanIconSvg name="pin" size={16} />;
