"use client";

import React from "react";
import { CATEGORIES, getCategoryById, THEMES, type CategoryId } from "@/lib/catalog";
import { getCategoryEditorMeta } from "@/lib/editorCategoryMeta";
import {
  FEATURE_CATALOG,
  getCategoryGridSpec,
  getCategoryLayoutLabel,
  getCategoryOrderPreset,
  getDefaultFeaturesForCategory,
  getRecommendedLayout,
  getRequiredFeaturesForCategory,
  type FeatureId,
  type GalleryVariant,
  type LayoutId,
  type OptionalFeatureId,
} from "@/lib/orderPresets";
import { ThemeLayoutPreview, type PreviewThemeItem } from "./ThemeLayoutPreview";
import styles from "../home.module.css";

export type AppliedVoucherInfo = {
  kode: string;
  nama: string;
  diskon_persen: number;
  sisa_kuota: number;
};

export type CreatedOrderSummary = {
  kode_pesanan: string;
  nama_tema: string;
  kategoriLabel: string;
  layoutLabel: string;
  featureCount: number;
  nama_pemesan: string;
  waUrl: string;
  nominal: number;
  harga_awal?: number;
  voucher_kode?: string | null;
  diskon_persen?: number;
  diskon_nominal?: number;
};

export type OrderStep = 1 | 2 | 3;

