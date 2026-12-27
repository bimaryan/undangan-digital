"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { IconCheck, IconCopy, IconEdit, IconSave, IconTrash } from "@/components/icons";
import { confirmDialog, toastError, toastSuccess } from "@/lib/swal";
import type { VoucherRecord } from "@/lib/vouchers";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import styles from "./voucher.module.css";

function randomPromoCode(): string {
  const prefixes = ["LAUNCH", "PROMO", "HEMAT", "SPESIAL", "INOVA"];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const num = Math.floor(10 + Math.random() * 89);
  return `${prefix}${num}`;
}

function isVoucherExpired(berlakuHingga?: string | null): boolean {
  if (!berlakuHingga) return false;
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  return berlakuHingga < today;
}

function formatRupiah(n: number): string {
  return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(
    Math.max(0, Math.round(n))
  )}`;
}

export default function VoucherClient({
  email,
  initialVouchers,
  pendingOrdersCount = 0,
}: {
  email: string;
  initialVouchers: VoucherRecord[];
  pendingOrdersCount?: number;
}) {
  const router = useRouter();
  const [vouchers, setVouchers] = useState<VoucherRecord[]>(initialVouchers);
  const [loggingOut, setLoggingOut] = useState(false);

  // Form buat voucher baru
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [diskonPersen, setDiskonPersen] = useState("20");
  const [kuota, setKuota] = useState("50");
  const [berlakuHingga, setBerlakuHingga] = useState("");
  const [creating, setCreating] = useState(false);

  // Edit inline state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNama, setEditNama] = useState("");
  const [editDiskon, setEditDiskon] = useState("");
  const [editKuota, setEditKuota] = useState("");
  const [editBerlaku, setEditBerlaku] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const stats = useMemo(() => {
    let activeCount = 0;
    let totalQuota = 0;
    let totalUsed = 0;
    for (const v of vouchers) {
      const expired = isVoucherExpired(v.berlaku_hingga);
      if (v.is_active && !expired && v.terpakai < v.kuota) {
        activeCount += 1;
      }
      totalQuota += v.kuota;
      totalUsed += v.terpakai;
    }
    return { activeCount, totalQuota, totalUsed };
  }, [vouchers]);

  const sampleDiscount = useMemo(() => {
    const pct = Math.max(0, Math.min(100, Number(diskonPersen) || 0));
    const base = 129_000;
    const cut = Math.round((base * pct) / 100);
    return { base, cut, final: Math.max(0, base - cut), pct };
  }, [diskonPersen]);

  const reloadVouchers = async () => {
    const res = await fetch("/api/admin/vouchers", { cache: "no-store" });
    if (res.status === 401) {
      router.replace("/login?next=/admin/voucher");
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (res.ok && Array.isArray(data.vouchers)) {
      setVouchers(data.vouchers as VoucherRecord[]);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKode = kode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "");
    if (cleanKode.length < 3) {
      void toastError(
        "Kode terlalu pendek",
        "Masukkan kode voucher minimal 3 karakter (huruf, angka, - atau _)."
      );
      return;
    }
    const pct = Number(diskonPersen);
    if (!Number.isFinite(pct) || pct < 1 || pct > 100) {
      void toastError("Diskon tidak valid", "Persentase diskon harus antara 1% hingga 100%.");
      return;
    }
    const quotaNum = Number(kuota);
    if (!Number.isFinite(quotaNum) || quotaNum < 1) {
      void toastError("Kuota tidak valid", "Kuota penggunaan minimal 1.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/admin/vouchers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode: cleanKode,
          nama: nama.trim(),
          diskon_persen: Math.round(pct),
          kuota: Math.round(quotaNum),
          berlaku_hingga: berlakuHingga || null,
          is_active: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.replace("/login?next=/admin/voucher");
        return;
      }
      if (!res.ok || !data.voucher) {
        void toastError("Gagal membuat voucher", data.error || "Terjadi kesalahan.");
        return;
      }
      setKode("");
      setNama("");
      setDiskonPersen("20");
      setKuota("50");
      setBerlakuHingga("");
      void toastSuccess(
        "Voucher promo dibuat",
        `Kode ${data.voucher.kode} (Diskon ${data.voucher.diskon_persen}% · Kuota ${data.voucher.kuota}) siap digunakan pengunjung.`
      );
      await reloadVouchers();
    } catch {
      void toastError("Koneksi terputus", "Tidak dapat terhubung ke server.");
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (v: VoucherRecord) => {
    setEditingId(v.id);
    setEditNama(v.nama || "");
    setEditDiskon(String(v.diskon_persen));
    setEditKuota(String(v.kuota));
    setEditBerlaku(v.berlaku_hingga || "");
  };

  const handleSaveEdit = async (id: number) => {
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/vouchers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: editNama.trim(),
          diskon_persen: Math.round(Number(editDiskon)),
          kuota: Math.round(Number(editKuota)),
          berlaku_hingga: editBerlaku || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        void toastError("Gagal menyimpan perubahan", data.error || "Periksa kembali input Anda.");
        return;
      }
      setEditingId(null);
      void toastSuccess("Voucher diperbarui");
      await reloadVouchers();
    } catch {
      void toastError("Koneksi terputus", "Tidak dapat terhubung ke server.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleActive = async (v: VoucherRecord) => {
    setBusyId(v.id);
    try {
      const res = await fetch(`/api/admin/vouchers/${v.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !v.is_active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        void toastError("Gagal mengubah status", data.error || "Terjadi kesalahan.");
        return;
      }
      void toastSuccess(
        v.is_active ? "Voucher dinonaktifkan" : "Voucher diaktifkan",
        `Kode ${v.kode} berhasil diperbarui.`
      );
      await reloadVouchers();
    } catch {
      void toastError("Koneksi terputus");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (v: VoucherRecord) => {
    const ok = await confirmDialog({
      title: `Hapus voucher ${v.kode}?`,
      text: "Voucher akan dihapus permanen. Pesanan lama yang sudah memakai voucher ini tetap tersimpan aman.",
      confirmText: "Ya, Hapus",
      danger: true,
    });
    if (!ok) return;

    setBusyId(v.id);
    try {
      const res = await fetch(`/api/admin/vouchers/${v.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        void toastError("Gagal menghapus", data.error || "Terjadi kesalahan.");
        return;
      }
      if (editingId === v.id) setEditingId(null);
      void toastSuccess("Voucher dihapus", `Kode ${v.kode} telah dihapus.`);
      await reloadVouchers();
    } catch {
      void toastError("Koneksi terputus");
    } finally {
      setBusyId(null);
    }
  };

  const copyCode = (v: VoucherRecord) => {
    navigator.clipboard.writeText(v.kode);
    setCopiedId(v.id);
    window.setTimeout(() => setCopiedId((cur) => (cur === v.id ? null : cur)), 1800);
    void toastSuccess(`Kode ${v.kode} disalin`);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <AdminShell
      email={email}
      pendingOrdersCount={pendingOrdersCount}
      onLogout={handleLogout}
      loggingOut={loggingOut}
      eyebrow="Promosi & Diskon"
      title="Voucher Promo"
      subtitle="Buat kode voucher potongan persentase dengan batas kuota untuk promosi launching. Pengunjung memasukkan kode di Langkah 3 pemesanan, dan kuota otomatis berkurang aman tanpa melebihi batas."
      status={
        <span className={`${shellStyles.pill} ${shellStyles.pillSage}`}>
          <span className={shellStyles.pillDot} />
          {stats.activeCount} voucher aktif
        </span>
      }
    >
      <div className={styles.stack}>
        {/* STATISTIK RINGKAS */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Voucher Aktif</span>
            <strong className={styles.statVal}>{stats.activeCount}</strong>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Total Terpakai</span>
            <strong className={styles.statVal}>{stats.totalUsed}</strong>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Total Kuota</span>
            <strong className={styles.statVal}>{stats.totalQuota}</strong>
          </div>
        </div>

        {/* FORM BUAT VOUCHER BARU */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <span className={styles.cardEyebrow}>✦ Buat Kode Baru</span>
              <h2 className={styles.cardTitle}>Tambah Voucher Promo</h2>
            </div>
            <button
              type="button"
              onClick={() => setKode(randomPromoCode())}
              className={styles.btnGhost}
            >
              Acak Kode
            </button>
          </div>

          <form onSubmit={handleCreate} className={styles.createForm}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="v-kode" className={styles.label}>
                  Kode Voucher *
                </label>
                <input
                  id="v-kode"
                  type="text"
                  required
                  maxLength={40}
                  value={kode}
                  onChange={(e) =>
                    setKode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))
                  }
                  placeholder="Contoh: LAUNCH30"
                  className={`${styles.input} ${styles.inputMono}`}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="v-nama" className={styles.label}>
                  Nama / Keterangan Promo (Opsional)
                </label>
                <input
                  id="v-nama"
                  type="text"
                  maxLength={120}
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Promo Grand Launching 30%"
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="v-diskon" className={styles.label}>
                  Potongan Diskon (%) *
                </label>
                <div className={styles.unitWrap}>
                  <input
                    id="v-diskon"
                    type="number"
                    required
                    min={1}
                    max={100}
                    value={diskonPersen}
                    onChange={(e) => setDiskonPersen(e.target.value)}
                    className={styles.unitInput}
                  />
                  <span className={styles.unitSuffix}>%</span>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="v-kuota" className={styles.label}>
                  Kuota Penggunaan *
                </label>
                <div className={styles.unitWrap}>
                  <input
                    id="v-kuota"
                    type="number"
                    required
                    min={1}
                    max={100000}
                    value={kuota}
                    onChange={(e) => setKuota(e.target.value)}
                    className={styles.unitInput}
                  />
                  <span className={styles.unitSuffix}>kali</span>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="v-exp" className={styles.label}>
                  Berlaku Hingga (Opsional)
                </label>
                <input
                  id="v-exp"
                  type="date"
                  value={berlakuHingga}
                  onChange={(e) => setBerlakuHingga(e.target.value)}
                  className={styles.input}
                />
              </div>
            </div>

            <div className={styles.createFooter}>
              <span className={styles.previewCalc}>
                Simulasi tema {formatRupiah(sampleDiscount.base)} dengan diskon{" "}
                <strong>{sampleDiscount.pct}%</strong> → hemat{" "}
                <strong>{formatRupiah(sampleDiscount.cut)}</strong>, bayar{" "}
                <strong>{formatRupiah(sampleDiscount.final)}</strong>.
              </span>
              <button type="submit" disabled={creating} className={styles.btnPrimary}>
                <IconSave size={14} />
                <span>{creating ? "Menyimpan..." : "+ Buat Voucher"}</span>
              </button>
            </div>
          </form>
        </section>

        {/* DAFTAR VOUCHER */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2 className={styles.cardTitle}>Daftar Kode Voucher ({vouchers.length})</h2>
              <p className={styles.cardSub}>
                Kuota otomatis kembali jika pesanan yang memakai voucher dibatalkan oleh admin.
              </p>
            </div>
          </div>

          {vouchers.length === 0 ? (
            <div className={styles.empty}>
              Belum ada kode voucher. Buat kode promo pertama Anda di formulir di atas.
            </div>
          ) : (
            <div className={styles.list}>
              {vouchers.map((v) => {
                const expired = isVoucherExpired(v.berlaku_hingga);
                const exhausted = v.terpakai >= v.kuota;
                const sisa = Math.max(0, v.kuota - v.terpakai);
                const pctUsed = v.kuota > 0 ? Math.min(100, Math.round((v.terpakai / v.kuota) * 100)) : 0;
                const isEditing = editingId === v.id;

                return (
                  <article
                    key={v.id}
                    className={`${styles.rowCard} ${
                      !v.is_active || expired || exhausted ? styles.rowCardMuted : ""
                    }`}
                  >
                    <div className={styles.rowMain}>
                      <div className={styles.codeBlock}>
                        <div className={styles.codeTop}>
                          <span className={styles.codePill}>{v.kode}</span>
                          <span className={styles.discountBadge}>-{v.diskon_persen}%</span>
                          {!v.is_active ? (
                            <span className={`${styles.statusBadge} ${styles.badgeMuted}`}>
                              Nonaktif
                            </span>
                          ) : expired ? (
                            <span className={`${styles.statusBadge} ${styles.badgeRose}`}>
                              Kedaluwarsa
                            </span>
                          ) : exhausted ? (
                            <span className={`${styles.statusBadge} ${styles.badgeAmber}`}>
                              Kuota Habis
                            </span>
                          ) : (
                            <span className={`${styles.statusBadge} ${styles.badgeSage}`}>
                              Aktif
                            </span>
                          )}
                        </div>
                        <span className={styles.voucherName}>
                          {v.nama || "Voucher Promo Undangan"}
                          {v.berlaku_hingga ? ` · Berlaku s/d ${v.berlaku_hingga}` : " · Tanpa batas tanggal"}
                        </span>
                      </div>

                      <div className={styles.quotaBlock}>
                        <div className={styles.quotaHeader}>
                          <span>
                            Terpakai <strong>{v.terpakai}</strong> / {v.kuota}
                          </span>
                          <span className={styles.quotaSisa}>Sisa {sisa}</span>
                        </div>
                        <div className={styles.quotaTrack}>
                          <span
                            className={styles.quotaFill}
                            style={{ width: `${pctUsed}%` }}
                          />
                        </div>
                      </div>

                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          onClick={() => copyCode(v)}
                          className={styles.btnGhost}
                        >
                          {copiedId === v.id ? <IconCheck size={13} /> : <IconCopy size={13} />}
                          <span>{copiedId === v.id ? "Disalin" : "Salin"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => (isEditing ? setEditingId(null) : startEdit(v))}
                          className={styles.btnGhost}
                        >
                          <IconEdit size={13} />
                          <span>{isEditing ? "Tutup" : "Edit"}</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === v.id}
                          onClick={() => void handleToggleActive(v)}
                          className={styles.btnGhost}
                        >
                          {v.is_active ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === v.id}
                          onClick={() => void handleDelete(v)}
                          className={styles.btnDangerGhost}
                          title="Hapus voucher"
                        >
                          <IconTrash size={13} />
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className={styles.editDrawer}>
                        <div className={styles.editGrid}>
                          <div className={styles.field}>
                            <label className={styles.label}>Nama / Keterangan</label>
                            <input
                              type="text"
                              maxLength={120}
                              value={editNama}
                              onChange={(e) => setEditNama(e.target.value)}
                              className={styles.input}
                            />
                          </div>
                          <div className={styles.field}>
                            <label className={styles.label}>Diskon (%)</label>
                            <input
                              type="number"
                              min={1}
                              max={100}
                              value={editDiskon}
                              onChange={(e) => setEditDiskon(e.target.value)}
                              className={styles.input}
                            />
                          </div>
                          <div className={styles.field}>
                            <label className={styles.label}>Kuota (min. {v.terpakai})</label>
                            <input
                              type="number"
                              min={Math.max(1, v.terpakai)}
                              max={100000}
                              value={editKuota}
                              onChange={(e) => setEditKuota(e.target.value)}
                              className={styles.input}
                            />
                          </div>
                          <div className={styles.field}>
                            <label className={styles.label}>Berlaku Hingga</label>
                            <input
                              type="date"
                              value={editBerlaku}
                              onChange={(e) => setEditBerlaku(e.target.value)}
                              className={styles.input}
                            />
                          </div>
                        </div>
                        <div className={styles.editActions}>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className={styles.btnGhost}
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => void handleSaveEdit(v.id)}
                            className={styles.btnPrimary}
                            style={{ height: 34, fontSize: 12 }}
                          >
                            <IconSave size={13} />
                            <span>{savingEdit ? "Menyimpan..." : "Simpan Perubahan"}</span>
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
