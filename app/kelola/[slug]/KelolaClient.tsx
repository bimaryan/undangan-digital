"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  IconExternalLink,
  IconPrinter,
  IconRefresh,
  IconShieldLock,
  IconSparkles,
} from "@/components/icons";
import { buildGuestWaMessage, getGuestLink } from "@/lib/whatsapp";
import { confirmDialog, toastError, toastSuccess } from "@/lib/swal";
import AdminLoading from "@/app/admin/_components/AdminLoading";
import AdminShell from "@/app/admin/_components/AdminShell";
import shellStyles from "@/app/admin/_components/AdminShell.module.css";
import { KelolaSidebar } from "./_components/KelolaSidebar";
import { AddGuestCard } from "./_components/AddGuestCard";
import { EditGuestModal } from "./_components/EditGuestModal";
import { GuestListCard } from "./_components/GuestListCard";
import { RsvpBookCard } from "./_components/RsvpBookCard";
import { StatsStrip } from "./_components/StatsStrip";
import { buildGuestbookEntries } from "./_components/guestbookRecap";
import type { GuestFilter, KelolaUndangan, RsvpItem, TamuItem } from "./_components/types";
import styles from "./kelola.module.css";

function KelolaContent() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();

  const [undangan, setUndangan] = useState<KelolaUndangan | null>(null);
  const [tamu, setTamu] = useState<TamuItem[]>([]);
  const [rsvpList, setRsvpList] = useState<RsvpItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const [namaTamuBaru, setNamaTamuBaru] = useState("");
  const [inputBanyakTamu, setInputBanyakTamu] = useState("");
  const [modeTambah, setModeTambah] = useState<"single" | "bulk">("single");
  const [prosesTambah, setProsesTambah] = useState(false);

  const [editingTamu, setEditingTamu] = useState<TamuItem | null>(null);
  const [editNama, setEditNama] = useState("");
  const [editHadir, setEditHadir] = useState<boolean | null>(null);
  const [editUcapan, setEditUcapan] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [filterKirim, setFilterKirim] = useState<GuestFilter>("all");
  const [activeTab, setActiveTab] = useState<"tamu" | "rsvp">("tamu");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [sentMap, setSentMap] = useState<Record<number, boolean>>({});

  const getOrigin = () => (typeof window !== "undefined" ? window.location.origin : "");

  const keluar = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace(`/kelola/${params.slug}/akses`);
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const persistSent = (updater: (prev: Record<number, boolean>) => Record<number, boolean>) => {
    setSentMap((prev) => {
      const updated = updater(prev);
      try {
        localStorage.setItem(`undangan_sent_${params.slug}`, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const toggleSent = (tamuId: number) =>
    persistSent((prev) => ({ ...prev, [tamuId]: !prev[tamuId] }));

  const markAsSent = (tamuId: number) =>
    persistSent((prev) => ({ ...prev, [tamuId]: true }));

  const muat = async () => {
    if (!params.slug) return;
    try {
      const res = await fetch(`/api/admin/u/${params.slug}`);
      if (!res.ok) {
        setError(
          "Sesi akses tidak valid atau halaman undangan tidak ditemukan. Buka kembali tautan akses dari admin."
        );
        return;
      }
      const data = await res.json();
      setUndangan(data.undangan);
      setTamu(data.tamu || []);
      setRsvpList(data.rsvp || []);
      setError("");
    } catch (err) {
      setError("Gagal terhubung ke server: " + String(err));
    }
  };

  useEffect(() => {
    let mounted = true;
    const muatAwal = async () => {
      if (!params.slug) return;
      try {
        const res = await fetch(`/api/admin/u/${params.slug}`);
        if (!mounted) return;
        if (!res.ok) {
          setError(
            "Sesi akses tidak valid atau halaman undangan tidak ditemukan. Buka kembali tautan akses dari admin."
          );
          setLoading(false);
          return;
        }
        const data = await res.json();
        if (!mounted) return;
        setUndangan(data.undangan);
        setTamu(data.tamu || []);
        setRsvpList(data.rsvp || []);
        setError("");
        setLoading(false);
        try {
          const saved = localStorage.getItem(`undangan_sent_${params.slug}`);
          if (saved) setSentMap(JSON.parse(saved));
        } catch {}
      } catch (err) {
        if (!mounted) return;
        setError("Gagal terhubung ke server: " + String(err));
        setLoading(false);
      }
    };
    muatAwal();
    return () => {
      mounted = false;
    };
  }, [params.slug]);

  const tambahSatu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaTamuBaru.trim() || !params.slug) return;
    setProsesTambah(true);
    try {
      const res = await fetch(`/api/admin/u/${params.slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama: namaTamuBaru.trim() }),
      });
      if (res.ok) {
        const addedName = namaTamuBaru.trim();
        setNamaTamuBaru("");
        await muat();
        void toastSuccess("Tamu ditambahkan", `"${addedName}" berhasil ditambahkan ke daftar tamu.`);
      } else {
        void toastError("Gagal menambahkan tamu");
      }
    } finally {
      setProsesTambah(false);
    }
  };

  const tambahBanyak = async () => {
    if (!inputBanyakTamu.trim() || !params.slug) return;
    const baris = inputBanyakTamu
      .split("\n")
      .map((b) => b.trim())
      .filter((b) => b.length > 0);
    if (baris.length === 0) return;

    setProsesTambah(true);
    try {
      const res = await fetch(`/api/admin/u/${params.slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ daftar_nama: baris }),
      });
      if (res.ok) {
        setInputBanyakTamu("");
        setModeTambah("single");
        await muat();
        void toastSuccess("Tamu ditambahkan", `${baris.length} tamu berhasil ditambahkan.`);
      } else {
        void toastError("Gagal menambahkan daftar tamu");
      }
    } finally {
      setProsesTambah(false);
    }
  };

  const simpanEditNama = async () => {
    if (!editingTamu || !editNama.trim() || !params.slug) return;
    try {
      const res = await fetch(`/api/admin/u/${params.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tamuId: editingTamu.id,
          nama: editNama.trim(),
          hadir: editHadir,
          ucapan: editUcapan.trim(),
        }),
      });
      if (res.ok) {
        setEditingTamu(null);
        await muat();
        void toastSuccess("Data tamu diperbarui");
      } else {
        void toastError("Gagal memperbarui data tamu");
      }
    } catch {
      void toastError("Gagal terhubung ke server");
    }
  };

  const hapus = async (id: number, nama: string) => {
    const ok = await confirmDialog({
      title: `Hapus tamu "${nama}"?`,
      text: "Tamu ini akan dihapus dari daftar undangan.",
      confirmText: "Ya, Hapus",
      danger: true,
    });
    if (!ok) return;
    const res = await fetch(`/api/admin/u/${params.slug}?tamuId=${id}`, { method: "DELETE" });
    if (res.ok) {
      void toastSuccess("Tamu dihapus", `"${nama}" telah dihapus dari daftar.`);
    } else {
      void toastError("Gagal menghapus tamu");
    }
    await muat();
  };

  const hapusRsvp = async (id: number) => {
    const ok = await confirmDialog({
      title: "Hapus pesan ucapan ini?",
      text: "Ucapan atau konfirmasi kehadiran akan dihapus dari buku tamu.",
      confirmText: "Ya, Hapus",
      danger: true,
    });
    if (!ok) return;
    const res = await fetch(`/api/admin/u/${params.slug}?rsvpId=${id}`, { method: "DELETE" });
    if (res.ok) {
      void toastSuccess("Ucapan dihapus");
    } else {
      void toastError("Gagal menghapus ucapan");
    }
    await muat();
  };

  const buildGuestLink = (tamuNama: string, tamuId?: number, shortCode?: string | null) =>
    getGuestLink(getOrigin(), params.slug, tamuNama, tamuId, shortCode);

  const handleKirimWa = (t: TamuItem) => {
    markAsSent(t.id);
    const msg = buildGuestWaMessage(getOrigin(), undangan, params.slug, t.nama, t.id, t.short_code);
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleSalinPesanWa = (t: TamuItem) => {
    const msg = buildGuestWaMessage(getOrigin(), undangan, params.slug, t.nama, t.id, t.short_code);
    navigator.clipboard.writeText(msg);
    setCopiedKey(`wa-${t.id}`);
    setTimeout(() => setCopiedKey(null), 2500);
    void toastSuccess("Pesan WhatsApp disalin", `Siap dikirim ke ${t.nama}.`);
  };

  const handleSalinLink = (t: TamuItem) => {
    navigator.clipboard.writeText(buildGuestLink(t.nama, t.id, t.short_code));
    setCopiedKey(`link-${t.id}`);
    setTimeout(() => setCopiedKey(null), 2500);
    void toastSuccess("Tautan undangan disalin", `Tautan khusus untuk ${t.nama} tersalin.`);
  };

  const filteredTamu = useMemo(() => {
    return tamu.filter((t) => {
      const cocokNama = t.nama.toLowerCase().includes(searchQuery.toLowerCase());
      const isSent = !!sentMap[t.id];
      if (filterKirim === "sent") return cocokNama && isSent;
      if (filterKirim === "unsent") return cocokNama && !isSent;
      if (filterKirim === "hadir") return cocokNama && t.hadir === true;
      if (filterKirim === "berhalangan") return cocokNama && t.hadir === false;
      if (filterKirim === "unconfirmed") return cocokNama && t.hadir !== true && t.hadir !== false;
      return cocokNama;
    });
  }, [tamu, searchQuery, filterKirim, sentMap]);

  const guestbookRecap = useMemo(
    () => buildGuestbookEntries(tamu, rsvpList),
    [tamu, rsvpList]
  );

  const totalTamu = tamu.length;
  const sudahDikirimCount = Object.keys(sentMap).filter((id) => sentMap[Number(id)]).length;
  const belumDikirimCount = Math.max(0, totalTamu - sudahDikirimCount);
  const konfirmasiHadirCount = tamu.filter((t) => t.hadir === true).length;
  const konfirmasiBerhalanganCount = tamu.filter((t) => t.hadir === false).length;
  const belumKonfirmasiCount = tamu.filter((t) => t.hadir !== true && t.hadir !== false).length;

  if (loading) {
    return (
      <AdminLoading
        eyebrow="Panel Tuan Rumah"
        title="Memuat Panel Tuan Rumah..."
        subtitle="Menyiapkan daftar tamu & konfirmasi kehadiran."
      />
    );
  }

  if (error || !undangan) {
    return (
      <main className={styles.statePage}>
        <div className={styles.stateCard}>
          <div className={styles.stateLockIcon}>
            <IconShieldLock />
          </div>
          <h2 className={styles.stateTitle}>Akses Tidak Diizinkan</h2>
          <p className={styles.stateDesc}>
            {error || "Sesi akses tidak valid. Silakan buka tautan akses dari admin."}
          </p>
          <div className={styles.statePathBox}>
            <span className={styles.statePathLabel}>Halaman akses tuan rumah:</span>
            <span className={styles.statePathCode}>/kelola/{params.slug}/akses</span>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className={styles.btnPrimary}
            style={{ width: "100%", marginTop: 20 }}
          >
            Muat Ulang Halaman
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className={styles.page}>
      <AdminShell
        mode="host"
        brandHref={`/kelola/${encodeURIComponent(undangan.slug)}`}
        brandSubtitle="PANEL TUAN RUMAH"
        userLabel={undangan.nama_orang_tua || undangan.nama_anak}
        userRole="TUAN RUMAH"
        publicUrl={`/u/${undangan.slug}`}
        eyebrow={`Panel Tuan Rumah · ${activeTab === "tamu" ? "Daftar Tamu" : "Buku Ucapan"}`}
        title={`Pengelolaan Tamu · ${undangan.nama_anak}`}
        subtitle={`${undangan.nama_orang_tua} · /u/${undangan.slug}`}
        status={
          <span className={`${shellStyles.pill} ${shellStyles.pillSuccess}`}>
            Akses Tuan Rumah
          </span>
        }
        actions={
          <>
            <Link
              href={`/kelola/${encodeURIComponent(undangan.slug)}/cetak-buku-tamu`}
              className={shellStyles.btn}
            >
              <IconPrinter size={14} />
              <span>Cetak Buku Tamu</span>
            </Link>
            <button type="button" onClick={muat} className={shellStyles.btn}>
              <IconRefresh size={14} />
              <span>Segarkan Data</span>
            </button>
            <a
              href={`/u/${undangan.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
            >
              <IconExternalLink size={14} />
              <span>Lihat Undangan</span>
            </a>
          </>
        }
        sidebar={
          <KelolaSidebar
            slug={undangan.slug}
            namaAnak={undangan.nama_anak}
            namaOrangTua={undangan.nama_orang_tua}
            tamuCount={tamu.length}
            rsvpCount={rsvpList.length}
            hadirRecapCount={guestbookRecap.totalKonfirmasiHadir}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
          />
        }
        onLogout={keluar}
        loggingOut={loggingOut}
      >
        <div className={styles.container}>
          <StatsStrip
            totalTamu={totalTamu}
            sudahDikirimCount={sudahDikirimCount}
            belumDikirimCount={belumDikirimCount}
            konfirmasiHadirCount={konfirmasiHadirCount}
            konfirmasiBerhalanganCount={konfirmasiBerhalanganCount}
            belumKonfirmasiCount={belumKonfirmasiCount}
          />

          {activeTab === "tamu" ? (
            <div className={styles.stackSection}>
              <AddGuestCard
                modeTambah={modeTambah}
                namaTamuBaru={namaTamuBaru}
                inputBanyakTamu={inputBanyakTamu}
                prosesTambah={prosesTambah}
                onChangeMode={setModeTambah}
                onChangeNama={setNamaTamuBaru}
                onChangeBanyak={setInputBanyakTamu}
                onSubmitSingle={tambahSatu}
                onSubmitBulk={tambahBanyak}
              />

              <GuestListCard
                totalTamu={tamu.length}
                filteredTamu={filteredTamu}
                konfirmasiHadirCount={konfirmasiHadirCount}
                konfirmasiBerhalanganCount={konfirmasiBerhalanganCount}
                belumKonfirmasiCount={belumKonfirmasiCount}
                belumDikirimCount={belumDikirimCount}
                filterKirim={filterKirim}
                searchQuery={searchQuery}
                sentMap={sentMap}
                copiedKey={copiedKey}
                buildGuestLink={buildGuestLink}
                onChangeFilter={setFilterKirim}
                onChangeSearch={setSearchQuery}
                onKirimWa={handleKirimWa}
                onSalinPesanWa={handleSalinPesanWa}
                onSalinLink={handleSalinLink}
                onToggleSent={toggleSent}
                onEditTamu={(t) => {
                  setEditingTamu(t);
                  setEditNama(t.nama);
                  setEditHadir(t.hadir ?? null);
                  setEditUcapan(t.ucapan || "");
                }}
                onDeleteTamu={hapus}
              />

              <article className={styles.guideCard}>
                <div className={styles.guideInner}>
                  <h3 className={styles.guideTitle}>
                    <IconSparkles size={15} />
                    <span>
                      Panduan Membagikan <em>Undangan Digital</em>
                    </span>
                  </h3>
                  <ul className={styles.guideList}>
                    <li>
                      Klik tombol <strong>Kirim WA</strong> untuk membuka WhatsApp dengan pesan undangan yang sudah tertata rapi beserta nama tamu.
                    </li>
                    <li>
                      Nama tamu otomatis tertera di amplop sampul depan dan formulir konfirmasi kehadiran.
                    </li>
                    <li>
                      Saat tamu mengisi konfirmasi kehadiran dan do&apos;a di website, statusnya{" "}
                      <strong>langsung diperbarui otomatis</strong> di baris nama tamu di atas.
                    </li>
                  </ul>
                </div>
              </article>
            </div>
          ) : null}

          {activeTab === "rsvp" ? (
            <RsvpBookCard
              rsvpList={rsvpList}
              printHref={`/kelola/${encodeURIComponent(undangan.slug)}/cetak-buku-tamu`}
              onRefresh={muat}
              onDeleteRsvp={hapusRsvp}
            />
          ) : null}

          {editingTamu ? (
            <EditGuestModal
              editNama={editNama}
              editHadir={editHadir}
              editUcapan={editUcapan}
              onChangeNama={setEditNama}
              onChangeHadir={setEditHadir}
              onChangeUcapan={setEditUcapan}
              onClose={() => setEditingTamu(null)}
              onSave={simpanEditNama}
            />
          ) : null}
        </div>
      </AdminShell>
    </div>
  );
}

export default function KelolaPage() {
  return (
    <Suspense
      fallback={
        <AdminLoading
          eyebrow="Panel Tuan Rumah"
          title="Memuat Panel Tuan Rumah..."
          subtitle="Menyiapkan daftar tamu & konfirmasi kehadiran."
        />
      }
    >
      <KelolaContent />
    </Suspense>
  );
}
