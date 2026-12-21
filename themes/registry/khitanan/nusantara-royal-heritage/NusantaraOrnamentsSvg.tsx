import React from "react";

/**
 * Frosted Vellum Belly Band Artwork:
 * Antique-gold diagonal batik kawung lattice, delicate melati blossoms, and
 * central gunungan halo echoing the translucent Doa & RSVP belly band.
 */
export function VellumKawungGununganBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Antique gold hairline rails */}
      <line x1="0" y1="5" x2="420" y2="5" stroke="#B68D40" strokeWidth="0.75" strokeOpacity="0.62" />
      <line x1="0" y1="53" x2="420" y2="53" stroke="#B68D40" strokeWidth="0.75" strokeOpacity="0.62" />

      {/* Left diagonal batik kawung geometric band */}
      <g stroke="#B68D40" strokeWidth="0.82" strokeOpacity="0.72">
        <line x1="12" y1="53" x2="118" y2="5" />
        <line x1="36" y1="53" x2="142" y2="5" strokeOpacity="0.52" />
        {[28, 54, 80, 106].map((cx, i) => (
          <g key={`kl-${i}`} transform={`translate(${cx}, ${38 - i * 6})`}>
            <ellipse cx="0" cy="-6" rx="2.4" ry="4.5" />
            <ellipse cx="0" cy="6" rx="2.4" ry="4.5" />
            <ellipse cx="-6" cy="0" rx="4.5" ry="2.4" />
            <ellipse cx="6" cy="0" rx="4.5" ry="2.4" />
            <circle cx="0" cy="0" r="1.1" fill="#C59F54" />
          </g>
        ))}
      </g>

      {/* Left subtle melati leaf & blossom sprig */}
      <g stroke="#2B6558" strokeWidth="0.85" strokeLinecap="round" strokeOpacity="0.68">
        <path d="M138 44C148 36 156 26 164 16" />
        <path d="M146 37C140 34 137 30 136 26C141 27 145 31 146 37Z" />
        <path d="M153 29C159 27 163 24 165 20C160 21 155 24 153 29Z" />
      </g>

      {/* Center antique-gold halo ring behind the gunungan wax seal */}
      <g stroke="#B68D40" strokeWidth="0.9" strokeOpacity="0.65">
        <circle cx="210" cy="29" r="20" strokeDasharray="2 3" />
      </g>

      {/* Right subtle melati leaf & blossom sprig */}
      <g stroke="#2B6558" strokeWidth="0.85" strokeLinecap="round" strokeOpacity="0.68">
        <path d="M282 44C272 36 264 26 256 16" />
        <path d="M274 37C280 34 283 30 284 26C279 27 275 31 274 37Z" />
        <path d="M267 29C261 27 257 24 255 20C260 21 265 24 267 29Z" />
      </g>

      {/* Right diagonal batik kawung geometric band */}
      <g stroke="#B68D40" strokeWidth="0.82" strokeOpacity="0.72">
        <line x1="408" y1="53" x2="302" y2="5" />
        <line x1="384" y1="53" x2="278" y2="5" strokeOpacity="0.52" />
        {[314, 340, 366, 392].map((cx, i) => (
          <g key={`kr-${i}`} transform={`translate(${cx}, ${20 + i * 6})`}>
            <ellipse cx="0" cy="-6" rx="2.4" ry="4.5" />
            <ellipse cx="0" cy="6" rx="2.4" ry="4.5" />
            <ellipse cx="-6" cy="0" rx="4.5" ry="2.4" />
            <ellipse cx="6" cy="0" rx="4.5" ry="2.4" />
            <circle cx="0" cy="0" r="1.1" fill="#C59F54" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/**
 * Antique-Gold Gunungan Wayang & Twin Melati Leaf Hairline Divider
 */
export function NusantaraGununganDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 184 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="6" y1="14" x2="72" y2="14" stroke="#B68D40" strokeWidth="0.95" strokeOpacity="0.74" />
      <line x1="112" y1="14" x2="178" y2="14" stroke="#B68D40" strokeWidth="0.95" strokeOpacity="0.74" />
      {/* Twin emerald-jade melati leaves */}
      <path d="M58 14C61 10.5 65 9.5 69 10.5C66 13.5 62 15 58 14Z" fill="#235E51" fillOpacity="0.72" />
      <path d="M126 14C123 10.5 119 9.5 115 10.5C118 13.5 122 15 126 14Z" fill="#235E51" fillOpacity="0.72" />
      {/* Center miniature golden gunungan silhouette */}
      <path
        d="M92 3C95.5 8 100.5 12.2 100.5 16.6C100.5 19.6 98.2 21.2 95.8 21.2H88.2C85.8 21.2 83.5 19.6 83.5 16.6C83.5 12.2 88.5 8 92 3Z"
        stroke="#A97F34"
        strokeWidth="1.2"
        strokeLinejoin="round"
        fill="rgba(201, 164, 86, 0.24)"
      />
      <path d="M92 7V19" stroke="#A97F34" strokeWidth="0.85" strokeLinecap="round" />
      <path d="M88.5 15.5L92 12.5L95.5 15.5" stroke="#A97F34" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="92" y1="21.2" x2="92" y2="24" stroke="#A97F34" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Custom Nusantara Date Icon (Hari & Tanggal):
 * Keraton calendar plaque topped with miniature golden gunungan & kawung blossom center.
 */
export function NusantaraDateIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Stepped keraton calendar frame */}
      <rect
        x="4.5"
        y="7.2"
        width="19"
        height="16.3"
        rx="2.6"
        stroke="#E6C67D"
        strokeWidth="1.35"
        fill="rgba(230, 198, 125, 0.09)"
      />
      <path d="M4.5 11.8H23.5" stroke="#E6C67D" strokeWidth="1.1" />
      {/* Twin brass rings + tiny center gunungan crest */}
      <path d="M9 5V8.4M19 5V8.4" stroke="#E6C67D" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M14 4.2L16.2 7.2H11.8L14 4.2Z" fill="#F3DC9D" />
      {/* Batik kawung 4-petal motif inside the date plaque */}
      <g stroke="#FAF5E8" strokeWidth="0.95" fill="rgba(243, 220, 157, 0.28)">
        <ellipse cx="14" cy="15.1" rx="1.4" ry="2.2" />
        <ellipse cx="14" cy="20.1" rx="1.4" ry="2.2" />
        <ellipse cx="11.5" cy="17.6" rx="2.2" ry="1.4" />
        <ellipse cx="16.5" cy="17.6" rx="2.2" ry="1.4" />
      </g>
      <circle cx="14" cy="17.6" r="1.1" fill="#F3DC9D" />
    </svg>
  );
}

