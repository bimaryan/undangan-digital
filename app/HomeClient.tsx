"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CATEGORIES,
  ORDER_STEPS,
  PLATFORM_FEATURES,
  THEMES,
  type CategoryId,
  type ThemeItem,
  getCategoryById,
  getThemePreviewPath,
} from "@/lib/catalog";
import type { SiteSettings } from "@/lib/siteSettings";
import type { SerializedThemePriceMap } from "@/lib/themePriceFormat";
import {
  getCategoryLayoutLabel,
  getDefaultFeaturesForCategory,
  getFeatureLabel,
  getRecommendedLayout,
  type FeatureId,
  type LayoutId,
  type OptionalFeatureId,
} from "@/lib/orderPresets";
import { ThemeCover } from "@/themes/ThemeCover";
import {
  OrderModal,
  type CreatedOrderSummary,
  type OrderStep,
} from "./_components/OrderModal";
import SiteFooter from "./_components/SiteFooter";
import SiteHeader from "./_components/SiteHeader";
import styles from "./home.module.css";

type Props = {
  defaultDemoSlug?: string;
  siteSettings: SiteSettings;
  themePrices?: SerializedThemePriceMap;
  isAdmin?: boolean;
  hostSlug?: string | null;
};

export default function HomeClient({
  siteSettings,
  themePrices,
  isAdmin = false,
  hostSlug = null,
}: Props) {
  const router = useRouter();
  const adminWhatsapp = siteSettings.whatsapp || "6287892603030";
  const allThemes: ThemeItem[] = useMemo(() => {
    if (!themePrices) return THEMES;
    return THEMES.map((theme) => {
      const override = themePrices[theme.id];
      return override ? { ...theme, priceLabel: override.price_label } : theme;
    });
  }, [themePrices]);

  const [selectedCategory, setSelectedCategory] = useState<"semua" | CategoryId>("semua");
  const [searchQuery, setSearchQuery] = useState("");

  const defaultInitialTheme = allThemes[0] ?? THEMES[0];
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderStep, setOrderStep] = useState<OrderStep>(1);
  const [orderThemeId, setOrderThemeId] = useState<string>(defaultInitialTheme.id);
  const [orderCategory, setOrderCategory] = useState<CategoryId>(defaultInitialTheme.category);
  const [orderFeatures, setOrderFeatures] = useState<FeatureId[]>(() =>
    getDefaultFeaturesForCategory(defaultInitialTheme.category)
  );
  const [orderLayoutId, setOrderLayoutId] = useState<LayoutId>(() =>
    getRecommendedLayout(
      defaultInitialTheme.category,
      getDefaultFeaturesForCategory(defaultInitialTheme.category)
    )
  );
  const [layoutManualOverride, setLayoutManualOverride] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [orderError, setOrderError] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrderSummary | null>(null);

  const [notice, setNotice] = useState("");

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!orderModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOrderModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [orderModalOpen]);

  const filteredThemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allThemes.filter((theme) => {
      const matchCat = selectedCategory === "semua" || theme.category === selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      const cat = getCategoryById(theme.category);
      return (
        theme.name.toLowerCase().includes(q) ||
        theme.tags.toLowerCase().includes(q) ||
        cat.label.toLowerCase().includes(q)
      );
    });
  }, [allThemes, selectedCategory, searchQuery]);

  const applyCategoryPreset = (cat: CategoryId) => {
    const defaults = getDefaultFeaturesForCategory(cat);
    setOrderCategory(cat);
    setOrderFeatures(defaults);
    setOrderLayoutId(getRecommendedLayout(cat, defaults));
    setLayoutManualOverride(false);
  };

  const openOrderModal = (themeIdOrName?: string) => {
    const matched = themeIdOrName
      ? allThemes.find((t) => t.id === themeIdOrName || t.name === themeIdOrName)
      : allThemes.find((t) => t.id === orderThemeId) ?? allThemes[0] ?? THEMES[0];

    if (matched) {
      setOrderThemeId(matched.id);
      applyCategoryPreset(matched.category);
    }
    setOrderStep(1);
    setOrderError("");
    setCreatedOrder(null);
    setOrderModalOpen(true);
  };

  const handleOrderThemeChange = (nextThemeId: string) => {
    setOrderThemeId(nextThemeId);
    const matched = allThemes.find((t) => t.id === nextThemeId);
    if (matched) {
      applyCategoryPreset(matched.category);
    }
  };

  const handleOrderCategoryChange = (nextCategory: CategoryId) => {
    applyCategoryPreset(nextCategory);
    const currentTheme = allThemes.find((t) => t.id === orderThemeId);
    if (!currentTheme || currentTheme.category !== nextCategory) {
      const categoryThemes = allThemes.filter((t) => t.category === nextCategory);
      const preferredTheme =
        categoryThemes.find((t) => t.hasLiveDemo) ?? categoryThemes[0];
      if (preferredTheme) {
        setOrderThemeId(preferredTheme.id);
      }
    }
  };

  const handleToggleOrderFeature = (featureId: OptionalFeatureId) => {
    setOrderFeatures((prev) => {
      const next = prev.includes(featureId)
        ? prev.filter((id) => id !== featureId)
        : [...prev, featureId];
      if (!layoutManualOverride) {
        setOrderLayoutId(getRecommendedLayout(orderCategory, next));
      }
      return next;
    });
  };

  const handleUseRecommended = () => {
    const defaults = getDefaultFeaturesForCategory(orderCategory);
    setOrderFeatures(defaults);
    setOrderLayoutId(getRecommendedLayout(orderCategory, defaults));
    setLayoutManualOverride(false);
    setOrderStep(3);
  };

  const handleCategoryPick = (catId: "semua" | CategoryId) => {
    setSelectedCategory(catId);
  };

  const goToCatalog = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("katalog")
      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };

  const handleSubmitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!customerName.trim() || !customerWhatsapp.trim()) {
      setOrderError("Nama pemesan dan nomor WhatsApp wajib diisi.");
      return;
    }

    const chosenTheme = allThemes.find((t) => t.id === orderThemeId) ?? allThemes[0] ?? THEMES[0];
    const categoryLabel = getCategoryById(orderCategory).label;
    const layoutLabel = getCategoryLayoutLabel(orderCategory, orderLayoutId);

    setOrderError("");
    setSubmittingOrder(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tema_id: chosenTheme.id,
          nama_tema: chosenTheme.name,
          kategori: orderCategory,
          fitur: orderFeatures,
          layout_id: orderLayoutId,
          nama_pemesan: customerName.trim(),
          whatsapp: customerWhatsapp.trim(),
          judul_acara: eventTitle.trim(),
          tanggal_acara: eventDate,
          catatan: orderNotes.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.order) {
        setOrderError(data.error || "Gagal mengirim pesanan. Silakan coba lagi.");
        return;
      }

      const kodePesanan: string = data.order.kode_pesanan;
      const featureLabels = orderFeatures.map((id) => getFeatureLabel(id)).join(", ");
      const message =
        `Halo Admin InovaInvite, saya sudah mengirim pesanan undangan digital:\n\n` +
        `• *Kode Pesanan:* ${kodePesanan}\n` +
        `• *Tema:* ${chosenTheme.name} (${categoryLabel})\n` +
        `• *Tampilan Grid:* ${layoutLabel}\n` +
        `• *Fitur Dipilih:* ${featureLabels}\n` +
        (eventTitle.trim() ? `• *Acara:* ${eventTitle.trim()}\n` : "") +
        `• *Nama Pemesan:* ${customerName.trim()}\n` +
        `• *WhatsApp:* ${customerWhatsapp.trim()}\n` +
        (eventDate ? `• *Rencana Tanggal:* ${eventDate}\n` : "") +
        (orderNotes.trim() ? `• *Catatan:* ${orderNotes.trim()}\n` : "") +
        `\nMohon konfirmasi agar undangan & tautan khusus pengelolaan tamu dapat segera aktif. Terima kasih.`;

      const cleanWa = adminWhatsapp.replace(/[^0-9]/g, "");
      const waUrl = `https://api.whatsapp.com/send?phone=${cleanWa}&text=${encodeURIComponent(message)}`;

      setCreatedOrder({
        kode_pesanan: kodePesanan,
        nama_tema: chosenTheme.name,
        kategoriLabel: categoryLabel,
        layoutLabel,
        featureCount: orderFeatures.length,
        nama_pemesan: customerName.trim(),
        waUrl,
        nominal: Number(data.paymentAmount) || 0,
      });
      setNotice(`${chosenTheme.name} (${kodePesanan})`);
      setCustomerName("");
      setCustomerWhatsapp("");
      setEventTitle("");
      setEventDate("");
      setOrderNotes("");
    } catch {
      setOrderError("Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const demoHref = getThemePreviewPath(THEMES[0]);
  const handlePayOrder = () => {
    if (!createdOrder) return;
    router.push(`/checkout/${encodeURIComponent(createdOrder.kode_pesanan)}`);
  };

  return (
    <div className={styles.page}>
      <SiteHeader
        isAdmin={isAdmin}
        hostSlug={hostSlug}
        onOrder={() => openOrderModal()}
        searchQuery={searchQuery}
        onSearchQueryChange={(value) => {
          setSearchQuery(value);
          if (selectedCategory !== "semua") setSelectedCategory("semua");
        }}
        onSearchSubmit={goToCatalog}
        searchInputRef={searchInputRef}
      />

      {/* NOTICE KONFIRMASI PESANAN */}
      {notice ? (
        <div role="status" className={styles.noticeBar}>
          <div className={styles.noticeInner}>
            <span>
              Pesanan tema <strong>{notice}</strong> telah diteruskan ke admin. Setelah
              dikonfirmasi, Anda akan menerima tautan khusus untuk mengelola daftar tamu dan
              membagikan undangan.
            </span>
            <button
              type="button"
              onClick={() => setNotice("")}
              className={styles.noticeCloseBtn}
            >
              Tutup
            </button>
          </div>
        </div>
      ) : null}

      {/* HERO SECTION */}
      <section className={styles.hero}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/flora-tl.png"
          alt=""
          aria-hidden="true"
          className={styles.heroFloraTL}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/flora-br.png"
          alt=""
          aria-hidden="true"
          className={styles.heroFloraBR}
        />

        <div className={styles.heroInner}>
          <div>
            <p className={styles.heroEyebrow}>Undangan Digital</p>
            <h1 className={styles.heroTitle}>
              Untuk momen
              <br />
              yang{" "}
              <em>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/flora-tr.png"
                  alt=""
                  aria-hidden="true"
                  className={styles.heroTitleFlora}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/petal-white.png"
                  alt=""
                  aria-hidden="true"
                  className={styles.heroTitlePetal}
                />
                <span className={styles.heroEmText}>berarti.</span>
              </em>
            </h1>
            <p className={styles.heroLead}>
              Pilih tema undangan yang sesuai dengan acara Anda, pesan melalui konfirmasi admin,
              lalu kelola daftar tamu dan bagikan tautan undangan khusus dari satu halaman.
            </p>

            <div className={styles.heroCtas}>
              <a href="#katalog" className={styles.heroPrimaryBtn}>
                <span>Lihat Katalog Tema</span>
                <span aria-hidden="true">→</span>
              </a>
              <button
                type="button"
                onClick={() => openOrderModal()}
                className={styles.heroGhostBtn}
              >
                Pesan Undangan
              </button>
            </div>

            <div className={styles.heroMeta}>
              <span>Pratinjau terbuka untuk semua</span>
              <span>Panel khusus kelola tamu &amp; RSVP</span>
            </div>
          </div>

          <figure className={styles.heroFigure}>
            <div className={styles.heroCardFrame}>
              <div className={styles.heroInviteCard}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/flora-tr.png"
                  alt=""
                  aria-hidden="true"
                  className={styles.inviteFloraCorner}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/flora-bl.png"
                  alt=""
                  aria-hidden="true"
                  className={styles.inviteFloraBottom}
                />
                <span className={styles.inviteEyebrow}>Undangan</span>
                <div className={styles.inviteArch} aria-hidden="true">
                  I
                </div>
                <span className={styles.inviteName}>Nama Acara Anda</span>
                <span className={styles.inviteDate}>18 · 11 · 2026</span>
              </div>

              <figcaption className={styles.heroCaption}>
                <span>
                  Tema unggulan · <strong>Biru Lavender</strong>
                </span>
                <a
                  href={demoHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.captionLink}
                >
                  Lihat Demo →
                </a>
              </figcaption>
            </div>
          </figure>
        </div>
      </section>

      {/* KATEGORI ACARA */}
      <section id="kategori" className={styles.categories}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/flora-tr.png"
          alt=""
          aria-hidden="true"
          className={styles.catFloraRight}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/petal-lilac.png"
          alt=""
          aria-hidden="true"
          className={styles.catPetalOne}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/petal-blue.png"
          alt=""
          aria-hidden="true"
          className={styles.catPetalTwo}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/petal-white.png"
          alt=""
          aria-hidden="true"
          className={styles.catPetalThree}
        />
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleWrap}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/flora-tl.png"
                alt=""
                aria-hidden="true"
                className={styles.titleCatFlora}
              />
              <p className={styles.sectionEyebrow}>Kategori</p>
              <h2 className={styles.sectionTitle}>
                Jelajahi sesuai{" "}
                <em className={styles.titleCatEm}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/petal-lilac.png"
                    alt=""
                    aria-hidden="true"
                    className={styles.titleCatPetal}
                  />
                  <span className={styles.heroEmText}>acara Anda</span>
                </em>
              </h2>
            </div>
            <p className={styles.sectionSubnote}>Lima kategori pilihan untuk berbagai momen</p>
          </div>

          <div className={styles.categoryGrid}>
            {CATEGORIES.map((category) => (
              <a
                key={category.id}
                href="#katalog"
                onClick={() => handleCategoryPick(category.id)}
                className={styles.categoryCard}
              >
                <div className={styles.categoryTop}>
                  <span className={styles.categoryNo}>{category.no}</span>
                  <span
                    className={styles.categoryDot}
                    style={{ background: category.color }}
                    aria-hidden="true"
                  />
                </div>
                <span className={styles.categoryLabel}>{category.label}</span>
                <span className={styles.categoryDesc}>{category.desc}</span>
                <span className={styles.categoryMore}>Lihat tema →</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* KATALOG TEMA */}
      <section id="katalog" className={styles.catalog}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/flora-bl.png"
          alt=""
          aria-hidden="true"
          className={styles.catalogFloraBottomLeft}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/flora-br.png"
          alt=""
          aria-hidden="true"
          className={styles.catalogFloraMidRight}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/petal-lilac.png"
          alt=""
          aria-hidden="true"
          className={styles.catalogPetalTop}
        />
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionEyebrow}>Katalog Tema</p>
              <h2 className={styles.sectionTitle}>
                Pilih tema{" "}
                <em className={styles.titleCatalogEm}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/flora-bl.png"
                    alt=""
                    aria-hidden="true"
                    className={styles.titleCatalogFlora}
                  />
                  <span className={styles.heroEmText}>undangan</span>
                </em>
              </h2>
            </div>
            <p className={styles.sectionSubnote}>Menampilkan {filteredThemes.length} tema</p>
          </div>

          <div className={styles.tabs} role="tablist" aria-label="Filter kategori tema">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "semua"}
              onClick={() => setSelectedCategory("semua")}
              className={`${styles.tabBtn} ${selectedCategory === "semua" ? styles.tabBtnActive : ""}`}
            >
              Semua
            </button>
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`${styles.tabBtn} ${
                  selectedCategory === category.id ? styles.tabBtnActive : ""
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>

          {filteredThemes.length > 0 ? (
            <div className={styles.themeGrid}>
              {filteredThemes.map((theme) => {
                const cat = getCategoryById(theme.category);
                return (
                  <article key={theme.id} className={styles.themeCard}>
                    <a
                      href={getThemePreviewPath(theme)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.themePreview}
                      aria-label={`Pratinjau tema ${theme.name}`}
                    >
                      {theme.hasLiveDemo ? (
                        <span className={styles.demoPill}>Demo Aktif</span>
                      ) : null}
                      <div className={styles.themeCoverInner}>
                        <ThemeCover theme={theme} />
                      </div>
                    </a>

                    <p className={styles.themeCat} style={{ color: cat.color }}>
                      {cat.label}
                    </p>
                    <h3 className={styles.themeName}>{theme.name}</h3>
                    <p className={styles.themeTags}>{theme.tags}</p>
                    <p className={styles.themePrice}>{theme.priceLabel}</p>

                    <div className={styles.themeActions}>
                      <a
                        href={getThemePreviewPath(theme)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.previewBtn}
                      >
                        Pratinjau
                      </a>
                      <button
                        type="button"
                        onClick={() => openOrderModal(theme.id)}
                        className={styles.orderBtn}
                      >
                        Pesan
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className={styles.emptyCatalog}>
              Tidak ada tema yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.{" "}
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("semua");
                }}
                className={styles.searchActionBtn}
                style={{ marginLeft: 10 }}
              >
                Tampilkan semua
              </button>
            </div>
          )}
        </div>
      </section>

      {/* FITUR */}
      <section id="fitur" className={styles.features}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/flora-tl.png"
          alt=""
          aria-hidden="true"
          className={styles.featuresFloraCenterRight}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/petal-blue.png"
          alt=""
          aria-hidden="true"
          className={styles.featuresPetalLeftOne}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/petal-lilac.png"
          alt=""
          aria-hidden="true"
          className={styles.featuresPetalLeftTwo}
        />
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionEyebrow}>Fitur Lengkap</p>
              <h2 className={styles.sectionTitle}>
                Semua yang dibutuhkan tamu, dalam{" "}
                <em className={styles.titleWreathEm}>
                  <span className={styles.titleWreathRing} aria-hidden="true" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/petal-blue.png"
                    alt=""
                    aria-hidden="true"
                    className={styles.titleWreathPetalTop}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/petal-lilac.png"
                    alt=""
                    aria-hidden="true"
                    className={styles.titleWreathPetalBottom}
                  />
                  <span className={styles.heroEmText}>satu halaman</span>
                </em>
              </h2>
            </div>
            <p className={styles.sectionSubnote}>Sudah termasuk di setiap pilihan tema</p>
          </div>

          <div className={styles.featuresGrid}>
            {PLATFORM_FEATURES.map((feature) => (
              <div key={feature.no} className={styles.featureItem}>
                <span className={styles.featureNo}>{feature.no}</span>
                <b className={styles.featureItemTitle}>{feature.title}</b>
                <p className={styles.featureItemDesc}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CARA MEMESAN */}
      <section id="cara" className={styles.steps}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/flora-bl.png"
          alt=""
          aria-hidden="true"
          className={styles.stepsFloraTopLeft}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/petal-lilac.png"
          alt=""
          aria-hidden="true"
          className={styles.stepsPetalRight}
        />
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionEyebrow}>
                Alur Pemesanan
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/petal-blue.png"
                  alt=""
                  aria-hidden="true"
                  className={styles.titleStepsEyebrowPetal}
                />
              </p>
              <h2 className={styles.sectionTitle}>
                Tiga langkah{" "}
                <em className={styles.titleStepsEm}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/flora-br.png"
                    alt=""
                    aria-hidden="true"
                    className={styles.titleStepsFlora}
                  />
                  <span className={styles.heroEmText}>sederhana</span>
                </em>
              </h2>
            </div>
            <p className={styles.sectionSubnote}>Dikonfirmasi &amp; didampingi langsung oleh admin</p>
          </div>

          <div className={styles.stepsGrid}>
            {ORDER_STEPS.map((step) => (
              <div key={step.no} className={styles.stepCard}>
                <span className={styles.stepNo}>{step.no}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDesc}>{step.desc}</p>
              </div>
            ))}
          </div>

          <div className={styles.ctaBanner}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/flora-tr.png"
              alt=""
              aria-hidden="true"
              className={styles.ctaFloraLeft}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/flora-br.png"
              alt=""
              aria-hidden="true"
              className={styles.ctaFlora}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/petal-white.png"
              alt=""
              aria-hidden="true"
              className={styles.ctaPetal}
            />
            <div className={styles.ctaCopy}>
              <p className={styles.ctaEyebrow}>Mulai Sekarang</p>
              <h3 className={styles.ctaTitle}>
                Siap mengabarkan hari{" "}
                <em className={styles.ctaTitleEm}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/flora-tr.png"
                    alt=""
                    aria-hidden="true"
                    className={styles.ctaTitleFlora}
                  />
                  <span className={styles.heroEmText}>bahagia</span>
                </em>{" "}
                Anda?
              </h3>
            </div>
            <button
              type="button"
              onClick={() => openOrderModal()}
              className={styles.ctaBtn}
            >
              <span>Pesan Undangan</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </section>

      <SiteFooter siteSettings={siteSettings} />

      <OrderModal
        open={orderModalOpen}
        themes={allThemes}
        step={orderStep}
        orderThemeId={orderThemeId}
        orderCategory={orderCategory}
        orderFeatures={orderFeatures}
        orderLayoutId={orderLayoutId}
        customerName={customerName}
        customerWhatsapp={customerWhatsapp}
        eventTitle={eventTitle}
        eventDate={eventDate}
        orderNotes={orderNotes}
        orderError={orderError}
        submitting={submittingOrder}
        createdOrder={createdOrder}
        onChangeStep={(next) => {
          setOrderError("");
          setOrderStep(next);
        }}
        onChangeThemeId={handleOrderThemeChange}
        onChangeCategory={handleOrderCategoryChange}
        onToggleFeature={handleToggleOrderFeature}
        onChangeLayoutId={(lid) => {
          setOrderLayoutId(lid);
          setLayoutManualOverride(true);
        }}
        onUseRecommended={handleUseRecommended}
        onChangeName={setCustomerName}
        onChangeWhatsapp={setCustomerWhatsapp}
        onChangeEventTitle={setEventTitle}
        onChangeDate={setEventDate}
        onChangeNotes={setOrderNotes}
        onClose={() => setOrderModalOpen(false)}
        onSubmit={handleSubmitOrder}
        onPayOrder={handlePayOrder}
      />
    </div>
  );
}
