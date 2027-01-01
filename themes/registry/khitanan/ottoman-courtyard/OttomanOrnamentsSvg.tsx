import React from "react";

/**
 * Frosted Vellum Belly Band Artwork:
 * Translucent vellum band featuring polished-gold line illustration of the
 * Ottoman Blue Mosque tiered dome & crescent flanked by stylized Ottoman tulip sprigs.
 */
export function VellumOttomanDomeBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <line x1="0" y1="5" x2="360" y2="5" stroke="#C2973E" strokeWidth="0.72" strokeOpacity="0.62" />
      <line x1="0" y1="61" x2="360" y2="61" stroke="#C2973E" strokeWidth="0.72" strokeOpacity="0.62" />

      {/* Left Ottoman Tulip Sprig */}
      <g stroke="#B38938" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.88">
        <path d="M98 54C92 43 86 35 80 26" />
        <path d="M92 48C82 46 74 41 68 33C76 34 84 39 92 48Z" fill="rgba(194,151,62,0.12)" />
        <path d="M95 50C102 45 107 40 110 33C102 36 97 42 95 50Z" fill="rgba(194,151,62,0.12)" />
        {/* Stylized Ottoman tulip blossom */}
        <path d="M78 26C73 20 73 14 77 10C79 13 80 16 80 18C81 14 83 11 86 10C87 15 85 22 78 26Z" fill="rgba(210,91,71,0.14)" />
        {/* Smaller outer tulip bud */}
        <path d="M44 50C49 41 53 34 56 26" strokeOpacity="0.65" />
        <path d="M56 26C52 21 53 16 57 13C60 17 60 22 56 26Z" strokeOpacity="0.65" />
      </g>

      {/* Center Ottoman Blue Mosque Tiered Dome & Crescent Silhouette */}
      <g stroke="#A67E2C" strokeWidth="1.05" strokeLinejoin="round" strokeLinecap="round">
        {/* Finial & crescent */}
        <path d="M180 9V14" />
        <path d="M178.4 9.5C178.4 7.8 180.6 7 181.8 8.2C180.8 7.8 179.6 8.6 179.6 9.8C179.6 10.7 180.6 11.4 181.6 11.1C180.4 12.1 178.4 11.2 178.4 9.5Z" fill="#C2973E" stroke="none" />
        {/* Main central dome with ribs */}
        <path d="M148 37C148 22 162 14 180 14C198 14 212 22 212 37H148Z" fill="rgba(232,202,126,0.16)" />
        <path d="M180 14V37M166 17C163 23 161 30 160 37M194 17C197 23 199 30 200 37" strokeWidth="0.7" strokeOpacity="0.6" />
        {/* Twin side semi-domes */}
        <path d="M133 46C133 38 140 34 148 34V46H133Z" fill="rgba(194,151,62,0.1)" />
        <path d="M227 46C227 38 220 34 212 34V46H227Z" fill="rgba(194,151,62,0.1)" />
        {/* Arched drum & courtyard colonnade */}
        <rect x="144" y="37" width="72" height="9" fill="rgba(255,252,246,0.65)" />
        <path d="M151 46V41C151 39.5 153 39.5 153 41V46M161 46V41C161 39.5 163 39.5 163 41V46M171 46V41C171 39.5 173 39.5 173 41V46M187 46V41C187 39.5 189 39.5 189 41V46M197 46V41C197 39.5 199 39.5 199 41V46M207 46V41C207 39.5 209 39.5 209 41V46" strokeWidth="0.78" />
        {/* Lower grand arcade */}
        <path d="M126 55V46H234V55" />
        <path d="M174 55V49C174 47 180 46 180 46C180 46 186 47 186 49V55" fill="rgba(34,67,107,0.12)" />
        <path d="M120 55H240" strokeWidth="1.15" />
      </g>

      {/* Right Ottoman Tulip Sprig */}
      <g stroke="#B38938" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.88">
        <path d="M262 54C268 43 274 35 280 26" />
        <path d="M268 48C278 46 286 41 292 33C284 34 276 39 268 48Z" fill="rgba(194,151,62,0.12)" />
        <path d="M265 50C258 45 253 40 250 33C258 36 263 42 265 50Z" fill="rgba(194,151,62,0.12)" />
        <path d="M282 26C287 20 287 14 283 10C281 13 280 16 280 18C279 14 277 11 274 10C273 15 275 22 282 26Z" fill="rgba(210,91,71,0.14)" />
        <path d="M316 50C311 41 307 34 304 26" strokeOpacity="0.65" />
        <path d="M304 26C308 21 307 16 303 13C300 17 300 22 304 26Z" strokeOpacity="0.65" />
      </g>
    </svg>
  );
}

