"use client";

import React from "react";
import { getCategoryById, THEMES, type ThemeItem } from "@/lib/catalog";
import styles from "../home.module.css";

export type CreatedOrderSummary = {
  kode_pesanan: string;
  nama_tema: string;
  kategoriLabel: string;
  nama_pemesan: string;
  waUrl: string;
};

type OrderModalProps = {
  open: boolean;
  themes?: ThemeItem[];
  orderThemeId: string;
  customerName: string;
  customerWhatsapp: string;
  eventTitle: string;
  eventDate: string;
  orderNotes: string;
  orderError: string;
  submitting: boolean;
  createdOrder: CreatedOrderSummary | null;
  onChangeThemeId: (val: string) => void;
  onChangeName: (val: string) => void;
  onChangeWhatsapp: (val: string) => void;
  onChangeEventTitle: (val: string) => void;
  onChangeDate: (val: string) => void;
  onChangeNotes: (val: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
};

export function OrderModal({
  open,
  themes = THEMES,
  orderThemeId,
  customerName,
  customerWhatsapp,
  eventTitle,
  eventDate,
  orderNotes,
  orderError,
  submitting,
  createdOrder,
  onChangeThemeId,
  onChangeName,
  onChangeWhatsapp,
  onChangeEventTitle,
  onChangeDate,
  onChangeNotes,
  onClose,
  onSubmit,
}: OrderModalProps) {
  if (!open) return null;

  return (
    <div
      className={styles.modalBackdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
    >
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div>
            <p className={styles.modalKicker}>
              {createdOrder ? "Pesanan Tercatat" : "Pesanan Undangan"}
            </p>
            <h2 id="order-modal-title" className={styles.modalTitle}>
              {createdOrder ? "Pesanan Berhasil Dikirim" : "Pesan Tema"}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className={styles.modalCloseBtn}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        {createdOrder ? (
          <div>
            <p className={styles.modalLead}>
              Pesanan Anda sudah masuk ke sistem admin. Simpan kode pesanan di bawah ini lalu klik
              tombol WhatsApp bila ingin mempercepat konfirmasi.
            </p>

            <div
              style={{
                marginTop: 18,
                padding: "16px 18px",
                borderRadius: 14,
                background: "#FAF8F2",
                border: "1px solid #E3DDD0",
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#767E92",
                }}
              >
                Kode Pesanan
              </span>
              <strong
                style={{
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  fontSize: 20,
                  color: "#131B2E",
                  letterSpacing: "0.04em",
                }}
              >
                {createdOrder.kode_pesanan}
              </strong>
              <span style={{ fontSize: 13, color: "#4E566A", marginTop: 4 }}>
                Tema: <strong style={{ color: "#131B2E" }}>{createdOrder.nama_tema}</strong> (
                {createdOrder.kategoriLabel}) · Pemesan: {createdOrder.nama_pemesan}
              </span>
            </div>

            <a
              href={createdOrder.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.modalSubmitBtn}
              style={{ textDecoration: "none", marginTop: 22 }}
            >
              <span>Konfirmasi via WhatsApp Admin</span>
              <span aria-hidden="true">→</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className={styles.modalOutlinePill}
              style={{ width: "100%", marginTop: 10, justifyContent: "center" }}
            >
              Selesai
            </button>

            <p className={styles.modalHint}>
              Setelah admin mengonfirmasi pesanan, Anda akan menerima tautan undangan publik beserta
              tautan khusus panel tuan rumah untuk mengelola daftar tamu &amp; RSVP.
            </p>
          </div>
        ) : (
          <>
            <p className={styles.modalLead}>
              Lengkapi ringkasan pesanan di bawah ini. Pesanan otomatis masuk ke daftar konfirmasi
              admin untuk dibuatkan undangan dan tautan panel tuan rumah Anda.
            </p>

            {orderError ? (
              <p role="alert" className={styles.modalError}>
                {orderError}
              </p>
            ) : null}

            <form onSubmit={onSubmit} noValidate>
              <label htmlFor="order-theme" className={styles.fieldLabel}>
                Tema Pilihan
              </label>
              <select
                id="order-theme"
                value={orderThemeId}
                onChange={(e) => onChangeThemeId(e.target.value)}
                className={styles.select}
              >
                {themes.map((theme) => {
                  const cat = getCategoryById(theme.category);
                  return (
                    <option key={theme.id} value={theme.id}>
                      {theme.name} — {cat.label}
                    </option>
                  );
                })}
              </select>

              <label htmlFor="order-event-title" className={styles.fieldLabel}>
                Nama Acara / Yang Berbahagia
              </label>
              <input
                id="order-event-title"
                type="text"
                value={eventTitle}
                onChange={(e) => onChangeEventTitle(e.target.value)}
                placeholder="Contoh: Khitanan Rafa Pratama / Raka & Nadia"
                className={styles.input}
              />

              <label htmlFor="order-name" className={styles.fieldLabel}>
                Nama Pemesan / Tuan Rumah
              </label>
              <input
                id="order-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => onChangeName(e.target.value)}
                placeholder="Contoh: Bpk. Budi Santoso"
                className={styles.input}
              />

              <label htmlFor="order-wa" className={styles.fieldLabel}>
                Nomor WhatsApp
              </label>
              <input
                id="order-wa"
                type="tel"
                required
                value={customerWhatsapp}
                onChange={(e) => onChangeWhatsapp(e.target.value)}
                placeholder="Contoh: 0812-3456-7890"
                className={styles.input}
              />

              <label htmlFor="order-date" className={styles.fieldLabel}>
                Rencana Tanggal Acara (Opsional)
              </label>
              <input
                id="order-date"
                type="date"
                value={eventDate}
                onChange={(e) => onChangeDate(e.target.value)}
                className={styles.input}
              />

              <label htmlFor="order-notes" className={styles.fieldLabel}>
                Catatan Singkat (Opsional)
              </label>
              <textarea
                id="order-notes"
                value={orderNotes}
                onChange={(e) => onChangeNotes(e.target.value)}
                placeholder="Contoh: Butuh foto cover, musik latar khusus, dan amplop digital"
                className={styles.textarea}
              />

              <button type="submit" disabled={submitting} className={styles.modalSubmitBtn}>
                <span>{submitting ? "Menyimpan Pesanan..." : "Kirim Pesanan"}</span>
                <span aria-hidden="true">→</span>
              </button>
              <p className={styles.modalHint}>
                Setelah dikonfirmasi admin, Anda akan mendapatkan URL khusus tuan rumah untuk
                menambah daftar tamu dan membagikan link undangan.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
