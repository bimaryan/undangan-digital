import React from "react";
import s from "./AdminLoading.module.css";

type AdminLoadingProps = {
  variant?: "page" | "inline";
  eyebrow?: string;
  title?: string;
  subtitle?: string;
};

export default function AdminLoading({
  variant = "page",
  eyebrow = "InovaInvite",
  title = "Memuat Halaman...",
  subtitle = "Menyiapkan data dari server, mohon tunggu sebentar.",
}: AdminLoadingProps) {
  if (variant === "inline") {
    return (
      <div className={s.inlineWrap} role="status" aria-live="polite" aria-busy="true">
        <div className={`${s.spinnerWrap} ${s.spinnerWrapSmall}`} aria-hidden="true">
          <span className={s.ringOuter} />
          <span className={s.brandDot}>I</span>
        </div>
        <p className={s.inlineTitle}>{title}</p>
        {subtitle ? <p className={s.subtitle}>{subtitle}</p> : null}
      </div>
    );
  }

  return (
    <main className={s.page} role="status" aria-live="polite" aria-busy="true">
      <div className={s.card}>
        <div className={s.spinnerWrap} aria-hidden="true">
          <span className={s.ringOuter} />
          <span className={s.brandDot}>I</span>
        </div>
        {eyebrow ? <p className={s.eyebrow}>{eyebrow}</p> : null}
        <h1 className={s.title}>{title}</h1>
        {subtitle ? <p className={s.subtitle}>{subtitle}</p> : null}
        <div className={s.progressTrack} aria-hidden="true">
          <div className={s.progressBar} />
        </div>
      </div>
    </main>
  );
}
