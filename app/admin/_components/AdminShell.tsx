"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  IconBell,
  IconChevronDown,
  IconCollapse,
  IconEdit,
  IconFinance,
  IconInvitations,
  IconLogout,
  IconMenu,
  IconMessageSquare,
  IconPalette,
  IconSettings,
  IconSparkles,
  IconUsers,
  IconWhatsApp,
} from "@/components/icons";
import s from "./AdminShell.module.css";

type AdminShellProps = {
  mode?: "admin" | "host";
  brandHref?: string;
  brandSubtitle?: string;
  userLabel?: string;
  userRole?: string;
  publicUrl?: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  sidebar?: ReactNode;
  email?: string;
  pendingOrdersCount?: number;
  onLogout?: () => void;
  loggingOut?: boolean;
  children: ReactNode;
};

export type AdminNavEntry = {
  label: string;
  href?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  active?: boolean;
  onClick?: () => void;
};

export function AdminNavSidebar({
  groupLabel = "Navigasi",
  items,
  note,
}: {
  groupLabel?: string;
  items: AdminNavEntry[];
  note?: string;
}) {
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

export function AdminSidebar({
  pendingOrdersCount = 0,
  totalUndangan,
  totalOrders,
  groupLabel = "Menu Utama",
}: {
  pendingOrdersCount?: number;
  totalUndangan?: number;
  totalOrders?: number;
  groupLabel?: string;
}) {
  const pathname = usePathname() || "";
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const items: AdminNavEntry[] = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      active: isActive("/admin/dashboard"),
      icon: <IconUsers size={15} />,
    },
    {
      label: "Daftar Undangan",
      href: "/admin/undangan",
      active: isActive("/admin/undangan"),
      icon: <IconInvitations size={15} />,
      badge: totalUndangan || undefined,
    },
    {
      label: "Pesanan Masuk",
      href: "/admin/pesanan",
      active: isActive("/admin/pesanan"),
      icon: <IconSparkles size={15} />,
      badge: pendingOrdersCount || undefined,
    },
    {
      label: "Riwayat Pesanan",
      href: "/admin/riwayat-pesanan",
      active: isActive("/admin/riwayat-pesanan"),
      icon: <IconMessageSquare size={15} />,
      badge: totalOrders || undefined,
    },
    {
      label: "Laporan Keuangan",
      href: "/admin/keuangan",
      active: isActive("/admin/keuangan"),
      icon: <IconFinance size={15} />,
    },
    {
      label: "Kelola Tema & Harga",
      href: "/admin/harga",
      active: isActive("/admin/harga"),
      icon: <IconPalette size={15} />,
    },
    {
      label: "Editor Undangan",
      href: "/admin/editor",
      active: isActive("/admin/editor"),
      icon: <IconEdit size={15} />,
    },
    {
      label: "Bot WhatsApp",
      href: "/admin/whatsapp",
      active: isActive("/admin/whatsapp"),
      icon: <IconWhatsApp size={15} />,
    },
  ];

  return <AdminNavSidebar groupLabel={groupLabel} items={items} />;
}

