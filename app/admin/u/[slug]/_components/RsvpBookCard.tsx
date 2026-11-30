"use client";

import React from "react";
import { IconCheck, IconMessageSquare, IconRefresh, IconTrash, IconXCircle } from "@/components/icons";
import type { RsvpItem } from "./types";
import styles from "../kelola.module.css";

type RsvpBookCardProps = {
  rsvpList: RsvpItem[];
  onRefresh: () => void;
  onDeleteRsvp: (id: number) => void;
};

export function RsvpBookCard({ rsvpList, onRefresh, onDeleteRsvp }: RsvpBookCardProps) {
  return (
    <article id="buku-ucapan" className={styles.card}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/flora-tl.png" alt="" aria-hidden="true" className={styles.cardFloraTl} />

      <div className={styles.cardContent}>
        <div className={styles.cardHeader}>
          <div>
            <h2 className={styles.cardTitle}>
              Buku Tamu &amp;{" "}
              <span className={styles.floralWord}>
                Do&apos;a Restu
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
              Daftar seluruh tamu yang telah mengirimkan ucapan dan konfirmasi kehadiran.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className={`${styles.btnSecondary} ${styles.btnSmall}`}
          >
            <IconRefresh size={13} />
            <span>Segarkan Data</span>
          </button>
        </div>

        {rsvpList.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <IconMessageSquare size={22} />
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
            {rsvpList.map((r) => (
              <div key={r.id} className={styles.rsvpCard}>
                <div className={styles.rsvpCardHead}>
                  <div>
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
                    <IconTrash size={14} />
                  </button>
                </div>

                {r.ucapan ? <div className={styles.rsvpQuoteBox}>&ldquo;{r.ucapan}&rdquo;</div> : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
