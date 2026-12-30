"use client";

import { IconArrowDown, IconArrowUp } from "@/components/icons";
import shellStyles from "../../_components/AdminShell.module.css";
import type { FinanceEntry, FinanceEntryType, PaymentStatus } from "@/lib/finance";
import styles from "../keuangan.module.css";
import {
  EXPENSE_PRESETS,
  formatRupiah,
  INCOME_PRESETS,
  PAYMENT_METHODS,
} from "./financeUtils";

export type TxFormState = {
  id: number | null;
  tipe: FinanceEntryType;
  tanggal: string;
  kategori: string;
  deskripsi: string;
  nominal: string;
  metode: string;
  status_bayar: PaymentStatus;
  referensi: string;
  catatan: string;
};

type TransactionModalProps = {
  open: boolean;
  submitting: boolean;
  form: TxFormState;
  onChange: (updater: (prev: TxFormState) => TxFormState) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
};

export function TransactionModal({
  open,
  submitting,
  form,
  onChange,
  onClose,
  onSubmit,
}: TransactionModalProps) {
  if (!open) return null;
  const parsedNominal = Number(form.nominal.replace(/[^0-9]/g, "")) || 0;

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <form className={styles.modalBox} onSubmit={onSubmit}>
        <div className={styles.modalHead}>
          <div>
            <p className={styles.modalEyebrow}>Transaksi manual</p>
            <h2 id="tx-modal-title" className={styles.modalTitle}>
              {form.id !== null ? "Edit Transaksi" : "Catat Transaksi"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className={styles.modalCloseBtn}
            aria-label="Tutup modal"
          >
            ×
          </button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.typeToggle} role="group" aria-label="Jenis transaksi">
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  tipe: "income",
                  kategori:
                    EXPENSE_PRESETS.includes(prev.kategori) || !prev.kategori
                      ? INCOME_PRESETS[0]
                      : prev.kategori,
                }))
              }
              className={`${styles.typeBtn} ${
                form.tipe === "income" ? styles.typeBtnIncomeActive : ""
              }`}
            >
              <IconArrowUp size={13} />
              <span>Pemasukan</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  tipe: "expense",
                  kategori:
                    INCOME_PRESETS.includes(prev.kategori) || !prev.kategori
                      ? EXPENSE_PRESETS[0]
                      : prev.kategori,
                }))
              }
              className={`${styles.typeBtn} ${
                form.tipe === "expense" ? styles.typeBtnExpenseActive : ""
              }`}
            >
              <IconArrowDown size={13} />
              <span>Pengeluaran</span>
            </button>
          </div>

          <div className={styles.formRow2}>
            <div className={styles.field}>
              <label htmlFor="tx-tanggal" className={styles.fieldLabel}>
                Tanggal
              </label>
              <input
                id="tx-tanggal"
                type="date"
                required
                value={form.tanggal}
                onChange={(e) => onChange((p) => ({ ...p, tanggal: e.target.value }))}
                className={styles.input}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="tx-nominal" className={styles.fieldLabel}>
                Nominal (Rp)
              </label>
              <input
                id="tx-nominal"
                type="text"
                inputMode="numeric"
                required
                placeholder="Contoh: 150000"
                value={form.nominal}
                onChange={(e) =>
                  onChange((p) => ({ ...p, nominal: e.target.value.replace(/[^0-9]/g, "") }))
                }
                className={styles.input}
              />
              {parsedNominal > 0 ? (
                <p className={styles.fieldHint}>{formatRupiah(parsedNominal)}</p>
              ) : null}
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="tx-kategori" className={styles.fieldLabel}>
              Kategori
            </label>
            <input
              id="tx-kategori"
              type="text"
              required
              value={form.kategori}
              onChange={(e) => onChange((p) => ({ ...p, kategori: e.target.value }))}
              placeholder="Contoh: Hosting & Domain"
              className={styles.input}
            />
            <div className={styles.presetWrap}>
              {(form.tipe === "income" ? INCOME_PRESETS : EXPENSE_PRESETS).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChange((p) => ({ ...p, kategori: preset }))}
                  className={styles.presetChip}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="tx-deskripsi" className={styles.fieldLabel}>
              Deskripsi
            </label>
            <input
              id="tx-deskripsi"
              type="text"
              required
              value={form.deskripsi}
              onChange={(e) => onChange((p) => ({ ...p, deskripsi: e.target.value }))}
              placeholder={
                form.tipe === "income"
                  ? "Contoh: Tambahan desain kustom undangan"
                  : "Contoh: Perpanjangan server VPS bulanan"
              }
              className={styles.input}
            />
          </div>

          <div className={styles.formRow2}>
            <div className={styles.field}>
              <label htmlFor="tx-metode" className={styles.fieldLabel}>
                Metode Pembayaran
              </label>
              <select
                id="tx-metode"
                value={form.metode}
                onChange={(e) => onChange((p) => ({ ...p, metode: e.target.value }))}
                className={styles.select}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="tx-status" className={styles.fieldLabel}>
                Status Pembayaran
              </label>
              <select
                id="tx-status"
                value={form.status_bayar}
                onChange={(e) =>
                  onChange((p) => ({ ...p, status_bayar: e.target.value as PaymentStatus }))
                }
                className={styles.select}
              >
                <option value="paid">Lunas</option>
                <option value="partial">DP / Sebagian</option>
                <option value="unpaid">Belum Lunas</option>
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="tx-ref" className={styles.fieldLabel}>
              No. Referensi / Invoice (Opsional)
            </label>
            <input
              id="tx-ref"
              type="text"
              value={form.referensi}
              onChange={(e) => onChange((p) => ({ ...p, referensi: e.target.value }))}
              placeholder="Contoh: TRX-2026-001 atau nomor mutasi bank"
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="tx-catatan" className={styles.fieldLabel}>
              Catatan (Opsional)
            </label>
            <textarea
              id="tx-catatan"
              value={form.catatan}
              onChange={(e) => onChange((p) => ({ ...p, catatan: e.target.value }))}
              placeholder="Keterangan tambahan..."
              className={styles.textarea}
            />
          </div>
        </div>

        <div className={styles.modalFooter}>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className={`${shellStyles.btn} ${shellStyles.btnGhost}`}
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
          >
            {submitting
              ? "Menyimpan..."
              : form.id !== null
              ? "Simpan Perubahan"
              : "Simpan Transaksi"}
          </button>
        </div>
      </form>
    </div>
  );
}