/**
 * Custom Nusantara Time Icon (Waktu Pelaksanaan):
 * Keraton timepiece adorned with 8 melati pearl petals & antique-gold clock hands.
 */
export function NusantaraTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Outer decorative diamond-halo ring */}
      <circle
        cx="14"
        cy="14"
        r="9.4"
        stroke="#E6C67D"
        strokeWidth="1.35"
        fill="rgba(230, 198, 125, 0.08)"
      />
      <circle cx="14" cy="14" r="6.8" stroke="#E6C67D" strokeWidth="0.7" strokeOpacity="0.58" />
      {/* 4 Melati white pearl beads at cardinal points */}
      <circle cx="14" cy="6.4" r="1.15" fill="#FDFBF5" />
      <circle cx="21.6" cy="14" r="1.15" fill="#FDFBF5" />
      <circle cx="14" cy="21.6" r="1.15" fill="#FDFBF5" />
      <circle cx="6.4" cy="14" r="1.15" fill="#FDFBF5" />
      {/* Ornate antique-gold hands */}
      <path d="M14 14V9.4" stroke="#F6E2AE" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 14L17.6 15.8" stroke="#E6C67D" strokeWidth="1.35" strokeLinecap="round" />
      <circle cx="14" cy="14" r="1.55" fill="#F3DC9D" />
    </svg>
  );
}

/**
 * Custom Nusantara Location Icon (Tempat Acara):
 * Iconic Javanese Joglo / Pendopo roof pavilion with stepped keraton stairs & golden finial.
 */
export function NusantaraLocationIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Golden mustaka / gunungan pinnacle */}
      <path d="M14 4.2L15.4 6.6H12.6L14 4.2Z" fill="#F3DC9D" />
      {/* Upper tiered Joglo roof */}
      <path
        d="M14 6.8L18.4 11.4H9.6L14 6.8Z"
        stroke="#E6C67D"
        strokeWidth="1.25"
        strokeLinejoin="round"
        fill="rgba(243, 220, 157, 0.22)"
      />
      {/* Lower sweeping pendopo eaves */}
      <path
        d="M9.6 11.4L4.4 14.6H23.6L18.4 11.4"
        stroke="#E6C67D"
        strokeWidth="1.25"
        strokeLinejoin="round"
        fill="rgba(230, 198, 125, 0.12)"
      />
      {/* Carved pendopo columns & central golden gunungan emblem */}
      <path d="M7.6 14.8V21M10.4 14.8V21M17.6 14.8V21M20.4 14.8V21" stroke="#E6C67D" strokeWidth="1.2" strokeLinecap="round" />
      <path
        d="M14 15.6C15.1 17 15.9 18.2 15.9 19.4C15.9 20.1 15.3 20.6 14.7 20.6H13.3C12.7 20.6 12.1 20.1 12.1 19.4C12.1 18.2 12.9 17 14 15.6Z"
        fill="#F3DC9D"
      />
      {/* Stepped pendopo foundation */}
      <path d="M5.4 21.2H22.6M4.2 23.4H23.8" stroke="#FAF5E8" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
