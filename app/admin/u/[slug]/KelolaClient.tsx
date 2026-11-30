"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  IconExternalLink,
  IconMessageSquare,
  IconRefresh,
  IconShieldLock,
  IconSparkles,
  IconUsers,
} from "@/components/icons";
import { buildGuestWaMessage, getGuestLink } from "@/lib/whatsapp";
import { AddGuestCard } from "./_components/AddGuestCard";
import { EditGuestModal } from "./_components/EditGuestModal";
import { GuestListCard } from "./_components/GuestListCard";
import { RsvpBookCard } from "./_components/RsvpBookCard";
import { StatsStrip } from "./_components/StatsStrip";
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
      router.replace(`/admin/u/${params.slug}/akses`);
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
        setNamaTamuBaru("");
        await muat();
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
      }
    } catch {}
  };

  const hapus = async (id: number, nama: string) => {
    if (!confirm(`Hapus tamu "${nama}" dari daftar undangan?`)) return;
    await fetch(`/api/admin/u/${params.slug}?tamuId=${id}`, { method: "DELETE" });
    muat();
  };

  const hapusRsvp = async (id: number) => {
    if (!confirm("Hapus pesan ucapan/konfirmasi kehadiran ini?")) return;
    await fetch(`/api/admin/u/${params.slug}?rsvpId=${id}`, { method: "DELETE" });
    muat();
  };

  const buildGuestLink = (tamuNama: string, tamuId?: number) =>
    getGuestLink(getOrigin(), params.slug, tamuNama, tamuId);

  const handleKirimWa = (t: TamuItem) => {
    markAsSent(t.id);
    const msg = buildGuestWaMessage(getOrigin(), undangan, params.slug, t.nama, t.id);
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleSalinPesanWa = (t: TamuItem) => {
    const msg = buildGuestWaMessage(getOrigin(), undangan, params.slug, t.nama, t.id);
    navigator.clipboard.writeText(msg);
    setCopiedKey(`wa-${t.id}`);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleSalinLink = (t: TamuItem) => {
    navigator.clipboard.writeText(buildGuestLink(t.nama, t.id));
    setCopiedKey(`link-${t.id}`);
    setTimeout(() => setCopiedKey(null), 2500);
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

  const totalTamu = tamu.length;
  const sudahDikirimCount = Object.keys(sentMap).filter((id) => sentMap[Number(id)]).length;
  const belumDikirimCount = Math.max(0, totalTamu - sudahDikirimCount);
  const konfirmasiHadirCount = tamu.filter((t) => t.hadir === true).length;
  const konfirmasiBerhalanganCount = tamu.filter((t) => t.hadir === false).length;
  const belumKonfirmasiCount = tamu.filter((t) => t.hadir !== true && t.hadir !== false).length;

  if (loading) {
    return (
      <main className={styles.statePage}>
        <div className={styles.stateCard}>
          <div className={styles.spinner} />
          <h2 className={styles.stateTitle}>Memuat Panel Tuan Rumah</h2>
          <p className={styles.stateDesc}>Menyiapkan daftar tamu &amp; konfirmasi kehadiran...</p>
        </div>
      </main>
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
            <span className={styles.statePathCode}>/admin/u/{params.slug}/akses</span>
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
    <main className={styles.page}>
      <div className={styles.shell}>
        {/* SIDEBAR */}
        <aside className={styles.sidebar} aria-label="Navigasi panel tuan rumah">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/flora-tl.png" alt="" aria-hidden="true" className={styles.sidebarFloraTop} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/flora-br.png" alt="" aria-hidden="true" className={styles.sidebarFloraBottom} />

          <a href={`/u/${undangan.slug}`} target="_blank" rel="noopener noreferrer" className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">
              I
            </span>
            <span>
              <strong className={styles.brandName}>InovaInvite</strong>
              <span className={styles.brandRole}>Panel tuan rumah</span>
            </span>
          </a>

          <div className={styles.eventMiniCard}>
            <p className={styles.eventMiniEyebrow}>Acara Aktif</p>
            <p className={styles.eventMiniName}>{undangan.nama_anak}</p>
            <p className={styles.eventMiniParents}>{undangan.nama_orang_tua}</p>
          </div>

          <p className={styles.navHeading}>Menu Utama</p>
          <nav className={styles.sideNav}>
            <a href="#ringkasan" className={styles.navItem}>
              <IconSparkles />
              <span>Ringkasan</span>
            </a>
            <button
              type="button"
              onClick={() => setActiveTab("tamu")}
              className={`${styles.navItem} ${activeTab === "tamu" ? styles.navItemActive : ""}`}
            >
              <IconUsers size={15} />
              <span>Daftar Tamu</span>
              <span className={styles.navCount}>{tamu.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("rsvp")}
              className={`${styles.navItem} ${activeTab === "rsvp" ? styles.navItemActive : ""}`}
            >
              <IconMessageSquare />
              <span>Buku Ucapan</span>
              <span className={styles.navCount}>{rsvpList.length}</span>
            </button>
          </nav>

          <div className={styles.sidebarFooter}>
            <button type="button" onClick={muat} className={styles.sidebarGhostBtn}>
              <IconRefresh />
              <span>Segarkan Data</span>
            </button>
            <a
              href={`/u/${undangan.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.sidebarPrimaryLink}
            >
              <span>Lihat Undangan</span>
              <IconExternalLink />
            </a>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div className={styles.content}>
          <header className={styles.heroHeader}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/flora-tr.png" alt="" aria-hidden="true" className={styles.heroFloraTr} />

            <div className={styles.heroInfo}>
              <div className={styles.heroMeta}>
                <span className={styles.eyebrow}>Panel Tuan Rumah</span>
                <span className={styles.accessPill}>
                  <span>Akses:</span>
                  <strong>Tuan Rumah</strong>
                </span>
              </div>

              <h1 className={styles.heroTitle}>
                Pengelolaan{" "}
                <span className={styles.floralWord}>
                  Tamu
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/petal-lilac.png"
                    alt=""
                    aria-hidden="true"
                    className={styles.wordPetalTopRight}
                  />
                </span>{" "}
                Undangan
              </h1>

              <p className={styles.heroSub}>
                <span>Syukuran</span>
                <strong style={{ color: "#131b2e" }}>{undangan.nama_anak}</strong>
                <span className={styles.heroSubDot}>•</span>
                <span>{undangan.nama_orang_tua}</span>
              </p>
            </div>

            <div className={styles.heroActions}>
              <a
                href={`/u/${undangan.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.btnPrimary}
              >
                <span>Lihat Undangan</span>
                <IconExternalLink />
              </a>
              <button
                type="button"
                onClick={keluar}
                disabled={loggingOut}
                className={styles.btnSecondary}
              >
                {loggingOut ? "Keluar..." : "Keluar"}
              </button>
            </div>
          </header>

          <nav aria-label="Navigasi panel tuan rumah" className={styles.mobileNav}>
            <a href="#ringkasan" className={styles.mobileNavChip}>
              Ringkasan
            </a>
            <button
              type="button"
              onClick={() => setActiveTab("tamu")}
              className={`${styles.mobileNavChip} ${
                activeTab === "tamu" ? styles.mobileNavChipActive : ""
              }`}
            >
              Daftar Tamu ({tamu.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("rsvp")}
              className={`${styles.mobileNavChip} ${
                activeTab === "rsvp" ? styles.mobileNavChipActive : ""
              }`}
            >
              Buku Ucapan ({rsvpList.length})
            </button>
            <button type="button" onClick={muat} className={styles.mobileNavChip}>
              Segarkan
            </button>
          </nav>

          <StatsStrip
            totalTamu={totalTamu}
            sudahDikirimCount={sudahDikirimCount}
            belumDikirimCount={belumDikirimCount}
            konfirmasiHadirCount={konfirmasiHadirCount}
            konfirmasiBerhalanganCount={konfirmasiBerhalanganCount}
            belumKonfirmasiCount={belumKonfirmasiCount}
          />

          <div className={styles.tabBar} role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "tamu"}
              onClick={() => setActiveTab("tamu")}
              className={`${styles.tabBtn} ${activeTab === "tamu" ? styles.tabBtnActive : ""}`}
            >
              <IconUsers size={15} />
              <span>Daftar Tamu &amp; Undangan</span>
              <span className={styles.tabBadge}>{tamu.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "rsvp"}
              onClick={() => setActiveTab("rsvp")}
              className={`${styles.tabBtn} ${activeTab === "rsvp" ? styles.tabBtnActive : ""}`}
            >
              <IconMessageSquare />
              <span>Do&apos;a Restu &amp; Buku Tamu</span>
              <span className={styles.tabBadge}>{rsvpList.length}</span>
            </button>
          </div>

          {activeTab === "tamu" ? (
            <div id="daftar-tamu" className={styles.stackSection}>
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
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/flora-tr.png" alt="" aria-hidden="true" className={styles.guideFloraTr} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/flora-bl.png" alt="" aria-hidden="true" className={styles.guideFloraBl} />

                <div className={styles.guideInner}>
                  <h3 className={styles.guideTitle}>
                    <IconSparkles size={16} />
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
            <RsvpBookCard rsvpList={rsvpList} onRefresh={muat} onDeleteRsvp={hapusRsvp} />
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
      </div>
    </main>
  );
}

export default function KelolaPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.statePage}>
          <div className={styles.stateCard}>
            <div className={styles.spinner} />
            <p className={styles.stateDesc}>Memuat Panel Tuan Rumah...</p>
          </div>
        </div>
      }
    >
      <KelolaContent />
    </Suspense>
  );
}