/**
 * Polished Gold & Iznik 8-Point Star + Twin Coral Tulip Hairline Divider
 */
export function OttomanIznikDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 188 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="6" y1="13" x2="70" y2="13" stroke="#C2973E" strokeWidth="0.95" strokeOpacity="0.72" />
      <line x1="118" y1="13" x2="182" y2="13" stroke="#C2973E" strokeWidth="0.95" strokeOpacity="0.72" />
      {/* Twin miniature Ottoman coral-turquoise tulip finials */}
      <path d="M56 13C60 9.6 64.5 9.2 68.5 13C64.5 16.8 60 16.4 56 13Z" fill="#3F7F94" fillOpacity="0.76" />
      <path d="M132 13C128 9.6 123.5 9.2 119.5 13C123.5 16.8 128 16.4 132 13Z" fill="#3F7F94" fillOpacity="0.76" />
      {/* Center Iznik 8-Point Ceramic Star */}
      <g transform="translate(94, 13)">
        <rect
          x="-6.4"
          y="-6.4"
          width="12.8"
          height="12.8"
          stroke="#22436B"
          strokeWidth="1.05"
          fill="rgba(63, 127, 148, 0.2)"
        />
        <rect
          x="-6.4"
          y="-6.4"
          width="12.8"
          height="12.8"
          transform="rotate(45)"
          stroke="#C2973E"
          strokeWidth="1.05"
          fill="rgba(232, 202, 126, 0.22)"
        />
        <circle cx="0" cy="0" r="2.1" fill="#D25B47" />
      </g>
    </svg>
  );
}

/**
 * Custom Ottoman Courtyard Date Icon (Hari & Tanggal):
 * Iznik ceramic 8-point star calendar tablet with coral tulip center & turquoise beads.
 */
export function OttomanDateIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect
        x="4.5"
        y="6.8"
        width="19"
        height="16.4"
        rx="2.8"
        stroke="#E8CA7E"
        strokeWidth="1.35"
        fill="rgba(75, 142, 163, 0.2)"
      />
      <path d="M4.5 11.4H23.5" stroke="#E8CA7E" strokeWidth="1.1" />
      <path d="M9.5 4.4V8.2M18.5 4.4V8.2" stroke="#E8CA7E" strokeWidth="1.4" strokeLinecap="round" />
      {/* Center Iznik 8-point geometric star */}
      <g transform="translate(14, 17.2)" stroke="#F7E6B6" strokeWidth="0.95">
        <rect x="-3.4" y="-3.4" width="6.8" height="6.8" fill="rgba(247, 230, 182, 0.22)" />
        <rect x="-3.4" y="-3.4" width="6.8" height="6.8" transform="rotate(45)" fill="rgba(247, 230, 182, 0.22)" />
      </g>
      <circle cx="14" cy="17.2" r="1.25" fill="#E37A65" />
      <circle cx="8.2" cy="17.2" r="0.9" fill="#8CD0E2" />
      <circle cx="19.8" cy="17.2" r="0.9" fill="#8CD0E2" />
    </svg>
  );
}

/**
 * Custom Ottoman Courtyard Time Icon (Waktu Pelaksanaan):
 * Ornate Ottoman sunburst & turquoise dial timepiece crowned with a gold crescent.
 */
