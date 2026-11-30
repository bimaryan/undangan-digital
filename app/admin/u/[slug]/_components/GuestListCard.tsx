"use client";

import React from "react";
import {
  IconCheck,
  IconCheckCircle,
  IconClock,
  IconCopy,
  IconEdit,
  IconExternalLink,
  IconLink,
  IconMessageSquare,
  IconSearch,
  IconTrash,
  IconUsers,
  IconWhatsApp,
  IconXCircle,
} from "@/components/icons";
import type { GuestFilter, TamuItem } from "./types";
import styles from "../kelola.module.css";

type GuestListCardProps = {
  totalTamu: number;
  filteredTamu: TamuItem[];
  konfirmasiHadirCount: number;
  konfirmasiBerhalanganCount: number;
  belumKonfirmasiCount: number;
  belumDikirimCount: number;
  filterKirim: GuestFilter;
  searchQuery: string;
  sentMap: Record<number, boolean>;
  copiedKey: string | null;
  buildGuestLink: (nama: string, id?: number) => string;
  onChangeFilter: (filter: GuestFilter) => void;
  onChangeSearch: (query: string) => void;
  onKirimWa: (tamu: TamuItem) => void;
  onSalinPesanWa: (tamu: TamuItem) => void;
  onSalinLink: (tamu: TamuItem) => void;
  onToggleSent: (tamuId: number) => void;
  onEditTamu: (tamu: TamuItem) => void;
  onDeleteTamu: (id: number, nama: string) => void;
};

