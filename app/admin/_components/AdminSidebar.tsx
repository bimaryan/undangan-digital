"use client";

import React from "react";
import { IconKey, IconLogout, IconSparkles, IconUsers } from "@/components/icons";
import { NAV_SECTIONS, type InvitationSummary } from "./types";
import styles from "../admin.module.css";

type AdminSidebarProps = {
  adminEmail?: string;
  activeSection: string;
  activeSlug: string;
  listFilter: "active" | "archived";
  invitations: InvitationSummary[];
  pendingOrdersCount: number;
  loggingOut: boolean;
  onChangeListFilter: (filter: "active" | "archived") => void;
  onSelectSection: (id: string) => void;
  onSelectInvitation: (slug: string) => void;
  onGoPesanan: () => void;
  onGoKelolaTamu: () => void;
  onGoAkun: () => void;
  onLogout: () => void;
};

function isDatePast(dateStr?: string): boolean {
  if (!dateStr) return false;
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return false;
  const eventEnd = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 23, 59, 59);
  return eventEnd.getTime() < Date.now();
}

export function AdminSidebar({
  adminEmail,
  activeSection,
  activeSlug,
  listFilter,
  invitations,
  pendingOrdersCount,
  loggingOut,
  onChangeListFilter,
  onSelectSection,
  onSelectInvitation,
  onGoPesanan,
  onGoKelolaTamu,
  onGoAkun,
  onLogout,
}: AdminSidebarProps) {
  const activeItems = invitations.filter((inv) => (inv.status || "active") !== "archived");
  const archivedItems = invitations.filter((inv) => inv.status === "archived");
  const visibleItems = listFilter === "archived" ? archivedItems : activeItems;
  const activeInVisible = visibleItems.some((inv) => inv.slug === activeSlug);

  return (
    <aside className={styles.sidebar} aria-label="Navigasi editor undangan">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/flora-br.png" alt="" aria-hidden="true" className={styles.sidebarFlora} />

      <a href="#identitas" className={styles.brand}>
        <span className={styles.brandMark} aria-hidden="true">
          I
        </span>
        <span>
          <strong className={styles.brandName}>InovaInvite</strong>
          <span className={styles.brandRole}>Editor Undangan</span>
        </span>
      </a>

      {/* Pesanan Masuk (Opsi B) + Switcher Undangan */}
      <div className={styles.switcherWrap}>
        <button type="button" onClick={onGoPesanan} className={styles.ordersNavBtn}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <IconSparkles size={14} />
            <span>Pesanan Masuk</span>
          </span>
          {pendingOrdersCount > 0 ? (
            <span className={styles.ordersBadge}>{pendingOrdersCount}</span>
          ) : null}
        </button>

        {invitations.length > 0 ? (
          <>
            <div className={styles.switcherTabs} role="tablist" aria-label="Filter status undangan">
              <button
                type="button"
                role="tab"
                aria-selected={listFilter === "active"}
                onClick={() => onChangeListFilter("active")}
                className={`${styles.switcherTab} ${
                  listFilter === "active" ? styles.switcherTabActive : ""
                }`}
              >
                Aktif ({activeItems.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={listFilter === "archived"}
                onClick={() => onChangeListFilter("archived")}
                className={`${styles.switcherTab} ${
                  listFilter === "archived" ? styles.switcherTabActive : ""
                }`}
              >
                Arsip ({archivedItems.length})
              </button>
            </div>

            {visibleItems.length > 0 ? (
              <select
                aria-label="Pilih undangan yang akan diedit"
                value={activeInVisible ? activeSlug : ""}
                onChange={(e) => {
                  if (e.target.value) onSelectInvitation(e.target.value);
                }}
                className={styles.switcherSelect}
              >
                {!activeInVisible ? (
                  <option value="" disabled>
                    — Pilih undangan {listFilter === "archived" ? "arsip" : "aktif"} —
                  </option>
                ) : null}
                {visibleItems.map((inv) => {
                  const pastTag =
                    (inv.status || "active") === "active" && isDatePast(inv.tanggal)
                      ? " · Lewat"
                      : "";
                  return (
                    <option key={inv.id} value={inv.slug}>
                      {inv.nama_anak} ({inv.slug}){pastTag}
                    </option>
                  );
                })}
              </select>
            ) : (
              <p className={styles.switcherEmpty}>
                {listFilter === "archived"
                  ? "Belum ada undangan di arsip."
                  : "Belum ada undangan aktif."}
              </p>
            )}
          </>
        ) : null}
      </div>

      <p className={styles.navHeading}>Bagian Form</p>
      <nav className={styles.sideNav}>
        {NAV_SECTIONS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => onSelectSection(item.id)}
              className={`${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
            >
              <span className={styles.navNum}>{item.num}</span>
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>

      <div className={styles.sidebarFooter}>
        <button type="button" onClick={onGoKelolaTamu} className={styles.sidebarPrimaryBtn}>
          <IconUsers />
          <span>Kelola Tamu</span>
        </button>

        <p className={styles.sidebarEmail} title={adminEmail}>
          {adminEmail || "Admin InovaInvite"}
        </p>

        <div className={styles.sidebarRowBtns}>
          <button type="button" onClick={onGoAkun} className={styles.sidebarGhostBtn}>
            <IconKey />
            <span>Akun</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className={`${styles.sidebarGhostBtn} ${styles.sidebarLogoutBtn}`}
          >
            <IconLogout />
            <span>{loggingOut ? "..." : "Keluar"}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
