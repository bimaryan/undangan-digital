"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import s from "./AdminShell.module.css";

export type AdminNavEntry = {
  label: string;
  href?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  active?: boolean;
  onClick?: () => void;
};

type AdminNavSidebarProps = {
  groupLabel?: string;
  items: AdminNavEntry[];
  note?: string;
};

export function AdminNavSidebar({
  groupLabel = "Navigasi",
  items,
  note,
}: AdminNavSidebarProps) {
  return (
    <>
      <p className={s.groupLabel} style={{ marginTop: 4 }}>
        {groupLabel}
      </p>
      <nav aria-label={groupLabel}>
        <ul className={s.navList}>
          {items.map((item) => (
            <li key={item.label}>
              {item.href && !item.onClick ? (
                <Link
                  href={item.href}
                  prefetch={false}
                  className={`${s.navItem} ${item.active ? s.navItemActive : ""}`}
                >
                  {item.icon ? <span className={s.navIcon}>{item.icon}</span> : null}
                  <span className={s.navLabel}>{item.label}</span>
                  {item.badge ? <span className={s.navBadge}>{item.badge}</span> : null}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={item.onClick}
                  className={`${s.navItem} ${item.active ? s.navItemActive : ""}`}
                >
                  {item.icon ? <span className={s.navIcon}>{item.icon}</span> : null}
                  <span className={s.navLabel}>{item.label}</span>
                  {item.badge ? <span className={s.navBadge}>{item.badge}</span> : null}
                </button>
              )}
            </li>
          ))}
        </ul>
      </nav>
      {note ? (
        <div className={s.sidebarFooter}>
          <p className={s.dropdownNote}>{note}</p>
        </div>
      ) : null}
    </>
  );
}
