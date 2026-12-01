"use client";

import React, { useMemo, useState } from "react";
import { normalizeImageUrl } from "@/lib/imageUrl";

function PictureIcon({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="9" cy="10" r="2" />
        <path d="M21 16l-5-5-9 9" />
      </g>
    </svg>
  );
}

export function PhotoFrame({ round = false, src }: { round?: boolean; src?: string }) {
  const resolvedSrc = useMemo(() => normalizeImageUrl(src).src, [src]);
  const [failedSrc, setFailedSrc] = useState("");
  const showImage = Boolean(resolvedSrc) && failedSrc !== resolvedSrc;

  return (
    <div className={`frame${round ? " round" : ""}`} role="img" aria-label="Foto Dokumentasi">
      <div className="ph">
        <PictureIcon size={round ? 30 : 34} />
        <span>{round ? "Foto" : "Pasang foto di sini"}</span>
      </div>
      {showImage && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={resolvedSrc}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(resolvedSrc)}
        />
      )}
    </div>
  );
}
