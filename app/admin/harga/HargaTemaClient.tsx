"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { IconExternalLink, IconSave } from "@/components/icons";
import { CATEGORIES, getCategoryById, type CategoryId } from "@/lib/catalog";
import { toastError, toastSuccess } from "@/lib/swal";
import {
  formatThemePriceLabel,
  MAX_THEME_PRICE,
  MIN_THEME_PRICE,
  type ThemePriceAdminItem,
} from "@/lib/themePriceFormat";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import styles from "./harga.module.css";

type DraftEntry = {
  nominal: string;
  label_prefix: string;
};

function buildDraftMap(items: ThemePriceAdminItem[]): Record<string, DraftEntry> {
  const out: Record<string, DraftEntry> = {};
  for (const item of items) {
    out[item.tema_id] = {
      nominal: String(item.nominal),
      label_prefix: item.label_prefix,
    };
  }
  return out;
}

export default function HargaTemaClient({
  email,
  initialItems,
  pendingOrdersCount = 0,
}: {
  email: string;
  initialItems: ThemePriceAdminItem[];
  pendingOrdersCount?: number;
}) {
  const router = useRouter();
  const [items, setItems] = useState<ThemePriceAdminItem[]>(initialItems);
  const [drafts, setDrafts] = useState<Record<string, DraftEntry>>(() =>
    buildDraftMap(initialItems)
  );
  const [selectedCategory, setSelectedCategory] = useState<"semua" | CategoryId>("semua");
  const [search, setSearch] = useState("");
  const [bulkNominal, setBulkNominal] = useState("");
  const [bulkPrefix, setBulkPrefix] = useState("Mulai");
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const originalById = useMemo(() => {
    const map = new Map<string, ThemePriceAdminItem>();
    for (const it of items) map.set(it.tema_id, it);
    return map;
  }, [items]);

  const dirtyIds = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      const d = drafts[item.tema_id];
      if (!d) continue;
      const parsed = Number(d.nominal.replace(/[^0-9]/g, "")) || 0;
      if (parsed !== item.nominal || d.label_prefix.trim() !== item.label_prefix.trim()) {
        set.add(item.tema_id);
      }
    }
    return set;
  }, [items, drafts]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "semua" && item.category !== selectedCategory) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.tema_id.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, selectedCategory, search]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { semua: items.length };
    for (const it of items) {
      counts[it.category] = (counts[it.category] || 0) + 1;
    }
    return counts;
  }, [items]);

  const updateDraft = (temaId: string, patch: Partial<DraftEntry>) => {
    setDrafts((prev) => ({
      ...prev,
      [temaId]: {
        ...(prev[temaId] || { nominal: "", label_prefix: "Mulai" }),
        ...patch,
      },
    }));
  };

  const resetOne = (temaId: string) => {
    const orig = originalById.get(temaId);
    if (!orig) return;
    updateDraft(temaId, {
      nominal: String(orig.nominal),
      label_prefix: orig.label_prefix,
    });
  };

  const resetAll = () => {
    setDrafts(buildDraftMap(items));
  };

  const handleBulkApply = () => {
    const cleanNum = Number(bulkNominal.replace(/[^0-9]/g, ""));
    if (!Number.isFinite(cleanNum) || cleanNum < MIN_THEME_PRICE || cleanNum > MAX_THEME_PRICE) {
      void toastError(
        "Nominal tidak valid",
        "Masukkan nominal harga antara Rp 1.000 hingga Rp 100.000.000."
      );
      return;
    }
    if (filteredItems.length === 0) return;

    setDrafts((prev) => {
      const next = { ...prev };
      for (const item of filteredItems) {
        next[item.tema_id] = {
          nominal: String(Math.round(cleanNum)),
          label_prefix: bulkPrefix,
        };
      }
      return next;
    });

    const scopeLabel =
      selectedCategory === "semua"
        ? `${filteredItems.length} tema yang tampil`
        : `semua tema ${getCategoryById(selectedCategory).label} (${filteredItems.length} tema)`;
    void toastSuccess(
      "Harga diterapkan ke draf",
      `${formatThemePriceLabel(cleanNum, bulkPrefix)} diterapkan ke ${scopeLabel}. Klik Simpan Perubahan untuk mengaktifkan.`
    );
  };

  const handleSave = async () => {
    if (dirtyIds.size === 0) return;

    const updates: Array<{ tema_id: string; nominal: number; label_prefix: string }> = [];
    for (const temaId of dirtyIds) {
      const d = drafts[temaId];
      const parsed = Number((d?.nominal || "").replace(/[^0-9]/g, ""));
      if (!Number.isFinite(parsed) || parsed < MIN_THEME_PRICE || parsed > MAX_THEME_PRICE) {
        const name = originalById.get(temaId)?.name || temaId;
        void toastError(
          "Nominal tidak valid",
          `Harga untuk tema "${name}" harus antara Rp 1.000 hingga Rp 100.000.000.`
        );
        return;
      }
      updates.push({
        tema_id: temaId,
        nominal: Math.round(parsed),
        label_prefix: (d?.label_prefix ?? "").trim(),
      });
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/theme-prices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.replace("/admin/login?next=/admin/harga");
        router.refresh();
        return;
      }
      if (!res.ok || !Array.isArray(data.items)) {
        void toastError("Gagal menyimpan", data.error || "Gagal menyimpan harga tema.");
        return;
      }
      const nextItems = data.items as ThemePriceAdminItem[];
      setItems(nextItems);
      setDrafts(buildDraftMap(nextItems));
      void toastSuccess(
        "Harga tema tersimpan",
        `${updates.length} tema diperbarui. Harga di katalog, checkout QRIS, dan pesanan baru langsung mengikuti harga terbaru.`
      );
    } catch {
      void toastError("Koneksi terputus", "Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/admin/login");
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
      eyebrow="Pengaturan Katalog"
      title="Harga Per Tema"
      subtitle="Atur nominal harga setiap tema undangan secara dinamis. Perubahan langsung berlaku di katalog beranda, halaman pratinjau, pesanan baru, checkout QRIS, dan laporan keuangan — tanpa mengubah nominal pesanan lama."
      status={
        <span
          className={`${shellStyles.pill} ${
            dirtyIds.size > 0 ? shellStyles.pillAmber : shellStyles.pillSage
          }`}
        >
          <span className={shellStyles.pillDot} />
          {dirtyIds.size > 0 ? `${dirtyIds.size} perubahan belum disimpan` : "Semua tersimpan"}
        </span>
      }
      actions={
        <a
          href="/#katalog"
          target="_blank"
          rel="noopener noreferrer"
          className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
        >
          <span>Lihat Katalog</span>
          <IconExternalLink size={13} />
        </a>
      }
    >
      <div className={styles.stack}>
        <section className={styles.card}>
          <div className={styles.toolbar}>
            <div className={styles.tabs} role="tablist" aria-label="Filter kategori tema">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "semua"}
                className={`${styles.tabBtn} ${
                  selectedCategory === "semua" ? styles.tabBtnActive : ""
                }`}
                onClick={() => setSelectedCategory("semua")}
              >
                <span>Semua</span>
                <span className={styles.tabCount}>({categoryCounts.semua || 0})</span>
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  className={`${styles.tabBtn} ${
                    selectedCategory === cat.id ? styles.tabBtnActive : ""
                  }`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  <span>{cat.label}</span>
                  <span className={styles.tabCount}>({categoryCounts[cat.id] || 0})</span>
                </button>
              ))}
            </div>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau slug tema..."
              className={styles.searchInput}
              aria-label="Cari nama atau slug tema"
            />
          </div>

          <div className={styles.bulkBar}>
            <div className={styles.bulkIntro}>
              <span className={styles.bulkTitle}>Atur Harga Massal</span>
              <span className={styles.bulkDesc}>
                Terapkan nominal yang sama ke seluruh{" "}
                <strong>
                  {selectedCategory === "semua"
                    ? "tema yang sedang tampil"
                    : `tema ${getCategoryById(selectedCategory).label}`}
                </strong>{" "}
                ({filteredItems.length} tema).
              </span>
            </div>

            <div className={styles.bulkControls}>
              <div className={styles.fieldCol}>
                <label htmlFor="bulk-nominal" className={styles.fieldLabel}>
                  Nominal
                </label>
                <div className={styles.priceInputWrap}>
                  <span className={styles.pricePrefixRp}>Rp</span>
                  <input
                    id="bulk-nominal"
                    type="text"
                    inputMode="numeric"
                    value={bulkNominal}
                    onChange={(e) => setBulkNominal(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="129000"
                    className={styles.priceInput}
                  />
                </div>
              </div>

              <div className={styles.fieldCol}>
                <label htmlFor="bulk-prefix" className={styles.fieldLabel}>
                  Awalan Label
                </label>
                <select
                  id="bulk-prefix"
                  value={bulkPrefix}
                  onChange={(e) => setBulkPrefix(e.target.value)}
                  className={styles.select}
                >
                  <option value="Mulai">Mulai Rp ...</option>
                  <option value="">Harga pas (Rp ...)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleBulkApply}
                disabled={!bulkNominal || filteredItems.length === 0}
                className={styles.btnSecondary}
              >
                Terapkan ({filteredItems.length})
              </button>
            </div>
          </div>

          <div className={styles.list}>
            {filteredItems.length === 0 ? (
              <div className={styles.empty}>Tidak ada tema yang cocok dengan filter.</div>
            ) : (
              filteredItems.map((item) => {
                const draft = drafts[item.tema_id] || {
                  nominal: String(item.nominal),
                  label_prefix: item.label_prefix,
                };
                const numericVal = Number(draft.nominal.replace(/[^0-9]/g, "")) || 0;
                const isDirty = dirtyIds.has(item.tema_id);
                const cat = getCategoryById(item.category);

                return (
                  <div
                    key={item.tema_id}
                    className={`${styles.row} ${isDirty ? styles.rowDirty : ""}`}
                  >
                    <div className={styles.themeInfo}>
                      <div className={styles.swatch} style={{ background: item.bg }}>
                        <span
                          className={styles.swatchDot}
                          style={{ background: item.accent }}
                        />
                      </div>
                      <div className={styles.themeMeta}>
                        <div className={styles.themeNameRow}>
                          <span className={styles.themeName}>{item.name}</span>
                          <span className={styles.catBadge}>{cat.label}</span>
                          {isDirty ? <span className={styles.dirtyBadge}>Diubah</span> : null}
                        </div>
                        <span className={styles.themeSub}>
                          {item.tema_id} · {item.tags}
                        </span>
                      </div>
                    </div>

                    <div className={styles.fieldCol}>
                      <label htmlFor={`price-${item.tema_id}`} className={styles.fieldLabel}>
                        Nominal (Rp)
                      </label>
                      <div className={styles.priceInputWrap}>
                        <span className={styles.pricePrefixRp}>Rp</span>
                        <input
                          id={`price-${item.tema_id}`}
                          type="text"
                          inputMode="numeric"
                          value={draft.nominal}
                          onChange={(e) =>
                            updateDraft(item.tema_id, {
                              nominal: e.target.value.replace(/[^0-9]/g, ""),
                            })
                          }
                          className={styles.priceInput}
                        />
                      </div>
                    </div>

                    <div className={styles.fieldCol}>
                      <label htmlFor={`prefix-${item.tema_id}`} className={styles.fieldLabel}>
                        Format Tampilan
                      </label>
                      <select
                        id={`prefix-${item.tema_id}`}
                        value={draft.label_prefix}
                        onChange={(e) =>
                          updateDraft(item.tema_id, { label_prefix: e.target.value })
                        }
                        className={styles.select}
                      >
                        <option value="Mulai">Mulai Rp ...</option>
                        <option value="">Harga pas (Rp ...)</option>
                      </select>
                    </div>

                    <div className={styles.previewPill} title="Tampilan di katalog">
                      {numericVal > 0
                        ? formatThemePriceLabel(numericVal, draft.label_prefix)
                        : "Nominal belum valid"}
                    </div>

                    <div>
                      {isDirty ? (
                        <button
                          type="button"
                          onClick={() => resetOne(item.tema_id)}
                          className={styles.btnGhost}
                        >
                          Batal
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <div className={styles.saveBar}>
          <div className={styles.saveBarInfo}>
            <strong>
              {dirtyIds.size > 0
                ? `${dirtyIds.size} tema memiliki perubahan harga`
                : "Semua harga tema sudah tersimpan di database"}
            </strong>
            <span>
              Pesanan baru otomatis mengunci nominal sesuai harga saat dipesan; pesanan lama tetap
              aman.
            </span>
          </div>
          <div className={styles.saveBarActions}>
            {dirtyIds.size > 0 ? (
              <button
                type="button"
                onClick={resetAll}
                disabled={saving}
                className={styles.btnGhost}
                style={{ height: 40, padding: "0 14px" }}
              >
                Batalkan Semua
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || dirtyIds.size === 0}
              className={styles.btnPrimary}
            >
              <IconSave size={14} />
              <span>
                {saving
                  ? "Menyimpan..."
                  : dirtyIds.size > 0
                    ? `Simpan ${dirtyIds.size} Perubahan`
                    : "Tersimpan"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
