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
      <line x1="0" y1="5" x2="420" y2="5" stroke="#B66D48" strokeWidth="0.7" strokeOpacity="0.55" />
      <line x1="0" y1="53" x2="420" y2="53" stroke="#B66D48" strokeWidth="0.7" strokeOpacity="0.55" />

      <g stroke="#B86E48" strokeWidth="0.95" strokeOpacity="0.76">
        <path d="M-8 52C32 34 62 18 112 6" />
        <path d="M10 52C48 35 78 20 128 6" />
        <path d="M28 52C64 36 94 22 144 6" />
        <path d="M46 52C82 37 110 24 160 6" />
        <path d="M64 52C98 38 126 26 176 6" />
        <path d="M-4 14C28 24 54 38 78 52" strokeOpacity="0.56" />
        <path d="M12 6C44 20 72 34 98 52" strokeOpacity="0.56" />
      </g>

      <g stroke="#A65E3A" strokeWidth="1" strokeOpacity="0.62">
        <path d="M174 52V28C174 13 190 7 210 7C230 7 246 13 246 28V52" />
        <path d="M182 52V29C182 18 194 13 210 13C226 13 238 18 238 29V52" strokeOpacity="0.48" />
      </g>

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
      <path d="M68 14L72 11.5L76 14L72 16.5L68 14Z" fill="#C4825A" fillOpacity="0.75" />
      <path d="M104 14L108 11.5L112 14L108 16.5L104 14Z" fill="#C4825A" fillOpacity="0.75" />
      <path d="M81 19V11.5C81 6.8 85 3.5 90 3.5C95 3.5 99 6.8 99 11.5V19" stroke="#8F8A84" strokeWidth="1.25" />
      <path d="M84.5 19V12C84.5 8.8 87 6.8 90 6.8C93 6.8 95.5 8.8 95.5 12V19" stroke="#B45E3B" strokeWidth="1.2" />
      <path d="M87.5 19V12.8C87.5 11.2 88.6 10 90 10C91.4 10 92.5 11.2 92.5 12.8V19" stroke="#C99A5B" strokeWidth="1.15" />
      <line x1="78" y1="19" x2="102" y2="19" stroke="#B86E48" strokeWidth="0.9" />
    </svg>
  );
}

/**
 * Contemporary Museum Exhibition Crest — Layered sculptural arches & brushed-copper horizon.
 */
export function GalleryExhibitionCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="16" y1="30" x2="96" y2="30" stroke="#D99B74" strokeWidth="0.95" strokeOpacity="0.6" />
      <line x1="184" y1="30" x2="264" y2="30" stroke="#D99B74" strokeWidth="0.95" strokeOpacity="0.6" />
      {/* Stepped concentric museum portal */}
      <path d="M110 34V18C110 10.5 123 6 140 6C157 6 170 10.5 170 18V34" stroke="#E8B998" strokeWidth="1.25" />
      <path d="M119 34V19C119 13.5 128 10.5 140 10.5C152 10.5 161 13.5 161 19V34" stroke="#C97E54" strokeWidth="1.2" />
      <path d="M128 34V21C128 17.5 133.2 15.2 140 15.2C146.8 15.2 152 17.5 152 21V34" stroke="#E2B97C" strokeWidth="1.15" />
      {/* Pedestal sculpture silhouette */}
      <rect x="136.5" y="27" width="7" height="7" fill="rgba(232,185,152,0.3)" stroke="#E8B998" strokeWidth="0.9" />
      <circle cx="140" cy="23.2" r="2.6" fill="#E8B998" />
      <line x1="102" y1="34" x2="178" y2="34" stroke="#D99B74" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * Bespoke Exhibition Date Icon — Minimalist brushed-copper museum date placard.
 */
export function GalleryDateIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4.5" y="6" width="19" height="17.5" rx="2" stroke="#E8B998" strokeWidth="1.35" fill="rgba(232,185,152,0.1)" />
      <line x1="4.5" y1="11.2" x2="23.5" y2="11.2" stroke="#E8B998" strokeWidth="1.2" />
      <path d="M9.5 4V8 M18.5 4V8" stroke="#E8B998" strokeWidth="1.4" strokeLinecap="round" />
      {/* Sculptural arch date indicator */}
      <path d="M10.5 20.5V16.8C10.5 14.9 12 13.6 14 13.6C16 13.6 17.5 14.9 17.5 16.8V20.5" stroke="#FAF6F0" strokeWidth="1.3" />
    </svg>
  );
}