export default function AdminShell({
  mode = "admin",
  brandHref,
  brandSubtitle,
  userLabel,
  userRole,
  publicUrl,
  eyebrow,
  title,
  subtitle,
  status,
  actions,
  sidebar,
  email,
  pendingOrdersCount = 0,
  onLogout,
  loggingOut = false,
  children,
}: AdminShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem("inovainvite_sidebar_collapsed") === "1") {
      queueMicrotask(() => setCollapsed(true));
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("inovainvite_sidebar_collapsed", collapsed ? "1" : "0");
  }, [collapsed]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setUserOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isHost = mode === "host";
  const displayName = userLabel || (isHost ? "Tuan Rumah" : email || "Administrator");
  const displayRole = userRole || (isHost ? "TUAN RUMAH" : "ADMIN");
  const resolvedBrandHref = brandHref || (isHost ? "#" : "/admin");
  const resolvedBrandSub = brandSubtitle || (isHost ? "PANEL TUAN RUMAH" : "KONSOL ADMIN");
  const initial = displayName.trim().charAt(0).toUpperCase() || "I";
  const shellStyle = { "--sidebar-w": collapsed ? "80px" : "264px" } as CSSProperties;

  return (
    <div className={s.root} style={shellStyle}>
      <header className={s.topbar}>
        <div className={s.topbarLeft}>
          <button
            type="button"
            className={s.hamburger}
            aria-label="Buka menu navigasi"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((value) => !value)}
          >
            <IconMenu />
          </button>
          <Link href={resolvedBrandHref} prefetch={false} className={s.brand}>
            <span className={s.brandMark} aria-hidden="true">
              I
            </span>
            <span className={s.brandText}>
              <strong>INOVAINVITE</strong>
              <small>{resolvedBrandSub}</small>
            </span>
          </Link>
          <span className={s.topbarDivider} />
          <span className={s.topbarSection}>
            {eyebrow || (isHost ? "Panel Tuan Rumah" : "Panel Administrasi")}
          </span>
        </div>

        <div className={s.topbarRight}>
          {!isHost ? (
            <>
              <Link
                href="/admin/kontak"
                prefetch={false}
                className={`${s.iconBtn} ${s.settingsBtn} ${
                  pathname?.startsWith("/admin/kontak") ? s.iconBtnActive : ""
                }`}
                aria-label="Pengaturan Kontak & Sosial Media"
                title="Pengaturan Kontak & Sosial Media"
                onClick={() => {
                  setNotifOpen(false);
                  setUserOpen(false);
                }}
              >
                <IconSettings size={15} />
              </Link>

              <div className={s.dropdownWrap}>
                <button
                  type="button"
                  className={s.iconBtn}
                  aria-label="Notifikasi pesanan"
                  aria-expanded={notifOpen}
                  onClick={() => {
                    setNotifOpen((value) => !value);
                    setUserOpen(false);
                  }}
                >
                  <IconBell />
                  {pendingOrdersCount > 0 ? (
                    <span className={s.notifBadge}>
                      {pendingOrdersCount > 99 ? "99+" : pendingOrdersCount}
                    </span>
                  ) : null}
                </button>
                {notifOpen ? (
                  <div className={s.dropdown}>
                    <p className={s.dropdownHead}>Notifikasi</p>
                    <p className={s.dropdownNote}>
                      {pendingOrdersCount > 0
                        ? `Ada ${pendingOrdersCount} pesanan menunggu konfirmasi.`
                        : "Tidak ada pesanan yang menunggu konfirmasi."}
                    </p>
                    <button
                      type="button"
                      className={s.dropdownLink}
                      onClick={() => {
                        setNotifOpen(false);
                        router.push("/admin/pesanan");
                      }}
                    >
                      Lihat Pesanan Masuk →
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : null}

          <div className={s.dropdownWrap}>
            <button
              type="button"
              className={s.userBtn}
              aria-expanded={userOpen}
              onClick={() => {
                setUserOpen((value) => !value);
                setNotifOpen(false);
              }}
            >
              <span className={s.avatar}>{initial}</span>
              <span className={s.userMeta}>
                <strong>{displayName}</strong>
                <small>{displayRole}</small>
              </span>
              <IconChevronDown />
            </button>
            {userOpen ? (
              <div className={s.dropdown}>
                <p className={s.dropdownHead}>{displayName}</p>
                {isHost ? (
                  publicUrl ? (
                    <a
                      href={publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={s.dropdownLink}
                      onClick={() => setUserOpen(false)}
                    >
                      Lihat Undangan Publik ↗
                    </a>
                  ) : null
                ) : (
                  <Link
                    href="/admin/akun"
                    prefetch={false}
                    className={s.dropdownLink}
                    onClick={() => setUserOpen(false)}
                  >
                    Akun &amp; Keamanan
                  </Link>
                )}
                {onLogout ? (
                  <button
                    type="button"
                    className={s.dropdownButton}
                    disabled={loggingOut}
                    onClick={() => {
                      setUserOpen(false);
                      onLogout();
                    }}
                  >
                    <IconLogout size={14} />
                    {loggingOut ? "Keluar..." : "Keluar"}
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div
        className={`${s.overlay} ${mobileOpen ? s.overlayOpen : ""}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`${s.sidebar} ${mobileOpen ? s.sidebarOpen : ""}`}
        data-collapsed={collapsed ? "true" : "false"}
        aria-label="Navigasi utama admin"
      >
        <div className={s.sidebarInner}>
          {sidebar ?? (isHost ? null : <AdminSidebar pendingOrdersCount={pendingOrdersCount} />)}
        </div>
        <div className={s.sidebarFoot}>
          <span className={s.online}>
            <span className={s.onlineDot} />
            <span className={s.collapseLabel}>InovaInvite · v1.0</span>
          </span>
          <button
            type="button"
            className={s.collapseBtn}
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            onClick={() => setCollapsed((value) => !value)}
          >
            <IconCollapse />
          </button>
        </div>
      </aside>

      <main className={s.content}>
        <header className={s.pageHeader}>
          <div className={s.pageHeaderMain}>
            {eyebrow ? <p className={s.eyebrow}>{eyebrow}</p> : null}
            <div className={s.titleRow}>
              <h1 className={s.title}>{title}</h1>
              {status ? <div className={s.statusWrap}>{status}</div> : null}
            </div>
            {subtitle ? <div className={s.subtitle}>{subtitle}</div> : null}
          </div>
          {actions ? (
            <div className={s.pageHeaderSide}>
              <div className={s.actions}>{actions}</div>
            </div>
          ) : null}
        </header>
        {children}
      </main>
    </div>
  );
}
