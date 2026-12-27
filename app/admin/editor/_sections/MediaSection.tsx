"use client";

import { getCategoryById, type CategoryId } from "@/lib/catalog";
import {
  getCategoryGridSpec,
  getCategoryOrderPreset,
  type LayoutId,
} from "@/lib/orderPresets";
import { PhotoFieldCard } from "../../_components/PhotoFieldCard";
import type { GalleryItem } from "../../_components/types";
import styles from "../../admin.module.css";
import { useEditor } from "../_components/EditorProvider";

export default function MediaSection() {
  const {
    editing,
    localPreviews,
    galleryPreviews,
    uploading,
    deletingMediaId,
    uploadedImages,
    updateEditing,
    uploadImageFile,
    uploadGalleryImage,
    deleteUploadedImage,
  } = useEditor();

  if (!editing) return null;

  const activeCategory = (editing.kategori || "khitanan") as CategoryId;
  const categoryLabel = getCategoryById(activeCategory).label;
  const categoryPreset = getCategoryOrderPreset(activeCategory);
  const activeFeatures = new Set(editing.fitur || []);
  const layoutId: LayoutId =
    editing.layout_id === "galeri" || editing.layout_id === "editorial"
      ? editing.layout_id
      : "ringkas";

  const gridSpec = getCategoryGridSpec(activeCategory, layoutId);
  const isCoupleProfile = activeFeatures.has("profil_mempelai");
  const hasGallerySection =
    gridSpec.galleryVariant !== "none" &&
    (activeFeatures.has("galeri") || layoutId !== "ringkas" || gridSpec.gallerySlotCount >= 2);

  const galleryList: GalleryItem[] = Array.from({ length: 8 }, (_, i) => ({
    url: editing.gallery?.[i]?.url || "",
    caption: editing.gallery?.[i]?.caption || "",
  }));

  const updateGallerySlot = (index: number, patch: Partial<GalleryItem>) => {
    const next = galleryList.map((item, i) => (i === index ? { ...item, ...patch } : item));
    updateEditing({ gallery: next });
  };

  const switchLayout = (targetLayout: LayoutId) => {
    const targetSpec = getCategoryGridSpec(activeCategory, targetLayout);
    const nextFitur =
      targetSpec.galleryVariant === "none"
        ? (editing.fitur || []).filter((id) => id !== "galeri")
        : targetLayout !== "ringkas"
          ? Array.from(new Set([...(editing.fitur || []), "galeri"]))
          : editing.fitur;
    updateEditing({ layout_id: targetLayout, fitur: nextFitur });
  };

  const enableGalleryNow = (targetLayout: LayoutId) => {
    const nextFitur = Array.from(new Set([...(editing.fitur || []), "galeri"]));
    updateEditing({ fitur: nextFitur, layout_id: targetLayout });
  };

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <span className={styles.sectionBadge}>02</span>
          <div>
            <h2 className={styles.cardTitle}>Foto Dokumentasi &amp; Galeri Undangan</h2>
            <p className={styles.cardDesc}>
              Kategori <strong>{categoryLabel}</strong> · Grid aktif:{" "}
              <strong>{gridSpec.label}</strong> ({gridSpec.photoHint}).
            </p>
          </div>
        </div>
      </div>

      {/* CATATAN KHUSUS SYUKURAN TIPOGRAFI (BOLEH TANPA FOTO) */}
      {gridSpec.allowNoPhoto ? (
        <div className={styles.softBox} style={{ marginBottom: 18 }}>
          <strong style={{ fontSize: 13, color: "#131b2e", display: "block" }}>
            Mode {gridSpec.label} mendukung tampilan khidmat tanpa foto.
          </strong>
          <p className={styles.fieldHint} style={{ marginTop: 4 }}>
            Jika Foto Cover &amp; Foto Profil dikosongkan, halaman undangan akan otomatis tampil
            bersih dengan kaligrafi &amp; ornamen tema tanpa kotak foto kosong. Anda tetap boleh
            mengunggah foto bila diinginkan.
          </p>
        </div>
      ) : null}

      {/* FOTO UTAMA (SAMPUL & PROFIL) */}
      {isCoupleProfile ? (
        <div className={styles.grid2}>
          <PhotoFieldCard
            title="Foto Cover Sampul (Opsional)"
            badge="Opsional · Halaman Depan"
            hint="Opsional — isi foto berdua mempelai (portrait) jika ingin tampil di sampul depan. Jika dikosongkan, sampul otomatis menggunakan gambar/ornamen bawaan tema."
            shape="arch"
            value={editing.foto_cover || ""}
            localPreview={localPreviews.foto_cover}
            uploading={uploading === "cover"}
            disabled={uploading !== null}
            uploadLabel="Unggah Foto Cover"
            uploadedImages={uploadedImages}
            deletingMediaId={deletingMediaId}
            onDeleteSavedImage={(item) => void deleteUploadedImage(item)}
            onChangeUrl={(nextUrl) => updateEditing({ foto_cover: nextUrl })}
            onSelectFile={(file) => void uploadImageFile(file, "foto_cover")}
          />

          <PhotoFieldCard
            title="Foto Mempelai Pria (Bingkai Bulat)"
            badge="Profil 2 Mempelai"
            hint="Foto solo Mempelai Pria rasio 1:1 (persegi) dengan wajah di tengah."
            shape="circle"
            value={editing.foto_mempelai_pria || editing.foto_acara || ""}
            localPreview={localPreviews.foto_mempelai_pria || localPreviews.foto_acara}
            uploading={uploading === "pria"}
            disabled={uploading !== null}
            uploadLabel="Unggah Foto Pria"
            uploadedImages={uploadedImages}
            deletingMediaId={deletingMediaId}
            onDeleteSavedImage={(item) => void deleteUploadedImage(item)}
            onChangeUrl={(nextUrl) => updateEditing({ foto_mempelai_pria: nextUrl })}
            onSelectFile={(file) => void uploadImageFile(file, "foto_mempelai_pria")}
          />

          <PhotoFieldCard
            title="Foto Mempelai Wanita (Bingkai Bulat)"
            badge="Profil 2 Mempelai"
            hint="Foto solo Mempelai Wanita rasio 1:1 (persegi) dengan wajah di tengah."
            shape="circle"
            value={editing.foto_mempelai_wanita || ""}
            localPreview={localPreviews.foto_mempelai_wanita}
            uploading={uploading === "wanita"}
            disabled={uploading !== null}
            uploadLabel="Unggah Foto Wanita"
            uploadedImages={uploadedImages}
            deletingMediaId={deletingMediaId}
            onDeleteSavedImage={(item) => void deleteUploadedImage(item)}
            onChangeUrl={(nextUrl) => updateEditing({ foto_mempelai_wanita: nextUrl })}
            onSelectFile={(file) => void uploadImageFile(file, "foto_mempelai_wanita")}
          />
        </div>
      ) : (
        <div className={styles.grid2}>
          <PhotoFieldCard
            title={
              activeCategory === "reuni"
                ? "Foto Cover Kelompok / Organisasi (Opsional)"
                : gridSpec.allowNoPhoto
                  ? "Foto Cover Sampul (Opsional)"
                  : "Foto Cover (Bingkai Lengkung)"
            }
            badge={activeCategory === "reuni" ? "Opsional · Halaman Depan" : "Halaman Depan"}
            hint={
              activeCategory === "reuni"
                ? "Opsional: unggah foto bersama angkatan, tim kantor, komunitas, atau lokasi acara. Jika tidak diisi, sampul otomatis menggunakan foto bawaan tema pratinjau."
                : "Disarankan foto portrait agar subjek berada tepat di tengah bingkai lengkung."
            }
            shape="arch"
            value={editing.foto_cover || ""}
            localPreview={localPreviews.foto_cover}
            uploading={uploading === "cover"}
            disabled={uploading !== null}
            uploadLabel="Unggah Foto Cover"
            uploadedImages={uploadedImages}
            deletingMediaId={deletingMediaId}
            onDeleteSavedImage={(item) => void deleteUploadedImage(item)}
            onChangeUrl={(nextUrl) => updateEditing({ foto_cover: nextUrl })}
            onSelectFile={(file) => void uploadImageFile(file, "foto_cover")}
          />

          <PhotoFieldCard
            title={
              activeCategory === "reuni"
                ? "Foto Header Isi Undangan (Opsional)"
                : gridSpec.allowNoPhoto
                  ? "Foto Profil Acara (Opsional)"
                  : "Foto Profil Acara (Bingkai Bulat)"
            }
            badge="Detail Acara"
            hint={
              activeCategory === "reuni"
                ? "Foto tambahan untuk header halaman isi acara. Jika dikosongkan, otomatis mengikuti Foto Cover."
                : "Disarankan foto rasio 1:1 (persegi) dengan subjek berada di tengah."
            }
            shape="circle"
            value={editing.foto_acara || ""}
            localPreview={localPreviews.foto_acara}
            uploading={uploading === "acara"}
            disabled={uploading !== null}
            uploadLabel="Unggah Foto Acara"
            uploadedImages={uploadedImages}
            deletingMediaId={deletingMediaId}
            onDeleteSavedImage={(item) => void deleteUploadedImage(item)}
            onChangeUrl={(nextUrl) => updateEditing({ foto_acara: nextUrl })}
            onSelectFile={(file) => void uploadImageFile(file, "foto_acara")}
          />
        </div>
      )}

      {/* GALERI FOTO DINAMIS SESUAI KATEGORI & PILIHAN GRID */}
      <div className={`${styles.subGroup} ${styles.subGroupDivider}`}>
        <div className={styles.subGroupHead}>
          <h3 className={styles.subGroupTitle}>
            <span>
              {gridSpec.galleryTitle} · {gridSpec.label}
            </span>
            <span className={styles.subGroupBadge}>
              {hasGallerySection
                ? `${gridSpec.slotSpecs.length} Slot Aktif`
                : gridSpec.galleryVariant === "none"
                  ? "Tanpa Galeri (Tipografi)"
                  : "Nonaktif di Grid Ringkas"}
            </span>
          </h3>

          <div className={styles.actionRow}>
            {categoryPreset.availableLayouts.map((lid) => {
              const optionSpec = getCategoryGridSpec(activeCategory, lid);
              return (
                <button
                  key={lid}
                  type="button"
                  onClick={() => switchLayout(lid)}
                  className={`${
                    layoutId === lid ? styles.btnPrimary : styles.btnSecondary
                  } ${styles.btnMini}`}
                >
                  {optionSpec.label}
                </button>
              );
            })}
          </div>
        </div>

        <p className={styles.subGroupNote}>
          {gridSpec.desc} Setelah mengunggah atau mengisi keterangan foto, klik{" "}
          <strong>Simpan Perubahan</strong> di kanan atas agar tampil di undangan publik.
        </p>

        {hasGallerySection && gridSpec.slotSpecs.length > 0 ? (
          <div className={styles.grid2}>
            {gridSpec.slotSpecs.map((slot) => {
              const item = galleryList[slot.index];
              return (
                <PhotoFieldCard
                  key={`${activeCategory}-${layoutId}-${slot.index}`}
                  title={slot.title}
                  badge={slot.badge}
                  hint={slot.hint}
                  shape={slot.shape}
                  value={item.url}
                  localPreview={galleryPreviews[slot.index] || null}
                  uploading={uploading === `gallery-${slot.index}`}
                  disabled={uploading !== null}
                  uploadLabel={`Unggah Foto ${slot.index + 1}`}
                  uploadedImages={uploadedImages}
                  deletingMediaId={deletingMediaId}
                  onDeleteSavedImage={(mediaItem) => void deleteUploadedImage(mediaItem)}
                  onChangeUrl={(nextUrl) => updateGallerySlot(slot.index, { url: nextUrl })}
                  onSelectFile={(file) => void uploadGalleryImage(file, slot.index)}
                  caption={item.caption}
                  captionPlaceholder={slot.captionPlaceholder}
                  onChangeCaption={(nextCaption) =>
                    updateGallerySlot(slot.index, { caption: nextCaption })
                  }
                />
              );
            })}
          </div>
        ) : (
          <div className={styles.softBox}>
            <div className={styles.subGroupHead}>
              <div>
                <strong style={{ fontSize: 13.5, color: "#131b2e", display: "block" }}>
                  {gridSpec.galleryVariant === "none"
                    ? `Mode ${gridSpec.label} tidak menampilkan galeri foto tambahan.`
                    : `Galeri foto tambahan sedang tidak aktif (${gridSpec.label}).`}
                </strong>
                <p className={styles.fieldHint} style={{ marginTop: 4 }}>
                  Anda tetap dapat mengaktifkan galeri foto untuk kategori {categoryLabel} kapan
                  saja dengan memilih preset di bawah.
                </p>
              </div>
              <div className={styles.actionRow}>
                {gridSpec.galleryVariant !== "none" ? (
                  <button
                    type="button"
                    onClick={() => enableGalleryNow("ringkas")}
                    className={`${styles.btnSecondary} ${styles.btnSmall}`}
                  >
                    + Aktifkan Foto Sorotan
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => enableGalleryNow("galeri")}
                  className={`${styles.btnPrimary} ${styles.btnSmall}`}
                >
                  Pakai {getCategoryGridSpec(activeCategory, "galeri").label}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
