"use client";

import { PhotoFieldCard } from "../../_components/PhotoFieldCard";
import styles from "../../admin.module.css";
import { useEditor } from "../_components/EditorProvider";

export default function MediaSection() {
  const {
    editing,
    localPreviews,
    uploading,
    uploadedImages,
    updateEditing,
    uploadImageFile,
  } = useEditor();

  if (!editing) return null;

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <span className={styles.sectionBadge}>02</span>
          <div>
            <h2 className={styles.cardTitle}>Foto Dokumentasi Undangan</h2>
            <p className={styles.cardDesc}>
              Pratinjau langsung bentuk bingkai foto sesuai tampilannya pada undangan.
            </p>
          </div>
        </div>
      </div>

      <div className={styles.grid2}>
        <PhotoFieldCard
          title="Foto Cover (Bingkai Lengkung)"
          badge="Halaman Depan"
          hint="Disarankan foto portrait agar wajah berada tepat di tengah bingkai lengkung."
          shape="arch"
          value={editing.foto_cover || ""}
          localPreview={localPreviews.foto_cover}
          uploading={uploading === "cover"}
          disabled={uploading !== null}
          uploadLabel="Unggah Foto Cover"
          uploadedImages={uploadedImages}
          onChangeUrl={(nextUrl) => updateEditing({ foto_cover: nextUrl })}
          onSelectFile={(file) => void uploadImageFile(file, "foto_cover")}
        />

        <PhotoFieldCard
          title="Foto Profil Acara (Bingkai Bulat)"
          badge="Detail Acara"
          hint="Disarankan foto rasio 1:1 (persegi) dengan subjek berada di tengah."
          shape="circle"
          value={editing.foto_acara || ""}
          localPreview={localPreviews.foto_acara}
          uploading={uploading === "acara"}
          disabled={uploading !== null}
          uploadLabel="Unggah Foto Acara"
          uploadedImages={uploadedImages}
          onChangeUrl={(nextUrl) => updateEditing({ foto_acara: nextUrl })}
          onSelectFile={(file) => void uploadImageFile(file, "foto_acara")}
        />
      </div>
    </article>
  );
}
