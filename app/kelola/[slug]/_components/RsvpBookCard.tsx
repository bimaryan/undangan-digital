"use client";

import React from "react";
import Link from "next/link";
import {
  IconCheck,
  IconMessageSquare,
  IconPrinter,
  IconRefresh,
  IconTrash,
  IconXCircle,
} from "@/components/icons";
import type { RsvpItem } from "./types";
import { getPageNumbers } from "./GuestListCard";
import styles from "../kelola.module.css";

const PAGE_SIZE = 10;

type RsvpBookCardProps = {
  rsvpList: RsvpItem[];
  printHref: string;
  onRefresh: () => void;
  onDeleteRsvp: (id: number) => void;
};

export function RsvpBookCard({
  rsvpList,
  printHref,
  onRefresh,
  onDeleteRsvp,
}: RsvpBookCardProps) {
  const [currentPage, setCurrentPage] = React.useState(1);

  const totalPages = Math.max(1, Math.ceil(rsvpList.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const pagedRsvp = rsvpList.slice(pageStart, pageStart + PAGE_SIZE);

  return (
    <article className={styles.card}>
      <div className={styles.cardContent}>
        <div className={styles.cardHeader}>
          <div className={styles.cardHeaderLeft}>
            <span className={styles.cardIconBox}>
              <IconMessageSquare size={16} />
            </span>
            <div className={styles.cardHeaderText}>
              <h2 className={styles.cardTitle}>Buku Tamu &amp; Do&apos;a Restu</h2>
              <p className={styles.cardDesc}>
                Daftar seluruh tamu yang telah mengirimkan ucapan dan konfirmasi kehadiran.
              </p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Link
              href={printHref}
              className={`${styles.btnPrimary} ${styles.btnSmall}`}
              style={{ textDecoration: "none" }}
            >
              <IconPrinter size={13} />
              <span>Cetak Buku Tamu</span>
            </Link>
            <button
              type="button"
              onClick={onRefresh}
              className={`${styles.btnSecondary} ${styles.btnSmall}`}
            >
              <IconRefresh size={13} />
              <span>Segarkan Data</span>
            </button>
          </div>
        </div>

        {rsvpList.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <IconMessageSquare size={20} />
            </div>
            <p className={styles.emptyTitle}>
              Belum ada konfirmasi kehadiran atau do&apos;a yang masuk.
            </p>
            <p className={styles.emptyDesc}>
              Ucapan yang dikirimkan tamu dari halaman undangan akan otomatis tercatat di sini.
            </p>
          </div>
        ) : (
          <div className={styles.rsvpGrid}>
            {pagedRsvp.map((r) => (
              <div key={r.id} className={styles.rsvpCard}>
                <div className={styles.rsvpCardHead}>
                  <div className={styles.cardHeaderText}>
                    <div className={styles.guestTitleLine}>
                      <strong className={styles.rsvpAuthor}>{r.nama}</strong>
                      {r.hadir ? (
                        <span className={`${styles.badge} ${styles.badgeHadir}`}>
                          <IconCheck size={11} />
                          <span>Hadir</span>
                        </span>
                      ) : (
                        <span className={`${styles.badge} ${styles.badgeAbsen}`}>
                          <IconXCircle size={11} />
                          <span>Berhalangan</span>
                        </span>
                      )}
                    </div>
                    <p className={styles.rsvpDate}>
                      {new Date(r.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteRsvp(r.id)}
                    className={`${styles.btnIconSquare} ${styles.btnIconDanger}`}
                    title="Hapus pesan ucapan ini"
                    aria-label={`Hapus ucapan ${r.nama}`}
                  >
                    <IconTrash size={13} />
                  </button>
                </div>

                {r.ucapan ? <div className={styles.rsvpQuoteBox}>&ldquo;{r.ucapan}&rdquo;</div> : null}
              </div>
            ))}
          </div>
        )}

        {rsvpList.length > 0 && totalPages > 1 ? (
          <nav className={styles.pagination} aria-label="Navigasi halaman buku tamu">
            <span className={styles.paginationInfo}>
              Menampilkan {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, rsvpList.length)} dari{" "}
              {rsvpList.length} ucapan
            </span>
            <div className={styles.paginationControls}>
              <button
                type="button"
                onClick={() => setCurrentPage(safePage - 1)}
                disabled={safePage <= 1}
                className={styles.paginationBtn}
                aria-label="Halaman sebelumnya"
              >
                ‹ Sebelumnya
              </button>
              {getPageNumbers(safePage, totalPages).map((p, i) =>
                p === "ellipsis" ? (
                  <span key={`ellipsis-${i}`} className={styles.paginationEllipsis}>
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setCurrentPage(p)}
                    className={`${styles.paginationBtn} ${
                      p === safePage ? styles.paginationBtnActive : ""
                    }`}
                    aria-label={`Halaman ${p}`}
                    aria-current={p === safePage ? "page" : undefined}
                  >
                    {p}
                  </button>
                ),
              )}
              <button
                type="button"
                onClick={() => setCurrentPage(safePage + 1)}
                disabled={safePage >= totalPages}
                className={styles.paginationBtn}
                aria-label="Halaman berikutnya"
              >
                Berikutnya ›
              </button>
            </div>
          </nav>
        ) : null}
      </div>
    </article>
  );
}
