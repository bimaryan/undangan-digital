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
    <div id="ringkasan" className={styles.statsGrid}>
      <div className={styles.statCard}>
        <div className={`${styles.statAccentBar} ${styles.statBarNavy}`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/petal-white.png" alt="" aria-hidden="true" className={styles.statPetalCorner} />
        <div className={styles.statTop}>
          <span className={styles.statLabel}>Total Tamu</span>
          <span className={`${styles.statIcon} ${styles.statIconNavy}`}>
            <IconUsers size={15} />
          </span>
        </div>
        <div className={styles.statValue}>{totalTamu}</div>
        <p className={styles.statNote}>Nama terdaftar dalam sistem</p>
      </div>

      <div className={styles.statCard}>
        <div className={`${styles.statAccentBar} ${styles.statBarSlate}`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/petal-blue.png" alt="" aria-hidden="true" className={styles.statPetalCorner} />
        <div className={styles.statTop}>
          <span className={styles.statLabel}>Terkirim WA</span>
          <span className={`${styles.statIcon} ${styles.statIconSlate}`}>
            <IconWhatsApp size={15} />
          </span>
        </div>
        <div className={`${styles.statValue} ${styles.statValueSlate}`}>{sudahDikirimCount}</div>
        <p className={styles.statNote}>{belumDikirimCount} belum dibagikan</p>
      </div>

      <div className={styles.statCard}>
        <div className={`${styles.statAccentBar} ${styles.statBarSage}`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/petal-white.png" alt="" aria-hidden="true" className={styles.statPetalCorner} />
        <div className={styles.statTop}>
          <span className={styles.statLabel}>Konfirmasi Hadir</span>
          <span className={`${styles.statIcon} ${styles.statIconSage}`}>
            <IconCheckCircle size={15} />
          </span>
        </div>
        <div className={`${styles.statValue} ${styles.statValueSage}`}>{konfirmasiHadirCount}</div>
        <p className={styles.statNote}>Siap menghadiri acara</p>
      </div>

      <div className={styles.statCard}>
        <div className={`${styles.statAccentBar} ${styles.statBarRose}`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/petal-lilac.png" alt="" aria-hidden="true" className={styles.statPetalCorner} />
        <div className={styles.statTop}>
          <span className={styles.statLabel}>Berhalangan</span>
          <span className={`${styles.statIcon} ${styles.statIconRose}`}>
            <IconXCircle size={15} />
          </span>
        </div>
        <div className={`${styles.statValue} ${styles.statValueRose}`}>{konfirmasiBerhalanganCount}</div>
        <p className={styles.statNote}>{belumKonfirmasiCount} menunggu respon</p>
      </div>
    </div>
  );
}
