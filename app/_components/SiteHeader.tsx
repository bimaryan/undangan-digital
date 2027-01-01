"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import styles from "./site-header.module.css";

type Props = {
  /** "" on the landing page (same-page anchors), "/" on other pages. */
  basePath?: string;
  isAdmin?: boolean;
  hostSlug?: string | null;
  /** Landing only: opens the order modal from the header/drawer. */
  onOrder?: () => void;
  /** Landing only: wired to the theme catalog filter. */
  searchQuery?: string;
  onSearchQueryChange?: (value: string) => void;
  onSearchSubmit?: () => void;
  searchInputRef?: RefObject<HTMLInputElement | null>;
};

export default function SiteHeader({
  basePath = "",
  isAdmin = false,
  hostSlug = null,
  onOrder,
  searchQuery = "",
  onSearchQueryChange,
  onSearchSubmit,
  searchInputRef,
}: Props) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeNavId, setActiveNavId] = useState<string>("");
  const headerRef = useRef<HTMLElement>(null);

  const hasSearch = !!onSearchQueryChange;
  const anchor = (id: string) => (basePath ? `${basePath}#${id}` : `#${id}`);

  const closePanels = () => {
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const handleToggleSearch = () => {
    setMobileMenuOpen(false);
    setSearchOpen((prev) => {
      if (prev) onSearchQueryChange?.("");
      return !prev;
    });
  };

  const handleToggleMobileMenu = () => {
    setSearchOpen(false);
    setMobileMenuOpen((prev) => !prev);
  };

  const submitSearch = () => {
    setSearchOpen(false);
    onSearchSubmit?.();
  };

  useEffect(() => {
    let rafId = 0;
    const sectionIds = ["kategori", "katalog", "fitur", "cara", "bantuan"];

    const updateHeaderState = () => {
      rafId = 0;
      const y = window.scrollY;
      setIsScrolled(y > 24);

      if (basePath !== "") return;

      // Scroll-spy: highlight the section currently in view below the sticky header
      const offset = 150;
      let current = "";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset && rect.bottom > 90) {
          current = id;
        }
      }
      // Near page bottom, highlight Bantuan
      if (
        window.innerHeight + y >= document.documentElement.scrollHeight - 40 &&
        document.getElementById("bantuan")
      ) {
        current = "bantuan";
      }
      setActiveNavId(current);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateHeaderState);
    };

    updateHeaderState();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [basePath]);

  useEffect(() => {
    if (searchOpen) searchInputRef?.current?.focus();
  }, [searchOpen, searchInputRef]);

  useEffect(() => {
    if (!searchOpen && !mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanels();
    };
    const onPointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        closePanels();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 1024) setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("resize", onResize);
    };
  }, [searchOpen, mobileMenuOpen]);

  return (
    <header
      ref={headerRef}
      className={`${styles.siteHeader} ${isScrolled ? styles.siteHeaderScrolled : ""}`}
    >
      <div className={styles.headerInner}>
        <Link href="/" className={styles.brand} onClick={closePanels}>
          <span className={styles.brandMark} aria-hidden="true">
            I
          </span>
          <span className={styles.brandName}>InovaInvite</span>
        </Link>

        <nav aria-label="Navigasi utama" className={styles.desktopNav}>
          <a
            href={anchor("kategori")}
            className={`${styles.navLink} ${activeNavId === "kategori" ? styles.navLinkActive : ""}`}
          >
            Kategori
          </a>
          <a
            href={anchor("katalog")}
            className={`${styles.navLink} ${activeNavId === "katalog" ? styles.navLinkActive : ""}`}
          >
            Katalog Tema
          </a>
          <a
            href={anchor("fitur")}
            className={`${styles.navLink} ${activeNavId === "fitur" ? styles.navLinkActive : ""}`}
          >
            Fitur
          </a>
          <a
            href={anchor("cara")}
            className={`${styles.navLink} ${activeNavId === "cara" ? styles.navLinkActive : ""}`}
          >
            Cara Pesan
          </a>
          <a
            href={anchor("bantuan")}
            className={`${styles.navLink} ${activeNavId === "bantuan" ? styles.navLinkActive : ""}`}
          >
            Bantuan
          </a>
          <Link href="/cek-pembayaran" prefetch={false} className={styles.navLink}>
            Cek Pembayaran
          </Link>
        </nav>

        <div className={styles.headerActions}>
          {hasSearch ? (
            <button
              type="button"
              onClick={handleToggleSearch}
              aria-label={searchOpen ? "Tutup pencarian" : "Cari tema"}
              aria-expanded={searchOpen}
              aria-controls="site-search-panel"
              title={searchOpen ? "Tutup pencarian" : "Cari tema"}
              className={`${styles.iconBtn} ${searchOpen ? styles.iconBtnActive : ""}`}
            >
              {searchOpen ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-4-4" />
                </svg>
              )}
            </button>
          ) : null}

          {isAdmin ? (
            <Link href="/admin/dashboard" prefetch={false} className={styles.headerOrderBtn}>
              <span>Dashboard</span>
            </Link>
          ) : hostSlug ? (
            <Link
              href={`/kelola/${encodeURIComponent(hostSlug)}`}
              prefetch={false}
              className={styles.headerOrderBtn}
            >
              <span>Panel Tuan Rumah</span>
            </Link>
          ) : (
            <>
              <Link href="/login" prefetch={false} className={styles.headerAdminLink}>
                Masuk
              </Link>
              {onOrder ? (
                <button type="button" onClick={onOrder} className={styles.headerOrderBtn}>
                  <span>Pesan</span>
                  <span aria-hidden="true">→</span>
                </button>
              ) : null}
            </>
          )}

          <button
            type="button"
            aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="site-mobile-menu"
            onClick={handleToggleMobileMenu}
            className={`${styles.iconBtn} ${styles.mobileMenuBtn} ${mobileMenuOpen ? styles.iconBtnActive : ""}`}
          >
            {mobileMenuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <nav id="site-mobile-menu" aria-label="Navigasi seluler" className={styles.mobileDrawer}>
          <a
            href={anchor("kategori")}
            onClick={closePanels}
            className={`${styles.mobileDrawerLink} ${activeNavId === "kategori" ? styles.mobileDrawerLinkActive : ""}`}
          >
            Kategori
          </a>
          <a
            href={anchor("katalog")}
            onClick={closePanels}
            className={`${styles.mobileDrawerLink} ${activeNavId === "katalog" ? styles.mobileDrawerLinkActive : ""}`}
          >
            Katalog Tema
          </a>
          <a
            href={anchor("fitur")}
            onClick={closePanels}
            className={`${styles.mobileDrawerLink} ${activeNavId === "fitur" ? styles.mobileDrawerLinkActive : ""}`}
          >
            Fitur
          </a>
          <a
            href={anchor("cara")}
            onClick={closePanels}
            className={`${styles.mobileDrawerLink} ${activeNavId === "cara" ? styles.mobileDrawerLinkActive : ""}`}
          >
            Cara Pesan
          </a>
          <a
            href={anchor("bantuan")}
            onClick={closePanels}
            className={`${styles.mobileDrawerLink} ${activeNavId === "bantuan" ? styles.mobileDrawerLinkActive : ""}`}
          >
            Bantuan
          </a>
          <Link href="/cek-pembayaran" prefetch={false} onClick={closePanels} className={styles.mobileDrawerLink}>
            Cek Pembayaran
          </Link>

          <div className={styles.mobileDrawerActions}>
            {isAdmin ? (
              <Link href="/admin/dashboard" prefetch={false} onClick={closePanels} className={styles.mobileDrawerPrimary}>
                <span>Dashboard</span>
              </Link>
            ) : hostSlug ? (
              <Link
                href={`/kelola/${encodeURIComponent(hostSlug)}`}
                prefetch={false}
                onClick={closePanels}
                className={styles.mobileDrawerPrimary}
              >
                <span>Panel Tuan Rumah</span>
              </Link>
            ) : onOrder ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    closePanels();
                    onOrder();
                  }}
                  className={styles.mobileDrawerPrimary}
                >
                  <span>Pesan Undangan</span>
                </button>
                <Link href="/login" prefetch={false} onClick={closePanels} className={styles.mobileDrawerSecondary}>
                  Masuk Pengelola
                </Link>
              </>
            ) : (
              <Link href="/login" prefetch={false} onClick={closePanels} className={styles.mobileDrawerPrimary}>
                <span>Masuk Pengelola</span>
              </Link>
            )}
          </div>
        </nav>
      ) : null}

      {hasSearch && searchOpen ? (
        <div id="site-search-panel" role="search" className={styles.headerSearchPanel}>
          <div className={styles.headerSearchInner}>
            <div className={styles.searchRow}>
              <div className={styles.searchFieldWrap}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className={styles.searchLeadingIcon}>
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-4-4" />
                </svg>
                <label htmlFor="site-search-input" className={styles.srOnly}>
                  Cari tema undangan
                </label>
                <input
                  id="site-search-input"
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(event) => onSearchQueryChange?.(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      submitSearch();
                    }
                  }}
                  placeholder="Cari tema… mis. Biru Lavender"
                  className={styles.searchInput}
                  autoComplete="off"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSearchQueryChange?.("");
                      searchInputRef?.current?.focus();
                    }}
                    aria-label="Bersihkan pencarian"
                    className={styles.searchClearBtn}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                ) : null}
              </div>
              <button
                type="button"
                onClick={submitSearch}
                aria-label="Cari"
                title="Cari"
                className={styles.searchSubmitBtn}
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-4-4" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
