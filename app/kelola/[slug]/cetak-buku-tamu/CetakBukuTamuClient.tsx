"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  IconCheckCircle,
  IconDownload,
  IconPrinter,
  IconRefresh,
  IconShieldLock,
} from "@/components/icons";
import AdminLoading from "@/app/admin/_components/AdminLoading";
import {
  buildGuestbookCsv,
  buildGuestbookEntries,
} from "../_components/guestbookRecap";
import type { KelolaUndangan, RsvpItem, TamuItem } from "../_components/types";
import styles from "./cetak.module.css";

type ScopeOption = "hadir" | "all";
type SortOption = "alpha" | "recent";

function formatEventDate(undangan: KelolaUndangan): string {
  const custom = undangan.data_json?.tanggal_acara?.trim();
  if (custom) return custom;
  if (!undangan.tanggal) return "-";
  const parsed = new Date(undangan.tanggal);
  if (isNaN(parsed.getTime())) return String(undangan.tanggal);
  return parsed.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatEventTime(undangan: KelolaUndangan): string {
  const custom = undangan.data_json?.jam_acara?.trim();
  if (custom) return custom;
  return undangan.jam?.trim() || "-";
}

export default function CetakBukuTamuClient() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";

  const [undangan, setUndangan] = useState<KelolaUndangan | null>(null);
  const [tamu, setTamu] = useState<TamuItem[]>([]);
  const [rsvpList, setRsvpList] = useState<RsvpItem[]>([]);
  const [printedAtLabel, setPrintedAtLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Pengaturan cetak buku tamu
  const [scope, setScope] = useState<ScopeOption>("hadir");
  const [sortBy, setSortBy] = useState<SortOption>("alpha");
  const [showCheckin, setShowCheckin] = useState(true);
  const [showPax, setShowPax] = useState(true);
  const [showSignature, setShowSignature] = useState(true);
  const [showUcapan, setShowUcapan] = useState(false);
  const [extraBlankRows, setExtraBlankRows] = useState<number>(5);

  const loadData = async (isManualRefresh = false) => {
    if (!slug) return;
    if (isManualRefresh) setRefreshing(true);
    try {
      const res = await fetch(`/api/admin/u/${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        setError(
          "Sesi akses tidak valid atau undangan tidak ditemukan. Silakan buka ulang melalui Panel Tuan Rumah."
        );
        return;
      }
      const data = await res.json();
      setUndangan(data.undangan || null);
      setTamu(Array.isArray(data.tamu) ? data.tamu : []);
      setRsvpList(Array.isArray(data.rsvp) ? data.rsvp : []);
      setPrintedAtLabel(
        new Date().toLocaleString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
      setError("");
    } catch (err) {
      setError("Gagal memuat data buku tamu: " + String(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      if (!slug) return;
      try {
        const res = await fetch(`/api/admin/u/${encodeURIComponent(slug)}`, {
          cache: "no-store",
        });
        if (cancelled) return;
        if (!res.ok) {
          setError(
            "Sesi akses tidak valid atau undangan tidak ditemukan. Silakan buka ulang melalui Panel Tuan Rumah."
          );
          setLoading(false);
          return;
        }
        const data = await res.json();
        if (cancelled) return;
        setUndangan(data.undangan || null);
        setTamu(Array.isArray(data.tamu) ? data.tamu : []);
        setRsvpList(Array.isArray(data.rsvp) ? data.rsvp : []);
        setPrintedAtLabel(
          new Date().toLocaleString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        );
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError("Gagal memuat data buku tamu: " + String(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    init();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const recap = useMemo(() => buildGuestbookEntries(tamu, rsvpList), [tamu, rsvpList]);

  const displayRows = useMemo(() => {
    const base = scope === "hadir" ? [...recap.hadirRows] : [...recap.allRows];
    if (sortBy === "alpha") {
      base.sort((a, b) => a.nama.localeCompare(b.nama, "id", { sensitivity: "base" }));
    } else {
      base.sort((a, b) => {
        const ta = a.rsvpAt ? new Date(a.rsvpAt).getTime() : 0;
        const tb = b.rsvpAt ? new Date(b.rsvpAt).getTime() : 0;
        if (tb !== ta) return tb - ta;
        return a.nama.localeCompare(b.nama, "id", { sensitivity: "base" });
      });
    }
    return base;
  }, [recap, scope, sortBy]);

  const blankIndices = useMemo(
    () => Array.from({ length: extraBlankRows }, (_, i) => displayRows.length + i + 1),
    [displayRows.length, extraBlankRows]
  );

  const handlePrint = () => {
    setPrintedAtLabel(
      new Date().toLocaleString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    );
    window.setTimeout(() => {
      window.print();
    }, 60);
  };

  const handleDownloadCsv = () => {
    if (!undangan) return;
    const csv = buildGuestbookCsv(displayRows, {
      includeStatus: scope === "all",
      includeUcapan: showUcapan,
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const suffix = scope === "hadir" ? "konfirmasi-hadir" : "semua-tamu";
    a.download = `buku-tamu-${undangan.slug}-${suffix}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <AdminLoading
        eyebrow="Buku Tamu Cetak"
        title="Menyiapkan Rekapitulasi Buku Tamu..."
        subtitle="Mengumpulkan seluruh tamu yang konfirmasi hadir."
      />
    );
  }

  if (error || !undangan) {
    return (
      <main className={styles.errorState}>
        <div className={styles.errorCard}>
          <div className={styles.errorIcon}>
            <IconShieldLock size={22} />
          </div>
          <h1 className={styles.errorTitle}>Tidak Dapat Membuka Buku Tamu</h1>
          <p className={styles.errorDesc}>
            {error || "Sesi tuan rumah tidak valid atau undangan tidak ditemukan."}
          </p>
          <Link href={`/kelola/${encodeURIComponent(slug)}`} className={styles.btnPrimary}>
            Kembali ke Panel Tuan Rumah
          </Link>
        </div>
      </main>
    );
  }

  const labelAcara = undangan.data_json?.label_acara?.trim() || "BUKU TAMU & DAFTAR HADIR";
  const tanggalLabel = formatEventDate(undangan);
  const waktuLabel = formatEventTime(undangan);
  const lokasiLabel = undangan.lokasi?.trim() || "-";

  return (
    <div className={styles.page}>
      {/* ================================================================
          TOOLBAR PENGATURAN CETAK (OTOMATIS TERSEMBUNYI SAAT PRINT / PDF)
          ================================================================ */}
      <header className={styles.toolbar}>
        <div className={styles.toolbarInner}>
          <div className={styles.toolbarTop}>
            <div className={styles.toolbarLeft}>
              <Link
                href={`/kelola/${encodeURIComponent(undangan.slug)}`}
                className={styles.backLink}
              >
                ← Kembali ke Kelola Tamu
              </Link>
              <div>
                <h1 className={styles.toolbarTitle}>Cetak Buku Tamu &amp; Daftar Hadir</h1>
                <p className={styles.toolbarSubtitle}>
                  Rekapitulasi otomatis siap cetak untuk meja penerima tamu ·{" "}
                  <strong>{recap.totalKonfirmasiHadir} tamu</strong> konfirmasi hadir
                  {recap.tambahanRsvpUmum > 0
                    ? ` (termasuk ${recap.tambahanRsvpUmum} dari tautan umum)`
                    : ""}
                </p>
              </div>
            </div>

            <div className={styles.toolbarActions}>
              <button
                type="button"
                onClick={() => loadData(true)}
                disabled={refreshing}
                className={styles.btnSecondary}
              >
                <IconRefresh size={14} />
                <span>{refreshing ? "Menyegarkan..." : "Segarkan"}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                disabled={displayRows.length === 0}
                className={styles.btnSecondary}
              >
                <IconDownload size={14} />
                <span>Unduh Excel (CSV)</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className={styles.btnPrimary}
              >
                <IconPrinter size={14} />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>

          <div className={styles.controlsBar}>
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Tampilkan:</span>
              <div className={styles.segmented}>
                <button
                  type="button"
                  onClick={() => setScope("hadir")}
                  className={`${styles.segBtn} ${scope === "hadir" ? styles.segBtnActive : ""}`}
                >
                  Konfirmasi Hadir ({recap.totalKonfirmasiHadir})
                </button>
                <button
                  type="button"
                  onClick={() => setScope("all")}
                  className={`${styles.segBtn} ${scope === "all" ? styles.segBtnActive : ""}`}
                >
                  Semua Tamu ({recap.allRows.length})
                </button>
              </div>
            </div>

            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Urutkan:</span>
              <div className={styles.segmented}>
                <button
                  type="button"
                  onClick={() => setSortBy("alpha")}
                  className={`${styles.segBtn} ${sortBy === "alpha" ? styles.segBtnActive : ""}`}
                >
                  Abjad A–Z
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy("recent")}
                  className={`${styles.segBtn} ${sortBy === "recent" ? styles.segBtnActive : ""}`}
                >
                  Waktu Konfirmasi
                </button>
              </div>
            </div>

            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Kolom Cetak:</span>
              <label className={styles.checkPill}>
                <input
                  type="checkbox"
                  checked={showCheckin}
                  onChange={(e) => setShowCheckin(e.target.checked)}
                />
                <span>Check-in (☐)</span>
              </label>
              <label className={styles.checkPill}>
                <input
                  type="checkbox"
                  checked={showPax}
                  onChange={(e) => setShowPax(e.target.checked)}
                />
                <span>Jml Orang</span>
              </label>
              <label className={styles.checkPill}>
                <input
                  type="checkbox"
                  checked={showSignature}
                  onChange={(e) => setShowSignature(e.target.checked)}
                />
                <span>Paraf / Catatan</span>
              </label>
              <label className={styles.checkPill}>
                <input
                  type="checkbox"
                  checked={showUcapan}
                  onChange={(e) => setShowUcapan(e.target.checked)}
                />
                <span>Ucapan / Doa</span>
              </label>
            </div>

            <div className={styles.controlGroup}>
              <label htmlFor="walkin-rows" className={styles.controlLabel}>
                Baris Tambahan Walk-in:
              </label>
              <select
                id="walkin-rows"
                value={extraBlankRows}
                onChange={(e) => setExtraBlankRows(Number(e.target.value))}
                className={styles.selectSmall}
              >
                <option value={0}>Tanpa baris kosong</option>
                <option value={5}>+5 baris kosong</option>
                <option value={10}>+10 baris kosong</option>
                <option value={15}>+15 baris kosong</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* ================================================================
          LEMBAR A4 BUKU TAMU SIAP CETAK
          ================================================================ */}
      <main className={styles.workspace}>
        <article className={styles.paperSheet} aria-label="Lembar Cetak Buku Tamu">
          {/* Header Resmi Acara */}
          <div className={styles.sheetHeader}>
            <div className={styles.sheetTopRule} aria-hidden="true" />
            <p className={styles.sheetKicker}>
              BUKU TAMU &amp; DAFTAR HADIR · {labelAcara.toUpperCase()}
            </p>
            <h2 className={styles.sheetTitle}>{undangan.nama_anak}</h2>
            {undangan.nama_orang_tua ? (
              <p className={styles.sheetHost}>{undangan.nama_orang_tua}</p>
            ) : null}

            <div className={styles.eventMetaGrid}>
              <div className={styles.eventMetaItem}>
                <span className={styles.eventMetaLabel}>Hari / Tanggal</span>
                <strong className={styles.eventMetaVal}>{tanggalLabel}</strong>
              </div>
              <div className={styles.eventMetaItem}>
                <span className={styles.eventMetaLabel}>Waktu</span>
                <strong className={styles.eventMetaVal}>{waktuLabel}</strong>
              </div>
              <div className={styles.eventMetaItem}>
                <span className={styles.eventMetaLabel}>Lokasi Acara</span>
                <strong className={styles.eventMetaVal}>{lokasiLabel}</strong>
              </div>
            </div>
          </div>

          {/* Ringkasan Rekapitulasi */}
          <div className={styles.summaryStrip}>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Total Diundang</span>
              <strong className={styles.summaryNum}>{recap.totalDiundang}</strong>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Konfirmasi Hadir</span>
              <strong className={`${styles.summaryNum} ${styles.summaryNumSage}`}>
                {recap.totalKonfirmasiHadir}
              </strong>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Tercantum di Daftar</span>
              <strong className={styles.summaryNum}>{displayRows.length}</strong>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Hadir di Lokasi (Isi Manual)</span>
              <span className={styles.manualBlankLine}>___________ org</span>
            </div>
          </div>

          {/* Info cakupan singkat */}
          <div className={styles.tableIntro}>
            <span>
              <strong>Cakupan:</strong>{" "}
              {scope === "hadir"
                ? "Tamu yang telah mengonfirmasi akan hadir"
                : "Seluruh daftar tamu undangan & konfirmasi RSVP"}{" "}
              ({sortBy === "alpha" ? "Diurutkan Abjad A–Z" : "Diurutkan Waktu Konfirmasi"})
            </span>
            {printedAtLabel ? <span>Dicetak: {printedAtLabel}</span> : null}
          </div>

          {/* Tabel Daftar Hadir */}
          {displayRows.length === 0 && extraBlankRows === 0 ? (
            <div className={styles.emptyPrintBox}>
              <IconCheckCircle size={22} />
              <h3>Belum Ada Tamu yang Konfirmasi Hadir</h3>
              <p>
                Tamu yang mengisi konfirmasi &ldquo;Hadir&rdquo; pada halaman undangan (atau
                ditandai hadir oleh tuan rumah) akan otomatis muncul di daftar cetak ini. Anda
                juga dapat memilih opsi <strong>Semua Tamu</strong> atau menambahkan{" "}
                <strong>Baris Kosong Walk-in</strong> di toolbar atas.
              </p>
            </div>
          ) : (
            <table className={styles.guestTable}>
              <thead>
                <tr>
                  <th className={styles.colNo}>No</th>
                  <th className={styles.colName}>Nama Tamu Undangan</th>
                  {scope === "all" ? <th className={styles.colStatus}>Status RSVP</th> : null}
                  {showUcapan ? <th className={styles.colUcapan}>Ucapan &amp; Doa</th> : null}
                  {showCheckin ? <th className={styles.colCheckin}>Check-in</th> : null}
                  {showPax ? <th className={styles.colPax}>Jml</th> : null}
                  {showSignature ? (
                    <th className={styles.colSign}>Paraf / Keterangan</th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {displayRows.map((row, idx) => (
                  <tr key={row.key}>
                    <td className={styles.colNo}>{idx + 1}</td>
                    <td className={styles.colName}>
                      <div className={styles.guestNameText}>{row.nama}</div>
                      {row.source === "rsvp_umum" ? (
                        <span className={styles.sourceTag}>Via Tautan Umum</span>
                      ) : null}
                    </td>
                    {scope === "all" ? (
                      <td className={styles.colStatus}>
                        <span
                          className={
                            row.hadir === true
                              ? styles.statusHadir
                              : row.hadir === false
                                ? styles.statusAbsen
                                : styles.statusPending
                          }
                        >
                          {row.hadir === true
                            ? "Hadir"
                            : row.hadir === false
                              ? "Berhalangan"
                              : "Belum"}
                        </span>
                      </td>
                    ) : null}
                    {showUcapan ? (
                      <td className={styles.colUcapan}>{row.ucapan || "—"}</td>
                    ) : null}
                    {showCheckin ? (
                      <td className={styles.colCheckin}>
                        <span className={styles.checkBoxPrint} aria-hidden="true" />
                      </td>
                    ) : null}
                    {showPax ? (
                      <td className={styles.colPax}>
                        <span className={styles.paxBlank}>___</span>
                      </td>
                    ) : null}
                    {showSignature ? <td className={styles.colSign} /> : null}
                  </tr>
                ))}

                {/* Baris Tambahan untuk Tamu Walk-in / Tanpa RSVP */}
                {blankIndices.map((num, idx) => (
                  <tr
                    key={`blank-${num}`}
                    className={idx === 0 && displayRows.length > 0 ? styles.walkinFirstRow : ""}
                  >
                    <td className={styles.colNo}>{num}</td>
                    <td className={styles.colName}>
                      {idx === 0 && displayRows.length > 0 ? (
                        <span className={styles.walkinHint}>Tamu Tambahan / Walk-in</span>
                      ) : null}
                    </td>
                    {scope === "all" ? <td className={styles.colStatus}>—</td> : null}
                    {showUcapan ? <td className={styles.colUcapan} /> : null}
                    {showCheckin ? (
                      <td className={styles.colCheckin}>
                        <span className={styles.checkBoxPrint} aria-hidden="true" />
                      </td>
                    ) : null}
                    {showPax ? (
                      <td className={styles.colPax}>
                        <span className={styles.paxBlank}>___</span>
                      </td>
                    ) : null}
                    {showSignature ? <td className={styles.colSign} /> : null}
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Footer Pengesahan Meja Penerima Tamu */}
          <footer className={styles.sheetFooter}>
            <div className={styles.footerNote}>
              <p>
                Petunjuk Meja Tamu: Beri tanda centang (✓) pada kolom <strong>Check-in</strong>{" "}
                saat tamu tiba dan catat jumlah pendamping pada kolom <strong>Jml</strong> bila
                diperlukan.
              </p>
              <p className={styles.footerMeta}>
                Tautan Undangan: /u/{undangan.slug}
                {printedAtLabel ? ` · Dicetak ${printedAtLabel}` : ""}
              </p>
            </div>
            <div className={styles.signatureBlock}>
              <span className={styles.signatureRole}>Petugas Meja Penerima Tamu</span>
              <div className={styles.signatureLine} />
              <span className={styles.signatureCaption}>( Nama &amp; Tanda Tangan )</span>
            </div>
          </footer>
        </article>
      </main>
    </div>
  );
}
