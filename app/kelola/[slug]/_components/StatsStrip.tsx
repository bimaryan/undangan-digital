"use client";

import React from "react";
import { IconCheckCircle, IconUsers, IconWhatsApp, IconXCircle } from "@/components/icons";
import styles from "../kelola.module.css";

type StatsStripProps = {
  totalTamu: number;
  sudahDikirimCount: number;
  belumDikirimCount: number;
  konfirmasiHadirCount: number;
  konfirmasiBerhalanganCount: number;
  belumKonfirmasiCount: number;
};

export function StatsStrip({
  totalTamu,
  sudahDikirimCount,
  belumDikirimCount,
  konfirmasiHadirCount,
  konfirmasiBerhalanganCount,
  belumKonfirmasiCount,
}: StatsStripProps) {
  return (
    <div className={styles.statsGrid}>
      <div className={styles.statCard}>
        <div className={`${styles.statAccentBar} ${styles.statBarNavy}`} />
        <div className={styles.statTop}>
          <span className={styles.statLabel}>Total Tamu</span>
          <span className={`${styles.statIcon} ${styles.statIconNavy}`}>
            <IconUsers size={14} />
          </span>
        </div>
        <div className={styles.statValue}>{totalTamu}</div>
        <p className={styles.statNote}>Nama terdaftar dalam sistem</p>
      </div>

      <div className={styles.statCard}>
        <div className={`${styles.statAccentBar} ${styles.statBarSlate}`} />
        <div className={styles.statTop}>
          <span className={styles.statLabel}>Terkirim WA</span>
          <span className={`${styles.statIcon} ${styles.statIconSlate}`}>
            <IconWhatsApp size={14} />
          </span>
        </div>
        <div className={`${styles.statValue} ${styles.statValueSlate}`}>{sudahDikirimCount}</div>
        <p className={styles.statNote}>{belumDikirimCount} belum dibagikan</p>
      </div>

      <div className={styles.statCard}>
        <div className={`${styles.statAccentBar} ${styles.statBarSage}`} />
        <div className={styles.statTop}>
          <span className={styles.statLabel}>Konfirmasi Hadir</span>
          <span className={`${styles.statIcon} ${styles.statIconSage}`}>
            <IconCheckCircle size={14} />
          </span>
        </div>
        <div className={`${styles.statValue} ${styles.statValueSage}`}>{konfirmasiHadirCount}</div>
        <p className={styles.statNote}>Siap menghadiri acara</p>
      </div>

      <div className={styles.statCard}>
        <div className={`${styles.statAccentBar} ${styles.statBarRose}`} />
        <div className={styles.statTop}>
          <span className={styles.statLabel}>Berhalangan</span>
          <span className={`${styles.statIcon} ${styles.statIconRose}`}>
            <IconXCircle size={14} />
          </span>
        </div>
        <div className={`${styles.statValue} ${styles.statValueRose}`}>{konfirmasiBerhalanganCount}</div>
        <p className={styles.statNote}>{belumKonfirmasiCount} menunggu respon</p>
      </div>
    </div>
  );
}
