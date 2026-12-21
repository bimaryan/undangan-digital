"use client";

import React, { useMemo, useState } from "react";
import { IconPhoto, IconTrash, IconUpload } from "@/components/icons";
import { normalizeImageUrl } from "@/lib/imageUrl";
import type { UploadedImageItem } from "./types";
import styles from "../admin.module.css";

type PhotoFieldCardProps = {
  title: string;
  badge: string;
  hint: string;
  shape: "arch" | "circle" | "rect" | "wide";
  value: string;
  localPreview: string | null;
  uploading: boolean;
  disabled: boolean;
  uploadLabel: string;
  uploadedImages: UploadedImageItem[];
  deletingMediaId?: string | null;
  onDeleteSavedImage?: (item: UploadedImageItem) => void;
  onChangeUrl: (nextUrl: string) => void;
  onSelectFile: (file: File) => void;
  caption?: string;
  captionPlaceholder?: string;
  onChangeCaption?: (nextCaption: string) => void;
};

export function PhotoFieldCard({
  title,
  badge,
  hint,
  shape,
  value,
  localPreview,
  uploading,
  disabled,
  uploadLabel,
  uploadedImages,
  deletingMediaId,
  onDeleteSavedImage,
  onChangeUrl,
  onSelectFile,
  caption,
  captionPlaceholder,
  onChangeCaption,
}: PhotoFieldCardProps) {
  const [dragging, setDragging] = useState(false);
  const [loadState, setLoadState] = useState<{
    src: string;
    status: "loaded" | "error";
    width: number;
    height: number;
  } | null>(null);

  const normalized = useMemo(() => normalizeImageUrl(value), [value]);
  const displaySrc = localPreview || normalized.src;

  const isLoaded = Boolean(displaySrc) && loadState?.src === displaySrc && loadState.status === "loaded";
  const isError = Boolean(displaySrc) && loadState?.src === displaySrc && loadState.status === "error";

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onSelectFile(dropped);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const items = e.clipboardData?.items;
    if (!items || disabled) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        const pastedFile = item.getAsFile();
        if (pastedFile) {
          e.preventDefault();
          onSelectFile(pastedFile);
          return;
        }
      }
    }
  };

  const handleBlur = () => {
    if (normalized.wasConverted && normalized.src && normalized.src !== value) {
      onChangeUrl(normalized.src);
    }
  };

  const frameEmptyClass =
    shape === "arch"
      ? styles.coverArchEmpty
      : shape === "circle"
        ? styles.circlePreviewEmpty
        : shape === "wide"
          ? styles.widePreviewEmpty
          : styles.rectPreviewEmpty;
  const frameImgClass =
    shape === "arch"
      ? styles.coverArchImg
      : shape === "circle"
        ? styles.circlePreviewImg
        : shape === "wide"
          ? styles.widePreviewImg
          : styles.rectPreviewImg;

  return (
    <div className={styles.mediaCard}>
      <div>
        <div className={styles.fieldLabelRow}>
          <span className={styles.fieldLabel}>{title}</span>
          <span className={styles.repeaterPill}>{badge}</span>
        </div>
        <p className={styles.fieldHint} style={{ marginTop: 4 }}>
          {hint}
        </p>
      </div>

      <div
        className={`${styles.mediaPreviewFrame} ${isLoaded ? styles.mediaPreviewFrameLoaded : ""} ${
          dragging ? styles.mediaPreviewFrameDrag : ""
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {uploading ? (
          <span className={styles.previewUploadingBadge}>Mengoptimalkan &amp; mengunggah...</span>
        ) : null}

        {displaySrc && !isError ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={displaySrc}
            src={displaySrc}
            alt=""
            referrerPolicy="no-referrer"
            onLoad={(e) =>
              setLoadState({
                src: displaySrc,
                status: "loaded",
                width: e.currentTarget.naturalWidth,
                height: e.currentTarget.naturalHeight,
              })
            }
            onError={() =>
              setLoadState({
                src: displaySrc,
                status: "error",
                width: 0,
                height: 0,
              })
            }
            className={frameImgClass}
          />
        ) : (
          <div className={`${frameEmptyClass} ${isError ? styles.frameStateError : ""}`}>
            <IconPhoto />
            <span className={styles.frameStateTitle}>
              {isError
                ? "Foto tidak dapat dimuat"
                : dragging
                  ? "Lepaskan foto di sini"
                  : "Belum ada foto"}
            </span>
            <span className={styles.frameStateSub}>
              {isError ? "Unggah ulang atau ganti tautan" : "Tarik foto ke sini atau klik Unggah"}
            </span>
          </div>
        )}

        {isLoaded && loadState && loadState.width > 0 ? (
          <span className={styles.previewBadgeCorner}>
            {loadState.width} × {loadState.height} px
          </span>
        ) : null}
      </div>

      {isError ? (
        <div className={styles.mediaErrorBanner}>
          <span>
            {normalized.isLegacyUpload
              ? "File foto lama pada path /uploads/... tidak tersedia di server lokal. Unggah ulang foto dari perangkat Anda agar tersimpan permanen di database."
              : "Tautan gambar tidak bisa dibaca (404, rusak, atau akses dibatasi). Pastikan tautan publik langsung ke gambar atau unggah file foto."}
          </span>
          <div className={styles.mediaErrorActions}>
            <button
              type="button"
              onClick={() => onChangeUrl("")}
              className={styles.btnDangerGhost}
              style={{ height: 28 }}
            >
              Kosongkan URL
            </button>
          </div>
        </div>
      ) : null}

      <div className={styles.field}>
        <div className={styles.fileRow}>
          <label className={styles.uploadBtn}>
            <IconUpload />
            <span>{uploading ? "Mengunggah..." : uploadLabel}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp,.jpg,.jpeg,.jfif,.png,.webp,.gif,.avif,.bmp"
              onChange={(e) => {
                const selected = e.target.files?.[0];
                if (selected) onSelectFile(selected);
                e.target.value = "";
              }}
              disabled={disabled}
              className={styles.hiddenFile}
            />
          </label>
          {value ? (
            <button type="button" onClick={() => onChangeUrl("")} className={styles.btnDangerGhost}>
              <IconTrash />
              <span>Hapus</span>
            </button>
          ) : null}
        </div>

        <input
          type="text"
          value={value}
          onChange={(e) => onChangeUrl(e.target.value)}
          onBlur={handleBlur}
          onPaste={handlePaste}
          placeholder="Tempel URL gambar, link Google Drive, Dropbox, atau Ctrl+V gambar"
          aria-label={`URL ${title}`}
          className={`${styles.input} ${styles.inputMono}`}
        />

        {onChangeCaption ? (
          <input
            type="text"
            value={caption || ""}
            onChange={(e) => onChangeCaption(e.target.value)}
            placeholder={captionPlaceholder || "Keterangan singkat foto (opsional)"}
            aria-label={`Keterangan ${title}`}
            className={styles.input}
          />
        ) : null}

        <div className={styles.mediaMetaRow}>
          <span>
            {normalized.sourceLabel
              ? normalized.wasConverted
                ? `Sumber: ${normalized.sourceLabel} (tautan disesuaikan otomatis)`
                : `Sumber: ${normalized.sourceLabel}`
              : "Dukung JPG, PNG, WebP, GIF, AVIF, BMP · Tarik file atau tempel gambar"}
          </span>
          {isLoaded && displaySrc && !displaySrc.startsWith("blob:") ? (
            <a
              href={displaySrc}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mediaMetaLink}
            >
              Buka foto ↗
            </a>
          ) : null}
        </div>

        {uploadedImages.length > 0 ? (
          <div className={styles.savedGalleryBar}>
            <span className={styles.fieldHint}>
              Foto tersimpan di database ({uploadedImages.length}) — klik foto untuk pakai, klik ×
              untuk hapus:
            </span>
            <div className={styles.savedGalleryGrid}>
              {uploadedImages.map((img) => {
                const imgUrl = `/api/media/${img.id}`;
                const active = normalized.src === imgUrl;
                const isDeletingThis = deletingMediaId === img.id;
                const isBusy = Boolean(deletingMediaId);
                return (
                  <div
                    key={img.id}
                    className={`${styles.savedThumbItem} ${isDeletingThis ? styles.savedThumbDeleting : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => onChangeUrl(imgUrl)}
                      disabled={isDeletingThis}
                      title={`Pakai ${img.filename}`}
                      className={`${styles.savedThumbBtn} ${active ? styles.savedThumbActive : ""}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgUrl} alt={img.filename} className={styles.savedThumbImg} />
                    </button>
                    {onDeleteSavedImage ? (
                      <button
                        type="button"
                        onClick={() => onDeleteSavedImage(img)}
                        disabled={isBusy}
                        title={`Hapus "${img.filename}" dari database`}
                        aria-label={`Hapus ${img.filename} dari database`}
                        className={styles.savedThumbDeleteBtn}
                      >
                        {isDeletingThis ? "…" : "×"}
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
