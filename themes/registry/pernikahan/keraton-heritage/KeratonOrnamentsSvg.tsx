import React from "react";

export function KeratonMustakaMark({
  size = 20,
  color = "#E5C170",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.5C13.8 6.4 17.4 9.5 18.8 14.5C19.4 16.6 18.2 19 16 19.6H8C5.8 19 4.6 16.6 5.2 14.5C6.6 9.5 10.2 6.4 12 2.5Z"
        stroke={color}
        strokeWidth="1.35"
        fill="rgba(217, 174, 86, 0.14)"
      />
      <path d="M12 6.8V16.8M9.2 12.2H14.8" stroke={color} strokeWidth="1.15" strokeLinecap="round" />
      <line x1="6" y1="21.2" x2="18" y2="21.2" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function KeratonKawungDivider({ width = 180 }: { width?: number }) {
  return (
    <svg
      width={width}
      height="18"
      viewBox="0 0 180 18"
      fill="none"
      aria-hidden="true"
      style={{ display: "block", margin: "0 auto" }}
    >
      <line x1="0" y1="9" x2="64" y2="9" stroke="#D9AE56" strokeOpacity="0.52" strokeWidth="0.95" />
      <line x1="116" y1="9" x2="180" y2="9" stroke="#D9AE56" strokeOpacity="0.52" strokeWidth="0.95" />
      {/* Kawung 4-petal sacred diamond motif */}
      <ellipse cx="90" cy="4.8" rx="2.4" ry="3.8" stroke="#F4D999" strokeWidth="1" fill="rgba(217,174,86,0.22)" />
      <ellipse cx="90" cy="13.2" rx="2.4" ry="3.8" stroke="#F4D999" strokeWidth="1" fill="rgba(217,174,86,0.22)" />
      <ellipse cx="83.6" cy="9" rx="3.8" ry="2.4" stroke="#F4D999" strokeWidth="1" fill="rgba(217,174,86,0.22)" />
      <ellipse cx="96.4" cy="9" rx="3.8" ry="2.4" stroke="#F4D999" strokeWidth="1" fill="rgba(217,174,86,0.22)" />
      <circle cx="90" cy="9" r="1.8" fill="#F4D999" />
      <circle cx="72" cy="9" r="1.5" fill="#D9AE56" />
      <circle cx="108" cy="9" r="1.5" fill="#D9AE56" />
    </svg>
  );
}

export function KeratonRingsIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9.2" cy="13.8" r="5" stroke="#F4D999" strokeWidth="1.45" />
      <circle cx="14.8" cy="13.8" r="5" stroke="#D9AE56" strokeWidth="1.45" />
      <path d="M12 4L13.6 6.4L12 8.4L10.4 6.4L12 4Z" stroke="#F4D999" strokeWidth="1.2" fill="rgba(244,217,153,0.24)" />
    </svg>
  );
}

export function KeratonPendopoIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {/* Classic Javanese Joglo tiered roof silhouette */}
      <path d="M12 3.5L15.2 7.8L21 11.2H3L8.8 7.8L12 3.5Z" stroke="#F4D999" strokeWidth="1.4" strokeLinejoin="round" />
      <line x1="6" y1="11.2" x2="6" y2="19.5" stroke="#D9AE56" strokeWidth="1.45" />
      <line x1="18" y1="11.2" x2="18" y2="19.5" stroke="#D9AE56" strokeWidth="1.45" />
      <path d="M9.6 19.5V14.5C9.6 13.2 10.7 12.2 12 12.2C13.3 12.2 14.4 13.2 14.4 14.5V19.5" stroke="#F4D999" strokeWidth="1.3" />
      <line x1="3" y1="19.5" x2="21" y2="19.5" stroke="#D9AE56" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function KeratonCalendarIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <line x1="3.5" y1="9.8" x2="20.5" y2="9.8" stroke="currentColor" strokeWidth="1.35" />
      <line x1="8" y1="3" x2="8" y2="6.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="16" y1="3" x2="16" y2="6.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 12.8L13.7 14.6L12 16.4L10.3 14.6L12 12.8Z" fill="#F4D999" />
    </svg>
  );
}

export function KeratonClockIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 7.5V12L15.2 13.8" stroke="#F4D999" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function KeratonPinIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20.5C12 20.5 18 14.9 18 9.8C18 6.4 15.3 3.8 12 3.8C8.7 3.8 6 6.4 6 9.8C6 14.9 12 20.5 12 20.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.8" r="2.2" stroke="#F4D999" strokeWidth="1.4" />
    </svg>
  );
}

export function KeratonGiftIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="9.5" width="16" height="10.5" rx="1.6" stroke="currentColor" strokeWidth="1.45" />
      <line x1="12" y1="9.5" x2="12" y2="20" stroke="#F4D999" strokeWidth="1.4" />
      <line x1="3" y1="9.5" x2="21" y2="9.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M12 9.5C12 6.8 9.9 5 8.1 5.8C6.6 6.5 7.4 9.5 12 9.5Z" stroke="#F4D999" strokeWidth="1.35" />
      <path d="M12 9.5C12 6.8 14.1 5 15.9 5.8C17.4 6.5 16.6 9.5 12 9.5Z" stroke="#F4D999" strokeWidth="1.35" />
    </svg>
  );
}

export function KeratonQuillIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19.5 4.5C14.2 5.2 9.8 8.7 7.6 13.8L5 19.5L10.7 16.9C15.8 14.7 19.3 10.3 19.5 4.5Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M5 19.5L13.5 11" stroke="#F4D999" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

export function KeratonCopyIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="8.5" y="8.5" width="11" height="11" rx="1.8" stroke="currentColor" strokeWidth="1.6" />
      <path d="M15.5 8.5V6.3C15.5 5.3 14.7 4.5 13.7 4.5H6.3C5.3 4.5 4.5 5.3 4.5 6.3V13.7C4.5 14.7 5.3 15.5 6.3 15.5H8.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function KeratonCheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.6L9.6 17.2L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function KeratonArrowIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12H19M13.5 6.5L19 12L13.5 17.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