export function GuestListCard({
  totalTamu,
  filteredTamu,
  konfirmasiHadirCount,
  konfirmasiBerhalanganCount,
  belumKonfirmasiCount,
  belumDikirimCount,
  filterKirim,
  searchQuery,
  sentMap,
  copiedKey,
  buildGuestLink,
  onChangeFilter,
  onChangeSearch,
  onKirimWa,
  onSalinPesanWa,
  onSalinLink,
  onToggleSent,
  onEditTamu,
  onDeleteTamu,
}: GuestListCardProps) {
  return (
    <article className={styles.card}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/flora-br.png" alt="" aria-hidden="true" className={styles.cardFloraBr} />

      <div className={styles.cardContent}>
        <div className={styles.cardHeader}>
          <div>
            <h2 className={styles.cardTitle}>
              Daftar Nama{" "}
              <span className={styles.floralWord}>
                Tamu
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/petal-lilac.png"
                  alt=""
                  aria-hidden="true"
                  className={styles.wordPetalTopRight}
                />
              </span>
            </h2>
            <p className={styles.cardDesc}>
              Kirim tautan via WhatsApp, pantau konfirmasi kehadiran, dan baca do&apos;a tamu.
            </p>
          </div>

          <div className={styles.filterPills}>
            <button
              type="button"
              onClick={() => onChangeFilter("all")}
              className={`${styles.filterPill} ${
                filterKirim === "all" ? styles.filterPillActive : ""
              }`}
            >
              Semua ({totalTamu})
            </button>
            <button
              type="button"
              onClick={() => onChangeFilter("hadir")}
              className={`${styles.filterPill} ${
                filterKirim === "hadir" ? styles.filterPillSageActive : ""
              }`}
            >
              <IconCheckCircle size={13} />
              <span>Hadir ({konfirmasiHadirCount})</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeFilter("berhalangan")}
              className={`${styles.filterPill} ${
                filterKirim === "berhalangan" ? styles.filterPillRoseActive : ""
              }`}
            >
              <IconXCircle size={13} />
              <span>Berhalangan ({konfirmasiBerhalanganCount})</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeFilter("unconfirmed")}
              className={`${styles.filterPill} ${
                filterKirim === "unconfirmed" ? styles.filterPillActive : ""
              }`}
            >
              <IconClock size={12} />
              <span>Belum Konfirmasi ({belumKonfirmasiCount})</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeFilter("unsent")}
              className={`${styles.filterPill} ${
                filterKirim === "unsent" ? styles.filterPillActive : ""
              }`}
            >
              Belum Kirim WA ({belumDikirimCount})
            </button>
          </div>
        </div>

        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>
            <IconSearch size={15} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Cari nama tamu undangan..."
            aria-label="Cari nama tamu undangan"
            className={`${styles.input} ${styles.inputPill} ${styles.searchInput}`}
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onChangeSearch("")}
              className={styles.searchClear}
              aria-label="Hapus pencarian"
            >
              ✕
            </button>
          ) : null}
        </div>

        {filteredTamu.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <IconUsers size={22} />
            </div>
            <p className={styles.emptyTitle}>
              {searchQuery
                ? "Tidak ada nama tamu yang cocok dengan pencarian."
                : "Belum ada tamu undangan pada kategori ini."}
            </p>
            <p className={styles.emptyDesc}>
              Gunakan formulir di atas untuk menambahkan daftar tamu Anda.
            </p>
          </div>
        ) : (
          <div className={styles.guestList}>
            {filteredTamu.map((t, index) => {
              const guestLink = buildGuestLink(t.nama, t.id);
              const isSent = !!sentMap[t.id];
              const cardTone =
                t.hadir === true
                  ? styles.guestCardHadir
                  : t.hadir === false
                    ? styles.guestCardAbsen
                    : isSent
                      ? styles.guestCardSent
                      : "";

              return (
                <div key={t.id} className={`${styles.guestCard} ${cardTone}`}>
                  <div className={styles.guestRow}>
                    <div className={styles.guestInfo}>
                      <div className={styles.guestTitleLine}>
                        <span className={styles.guestIndex}>#{index + 1}</span>
                        <h3 className={styles.guestName}>{t.nama}</h3>

                        {t.hadir === true ? (
                          <span className={`${styles.badge} ${styles.badgeHadir}`}>
                            <IconCheckCircle size={12} />
                            <span>Hadir</span>
                          </span>
                        ) : null}

                        {t.hadir === false ? (
                          <span className={`${styles.badge} ${styles.badgeAbsen}`}>
                            <IconXCircle size={12} />
                            <span>Berhalangan</span>
                          </span>
                        ) : null}

                        {t.hadir === null || t.hadir === undefined ? (
                          <span className={`${styles.badge} ${styles.badgePending}`}>
                            <IconClock size={11} />
                            <span>Belum Konfirmasi</span>
                          </span>
                        ) : null}

                        {isSent ? (
                          <span className={`${styles.badge} ${styles.badgeSent}`}>
                            <IconCheck size={11} />
                            <span>Terkirim WA</span>
                          </span>
                        ) : (
                          <span className={styles.badgeUnsent}>Belum Kirim WA</span>
                        )}
                      </div>

                      <div className={styles.guestLinkRow}>
                        <IconLink size={13} />
                        <a
                          href={guestLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.guestLink}
                        >
                          {guestLink}
                        </a>
                      </div>

                      {t.ucapan ? (
                        <div className={styles.wishBox}>
                          <div className={styles.wishBoxHead}>
                            <span className={styles.wishBoxLabel}>
                              <IconMessageSquare size={12} />
                              <span>Do&apos;a &amp; Ucapan Tamu</span>
                            </span>
                            {t.rsvp_at ? (
                              <span className={styles.wishTime}>
                                {new Date(t.rsvp_at).toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            ) : null}
                          </div>
                          <p className={styles.wishQuote}>&ldquo;{t.ucapan}&rdquo;</p>
                        </div>
                      ) : null}
                    </div>

                    <div className={styles.guestActions}>
                      <button
                        type="button"
                        onClick={() => onKirimWa(t)}
                        className={styles.btnWa}
                        title="Kirim pesan langsung via WhatsApp"
                      >
                        <IconWhatsApp size={15} />
                        <span>Kirim WA</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSalinPesanWa(t)}
                        className={`${styles.btnActionPill} ${
                          copiedKey === `wa-${t.id}` ? styles.btnActionCopied : ""
                        }`}
                        title="Salin template teks undangan lengkap"
                      >
                        {copiedKey === `wa-${t.id}` ? <IconCheck size={13} /> : <IconCopy size={13} />}
                        <span>{copiedKey === `wa-${t.id}` ? "Tersalin" : "Salin Pesan"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSalinLink(t)}
                        className={`${styles.btnIconSquare} ${
                          copiedKey === `link-${t.id}` ? styles.btnActionCopied : ""
                        }`}
                        title="Salin tautan web undangan"
                        aria-label={`Salin tautan ${t.nama}`}
                      >
                        {copiedKey === `link-${t.id}` ? <IconCheck size={14} /> : <IconLink size={14} />}
                      </button>

                      <a
                        href={guestLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.btnIconSquare}
                        title="Buka tampilan undangan khusus tamu ini"
                        aria-label={`Buka undangan ${t.nama}`}
                      >
                        <IconExternalLink size={14} />
                      </a>

                      <button
                        type="button"
                        onClick={() => onToggleSent(t.id)}
                        className={`${styles.btnIconSquare} ${
                          isSent ? styles.btnIconSentActive : ""
                        }`}
                        title={isSent ? "Tandai belum dikirim" : "Tandai sudah terkirim"}
                        aria-label={`Tandai status kirim ${t.nama}`}
                      >
                        <IconCheck size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEditTamu(t)}
                        className={styles.btnIconSquare}
                        title="Edit nama tamu atau perbarui status kehadiran"
                        aria-label={`Edit ${t.nama}`}
                      >
                        <IconEdit size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteTamu(t.id, t.nama)}
                        className={`${styles.btnIconSquare} ${styles.btnIconDanger}`}
                        title="Hapus tamu ini"
                        aria-label={`Hapus ${t.nama}`}
                      >
                        <IconTrash size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
}