type OrderModalProps = {
  open: boolean;
  themes?: PreviewThemeItem[];
  step: OrderStep;
  orderThemeId: string;
  orderCategory: CategoryId;
  orderFeatures: FeatureId[];
  orderLayoutId: LayoutId;
  basePriceNominal: number;
  customerName: string;
  customerWhatsapp: string;
  eventTitle: string;
  eventDate: string;
  orderNotes: string;
  voucherInput: string;
  appliedVoucher: AppliedVoucherInfo | null;
  voucherError: string;
  applyingVoucher: boolean;
  orderError: string;
  submitting: boolean;
  createdOrder: CreatedOrderSummary | null;
  onChangeStep: (step: OrderStep) => void;
  onChangeThemeId: (val: string) => void;
  onChangeCategory: (val: CategoryId) => void;
  onToggleFeature: (featureId: OptionalFeatureId) => void;
  onChangeLayoutId: (layoutId: LayoutId) => void;
  onUseRecommended: () => void;
  onChangeName: (val: string) => void;
  onChangeWhatsapp: (val: string) => void;
  onChangeEventTitle: (val: string) => void;
  onChangeDate: (val: string) => void;
  onChangeNotes: (val: string) => void;
  onChangeVoucherInput: (val: string) => void;
  onApplyVoucher: () => void;
  onRemoveVoucher: () => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onPayOrder: () => void;
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function LayoutMiniSketch({ variant }: { variant: GalleryVariant }) {
  if (variant === "none") {
    // Syukuran: Tipografi murni tanpa foto
    return (
      <svg viewBox="0 0 64 78" className={styles.layoutSketchSvg} aria-hidden="true">
        <rect x="8" y="8" width="48" height="62" rx="6" fill="none" stroke="#131B2E" strokeOpacity="0.22" strokeWidth="1.5" />
        <rect x="20" y="18" width="24" height="4" rx="2" fill="#A44B5C" opacity="0.6" />
        <rect x="14" y="28" width="36" height="6" rx="3" fill="#131B2E" opacity="0.32" />
        <rect x="22" y="38" width="20" height="3" rx="1.5" fill="#131B2E" opacity="0.18" />
        <rect x="15" y="48" width="34" height="14" rx="4" fill="#131B2E" opacity="0.12" />
      </svg>
    );
  }
  if (variant === "prewed-masonry") {
    // Pernikahan: 6 foto masonry staggered
    return (
      <svg viewBox="0 0 64 78" className={styles.layoutSketchSvg} aria-hidden="true">
        <rect x="6" y="6" width="24" height="24" rx="8" fill="#A44B5C" opacity="0.44" />
        <rect x="34" y="6" width="24" height="14" rx="4" fill="#131B2E" opacity="0.22" />
        <rect x="6" y="34" width="24" height="14" rx="4" fill="#131B2E" opacity="0.22" />
        <rect x="34" y="24" width="24" height="24" rx="8" fill="#A44B5C" opacity="0.36" />
        <rect x="6" y="52" width="24" height="20" rx="4" fill="#131B2E" opacity="0.18" />
        <rect x="34" y="52" width="24" height="20" rx="4" fill="#A44B5C" opacity="0.28" />
      </svg>
    );
  }
  if (variant === "prewed-editorial") {
    // Pernikahan: 8 foto majalah editorial
    return (
      <svg viewBox="0 0 64 78" className={styles.layoutSketchSvg} aria-hidden="true">
        <rect x="6" y="6" width="28" height="24" rx="7" fill="#A44B5C" opacity="0.45" />
        <rect x="38" y="6" width="20" height="10" rx="3" fill="#131B2E" opacity="0.22" />
        <rect x="38" y="20" width="20" height="10" rx="3" fill="#131B2E" opacity="0.16" />
        <rect x="6" y="34" width="52" height="12" rx="3" fill="#A44B5C" opacity="0.3" />
        <rect x="6" y="50" width="15" height="11" rx="2.5" fill="#131B2E" opacity="0.2" />
        <rect x="24.5" y="50" width="15" height="11" rx="2.5" fill="#131B2E" opacity="0.24" />
        <rect x="43" y="50" width="15" height="11" rx="2.5" fill="#131B2E" opacity="0.18" />
        <rect x="6" y="64" width="52" height="8" rx="2.5" fill="#131B2E" opacity="0.14" />
      </svg>
    );
  }
  if (variant === "triptych") {
    // Triptych: 1 besar atas + 2 kecil bawah
    return (
      <svg viewBox="0 0 64 78" className={styles.layoutSketchSvg} aria-hidden="true">
        <circle cx="32" cy="14" r="7" fill="#A44B5C" opacity="0.4" />
        <rect x="6" y="26" width="52" height="20" rx="6" fill="#A44B5C" opacity="0.35" />
        <rect x="6" y="50" width="24" height="20" rx="6" fill="#131B2E" opacity="0.2" />
        <rect x="34" y="50" width="24" height="20" rx="6" fill="#131B2E" opacity="0.15" />
      </svg>
    );
  }
  if (variant === "polaroid") {
    // Ulang Tahun: Kolase Polaroid
    return (
      <svg viewBox="0 0 64 78" className={styles.layoutSketchSvg} aria-hidden="true">
        <g transform="rotate(-4 18 22)">
          <rect x="7" y="8" width="22" height="27" rx="2" fill="#FFFFFF" stroke="#131B2E" strokeOpacity="0.25" />
          <rect x="9.5" y="10.5" width="17" height="17" rx="1" fill="#A44B5C" opacity="0.42" />
        </g>
        <g transform="rotate(3 46 22)">
          <rect x="35" y="9" width="22" height="27" rx="2" fill="#FFFFFF" stroke="#131B2E" strokeOpacity="0.25" />
          <rect x="37.5" y="11.5" width="17" height="17" rx="1" fill="#131B2E" opacity="0.24" />
        </g>
        <g transform="rotate(2 18 56)">
          <rect x="7" y="42" width="22" height="27" rx="2" fill="#FFFFFF" stroke="#131B2E" strokeOpacity="0.25" />
          <rect x="9.5" y="44.5" width="17" height="17" rx="1" fill="#131B2E" opacity="0.2" />
        </g>
        <g transform="rotate(-3 46 56)">
          <rect x="35" y="43" width="22" height="27" rx="2" fill="#FFFFFF" stroke="#131B2E" strokeOpacity="0.25" />
          <rect x="37.5" y="45.5" width="17" height="17" rx="1" fill="#A44B5C" opacity="0.34" />
        </g>
      </svg>
    );
  }
  if (variant === "landscape-nostalgia") {
    // Reuni: Rundown + Foto Landscape 16:10
    return (
      <svg viewBox="0 0 64 78" className={styles.layoutSketchSvg} aria-hidden="true">
        <circle cx="11" cy="12" r="2.5" fill="#A44B5C" opacity="0.65" />
        <rect x="17" y="10" width="38" height="4" rx="2" fill="#131B2E" opacity="0.24" />
        <circle cx="11" cy="21" r="2.5" fill="#131B2E" opacity="0.35" />
        <rect x="17" y="19" width="28" height="4" rx="2" fill="#131B2E" opacity="0.16" />
        <rect x="6" y="30" width="52" height="17" rx="3" fill="#A44B5C" opacity="0.38" />
        <rect x="6" y="51" width="24" height="16" rx="3" fill="#131B2E" opacity="0.22" />
        <rect x="34" y="51" width="24" height="16" rx="3" fill="#131B2E" opacity="0.18" />
      </svg>
    );
  }
  if (variant === "pair-landscape") {
    // 2 foto landscape bertumpuk
    return (
      <svg viewBox="0 0 64 78" className={styles.layoutSketchSvg} aria-hidden="true">
        <rect x="10" y="8" width="44" height="7" rx="3.5" fill="#131B2E" opacity="0.22" />
        <rect x="6" y="22" width="52" height="21" rx="4" fill="#A44B5C" opacity="0.38" />
        <rect x="6" y="48" width="52" height="21" rx="4" fill="#131B2E" opacity="0.2" />
      </svg>
    );
  }
  if (variant === "grid2") {
    return (
      <svg viewBox="0 0 64 78" className={styles.layoutSketchSvg} aria-hidden="true">
        <rect x="6" y="6" width="52" height="16" rx="4" fill="#131B2E" opacity="0.14" />
        <rect x="6" y="26" width="24" height="20" rx="4" fill="#A44B5C" opacity="0.38" />
        <rect x="34" y="26" width="24" height="20" rx="4" fill="#131B2E" opacity="0.22" />
        <rect x="6" y="50" width="24" height="18" rx="4" fill="#131B2E" opacity="0.22" />
        <rect x="34" y="50" width="24" height="18" rx="4" fill="#A44B5C" opacity="0.3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 78" className={styles.layoutSketchSvg} aria-hidden="true">
      <rect x="6" y="6" width="52" height="24" rx="5" fill="#131B2E" opacity="0.14" />
      <rect x="20" y="12" width="24" height="12" rx="6" fill="#A44B5C" opacity="0.45" />
      <rect x="10" y="36" width="44" height="6" rx="3" fill="#131B2E" opacity="0.24" />
      <rect x="16" y="46" width="32" height="4" rx="2" fill="#131B2E" opacity="0.14" />
      <rect x="10" y="56" width="44" height="14" rx="4" fill="#131B2E" opacity="0.1" />
    </svg>
  );
}

const STEP_LABELS: Array<{ num: OrderStep; label: string }> = [
  { num: 1, label: "Fitur" },
  { num: 2, label: "Tampilan" },
  { num: 3, label: "Data Pemesan" },
];

const ORDER_NOTES_PLACEHOLDER: Record<CategoryId, string> = {
  pernikahan: "Contoh: Mohon siapkan 8 slot foto prewedding dan musik instrumen lembut",
  khitanan: "Contoh: Mohon sertakan jadwal walimatul khitan & info hiburan hadroh",
  ulangtahun: "Contoh: Mohon siapkan 4 foto polaroid, dresscode warna krem-emas, & lagu ceria",
  syukuran: "Contoh: Mohon buat tampilan bersih khidmat untuk tasyakuran / aqiqah & daftar turut mengundang",
  reuni: "Contoh: Mohon tonjolkan rundown acara reuni & 4 foto kenangan angkatan",
  event: "Contoh: Mohon tampilkan rundown sesi, daftar pembicara/pengisi acara, dresscode, & info registrasi",
};

export function OrderModal({
  open,
  themes = THEMES,
  step,
  orderThemeId,
  orderCategory,
  orderFeatures,
  orderLayoutId,
  basePriceNominal,
  customerName,
  customerWhatsapp,
  eventTitle,
  eventDate,
  orderNotes,
  voucherInput,
  appliedVoucher,
  voucherError,
  applyingVoucher,
  orderError,
  submitting,
  createdOrder,
  onChangeStep,
  onChangeThemeId,
  onChangeCategory,
  onToggleFeature,
  onChangeLayoutId,
  onUseRecommended,
  onChangeName,
  onChangeWhatsapp,
  onChangeEventTitle,
  onChangeDate,
  onChangeNotes,
  onChangeVoucherInput,
  onApplyVoucher,
  onRemoveVoucher,
  onClose,
  onSubmit,
  onPayOrder,
}: OrderModalProps) {
  if (!open) return null;

  const preset = getCategoryOrderPreset(orderCategory);
  const recommendedLayout = getRecommendedLayout(orderCategory, orderFeatures);
  const selectedSet = new Set<FeatureId>(orderFeatures);
  const categoryMeta = getCategoryById(orderCategory);
  const categoryLabel = categoryMeta.label;
  const categoryThemes = themes.filter(
    (t) => t.category === orderCategory && t.isActive !== false
  );
  const customCategoryThemeId = `${orderCategory}-custom`;
  const syntheticCategoryTheme: PreviewThemeItem = {
    id: customCategoryThemeId,
    name: `Tema ${categoryLabel} (Kustom)`,
    category: orderCategory,
    tags: "Desain Kustom · Segera Hadir",
    priceLabel: "Mulai Rp 129.000",
    bg: "#F4F7F8",
    ink: "#162630",
    accent: categoryMeta.color || "#2C5E6B",
    shape: categoryMeta.color || "#2C5E6B",
    radius: "28px 28px 12px 12px",
    summary: `Konsep undangan digital khusus kategori ${categoryLabel}.`,
    hasLiveDemo: false,
  };
  const chosenTheme =
    orderThemeId === customCategoryThemeId
      ? syntheticCategoryTheme
      : themes.find((t) => t.id === orderThemeId) ??
        categoryThemes[0] ??
        syntheticCategoryTheme;
  const isCategoryWithoutThemes = categoryThemes.length === 0;
  const catMeta = getCategoryEditorMeta(orderCategory);
  const recommendedDefaults = getDefaultFeaturesForCategory(orderCategory);
  const safeBasePrice = Math.max(0, Math.round(basePriceNominal || 0));
  const discountNominal = appliedVoucher
    ? Math.min(safeBasePrice, Math.round((safeBasePrice * appliedVoucher.diskon_persen) / 100))
    : 0;
  const finalEstimatedPrice = Math.max(0, safeBasePrice - discountNominal);

  return (
    <div
      className={styles.modalBackdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
    >
      <div
        className={`${styles.modalCard} ${styles.wizardModalCard} ${
          !createdOrder && step === 2 ? styles.wizardModalWide : ""
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className={styles.wizardHeader}>
          <div className={styles.modalHeader}>
            <div>
              <p className={styles.modalKicker}>
                {createdOrder ? "Pesanan Tercatat" : `Langkah ${step} dari 3 · Pemesanan`}
              </p>
              <h2 id="order-modal-title" className={styles.modalTitle}>
                {createdOrder
                  ? "Pesanan Berhasil Dikirim"
                  : step === 1
                    ? "Pilih Fitur Undangan"
                    : step === 2
                      ? "Pilih Tampilan Grid"
                      : "Data Pemesan"}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className={styles.modalCloseBtn}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>

          {!createdOrder ? (
            <div className={styles.wizardProgress} aria-label="Tahapan pemesanan">
              {STEP_LABELS.map((item) => {
                const isActive = step === item.num;
                const isDone = step > item.num;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => onChangeStep(item.num)}
                    className={`${styles.wizardStepPill} ${
                      isActive
                        ? styles.wizardStepActive
                        : isDone
                          ? styles.wizardStepDone
                          : ""
                    }`}
                  >
                    <span className={styles.wizardStepNum}>{isDone ? "✓" : item.num}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* SUCCESS VIEW */}
        {createdOrder ? (
          <div className={styles.wizardBody}>
            <p className={styles.modalLead}>
              Pesanan Anda sudah masuk ke sistem admin. Simpan kode pesanan di bawah ini lalu klik
              tombol WhatsApp bila ingin mempercepat konfirmasi.
            </p>

            <div className={styles.orderSuccessBox}>
              <span className={styles.orderSuccessLabel}>Kode Pesanan</span>
              <strong className={styles.orderSuccessCode}>{createdOrder.kode_pesanan}</strong>
              <span className={styles.orderSuccessMeta}>
                Tema: <strong>{createdOrder.nama_tema}</strong> ({createdOrder.kategoriLabel}) ·
                Tampilan: <strong>{createdOrder.layoutLabel}</strong> ({createdOrder.featureCount}{" "}
                fitur)
              </span>
              <span className={styles.orderSuccessMeta}>
                Pemesan: <strong>{createdOrder.nama_pemesan}</strong>
              </span>
            </div>

            <div className={styles.paymentBox}>
              {createdOrder.voucher_kode && (createdOrder.diskon_nominal || 0) > 0 ? (
                <div className={styles.paymentDiscountSummary}>
                  <div className={styles.paymentDiscountLine}>
                    <span>Harga Tema</span>
                    <span className={styles.strikePrice}>
                      {formatRupiah(createdOrder.harga_awal || createdOrder.nominal + (createdOrder.diskon_nominal || 0))}
                    </span>
                  </div>
                  <div className={styles.paymentDiscountLine}>
                    <span>
                      Voucher <strong>{createdOrder.voucher_kode}</strong> (-{createdOrder.diskon_persen}%)
                    </span>
                    <strong className={styles.discountValue}>
                      -{formatRupiah(createdOrder.diskon_nominal || 0)}
                    </strong>
                  </div>
                </div>
              ) : null}
              <div className={styles.paymentBoxRow}>
                <span>Total Pembayaran</span>
                <strong>
                  {createdOrder.nominal === 0 ? "Gratis (Rp 0)" : formatRupiah(createdOrder.nominal)}
                </strong>
              </div>
              {createdOrder.nominal > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={onPayOrder}
                    className={styles.paymentPayBtn}
                  >
                    <span>Lanjut ke Pembayaran QRIS</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <p className={styles.paymentNote}>
                    Scan QRIS di halaman berikutnya, bayar persis total di atas, lalu kirim bukti
                    pembayaran ke admin via WhatsApp.
                  </p>
                </>
              ) : (
                <p className={styles.paymentNote}>
                  Voucher diskon 100% diterapkan! Klik tombol WhatsApp di bawah untuk konfirmasi
                  langsung bersama admin agar formulir data undangan segera dikirimkan.
                </p>
              )}
            </div>

            <a
              href={createdOrder.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.modalSubmitBtn}
              style={{ textDecoration: "none", marginTop: 18 }}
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
              Setelah pembayaran diverifikasi admin, Anda akan menerima tautan formulir khusus via
              WhatsApp (dan otomatis terbuka di halaman checkout) untuk melengkapi data &amp; foto
              undangan Anda.
            </p>
          </div>
        ) : step === 3 ? (
          <form onSubmit={onSubmit} noValidate className={styles.wizardForm}>
            <div className={styles.wizardBody}>
              {orderError ? (
                <p role="alert" className={styles.modalError} style={{ marginTop: 0, marginBottom: 14 }}>
                  {orderError}
                </p>
              ) : null}

              {/* ==================== STEP 3: DATA PEMESAN ==================== */}
              <div className={styles.wizardStepContent}>
                <div className={styles.orderSummaryStrip}>
                  <div>
                    <strong>
                      {chosenTheme.name} · {categoryLabel}
                    </strong>
                    <span>
                      Tampilan {getCategoryLayoutLabel(orderCategory, orderLayoutId)} ·{" "}
                      {orderFeatures.length} fitur aktif
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onChangeStep(1)}
                    className={styles.summaryEditBtn}
                  >
                    Ubah
                  </button>
                </div>

                <label htmlFor="order-event-title" className={styles.fieldLabel} style={{ marginTop: 12 }}>
                  {catMeta.mainNameLabel}
                </label>
                <input
                  id="order-event-title"
                  type="text"
                  value={eventTitle}
                  onChange={(e) => onChangeEventTitle(e.target.value)}
                  placeholder={catMeta.mainNamePlaceholder}
                  className={styles.input}
                />

                <label htmlFor="order-name" className={styles.fieldLabel}>
                  Nama Pemesan / Tuan Rumah *
                </label>
                <input
                  id="order-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => onChangeName(e.target.value)}
                  placeholder={`Contoh: ${catMeta.hostNamePlaceholder}`}
                  className={styles.input}
                />

                <label htmlFor="order-wa" className={styles.fieldLabel}>
                  Nomor WhatsApp *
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
                  placeholder={ORDER_NOTES_PLACEHOLDER[orderCategory]}
                  className={styles.textarea}
                />

                {/* KODE VOUCHER PROMO */}
                <div className={styles.voucherBox}>
                  <label htmlFor="order-voucher" className={styles.voucherLabel}>
                    Kode Voucher Promo (Opsional)
                  </label>
                  {appliedVoucher ? (
                    <div className={styles.voucherAppliedBar}>
                      <div className={styles.voucherAppliedInfo}>
                        <span className={styles.voucherAppliedBadge}>
                          ✓ {appliedVoucher.kode} · -{appliedVoucher.diskon_persen}%
                        </span>
                        <span className={styles.voucherAppliedMeta}>
                          {appliedVoucher.nama || "Voucher promo aktif"} · Hemat{" "}
                          <strong>{formatRupiah(discountNominal)}</strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={onRemoveVoucher}
                        className={styles.voucherRemoveBtn}
                      >
                        Hapus
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className={styles.voucherInputRow}>
                        <input
                          id="order-voucher"
                          type="text"
                          maxLength={40}
                          value={voucherInput}
                          onChange={(e) =>
                            onChangeVoucherInput(
                              e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "")
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              onApplyVoucher();
                            }
                          }}
                          placeholder="Masukkan kode voucher (mis. LAUNCH30)"
                          className={styles.voucherInput}
                        />
                        <button
                          type="button"
                          disabled={applyingVoucher || voucherInput.trim().length < 3}
                          onClick={onApplyVoucher}
                          className={styles.voucherApplyBtn}
                        >
                          {applyingVoucher ? "Mengecek..." : "Pakai"}
                        </button>
                      </div>
                      {voucherError ? (
                        <p role="alert" className={styles.voucherError}>
                          {voucherError}
                        </p>
                      ) : null}
                    </>
                  )}

                  <div className={styles.priceBreakdown}>
                    <div className={styles.priceBreakdownRow}>
                      <span>Harga Tema</span>
                      <span className={appliedVoucher ? styles.strikePrice : undefined}>
                        {formatRupiah(safeBasePrice)}
                      </span>
                    </div>
                    {appliedVoucher ? (
                      <div className={styles.priceBreakdownRow}>
                        <span>Potongan Voucher (-{appliedVoucher.diskon_persen}%)</span>
                        <strong className={styles.discountValue}>
                          -{formatRupiah(discountNominal)}
                        </strong>
                      </div>
                    ) : null}
                    <div className={styles.priceBreakdownTotal}>
                      <span>Estimasi Total Bayar</span>
                      <strong>
                        {finalEstimatedPrice === 0
                          ? "Gratis (Rp 0)"
                          : formatRupiah(finalEstimatedPrice)}
                      </strong>
                    </div>
                  </div>
                </div>

                <p className={styles.modalHint}>
                  Setelah pembayaran diverifikasi admin, Anda akan dikirimkan formulir khusus untuk
                  melengkapi detail{" "}
                  <strong>
                    {orderFeatures
                      .filter((fid) => fid !== "sampul" && fid !== "rsvp")
                      .map((fid) => FEATURE_CATALOG[fid].label)
                      .join(", ")}
                  </strong>
                  . Admin akan mengecek data Anda terlebih dahulu sebelum undangan diterbitkan.
                </p>
              </div>
            </div>

            <div className={styles.wizardFooter}>
              <button
                type="button"
                onClick={() => onChangeStep(2)}
                className={styles.wizardBackBtn}
              >
                ← Kembali
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={styles.wizardNextBtn}
              >
                <span>{submitting ? "Menyimpan Pesanan..." : "Kirim Pesanan"}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        ) : (
          <div className={styles.wizardForm}>
            <div className={styles.wizardBody}>
              {orderError ? (
                <p role="alert" className={styles.modalError} style={{ marginTop: 0, marginBottom: 14 }}>
                  {orderError}
                </p>
              ) : null}

              {/* ==================== STEP 1: FITUR ==================== */}
              {step === 1 ? (
                <div className={styles.wizardStepContent}>
                  <div className={styles.wizardGrid2}>
                    <div>
                      <label htmlFor="order-theme" className={styles.fieldLabel} style={{ marginTop: 0 }}>
                        Tema Pilihan
                      </label>
                      <select
                        id="order-theme"
                        value={orderThemeId}
                        onChange={(e) => onChangeThemeId(e.target.value)}
                        className={styles.select}
                      >
                        {isCategoryWithoutThemes ? (
                          <option value={customCategoryThemeId}>
                            Tema {categoryLabel} — Request Kustom / Segera Hadir
                          </option>
                        ) : null}
                        {themes.map((theme) => {
                          const cat = getCategoryById(theme.category);
                          const isInactive = theme.isActive === false;
                          return (
                            <option
                              key={theme.id}
                              value={theme.id}
                              disabled={isInactive}
                            >
                              {theme.name} — {cat.label}
                              {isInactive
                                ? ` (Nonaktif: ${theme.inactiveReason || "Sedang dalam perbaikan"})`
                                : ""}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="order-category" className={styles.fieldLabel} style={{ marginTop: 0 }}>
                        Kategori Acara
                      </label>
                      <select
                        id="order-category"
                        value={orderCategory}
                        onChange={(e) => onChangeCategory(e.target.value as CategoryId)}
                        className={styles.select}
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {isCategoryWithoutThemes ? (
                    <div className={styles.orderCategoryEmptyNote} role="note">
                      <strong>Koleksi tema {categoryLabel} sedang disiapkan.</strong> Anda tetap
                      bisa memilih fitur, pratinjau struktur grid, dan mengirim pesanan — admin akan
                      menyiapkan desain kustom atau mengadaptasi tema pilihan Anda sesuai konsep{" "}
                      {categoryLabel.toLowerCase()}.
                    </div>
                  ) : null}

                  {/* JALAN PINTAS PAKAI REKOMENDASI */}
                  <div className={styles.shortcutBanner}>
                    <div>
                      <strong>Ingin cepat tanpa atur manual?</strong>
                      <span>
                        Langsung pakai {recommendedDefaults.length} fitur &amp; tampilan rekomendasi{" "}
                        {categoryLabel}.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onUseRecommended}
                      className={styles.shortcutBtn}
                    >
                      <span>Pakai Rekomendasi</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>

                  {/* KELOMPOK 1: WAJIB (TERKUNCI) */}
                  <div className={styles.featureGroup}>
                    <div className={styles.featureGroupHead}>
                      <span className={styles.featureGroupTitle}>Wajib (Sudah Termasuk)</span>
                      <span className={styles.featureGroupBadge}>Terkunci</span>
                    </div>
                    <div className={styles.requiredChips}>
                      {getRequiredFeaturesForCategory(orderCategory).map((fid) => (
                        <span key={fid} className={styles.requiredChip}>
                          <span aria-hidden="true">✓</span>
                          <span>{FEATURE_CATALOG[fid].label}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* KELOMPOK 2: REKOMENDASI KATEGORI */}
                  <div className={styles.featureGroup}>
                    <div className={styles.featureGroupHead}>
                      <span className={styles.featureGroupTitle}>
                        Rekomendasi {categoryLabel}
                      </span>
                      <span className={styles.featureGroupHint}>Sudah tercentang otomatis</span>
                    </div>
                    <div className={styles.featureCheckGrid}>
                      {preset.recommended.map((fid) => {
                        const meta = FEATURE_CATALOG[fid];
                        const checked = selectedSet.has(fid);
                        return (
                          <label
                            key={fid}
                            className={`${styles.featureCheckCard} ${
                              checked ? styles.featureCheckCardActive : ""
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleFeature(fid)}
                              className={styles.featureCheckbox}
                            />
                            <span className={styles.featureCheckText}>
                              <strong>{meta.label}</strong>
                              <small>{meta.shortDesc}</small>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* KELOMPOK 3: TAMBAHAN OPSIONAL */}
                  {preset.optional.length > 0 ? (
                    <div className={styles.featureGroup}>
                      <div className={styles.featureGroupHead}>
                        <span className={styles.featureGroupTitle}>Tambahan (Opsional)</span>
                        <span className={styles.featureGroupHint}>Centang bila dibutuhkan</span>
                      </div>
                      <div className={styles.featureCheckGrid}>
                        {preset.optional.map((fid) => {
                          const meta = FEATURE_CATALOG[fid];
                          const checked = selectedSet.has(fid);
                          return (
                            <label
                              key={fid}
                              className={`${styles.featureCheckCard} ${
                                checked ? styles.featureCheckCardActive : ""
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => onToggleFeature(fid)}
                                className={styles.featureCheckbox}
                              />
                              <span className={styles.featureCheckText}>
                                <strong>{meta.label}</strong>
                                <small>{meta.shortDesc}</small>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* ==================== STEP 2: TAMPILAN / GRID ==================== */}
              {step === 2 ? (
                <div className={styles.wizardStepContent}>
                  <p className={styles.modalLead} style={{ marginTop: 0 }}>
                    Pilih grid di kiri untuk langsung melihat pratinjau asli tema{" "}
                    <strong>{chosenTheme.name}</strong> lengkap dengan warna, ornamen, animasi
                    bunga, dan susunan {orderFeatures.length} fitur aktif.
                  </p>

                  <div className={styles.step2Split}>
                    <div className={styles.layoutCardsGrid}>
                      {preset.availableLayouts.map((lid) => {
                        const spec = getCategoryGridSpec(orderCategory, lid);
                        const isSelected = orderLayoutId === lid;
                        const isRecommended = recommendedLayout === lid;
                        return (
                          <button
                            key={lid}
                            type="button"
                            onClick={() => onChangeLayoutId(lid)}
                            className={`${styles.layoutOptionCard} ${
                              isSelected ? styles.layoutOptionCardActive : ""
                            }`}
                          >
                            <div className={styles.layoutSketchWrap}>
                              <LayoutMiniSketch variant={spec.galleryVariant} />
                            </div>
                            <div className={styles.layoutOptionBody}>
                              <div className={styles.layoutOptionTop}>
                                <strong className={styles.layoutOptionTitle}>{spec.label}</strong>
                                {isRecommended ? (
                                  <span className={styles.layoutRecBadge}>★ Rekomendasi</span>
                                ) : null}
                              </div>
                              <p className={styles.layoutOptionDesc}>{spec.desc}</p>
                              <span className={styles.layoutPhotoHint}>{spec.photoHint}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <ThemeLayoutPreview
                      theme={chosenTheme}
                      category={orderCategory}
                      features={orderFeatures}
                      layoutId={orderLayoutId}
                      eventTitle={eventTitle}
                    />
                  </div>
                </div>
              ) : null}

            </div>

            {/* STICKY FOOTER ACTIONS (LANGKAH 1 & 2) */}
            <div className={styles.wizardFooter}>
              {step === 2 ? (
                <button
                  type="button"
                  onClick={() => onChangeStep(1)}
                  className={styles.wizardBackBtn}
                >
                  ← Kembali
                </button>
              ) : (
                <span className={styles.wizardFooterCount}>
                  {orderFeatures.length} fitur dipilih
                </span>
              )}

              {step === 1 ? (
                <button
                  type="button"
                  onClick={() => onChangeStep(2)}
                  className={styles.wizardNextBtn}
                >
                  <span>Lanjut ke Tampilan</span>
                  <span aria-hidden="true">→</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onChangeStep(3)}
                  className={styles.wizardNextBtn}
                >
                  <span>Lanjut ke Data Pemesan</span>
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