/**
 * Bespoke Exhibition Time Icon — Minimalist contemporary gallery wall clock.
 */
export function GalleryTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="14" cy="14" r="9.4" stroke="#E8B998" strokeWidth="1.35" fill="rgba(232,185,152,0.1)" />
      <path d="M14 6.8V8.2 M14 19.8V21.2 M6.8 14H8.2 M19.8 14H21.2" stroke="rgba(250,246,240,0.45)" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M14 9.5V14L17.8 16.1" stroke="#FAF6F0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="14" r="1.35" fill="#E8B998" />
    </svg>
  );
}

/**
 * Bespoke Exhibition Hall Icon — Layered sculptural archways & museum sculpture plinth.
 */
export function GalleryHallIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5.5 23V12.5C5.5 7.8 9.3 4.8 14 4.8C18.7 4.8 22.5 7.8 22.5 12.5V23" stroke="#E8B998" strokeWidth="1.35" fill="rgba(232,185,152,0.1)" />
      <path d="M9.5 23V13.8C9.5 11.2 11.5 9.4 14 9.4C16.5 9.4 18.5 11.2 18.5 13.8V23" stroke="#FAF6F0" strokeWidth="1.2" />
      <rect x="12" y="18.2" width="4" height="4.8" stroke="#E8B998" strokeWidth="1.1" />
      <circle cx="14" cy="15.2" r="1.6" fill="#FAF6F0" />
      <line x1="4" y1="23" x2="24" y2="23" stroke="#E8B998" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Exhibition Programme Chapter Icons:
 *  - "preview": Sculptural pedestal vessel (Gallery Reception & Walk)
 *  - "curatorial": Layered exhibition arch (Curatorial Welcome & Showcase)
 *  - "soiree": Gallery track spotlight & acoustic star (Chamber Jazz & Mingle)
 */
export function GalleryChapterIconSvg({
  variant,
  className,
}: {
  variant: "preview" | "curatorial" | "soiree";
  className?: string;
}) {
  if (variant === "preview") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="8" y="13.5" width="8" height="6.5" stroke="#E8B998" strokeWidth="1.3" fill="rgba(232,185,152,0.16)" />
        <path d="M9.5 13.5C9.5 10.2 10.6 8.2 12 6.5C13.4 8.2 14.5 10.2 14.5 13.5" stroke="#FAF6F0" strokeWidth="1.3" />
        <line x1="6" y1="20" x2="18" y2="20" stroke="#E8B998" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (variant === "soiree") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M12 4.5L13.6 10.4L19.5 12L13.6 13.6L12 19.5L10.4 13.6L4.5 12L10.4 10.4L12 4.5Z" stroke="#E8B998" strokeWidth="1.25" fill="rgba(232,185,152,0.22)" />
        <circle cx="12" cy="12" r="1.6" fill="#FAF6F0" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5.5 19.5V11.5C5.5 7.7 8.4 5 12 5C15.6 5 18.5 7.7 18.5 11.5V19.5" stroke="#E8B998" strokeWidth="1.3" fill="rgba(232,185,152,0.14)" />
      <path d="M9 19.5V12.5C9 10.5 10.3 9.2 12 9.2C13.7 9.2 15 10.5 15 12.5V19.5" stroke="#FAF6F0" strokeWidth="1.25" />
      <line x1="4" y1="19.5" x2="20" y2="19.5" stroke="#E8B998" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Brushed-Copper Museum Wall-Label Diamond Pin Bullet for the Curatorial Programme Board.
 */
export function GalleryWallPinBulletSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M10 3L16 10L10 17L4 10L10 3Z" stroke="#E8B998" strokeWidth="1.25" fill="rgba(232,185,152,0.16)" />
      <circle cx="10" cy="10" r="2" fill="#E8B998" />
    </svg>
  );
}
