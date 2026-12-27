"use client";

import React, { useState } from "react";
import { IconCheck, IconCopy, IconExternalLink, IconWhatsApp } from "@/components/icons";
import { getCategoryById } from "@/lib/catalog";
import {
  buildIntakePath,
  formatIntakeSummaryAsText,
  hasAnyIntakeContent,
  normalizeIntakeStatus,
  sanitizeOrderIntakeData,
  type IntakeStatus,
  type OrderIntakeData,
} from "@/lib/orderIntake";
import { getCategoryLayoutLabel, getFeatureLabel, type FeatureId } from "@/lib/orderPresets";
import { toastSuccess } from "@/lib/swal";
import type { CategoryId } from "@/themes/types";
import styles from "./pesanan.module.css";

export type IntakeViewerOrder = {
  id: number;
  kode_pesanan: string;
  kategori: CategoryId;
  nama_tema: string;
  nama_pemesan: string;
  whatsapp: string;
  fitur?: string[];
  layout_id?: string | null;
  intake_token?: string | null;
  intake_status?: IntakeStatus;
  intake_data?: OrderIntakeData | null;
  intake_updated_at?: string | null;
};

type Props = {
  order: IntakeViewerOrder;
  onClose: () => void;
  onCopyFormLink: () => void;
  onSendFormLinkWa: () => void;
};