export function OttomanTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Crown crescent finial */}
      <path
        d="M14 3.4C12.8 3.4 11.9 4.3 11.9 5.5C11.9 6.6 12.8 7.5 14 7.5C14.7 7.5 15.3 7.2 15.7 6.6C14.7 6.9 13.7 6.2 13.7 5.2C13.7 4.4 14.3 3.7 15.1 3.6C14.8 3.5 14.4 3.4 14 3.4Z"
        fill="#F7E6B6"
      />
      {/* Double ornate brass bezel */}
      <circle cx="14" cy="15.4" r="8.2" stroke="#E8CA7E" strokeWidth="1.35" fill="rgba(75, 142, 163, 0.24)" />
      <circle cx="14" cy="15.4" r="6.1" stroke="#8CD0E2" strokeWidth="0.72" strokeDasharray="1.8 1.8" />
      {/* Cardinal ticks */}
      <path d="M14 9.8V11.2M14 19.6V21M8.4 15.4H9.8M18.2 15.4H19.6" stroke="#F7E6B6" strokeWidth="1.1" strokeLinecap="round" />
      {/* Ottoman clock hands */}
      <path d="M14 15.4V11.8M14 15.4L17 17" stroke="#FFF6DB" strokeWidth="1.45" strokeLinecap="round" />
      <circle cx="14" cy="15.4" r="1.25" fill="#E37A65" />
    </svg>
  );
}

/**
 * Custom Ottoman Courtyard Location Icon (Tempat Acara):
 * Iconic tiered Blue Mosque dome flanked by twin slender minarets & pointed courtyard arch.
 */
export function OttomanLocationIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Twin slender Ottoman minarets */}
      <path d="M6.2 22.6V9.2L7.2 6.8L8.2 9.2V22.6" stroke="#E8CA7E" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M19.8 22.6V9.2L20.8 6.8L21.8 9.2V22.6" stroke="#E8CA7E" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M5.7 12.2H8.7M19.3 12.2H22.3" stroke="#8CD0E2" strokeWidth="0.95" />
      {/* Central dome finial */}
      <path d="M14 5.4V7.4" stroke="#F7E6B6" strokeWidth="1.15" strokeLinecap="round" />
      {/* Tiered Blue Mosque dome */}
      <path
        d="M9.2 13.8C9.2 10.2 11.3 7.6 14 7.6C16.7 7.6 18.8 10.2 18.8 13.8H9.2Z"
        stroke="#E8CA7E"
        strokeWidth="1.25"
        fill="rgba(110, 185, 206, 0.34)"
      />
      {/* Mosque courtyard facade & pointed archway */}
      <path d="M8.6 13.8H19.4V22.6H8.6V13.8Z" stroke="#E8CA7E" strokeWidth="1.15" />
      <path
        d="M12.1 22.6V18.4C12.1 17 13 16 14 15.4C15 16 15.9 17 15.9 18.4V22.6"
        stroke="#FFF6DB"
        strokeWidth="1.15"
        fill="rgba(227, 122, 101, 0.36)"
      />
      {/* Courtyard marble floor line */}
      <path d="M4.2 22.8H23.8" stroke="#8CD0E2" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Delicate Iznik Ceramic Corner Filigree (Cobalt, Turquoise & Gold)
 */
export function OttomanCornerFiligreeSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 42 42" fill="none" className={className} aria-hidden="true">
      <path d="M2 38V6C2 3.8 3.8 2 6 2H38" stroke="#C2973E" strokeWidth="1.15" strokeOpacity="0.82" />
      <path d="M6.5 34V8.5C6.5 7.4 7.4 6.5 8.5 6.5H34" stroke="#3F7F94" strokeWidth="0.78" strokeOpacity="0.58" />
      <path
        d="M8.5 8.5C12.5 8.5 16.5 10 18.5 13.5C15 15.5 13.5 12.5 11.5 11.5C12.5 13.5 15.5 15 13.5 18.5C10 16.5 8.5 12.5 8.5 8.5Z"
        fill="#22436B"
        fillOpacity="0.18"
        stroke="#C2973E"
        strokeWidth="0.75"
      />
      <circle cx="11.5" cy="11.5" r="1.5" fill="#D25B47" fillOpacity="0.82" />
    </svg>
  );
}