type OrderPaymentModalProps = {
  entry: FinanceEntry | null;
  nominalInput: string;
  metodeInput: string;
  statusInput: PaymentStatus;
  submitting: boolean;
  onChangeNominal: (val: string) => void;
  onChangeMetode: (val: string) => void;
  onChangeStatus: (val: PaymentStatus) => void;
  onClose: () => void;
  onSave: (resetToDefault?: boolean) => void;
};

export function OrderPaymentModal({
  entry,
  nominalInput,
  metodeInput,
  statusInput,
  submitting,
  onChangeNominal,
  onChangeMetode,
  onChangeStatus,
  onClose,
  onSave,
}: OrderPaymentModalProps) {
  if (!entry) return null;

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-nominal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className={styles.modalBox}>
        <div className={styles.modalHead}>
          <div>
            <p className={styles.modalEyebrow}>
              {entry.kode_pesanan || "Pesanan Terkonfirmasi"}
            </p>
            <h2 id="order-nominal-title" className={styles.modalTitle}>
              Pembayaran Pesanan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className={styles.modalCloseBtn}
            aria-label="Tutup modal"
          >
            ×
          </button>
        </div>

        <div className={styles.modalBody}>
          <p className={styles.fieldHint} style={{ fontSize: 12.5, color: "#3f4750" }}>
            <strong>{entry.deskripsi}</strong>
            <br />
            {entry.catatan} · Harga dasar tema:{" "}
            <strong>{formatRupiah(entry.defaultNominal || 99000)}</strong>
          </p>

          <div className={styles.field}>
            <label htmlFor="order-nominal-input" className={styles.fieldLabel}>
              Nominal Dibayarkan (Rp)
            </label>
            <input
              id="order-nominal-input"
              type="text"
              inputMode="numeric"
              value={nominalInput}
              onChange={(e) => onChangeNominal(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder="Contoh: 150000"
              className={styles.input}
            />
            <p className={styles.fieldHint}>
              Pratinjau:{" "}
              <strong>{formatRupiah(Number(nominalInput.replace(/[^0-9]/g, "")) || 0)}</strong>
            </p>
          </div>

          <div className={styles.formRow2}>
            <div className={styles.field}>
              <label htmlFor="order-metode-select" className={styles.fieldLabel}>
                Metode Pembayaran
              </label>
              <select
                id="order-metode-select"
                value={metodeInput}
                onChange={(e) => onChangeMetode(e.target.value)}
                className={styles.select}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="order-status-select" className={styles.fieldLabel}>
                Status Pembayaran
              </label>
              <select
                id="order-status-select"
                value={statusInput}
                onChange={(e) => onChangeStatus(e.target.value as PaymentStatus)}
                className={styles.select}
              >
                <option value="paid">Lunas</option>
                <option value="partial">DP / Sebagian</option>
                <option value="unpaid">Belum Lunas</option>
              </select>
            </div>
          </div>
        </div>

        <div className={styles.modalFooter}>
          {entry.isCustomNominal ? (
            <button
              type="button"
              onClick={() => onSave(true)}
              disabled={submitting}
              className={`${shellStyles.btn} ${shellStyles.btnGhost}`}
              style={{ marginRight: "auto" }}
            >
              Reset Harga Dasar
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className={`${shellStyles.btn} ${shellStyles.btnGhost}`}
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onSave(false)}
            disabled={submitting}
            className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
          >
            {submitting ? "Menyimpan…" : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}
