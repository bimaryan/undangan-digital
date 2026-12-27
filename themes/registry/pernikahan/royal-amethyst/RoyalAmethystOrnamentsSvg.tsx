import React from "react";

export function RoyalAmethystCrownMark({
  size = 20,
  color = "#C8A45D",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5L15 8.5L20 6.5L18.2 16.5H5.8L4 6.5L9 8.5L12 3.5Z"
        stroke={color}
        strokeWidth="1.35"
        strokeLinejoin="round"
        fill="rgba(200, 164, 93, 0.14)"
      />
      <line x1="6" y1="19.5" x2="18" y2="19.5" stroke={color} strokeWidth="1.35" strokeLinecap="round" />
      <circle cx="12" cy="12.5" r="1.4" fill="#9E7CB8" />
    </svg>
  );
}

export function RoyalAmethystDivider({
  width = 176,
}: {
  width?: number;
}) {
  return (
    <svg
      width={width}
      height="18"
      viewBox="0 0 180 18"
      fill="none"
      aria-hidden="true"
      style={{ display: "block", margin: "0 auto" }}
    >
      <line x1="0" y1="9" x2="66" y2="9" stroke="#B89352" strokeOpacity="0.52" strokeWidth="0.95" />
      <line x1="114" y1="9" x2="180" y2="9" stroke="#B89352" strokeOpacity="0.52" strokeWidth="0.95" />
      <path d="M90 2.5L96.5 9L90 15.5L83.5 9L90 2.5Z" stroke="#B89352" strokeWidth="1.15" fill="rgba(158,124,184,0.22)" />
      <circle cx="90" cy="9" r="2.2" fill="#5A2E72" />
      <circle cx="74" cy="9" r="1.6" fill="#B89352" />
      <circle cx="106" cy="9" r="1.6" fill="#B89352" />
    </svg>
  );
}

export function RoyalAmethystRingsIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9.2" cy="13.8" r="5" stroke="#5A2E72" strokeWidth="1.45" />
      <circle cx="14.8" cy="13.8" r="5" stroke="#B89352" strokeWidth="1.45" />
      <path d="M12 4L13.6 6.4L12 8.4L10.4 6.4L12 4Z" stroke="#B89352" strokeWidth="1.2" fill="rgba(158,124,184,0.25)" />
    </svg>
  );
}

export function RoyalAmethystCathedralIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 20V11.5C5 7.4 8.2 4.4 12 3C15.8 4.4 19 7.4 19 11.5V20H5Z"
        stroke="#5A2E72"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M8.8 20V13.6C8.8 11.3 10.2 9.7 12 9C13.8 9.7 15.2 11.3 15.2 13.6V20"
        stroke="#B89352"
        strokeWidth="1.35"
      />
      <line x1="3" y1="20" x2="21" y2="20" stroke="#5A2E72" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function RoyalAmethystCalendarIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <line x1="3.5" y1="9.8" x2="20.5" y2="9.8" stroke="currentColor" strokeWidth="1.35" />
      <line x1="8" y1="3" x2="8" y2="6.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="16" y1="3" x2="16" y2="6.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 12.8L13.7 14.6L12 16.4L10.3 14.6L12 12.8Z" fill="#B89352" />
    </svg>
  );
}

export function RoyalAmethystClockIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 7.5V12L15.2 13.8" stroke="#B89352" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function RoyalAmethystPinIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20.5C12 20.5 18 14.9 18 9.8C18 6.4 15.3 3.8 12 3.8C8.7 3.8 6 6.4 6 9.8C6 14.9 12 20.5 12 20.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.8" r="2.2" stroke="#B89352" strokeWidth="1.4" />
    </svg>
  );
}

export function RoyalAmethystGiftIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="9.5" width="16" height="10.5" rx="1.6" stroke="currentColor" strokeWidth="1.45" />
      <line x1="12" y1="9.5" x2="12" y2="20" stroke="#B89352" strokeWidth="1.4" />
      <line x1="3" y1="9.5" x2="21" y2="9.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M12 9.5C12 6.8 9.9 5 8.1 5.8C6.6 6.5 7.4 9.5 12 9.5Z" stroke="#B89352" strokeWidth="1.35" />
      <path d="M12 9.5C12 6.8 14.1 5 15.9 5.8C17.4 6.5 16.6 9.5 12 9.5Z" stroke="#B89352" strokeWidth="1.35" />
    </svg>
  );
}

export function RoyalAmethystQuillIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19.5 4.5C14.2 5.2 9.8 8.7 7.6 13.8L5 19.5L10.7 16.9C15.8 14.7 19.3 10.3 19.5 4.5Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M5 19.5L13.5 11" stroke="#B89352" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

export function RoyalAmethystCopyIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="8.5" y="8.5" width="11" height="11" rx="1.8" stroke="currentColor" strokeWidth="1.6" />
      <path d="M15.5 8.5V6.3C15.5 5.3 14.7 4.5 13.7 4.5H6.3C5.3 4.5 4.5 5.3 4.5 6.3V13.7C4.5 14.7 5.3 15.5 6.3 15.5H8.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function RoyalAmethystCheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.6L9.6 17.2L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function RoyalAmethystArrowIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12H19M13.5 6.5L19 12L13.5 17.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
