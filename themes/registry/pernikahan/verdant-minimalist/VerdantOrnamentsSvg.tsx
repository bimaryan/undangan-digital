import React from "react";

export function VerdantRegistrationMark({
  size = 18,
  color = "#C7B07B",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="5.5" stroke={color} strokeWidth="1.15" />
      <circle cx="12" cy="12" r="1.4" fill={color} />
      <path d="M12 2V5.5M12 18.5V22M2 12H5.5M18.5 12H22" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

export function VerdantLeafDivider({
  width = 160,
  color = "#B89B67",
  leafColor = "#345F55",
}: {
  width?: number;
  color?: string;
  leafColor?: string;
}) {
  return (
    <svg
      width={width}
      height="16"
      viewBox="0 0 180 16"
      fill="none"
      aria-hidden="true"
      style={{ display: "block", margin: "0 auto" }}
    >
      <line x1="0" y1="8" x2="70" y2="8" stroke={color} strokeOpacity="0.48" strokeWidth="0.9" />
      <line x1="110" y1="8" x2="180" y2="8" stroke={color} strokeOpacity="0.48" strokeWidth="0.9" />
      <path d="M90 8 C84 8 79 5.2 76 3.5 C79.5 6.8 83 10.5 90 8Z" fill={leafColor} fillOpacity="0.82" />
      <path d="M90 8 C96 8 101 5.2 104 3.5 C100.5 6.8 97 10.5 90 8Z" fill={leafColor} fillOpacity="0.82" />
      <path d="M90 8 C85 9.2 81.5 11.4 79 13 C82.5 11.2 86 9.8 90 8Z" fill={color} fillOpacity="0.85" />
      <path d="M90 8 C95 9.2 98.5 11.4 101 13 C97.5 11.2 94 9.8 90 8Z" fill={color} fillOpacity="0.85" />
      <circle cx="90" cy="8" r="1.8" fill={color} />
    </svg>
  );
}

export function VerdantMonogramCrest({
  firstInitial,
  secondInitial,
  compact = false,
}: {
  firstInitial: string;
  secondInitial: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`vm-crest-monogram${compact ? " is-compact" : ""}`}
      aria-label={`Monogram ${firstInitial} & ${secondInitial}`}
    >
      <svg
        width={compact ? 26 : 38}
        height={compact ? 42 : 62}
        viewBox="0 0 42 68"
        fill="none"
        aria-hidden="true"
      >
        <path d="M32 62 C13 48 12 22 27 6" stroke="#B89B67" strokeWidth="1.2" strokeLinecap="round" />
        <ellipse cx="20" cy="14" rx="6" ry="2.2" transform="rotate(-48 20 14)" stroke="#B89B67" strokeWidth="0.95" fill="rgba(184,155,103,0.14)" />
        <ellipse cx="13" cy="26" rx="6.5" ry="2.4" transform="rotate(-24 13 26)" stroke="#B89B67" strokeWidth="0.95" fill="rgba(184,155,103,0.14)" />
        <ellipse cx="23" cy="31" rx="5.8" ry="2.1" transform="rotate(32 23 31)" stroke="#B89B67" strokeWidth="0.95" fill="rgba(184,155,103,0.14)" />
        <ellipse cx="13" cy="42" rx="6.5" ry="2.4" transform="rotate(10 13 42)" stroke="#B89B67" strokeWidth="0.95" fill="rgba(184,155,103,0.14)" />
        <ellipse cx="22" cy="51" rx="6" ry="2.2" transform="rotate(38 22 51)" stroke="#B89B67" strokeWidth="0.95" fill="rgba(184,155,103,0.14)" />
      </svg>

      <div className="vm-crest-letters">
        <span className="vm-crest-first">{firstInitial}</span>
        <span className="vm-crest-amp">&amp;</span>
        <span className="vm-crest-second">{secondInitial}</span>
      </div>

      <svg
        width={compact ? 26 : 38}
        height={compact ? 42 : 62}
        viewBox="0 0 42 68"
        fill="none"
        style={{ transform: "scaleX(-1)" }}
        aria-hidden="true"
      >
        <path d="M32 62 C13 48 12 22 27 6" stroke="#B89B67" strokeWidth="1.2" strokeLinecap="round" />
        <ellipse cx="20" cy="14" rx="6" ry="2.2" transform="rotate(-48 20 14)" stroke="#B89B67" strokeWidth="0.95" fill="rgba(184,155,103,0.14)" />
        <ellipse cx="13" cy="26" rx="6.5" ry="2.4" transform="rotate(-24 13 26)" stroke="#B89B67" strokeWidth="0.95" fill="rgba(184,155,103,0.14)" />
        <ellipse cx="23" cy="31" rx="5.8" ry="2.1" transform="rotate(32 23 31)" stroke="#B89B67" strokeWidth="0.95" fill="rgba(184,155,103,0.14)" />
        <ellipse cx="13" cy="42" rx="6.5" ry="2.4" transform="rotate(10 13 42)" stroke="#B89B67" strokeWidth="0.95" fill="rgba(184,155,103,0.14)" />
        <ellipse cx="22" cy="51" rx="6" ry="2.2" transform="rotate(38 22 51)" stroke="#B89B67" strokeWidth="0.95" fill="rgba(184,155,103,0.14)" />
      </svg>
    </div>
  );
}

export function VerdantRingsIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9.2" cy="13.5" r="5.2" stroke="#264A41" strokeWidth="1.45" />
      <circle cx="14.8" cy="13.5" r="5.2" stroke="#B89B67" strokeWidth="1.45" />
      <path d="M12 4.2L13.5 6.4L12 8.2L10.5 6.4L12 4.2Z" stroke="#B89B67" strokeWidth="1.2" fill="rgba(184,155,103,0.2)" />
    </svg>
  );
}

