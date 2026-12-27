"use client";

import Link from "next/link";
import { IconMessageSquare, IconPrinter, IconUsers } from "@/components/icons";
import s from "@/app/admin/_components/AdminShell.module.css";

type KelolaSidebarProps = {
  slug: string;
  namaAnak: string;
  namaOrangTua: string;
  tamuCount: number;
  rsvpCount: number;
  hadirRecapCount: number;
  activeTab: "tamu" | "rsvp";
  onSelectTab: (tab: "tamu" | "rsvp") => void;
};

export function KelolaSidebar({
  slug,
  namaAnak,
  namaOrangTua,
  tamuCount,
  rsvpCount,
  hadirRecapCount,
  activeTab,
  onSelectTab,
}: KelolaSidebarProps) {
  return (
    <>
      <div className={s.sidebarCard}>
        <p className={s.statLabel} style={{ margin: 0 }}>
          Acara Aktif
        </p>
        <p
          className={s.statValue}
          style={{ fontSize: 16, margin: "6px 0 3px", lineHeight: 1.3 }}
        >
          {namaAnak}
        </p>
        <p className={s.dropdownNote} style={{ padding: 0, fontSize: 11.5 }}>
          {namaOrangTua}
        </p>
      </div>

      <p className={s.groupLabel}>Menu Tuan Rumah</p>
      <nav aria-label="Navigasi panel tuan rumah">
        <ul className={s.navList}>
          <li>
            <button
              type="button"
              onClick={() => onSelectTab("tamu")}
              className={`${s.navItem} ${activeTab === "tamu" ? s.navItemActive : ""}`}
            >
              <span className={s.navIcon}>
                <IconUsers size={15} />
              </span>
              <span className={s.navLabel}>Daftar Tamu</span>
              <span className={s.navBadge}>{tamuCount}</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => onSelectTab("rsvp")}
              className={`${s.navItem} ${activeTab === "rsvp" ? s.navItemActive : ""}`}
            >
              <span className={s.navIcon}>
                <IconMessageSquare size={15} />
              </span>
              <span className={s.navLabel}>Buku Ucapan</span>
              <span className={s.navBadge}>{rsvpCount}</span>
            </button>
          </li>
        </ul>
      </nav>

      <p className={s.groupLabel} style={{ marginTop: 18 }}>
        Meja Penerima Tamu
      </p>
      <nav aria-label="Cetak rekapitulasi buku tamu">
        <ul className={s.navList}>
          <li>
            <Link
              href={`/kelola/${encodeURIComponent(slug)}/cetak-buku-tamu`}
              className={s.navItem}
            >
              <span className={s.navIcon}>
                <IconPrinter size={15} />
              </span>
              <span className={s.navLabel}>Cetak Buku Tamu</span>
              <span className={s.navBadge}>{hadirRecapCount}</span>
            </Link>
          </li>
        </ul>
      </nav>
    </>
  );
}
