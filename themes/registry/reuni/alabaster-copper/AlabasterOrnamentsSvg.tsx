import React from "react";

/**
 * Frosted Vellum Belly Band Artwork:
 * Contemporary brushed-copper sweeping architectural contour curves
 * echoing the translucent gallery arch card belly band.
 */
export function VellumCopperCurvesBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Fine brushed-copper framing rails */}
      <line x1="0" y1="5" x2="420" y2="5" stroke="#B66D48" strokeWidth="0.7" strokeOpacity="0.55" />
      <line x1="0" y1="53" x2="420" y2="53" stroke="#B66D48" strokeWidth="0.7" strokeOpacity="0.55" />

      {/* Left flowing concentric gallery contour arcs */}
      <g stroke="#B86E48" strokeWidth="0.95" strokeOpacity="0.76">
        <path d="M-8 52C32 34 62 18 112 6" />
        <path d="M10 52C48 35 78 20 128 6" />
        <path d="M28 52C64 36 94 22 144 6" />
        <path d="M46 52C82 37 110 24 160 6" />
        <path d="M64 52C98 38 126 26 176 6" />
        <path d="M-4 14C28 24 54 38 78 52" strokeOpacity="0.56" />
        <path d="M12 6C44 20 72 34 98 52" strokeOpacity="0.56" />
      </g>

      {/* Center sculptural arch framing behind the brushed-copper monogram wax seal */}
      <g stroke="#A65E3A" strokeWidth="1" strokeOpacity="0.62">
        <path d="M174 52V28C174 13 190 7 210 7C230 7 246 13 246 28V52" />
        <path d="M182 52V29C182 18 194 13 210 13C226 13 238 18 238 29V52" strokeOpacity="0.48" />
      </g>

      {/* Right sweeping architectural contour wave arcs */}
      <g stroke="#B86E48" strokeWidth="0.95" strokeOpacity="0.76">
        <path d="M244 52C282 32 314 16 368 6" />
        <path d="M262 52C298 34 330 18 384 6" />
        <path d="M280 52C314 36 346 20 400 6" />
        <path d="M298 52C332 37 364 22 418 6" />
        <path d="M316 52C350 38 380 26 428 10" />
        <path d="M322 6C352 20 380 35 408 52" strokeOpacity="0.56" />
        <path d="M342 6C372 20 398 35 424 52" strokeOpacity="0.56" />
      </g>
    </svg>
  );
}

/**
 * Sculptural Concentric Gallery Portal & Brushed-Copper Hairline Divider
 */
export function CopperPortalDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="8" y1="14" x2="68" y2="14" stroke="#B86E48" strokeWidth="0.95" strokeOpacity="0.74" />
      <line x1="112" y1="14" x2="172" y2="14" stroke="#B86E48" strokeWidth="0.95" strokeOpacity="0.74" />
      {/* Tiny brushed-copper diamond stops */}
      <path d="M68 14L72 11.5L76 14L72 16.5L68 14Z" fill="#C4825A" fillOpacity="0.75" />
      <path d="M104 14L108 11.5L112 14L108 16.5L104 14Z" fill="#C4825A" fillOpacity="0.75" />
      {/* Center minimalist multi-layered gallery arch portal */}
      <path d="M81 19V11.5C81 6.8 85 3.5 90 3.5C95 3.5 99 6.8 99 11.5V19" stroke="#8F8A84" strokeWidth="1.25" />
      <path d="M84.5 19V12C84.5 8.8 87 6.8 90 6.8C93 6.8 95.5 8.8 95.5 12V19" stroke="#B45E3B" strokeWidth="1.2" />
      <path d="M87.5 19V12.8C87.5 11.2 88.6 10 90 10C91.4 10 92.5 11.2 92.5 12.8V19" stroke="#C99A5B" strokeWidth="1.15" />
      <line x1="78" y1="19" x2="102" y2="19" stroke="#B86E48" strokeWidth="0.9" />
    </svg>
  );
}