export function VerdantPavilionIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3.5 10.5L12 4.5L20.5 10.5" stroke="#264A41" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 10.5V19.5H19V10.5" stroke="#264A41" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 19.5V13.8C9.5 12.4 10.6 11.3 12 11.3C13.4 11.3 14.5 12.4 14.5 13.8V19.5" stroke="#B89B67" strokeWidth="1.35" />
      <line x1="2.5" y1="19.5" x2="21.5" y2="19.5" stroke="#264A41" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

export function VerdantCalendarIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <line x1="3.5" y1="9.8" x2="20.5" y2="9.8" stroke="currentColor" strokeWidth="1.35" />
      <line x1="8" y1="3" x2="8" y2="6.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="16" y1="3" x2="16" y2="6.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="14.8" r="1.8" fill="#B89B67" />
    </svg>
  );
}

export function VerdantClockIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 7.5V12L15.2 13.8" stroke="#B89B67" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function VerdantPinIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20.5C12 20.5 18 14.9 18 9.8C18 6.4 15.3 3.8 12 3.8C8.7 3.8 6 6.4 6 9.8C6 14.9 12 20.5 12 20.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.8" r="2.2" stroke="#B89B67" strokeWidth="1.4" />
    </svg>
  );
}

export function VerdantGiftIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="9.5" width="16" height="10.5" rx="1.6" stroke="currentColor" strokeWidth="1.45" />
      <line x1="12" y1="9.5" x2="12" y2="20" stroke="#B89B67" strokeWidth="1.4" />
      <line x1="3" y1="9.5" x2="21" y2="9.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M12 9.5C12 6.8 9.9 5 8.1 5.8C6.6 6.5 7.4 9.5 12 9.5Z" stroke="#B89B67" strokeWidth="1.35" />
      <path d="M12 9.5C12 6.8 14.1 5 15.9 5.8C17.4 6.5 16.6 9.5 12 9.5Z" stroke="#B89B67" strokeWidth="1.35" />
    </svg>
  );
}

export function VerdantQuillIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19.5 4.5C14.2 5.2 9.8 8.7 7.6 13.8L5 19.5L10.7 16.9C15.8 14.7 19.3 10.3 19.5 4.5Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M5 19.5L13.5 11" stroke="#B89B67" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

export function VerdantCopyIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="8.5" y="8.5" width="11" height="11" rx="1.8" stroke="currentColor" strokeWidth="1.6" />
      <path d="M15.5 8.5V6.3C15.5 5.3 14.7 4.5 13.7 4.5H6.3C5.3 4.5 4.5 5.3 4.5 6.3V13.7C4.5 14.7 5.3 15.5 6.3 15.5H8.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function VerdantCheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.6L9.6 17.2L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function VerdantArrowIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12H19M13.5 6.5L19 12L13.5 17.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