export default function OrderIntakeViewerModal({
  order,
  onClose,
  onCopyFormLink,
  onSendFormLinkWa,
}: Props) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const data = sanitizeOrderIntakeData(order.intake_data || {});
  const hasContent = hasAnyIntakeContent(data);
  const status = normalizeIntakeStatus(order.intake_status);
  const cat = getCategoryById(order.kategori);
  const fitur = (Array.isArray(order.fitur) ? order.fitur : []) as FeatureId[];
  const formHref = buildIntakePath(order.kode_pesanan, order.intake_token);

  const copyText = (key: string, text: string, label?: string) => {
    if (!text.trim()) return;
    navigator.clipboard.writeText(text.trim());
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    if (label) void toastSuccess(`${label} disalin`);
  };

  const handleCopyAll = () => {
    const summary = formatIntakeSummaryAsText({
      kode_pesanan: order.kode_pesanan,
      nama_tema: order.nama_tema,
      kategori: order.kategori,
      nama_pemesan: order.nama_pemesan,
      fitur,
      data,
    });
    copyText("all", summary, "Seluruh data acuan");
  };

  const renderField = (key: string, label: string, value?: string, isUrl = false) => {
    if (!value || !value.trim()) return null;
    const isCopied = copiedKey === key;
    return (
      <div key={key} className={styles.intakeFieldRow}>
        <div className={styles.intakeFieldBody}>
          <span className={styles.intakeFieldLabel}>{label}</span>
          {isUrl && /^https?:\/\//i.test(value.trim()) ? (
            <a
              href={value.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.intakeFieldLink}
            >
              {value.trim()}
            </a>
          ) : (
            <div className={styles.intakeFieldValue}>{value.trim()}</div>
          )}
        </div>
        <button
          type="button"
          onClick={() => copyText(key, value, label)}
          className={styles.intakeCopyBtn}
          title={`Salin ${label}`}
        >
          {isCopied ? <IconCheck size={12} /> : <IconCopy size={12} />}
          <span>{isCopied ? "Disalin" : "Salin"}</span>
        </button>
      </div>
    );
  };

  return (
    <div
      className={styles.modalBackdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="intake-viewer-title"
    >
      <div
        className={`${styles.modalCard} ${styles.intakeModalCard}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <div>
            <p className={styles.modalEyebrow}>
              Data Acuan Pembeli · {order.kode_pesanan}
            </p>
            <h2 id="intake-viewer-title" className={styles.modalTitle}>
              {order.nama_pemesan} — {order.nama_tema}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={styles.modalClose}
            aria-label="Tutup modal"
          >
            ✕
          </button>
        </div>

        <div className={styles.intakeTopBar}>
          <div className={styles.intakeTopMeta}>
            <span
              className={`${styles.badge} ${
                status === "submitted"
                  ? styles.badgeIntakeDone
                  : status === "draft"
                    ? styles.badgeIntakeDraft
                    : styles.badgeIntakeEmpty
              }`}
            >
              {status === "submitted"
                ? "✓ Data Lengkap Terkirim"
                : status === "draft"
                  ? "✎ Masih Draf"
                  : "Belum Diisi Pembeli"}
            </span>
            <span className={`${styles.badge} ${styles.badgeTheme}`}>
              {cat.label}
              {order.layout_id
                ? ` · Grid ${getCategoryLayoutLabel(order.kategori, order.layout_id)}`
                : ""}
            </span>
            {order.intake_updated_at ? (
              <span className={styles.intakeUpdatedAt}>
                Diperbarui:{" "}
                {new Date(order.intake_updated_at).toLocaleString("id-ID", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            ) : null}
          </div>

          <div className={styles.intakeTopActions}>
            {hasContent ? (
              <button
                type="button"
                onClick={handleCopyAll}
                className={styles.btnPrimary}
                style={{ height: 34, fontSize: 12 }}
              >
                {copiedKey === "all" ? <IconCheck size={13} /> : <IconCopy size={13} />}
                <span>{copiedKey === "all" ? "Semua Disalin" : "Salin Semua Teks"}</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={onCopyFormLink}
              className={styles.btnSecondary}
              style={{ height: 34, fontSize: 12 }}
            >
              <IconCopy size={13} />
              <span>Salin Link Form</span>
            </button>
            <button
              type="button"
              onClick={onSendFormLinkWa}
              className={styles.btnSage}
              style={{ height: 34, fontSize: 12 }}
            >
              <IconWhatsApp size={14} />
              <span>Kirim Form via WA</span>
            </button>
            <a
              href={formHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnSecondary}
              style={{ height: 34, fontSize: 12 }}
            >
              <span>Buka Form</span>
              <IconExternalLink size={12} />
            </a>
          </div>
        </div>

        <p className={styles.intakeSafetyNote}>
          Mode acuan admin: data di bawah <strong>tidak otomatis menimpa undangan</strong>. Periksa
          ejaan &amp; kelengkapannya terlebih dahulu lalu salin ke halaman Edit Undangan.
        </p>

        {fitur.length > 0 ? (
          <div className={styles.intakeFeatureBar}>
            <strong>Fitur Dipilih ({fitur.length}):</strong>{" "}
            {fitur.map((fid) => getFeatureLabel(fid)).join(" · ")}
          </div>
        ) : null}

        {!hasContent ? (
          <div className={styles.intakeEmptyBox}>
            <strong>Pembeli belum mengisi formulir data lanjutan.</strong>
            <p>
              Klik <strong>Kirim Form via WA</strong> atau <strong>Salin Link Form</strong> di atas
              untuk mengirimkan tautan formulir khusus pesanan ini kepada pembeli.
            </p>
          </div>
        ) : (
          <div className={styles.intakeSections}>
            {/* DETAIL UTAMA ACARA & LOKASI */}
            {(data.judul_acara ||
              data.hari_acara ||
              data.tanggal_acara ||
              data.jam_acara ||
              data.nama_tempat ||
              data.alamat_lengkap ||
              data.maps_url) ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>Detail Acara &amp; Lokasi</h3>
                {renderField("judul_acara", "Judul / Nama Utama", data.judul_acara)}
                {renderField("hari_acara", "Hari Acara", data.hari_acara)}
                {renderField("tanggal_acara", "Tanggal Acara", data.tanggal_acara)}
                {renderField("jam_acara", "Jam Acara", data.jam_acara)}
                {renderField("nama_tempat", "Nama Tempat / Gedung", data.nama_tempat)}
                {renderField("alamat_lengkap", "Alamat Lengkap", data.alamat_lengkap)}
                {renderField("maps_url", "Link Google Maps", data.maps_url, true)}
              </div>
            ) : null}

            {/* PROFIL MEMPELAI */}
            {(data.mempelai_pria || data.ortu_pria || data.mempelai_wanita || data.ortu_wanita) ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>Profil Kedua Mempelai</h3>
                {renderField("mempelai_pria", "Mempelai Pria", data.mempelai_pria)}
                {renderField("ortu_pria", "Orang Tua Pria", data.ortu_pria)}
                {renderField("mempelai_wanita", "Mempelai Wanita", data.mempelai_wanita)}
                {renderField("ortu_wanita", "Orang Tua Wanita", data.ortu_wanita)}
              </div>
            ) : null}

            {/* AKAD & RESEPSI */}
            {(data.akad_jam || data.akad_lokasi || data.resepsi_jam || data.resepsi_lokasi) ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>Akad Nikah &amp; Resepsi</h3>
                {renderField("akad_jam", "Jam Akad", data.akad_jam)}
                {renderField("akad_lokasi", "Lokasi Akad", data.akad_lokasi)}
                {renderField("resepsi_jam", "Jam Resepsi", data.resepsi_jam)}
                {renderField("resepsi_lokasi", "Lokasi Resepsi", data.resepsi_lokasi)}
              </div>
            ) : null}

            {/* PROFIL UTAMA */}
            {(data.nama_utama || data.nama_orang_tua || data.kata_pembuka) ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>Profil Utama &amp; Sambutan</h3>
                {renderField("nama_utama", "Nama Utama", data.nama_utama)}
                {renderField("nama_orang_tua", "Orang Tua / Penyelenggara", data.nama_orang_tua)}
                {renderField("kata_pembuka", "Kata Pembuka / Doa", data.kata_pembuka)}
              </div>
            ) : null}

            {/* RUNDOWN */}
            {data.rundown.length > 0 ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>
                  Rundown Acara ({data.rundown.length} sesi)
                </h3>
                {data.rundown.map((r, i) =>
                  renderField(
                    `rundown-${i}`,
                    r.jam || `Sesi ${i + 1}`,
                    `${r.judul}${r.keterangan ? ` — ${r.keterangan}` : ""}`
                  )
                )}
              </div>
            ) : null}

            {/* HIBURAN / LINEUP */}
            {(data.hiburan_info || data.event_lineup.length > 0) ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>Hiburan / Pengisi Acara</h3>
                {renderField("hiburan_info", "Keterangan Hiburan", data.hiburan_info)}
                {data.event_lineup.map((item, i) =>
                  renderField(
                    `lineup-${i}`,
                    item.peran || `Pengisi #${i + 1}`,
                    `${item.nama}${item.sesi ? ` (${item.sesi})` : ""}`
                  )
                )}
              </div>
            ) : null}

            {/* DRESSCODE & LOVE STORY */}
            {data.dresscode_note ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>Dresscode</h3>
                {renderField("dresscode_note", "Panduan Busana", data.dresscode_note)}
              </div>
            ) : null}

            {data.love_story.length > 0 ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>
                  Kisah Cinta ({data.love_story.length} momen)
                </h3>
                {data.love_story.map((s, i) =>
                  renderField(
                    `story-${i}`,
                    `${s.tahun || "-"} · ${s.judul || `Momen ${i + 1}`}`,
                    s.cerita
                  )
                )}
              </div>
            ) : null}

            {/* TURUT MENGUNDANG / KEPANITIAAN */}
            {data.turut_mengundang ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>Turut Mengundang</h3>
                {renderField("turut_mengundang", "Daftar Nama", data.turut_mengundang)}
              </div>
            ) : null}

            {data.kepanitiaan ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>Susunan Kepanitiaan</h3>
                {renderField("kepanitiaan", "Daftar Panitia", data.kepanitiaan)}
              </div>
            ) : null}

            {/* AMPLOP DIGITAL */}
            {(data.rekening.length > 0 || data.alamat_kado) ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>Amplop Digital &amp; Kado</h3>
                {data.rekening.map((acc, i) =>
                  renderField(
                    `rek-${i}`,
                    acc.bank || `Rekening #${i + 1}`,
                    `${acc.nomor}${acc.atas_nama ? ` a.n. ${acc.atas_nama}` : ""}`
                  )
                )}
                {renderField("alamat_kado", "Alamat Kirim Kado", data.alamat_kado)}
              </div>
            ) : null}

            {/* MUSIK LATAR */}
            {(data.musik_judul || data.musik_url || data.musik_start) ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>Permintaan Musik Latar</h3>
                {renderField("musik_judul", "Judul Lagu", data.musik_judul)}
                {renderField("musik_url", "Link Musik", data.musik_url, true)}
                {renderField("musik_start", "Mulai dari Menit", data.musik_start)}
              </div>
            ) : null}

            {/* GALERI FOTO */}
            {(data.galeri_foto.length > 0 || data.galeri_drive_url || data.galeri_catatan) ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>
                  Galeri Foto ({data.galeri_foto.length} diunggah)
                </h3>
                {renderField("galeri_drive_url", "Link Google Drive / Cloud", data.galeri_drive_url, true)}
                {renderField("galeri_catatan", "Catatan Foto", data.galeri_catatan)}
                {data.galeri_foto.length > 0 ? (
                  <div className={styles.intakePhotoGrid}>
                    {data.galeri_foto.map((photo, idx) => (
                      <div key={`${photo.url}-${idx}`} className={styles.intakePhotoCard}>
                        <a
                          href={photo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Buka foto ukuran penuh"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.url}
                            alt={`Foto acuan ${idx + 1}`}
                            className={styles.intakePhotoThumb}
                          />
                        </a>
                        {photo.caption ? (
                          <span className={styles.intakePhotoCap}>{photo.caption}</span>
                        ) : null}
                        <div className={styles.intakePhotoBtns}>
                          <a
                            href={photo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.intakeCopyBtn}
                          >
                            Buka HD
                          </a>
                          <button
                            type="button"
                            onClick={() => copyText(`photo-${idx}`, photo.url, `URL Foto #${idx + 1}`)}
                            className={styles.intakeCopyBtn}
                          >
                            {copiedKey === `photo-${idx}` ? "Disalin" : "Salin URL"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* INFO TAMBAHAN KATEGORI & CATATAN */}
            {(data.event_access ||
              data.event_cta_url ||
              data.event_contact_name ||
              data.event_contact_wa ||
              data.catatan_syukuran ||
              data.catatan_tambahan) ? (
              <div className={styles.intakeSectionBox}>
                <h3 className={styles.intakeSectionTitle}>Info Tambahan &amp; Catatan</h3>
                {renderField("event_access", "Akses / Open Gate", data.event_access)}
                {renderField("event_cta_url", "Link Registrasi / Tiket", data.event_cta_url, true)}
                {renderField("event_contact_name", "Narahubung", data.event_contact_name)}
                {renderField("event_contact_wa", "WA Narahubung", data.event_contact_wa)}
                {renderField("catatan_syukuran", "Catatan Syukuran", data.catatan_syukuran)}
                {renderField("catatan_tambahan", "Catatan Tambahan Pembeli", data.catatan_tambahan)}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
