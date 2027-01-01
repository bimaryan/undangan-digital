"use client";

import {
  FormEvent,
  PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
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
import {
  DEFAULT_INACTIVE_REASON,
  getCatalogBadgeOption,
  normalizeCatalogBadge,
  normalizeSortOrder,
  parsePriceDigits,
  type SerializedThemePriceMap,
  type ThemeCatalogBadge,
} from "@/lib/themePriceFormat";
import type { ResolvedFeaturedTheme } from "@/lib/featuredThemeFormat";
import { themeUnavailableAlert } from "@/lib/swal";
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
import { IconWhatsApp } from "@/components/icons";
import { prefetchMusicAsset } from "@/themes/shared/musicPreload";
import {
  OrderModal,
  type AppliedVoucherInfo,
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
  featuredTheme?: ResolvedFeaturedTheme | null;
  isAdmin?: boolean;
  hostSlug?: string | null;
};

export default function HomeClient({
  siteSettings,
  themePrices,
  featuredTheme = null,
  isAdmin = false,
  hostSlug = null,
}: Props) {
  const router = useRouter();
  const adminWhatsapp = siteSettings.whatsapp || "6287892603030";
  const normalizedAdminWa = (() => {
    const digits = adminWhatsapp.replace(/[^0-9]/g, "");
    if (digits.startsWith("0")) return `62${digits.slice(1)}`;
    if (digits.startsWith("8")) return `62${digits}`;
    return digits;
  })();

  const buildCustomThemeWaUrl = (options?: {
    categoryLabel?: string;
    query?: string;
  }) => {
    const catValue = options?.categoryLabel
      ? options.categoryLabel
      : "[Pernikahan / Khitanan / Ulang Tahun / Syukuran / Reuni / Event]";
    const conceptValue = options?.query?.trim()
      ? options.query.trim()
      : "[mis. Adat Jawa, Modern Minimalis, Botanical, dll.]";
    const msg =
      `Halo Admin InovaInvite, saya ingin *request tema undangan kustom*. Berikut detail konsep yang saya inginkan:\n\n` +
      `*FORM REQUEST TEMA KUSTOM*\n` +
      `• *Nama:* \n` +
      `• *Kategori Acara:* ${catValue}\n` +
      `• *Konsep / Nuansa Tema:* ${conceptValue}\n` +
      `• *Perpaduan Warna:* \n` +
      `• *Ornamen / Animasi Pembuka:* \n` +
      `• *Referensi Tema / Link Inspirasi (opsional):* \n` +
      `• *Rencana Tanggal Acara:* \n` +
      `• *Catatan Tambahan:* \n\n` +
      `Mohon bantuannya untuk konsultasi & estimasi pembuatannya. Terima kasih.`;
    return `https://api.whatsapp.com/send?phone=${normalizedAdminWa}&text=${encodeURIComponent(msg)}`;
  };
  const allThemes: Array<
    ThemeItem & {
      isActive: boolean;
      inactiveReason: string;
      sortOrder: number;
      catalogBadge: ThemeCatalogBadge;
    }
  > = useMemo(() => {
    const categoryOrderMap = new Map<string, number>();
    CATEGORIES.forEach((c, idx) => categoryOrderMap.set(c.id, idx));

    const enriched = THEMES.flatMap((theme, originalIndex) => {
      const override = themePrices?.[theme.id];
      if (!override) {
        if (theme.isCustomRequest) return [];
        return [
          {
            item: {
              ...theme,
              isActive: true,
              inactiveReason: "",
              sortOrder: originalIndex + 1,
              catalogBadge: "" as ThemeCatalogBadge,
            },
            catIdx: categoryOrderMap.get(theme.category) ?? 999,
            originalIndex,
          },
        ];
      }
      if (override.is_custom_request === true) {
        return [];
      }
      const isActive = override.is_active !== false;
      const isHidden = !isActive && override.is_hidden === true;
      if (isHidden) {
        return [];
      }
      return [
        {
          item: {
            ...theme,
            name: override.custom_name?.trim() || theme.name,
            tags: override.custom_tags?.trim() || theme.tags,
            priceLabel: override.price_label,
            isActive,
            inactiveReason: !isActive ? override.inactive_reason : "",
            sortOrder: normalizeSortOrder(override.sort_order, 0),
            catalogBadge: normalizeCatalogBadge(override.catalog_badge),
          },
          catIdx: categoryOrderMap.get(theme.category) ?? 999,
          originalIndex,
        },
      ];
    });

    enriched.sort((a, b) => {
      if (a.catIdx !== b.catIdx) return a.catIdx - b.catIdx;
      const ao = a.item.sortOrder > 0 ? a.item.sortOrder : 9999;
      const bo = b.item.sortOrder > 0 ? b.item.sortOrder : 9999;
      if (ao !== bo) return ao - bo;
      return a.originalIndex - b.originalIndex;
    });

    return enriched.map((entry) => entry.item);
  }, [themePrices]);

  const INITIAL_VISIBLE_THEMES = 8;
  const LOAD_MORE_STEP = 8;

  const [selectedCategory, setSelectedCategory] = useState<"semua" | CategoryId>("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_THEMES);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);

  const defaultInitialTheme =
    allThemes.find((t) => t.isActive) ?? allThemes[0] ?? THEMES[0];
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
  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<AppliedVoucherInfo | null>(null);
  const [voucherError, setVoucherError] = useState("");
  const [applyingVoucher, setApplyingVoucher] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrderSummary | null>(null);

  const [notice, setNotice] = useState("");

  const pageRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const catDropdownRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabsDragRef = useRef({
    active: false,
    dragged: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
  });
  const [tabsScrollState, setTabsScrollState] = useState({ left: false, right: false });
  const [tabsDragging, setTabsDragging] = useState(false);

  const updateTabsScrollState = useCallback(() => {
    const el = tabsRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setTabsScrollState((prev) => {
      const nextLeft = el.scrollLeft > 2;
      const nextRight = maxScroll > 2 && el.scrollLeft < maxScroll - 2;
      if (prev.left === nextLeft && prev.right === nextRight) return prev;
      return { left: nextLeft, right: nextRight };
    });
  }, []);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;

    updateTabsScrollState();

    const onScroll = () => updateTabsScrollState();
    const onWheel = (event: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth + 1) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const atStart = el.scrollLeft <= 0 && event.deltaY < 0;
      const atEnd =
        el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 && event.deltaY > 0;
      if (atStart || atEnd) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", updateTabsScrollState);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => updateTabsScrollState());
      observer.observe(el);
    }

    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", updateTabsScrollState);
      observer?.disconnect();
    };
  }, [updateTabsScrollState]);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const activeTab = el.querySelector<HTMLElement>('[aria-selected="true"]');
    activeTab?.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
  }, [selectedCategory]);

  const scrollTabsBy = (direction: -1 | 1) => {
    const el = tabsRef.current;
    if (!el) return;
    const step = Math.max(180, Math.round(el.clientWidth * 0.55));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const handleTabsPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const el = tabsRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    tabsDragRef.current = {
      active: true,
      dragged: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: el.scrollLeft,
    };
  };

  const handleTabsPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = tabsDragRef.current;
    if (!state.active) return;
    const el = tabsRef.current;
    if (!el) return;
    const dx = event.clientX - state.startX;
    if (!state.dragged && Math.abs(dx) > 5) {
      state.dragged = true;
      setTabsDragging(true);
      if (!el.hasPointerCapture(event.pointerId)) {
        el.setPointerCapture(event.pointerId);
      }
    }
    if (state.dragged) {
      el.scrollLeft = state.startScrollLeft - dx;
    }
  };

  const handleTabsPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = tabsDragRef.current;
    if (!state.active) return;
    const el = tabsRef.current;
    const wasDragged = state.dragged;
    state.active = false;
    setTabsDragging(false);
    if (el && el.hasPointerCapture(event.pointerId)) {
      el.releasePointerCapture(event.pointerId);
    }
    if (wasDragged) {
      window.setTimeout(() => {
        tabsDragRef.current.dragged = false;
      }, 0);
    }
  };

  const handleTabsClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (tabsDragRef.current.dragged) {
      event.preventDefault();
      event.stopPropagation();
      tabsDragRef.current.dragged = false;
    }
  };

  // Editorial Calm Scroll-Reveal (once: true, zero-blink above-the-fold, respects reduced motion)
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-home-reveal]"));
    if (targets.length === 0) return;

    const viewportH = window.innerHeight || 800;
    const toObserve: HTMLElement[] = [];

    for (const el of targets) {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportH * 0.94) {
        el.dataset.revealed = "true";
      } else {
        el.dataset.revealPending = "true";
        toObserve.push(el);
      }
    }

    if (toObserve.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const node = entry.target as HTMLElement;
            node.dataset.revealed = "true";
            delete node.dataset.revealPending;
            observer.unobserve(node);
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    for (const el of toObserve) observer.observe(el);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!catDropdownOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (
        catDropdownRef.current &&
        !catDropdownRef.current.contains(event.target as Node)
      ) {
        setCatDropdownOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCatDropdownOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [catDropdownOpen]);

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

  const categoryCounts = useMemo(() => {
    const counts: Record<"semua" | CategoryId, number> = {
      semua: allThemes.length,
      pernikahan: 0,
      khitanan: 0,
      ulangtahun: 0,
      syukuran: 0,
      reuni: 0,
      event: 0,
    };
    for (const theme of allThemes) {
      counts[theme.category] = (counts[theme.category] ?? 0) + 1;
    }
    return counts;
  }, [allThemes]);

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
        theme.summary.toLowerCase().includes(q) ||
        cat.label.toLowerCase().includes(q)
      );
    });
  }, [allThemes, selectedCategory, searchQuery]);

  const displayedThemes = useMemo(
    () => filteredThemes.slice(0, visibleCount),
    [filteredThemes, visibleCount]
  );

  const remainingThemes = Math.max(0, filteredThemes.length - displayedThemes.length);

  const activeCategoryMeta = useMemo(() => {
    if (selectedCategory === "semua") {
      return {
        label: "Semua Kategori",
        color: null as string | null,
        count: categoryCounts.semua,
      };
    }
    const cat = getCategoryById(selectedCategory);
    return {
      label: cat.label,
      color: cat.color,
      count: categoryCounts[selectedCategory] ?? 0,
    };
  }, [selectedCategory, categoryCounts]);

  const applyCategoryPreset = (cat: CategoryId) => {
    const defaults = getDefaultFeaturesForCategory(cat);
    setOrderCategory(cat);
    setOrderFeatures(defaults);
    setOrderLayoutId(getRecommendedLayout(cat, defaults));
    setLayoutManualOverride(false);
  };

  const showUnavailableAlert = (theme: { name: string; inactiveReason?: string }) => {
    const reason = theme.inactiveReason?.trim() || DEFAULT_INACTIVE_REASON;
    const cleanWa = adminWhatsapp.replace(/[^0-9]/g, "");
    const askMsg =
      `Halo Admin InovaInvite, saya tertarik dengan tema *${theme.name}* yang saat ini berstatus "${reason}". ` +
      `Kira-kira kapan tema tersebut tersedia kembali untuk dipesan? Terima kasih.`;
    const waUrl = `https://api.whatsapp.com/send?phone=${cleanWa}&text=${encodeURIComponent(askMsg)}`;
    void themeUnavailableAlert({
      themeName: theme.name,
      reason,
      waUrl,
    });
  };

  const openOrderModal = (themeIdOrName?: string, presetCategory?: CategoryId) => {
    if (presetCategory) {
      const categoryThemes = allThemes.filter(
        (t) => t.category === presetCategory && t.isActive
      );
      const preferredTheme =
        categoryThemes.find((t) => t.hasLiveDemo) ?? categoryThemes[0];
      setOrderThemeId(preferredTheme ? preferredTheme.id : `${presetCategory}-custom`);
      applyCategoryPreset(presetCategory);
    } else if (themeIdOrName) {
      const matched = allThemes.find(
        (t) => t.id === themeIdOrName || t.name === themeIdOrName
      );
      if (matched && !matched.isActive) {
        showUnavailableAlert(matched);
        return;
      }
      if (matched) {
        setOrderThemeId(matched.id);
        applyCategoryPreset(matched.category);
      }
    } else {
      const current = allThemes.find((t) => t.id === orderThemeId && t.isActive);
      const fallback = current ?? allThemes.find((t) => t.isActive) ?? allThemes[0] ?? THEMES[0];
      if (fallback) {
        setOrderThemeId(fallback.id);
        applyCategoryPreset(fallback.category);
      }
    }
    setOrderStep(1);
    setOrderError("");
    setVoucherInput("");
    setAppliedVoucher(null);
    setVoucherError("");
    setCreatedOrder(null);
    setOrderModalOpen(true);
  };

  const handleOrderThemeChange = (nextThemeId: string) => {
    const matched = allThemes.find((t) => t.id === nextThemeId);
    if (matched && !matched.isActive) {
      showUnavailableAlert(matched);
      return;
    }
    setOrderThemeId(nextThemeId);
    if (matched) {
      applyCategoryPreset(matched.category);
    }
  };

  const handleOrderCategoryChange = (nextCategory: CategoryId) => {
    applyCategoryPreset(nextCategory);
    const currentTheme = allThemes.find((t) => t.id === orderThemeId);
    if (!currentTheme || currentTheme.category !== nextCategory || !currentTheme.isActive) {
      const categoryThemes = allThemes.filter(
        (t) => t.category === nextCategory && t.isActive
      );
      const preferredTheme =
        categoryThemes.find((t) => t.hasLiveDemo) ?? categoryThemes[0];
      if (preferredTheme) {
        setOrderThemeId(preferredTheme.id);
      } else {
        setOrderThemeId(`${nextCategory}-custom`);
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
    setVisibleCount(INITIAL_VISIBLE_THEMES);
    setCatDropdownOpen(false);
  };

  const handleSearchChange = (nextQuery: string, resetCategory = false) => {
    setSearchQuery(nextQuery);
    if (resetCategory && selectedCategory !== "semua") {
      setSelectedCategory("semua");
    }
    setVisibleCount(INITIAL_VISIBLE_THEMES);
  };

  const handleResetCatalogFilters = () => {
    setSearchQuery("");
    setSelectedCategory("semua");
    setVisibleCount(INITIAL_VISIBLE_THEMES);
    setCatDropdownOpen(false);
  };

  const handleCollapseCatalog = () => {
    setVisibleCount(INITIAL_VISIBLE_THEMES);
    const el = document.getElementById("katalog");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const goToCatalog = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("katalog")
      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };

  const currentOrderBasePrice = useMemo(() => {
    const dbEntry = themePrices?.[orderThemeId];
    if (dbEntry && dbEntry.nominal > 0) return dbEntry.nominal;
    const matched = allThemes.find((t) => t.id === orderThemeId);
    return parsePriceDigits(matched?.priceLabel);
  }, [themePrices, orderThemeId, allThemes]);

  const handleApplyVoucher = async () => {
    const clean = voucherInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (clean.length < 3) {
      setVoucherError("Masukkan kode voucher minimal 3 karakter.");
      return;
    }
    setVoucherError("");
    setApplyingVoucher(true);
    try {
      const res = await fetch("/api/vouchers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode: clean,
          tema_id: orderThemeId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.voucher) {
        setAppliedVoucher(null);
        setVoucherError(data.error || "Kode voucher tidak dapat digunakan.");
        return;
      }
      setAppliedVoucher(data.voucher as AppliedVoucherInfo);
      setVoucherInput((data.voucher as AppliedVoucherInfo).kode);
      setVoucherError("");
    } catch {
      setVoucherError("Tidak dapat memverifikasi kode voucher. Coba lagi.");
    } finally {
      setApplyingVoucher(false);
    }
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setVoucherInput("");
    setVoucherError("");
  };

  const handleSubmitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!customerName.trim() || !customerWhatsapp.trim()) {
      setOrderError("Nama pemesan dan nomor WhatsApp wajib diisi.");
      return;
    }

    const categoryLabel = getCategoryById(orderCategory).label;
    const isCustomCategoryOrder = orderThemeId === `${orderCategory}-custom`;
    const matchedTheme = allThemes.find((t) => t.id === orderThemeId);
    const resolvedThemeId = isCustomCategoryOrder
      ? orderThemeId
      : matchedTheme?.id ?? allThemes[0]?.id ?? THEMES[0].id;
    const resolvedThemeName = isCustomCategoryOrder
      ? `Tema ${categoryLabel} (Kustom)`
      : matchedTheme?.name ?? allThemes[0]?.name ?? THEMES[0].name;
    const layoutLabel = getCategoryLayoutLabel(orderCategory, orderLayoutId);

    setOrderError("");
    setSubmittingOrder(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tema_id: resolvedThemeId,
          nama_tema: resolvedThemeName,
          kategori: orderCategory,
          fitur: orderFeatures,
          layout_id: orderLayoutId,
          nama_pemesan: customerName.trim(),
          whatsapp: customerWhatsapp.trim(),
          judul_acara: eventTitle.trim(),
          tanggal_acara: eventDate,
          catatan: orderNotes.trim(),
          voucher_kode: appliedVoucher?.kode || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.order) {
        setOrderError(data.error || "Gagal mengirim pesanan. Silakan coba lagi.");
        return;
      }

      const kodePesanan: string = data.order.kode_pesanan;
      const usedVoucher: string | null = data.order.voucher_kode || null;
      const usedDiskonPersen = Number(data.order.diskon_persen) || 0;
      const usedDiskonNominal = Number(data.order.diskon_nominal) || 0;
      const usedHargaAwal = Number(data.order.harga_awal) || Number(data.paymentAmount) || 0;
      const finalPaymentAmount = Number(data.paymentAmount ?? data.order.nominal ?? 0);
      const featureLabels = orderFeatures.map((id) => getFeatureLabel(id)).join(", ");
      const message =
        `Halo Admin InovaInvite, saya sudah mengirim pesanan undangan digital:\n\n` +
        `• *Kode Pesanan:* ${kodePesanan}\n` +
        `• *Tema:* ${resolvedThemeName} (${categoryLabel})\n` +
        `• *Tampilan Grid:* ${layoutLabel}\n` +
        `• *Fitur Dipilih:* ${featureLabels}\n` +
        (usedVoucher ? `• *Voucher Promo:* ${usedVoucher} (-${usedDiskonPersen}%)\n` : "") +
        (eventTitle.trim() ? `• *Acara:* ${eventTitle.trim()}\n` : "") +
        `• *Nama Pemesan:* ${customerName.trim()}\n` +
        `• *WhatsApp:* ${customerWhatsapp.trim()}\n` +
        (eventDate ? `• *Rencana Tanggal:* ${eventDate}\n` : "") +
        (orderNotes.trim() ? `• *Catatan:* ${orderNotes.trim()}\n` : "") +
        (finalPaymentAmount > 0
          ? `\nSaya akan segera menyelesaikan pembayaran QRIS. Mohon bantuannya ya, terima kasih.`
          : `\nPesanan menggunakan voucher promo diskon 100%. Mohon konfirmasinya ya, terima kasih.`);

      const cleanWa = adminWhatsapp.replace(/[^0-9]/g, "");
      const waUrl = `https://api.whatsapp.com/send?phone=${cleanWa}&text=${encodeURIComponent(message)}`;

      setCreatedOrder({
        kode_pesanan: kodePesanan,
        nama_tema: resolvedThemeName,
        kategoriLabel: categoryLabel,
        layoutLabel,
        featureCount: orderFeatures.length,
        nama_pemesan: customerName.trim(),
        waUrl,
        nominal: finalPaymentAmount,
        harga_awal: usedHargaAwal,
        voucher_kode: usedVoucher,
        diskon_persen: usedDiskonPersen,
        diskon_nominal: usedDiskonNominal,
      });
      setNotice(`${resolvedThemeName} (${kodePesanan})`);
      setCustomerName("");
      setCustomerWhatsapp("");
      setEventTitle("");
      setEventDate("");
      setOrderNotes("");
      setVoucherInput("");
      setAppliedVoucher(null);
      setVoucherError("");
    } catch {
      setOrderError("Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const featuredThemeItem = useMemo(() => {
    if (featuredTheme?.themeId) {
      const matched = allThemes.find((t) => t.id === featuredTheme.themeId && t.isActive);
      if (matched) return matched;
    }
    return (
      allThemes.find((t) => t.isActive && t.hasLiveDemo) ??
      allThemes.find((t) => t.isActive) ??
      allThemes[0] ??
      THEMES[0]
    );
  }, [allThemes, featuredTheme]);

  const featuredCategory = getCategoryById(featuredThemeItem.category);
  const featuredBadgeLabel = featuredTheme?.badgeLabel || "Tema Unggulan";
  const demoHref = getThemePreviewPath(featuredThemeItem);
  const handlePayOrder = () => {
    if (!createdOrder) return;
    router.push(`/checkout/${encodeURIComponent(createdOrder.kode_pesanan)}`);
  };

  return (
    <div ref={pageRef} className={styles.page}>
      <SiteHeader
        isAdmin={isAdmin}
        hostSlug={hostSlug}
        onOrder={() => openOrderModal()}
        searchQuery={searchQuery}
        onSearchQueryChange={(value) => handleSearchChange(value, true)}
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
          <div className={styles.heroCopy}>
            <p className={`${styles.heroEyebrow} ${styles.heroEnter1}`}>Undangan Digital</p>
            <h1 className={`${styles.heroTitle} ${styles.heroEnter2}`}>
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
            <p className={`${styles.heroLead} ${styles.heroEnter3}`}>
              Pilih tema undangan yang sesuai dengan acara Anda, pesan melalui konfirmasi admin,
              lalu kelola daftar tamu dan bagikan tautan undangan khusus dari satu halaman.
            </p>

            <div className={`${styles.heroCtas} ${styles.heroEnter4}`}>
              <a href="#katalog" className={styles.heroPrimaryBtn}>
                <span>Lihat Katalog Tema</span>
                <span aria-hidden="true" className={styles.btnArrow}>→</span>
              </a>
              <button
                type="button"
                onClick={() => openOrderModal()}
                className={styles.heroGhostBtn}
              >
                Pesan Undangan
              </button>
            </div>

            <div className={`${styles.heroMeta} ${styles.heroEnter5}`}>
              <span>Pratinjau terbuka untuk semua</span>
              <span>Panel khusus kelola tamu &amp; RSVP</span>
              <a
                href={buildCustomThemeWaUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.heroCustomLink}
              >
                <span>Punya konsep sendiri? Request Tema Kustom</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <figure className={styles.heroFigure}>
            <div className={styles.heroCardFrame}>
              <a
                href={demoHref}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.heroCoverLink}
                aria-label={`Lihat pratinjau ${featuredBadgeLabel}: ${featuredThemeItem.name}`}
                onMouseEnter={() =>
                  prefetchMusicAsset(themePrices?.[featuredThemeItem.id]?.preview_musik_url)
                }
                onTouchStart={() =>
                  prefetchMusicAsset(themePrices?.[featuredThemeItem.id]?.preview_musik_url)
                }
                onFocus={() =>
                  prefetchMusicAsset(themePrices?.[featuredThemeItem.id]?.preview_musik_url)
                }
              >
                <span className={styles.heroFeaturedPill}>
                  <span aria-hidden="true">★</span>
                  <span>{featuredBadgeLabel}</span>
                </span>
                <div className={styles.heroCoverInner}>
                  <ThemeCover theme={featuredThemeItem} />
                </div>
              </a>

              <figcaption className={styles.heroCaption}>
                <div className={styles.heroCaptionMeta}>
                  <span className={styles.heroCaptionTitleRow}>
                    <span>{featuredBadgeLabel} · </span>
                    <strong>{featuredThemeItem.name}</strong>
                  </span>
                  <span className={styles.heroCaptionSub}>
                    {featuredCategory.label} · {featuredThemeItem.priceLabel}
                  </span>
                </div>
                <div className={styles.heroCaptionActions}>
                  <a
                    href={demoHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.captionLink}
                    onMouseEnter={() =>
                      prefetchMusicAsset(themePrices?.[featuredThemeItem.id]?.preview_musik_url)
                    }
                    onTouchStart={() =>
                      prefetchMusicAsset(themePrices?.[featuredThemeItem.id]?.preview_musik_url)
                    }
                  >
                    Lihat Demo →
                  </a>
                  <button
                    type="button"
                    onClick={() => openOrderModal(featuredThemeItem.id)}
                    className={styles.captionOrderBtn}
                  >
                    Pesan
                  </button>
                </div>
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
          <div className={styles.sectionHeader} data-home-reveal="up">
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
            <p className={styles.sectionSubnote}>Enam kategori pilihan untuk berbagai momen</p>
          </div>

          <div className={styles.categoryGrid}>
            {CATEGORIES.map((category, idx) => (
              <a
                key={category.id}
                href="#katalog"
                onClick={() => handleCategoryPick(category.id)}
                className={styles.categoryCard}
                data-home-reveal="up"
                style={{ "--reveal-delay": `${idx * 55}ms` } as CSSProperties}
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
          <div className={styles.sectionHeader} data-home-reveal="up">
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
            <p className={styles.sectionSubnote}>
              {filteredThemes.length === 0
                ? "0 tema ditemukan"
                : displayedThemes.length < filteredThemes.length
                  ? `Menampilkan ${displayedThemes.length} dari ${filteredThemes.length} tema`
                  : `Menampilkan ${filteredThemes.length} tema`}
            </p>
          </div>

          <div
            className={styles.catalogToolbar}
            data-home-reveal="up"
            style={{ "--reveal-delay": "70ms" } as CSSProperties}
          >
            {/* DESKTOP: 1-row scrollable category pills with drag, wheel & arrows */}
            <div className={styles.tabsShell}>
              {tabsScrollState.left ? (
                <button
                  type="button"
                  onClick={() => scrollTabsBy(-1)}
                  className={`${styles.tabsScrollBtn} ${styles.tabsScrollBtnLeft}`}
                  aria-label="Geser kategori ke kiri"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
              ) : null}

              <div
                ref={tabsRef}
                className={`${styles.tabs} ${
                  tabsScrollState.left || tabsScrollState.right ? styles.tabsScrollable : ""
                } ${tabsDragging ? styles.tabsDragging : ""}`}
                role="tablist"
                aria-label="Filter kategori tema"
                onPointerDown={handleTabsPointerDown}
                onPointerMove={handleTabsPointerMove}
                onPointerUp={handleTabsPointerEnd}
                onPointerCancel={handleTabsPointerEnd}
                onClickCapture={handleTabsClickCapture}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === "semua"}
                  onClick={() => handleCategoryPick("semua")}
                  className={`${styles.tabBtn} ${selectedCategory === "semua" ? styles.tabBtnActive : ""}`}
                >
                  <span>Semua</span>
                  <span className={styles.tabCount}>{categoryCounts.semua}</span>
                </button>
                {CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === category.id}
                    onClick={() => handleCategoryPick(category.id)}
                    className={`${styles.tabBtn} ${
                      selectedCategory === category.id ? styles.tabBtnActive : ""
                    }`}
                  >
                    <span
                      className={styles.tabDot}
                      style={{ background: category.color }}
                      aria-hidden="true"
                    />
                    <span>{category.label}</span>
                    <span className={styles.tabCount}>{categoryCounts[category.id] ?? 0}</span>
                  </button>
                ))}
              </div>

              {tabsScrollState.right ? (
                <button
                  type="button"
                  onClick={() => scrollTabsBy(1)}
                  className={`${styles.tabsScrollBtn} ${styles.tabsScrollBtnRight}`}
                  aria-label="Geser kategori ke kanan"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              ) : null}
            </div>

            {/* MOBILE / TABLET: Compact custom category dropdown */}
            <div className={styles.catDropdownWrap} ref={catDropdownRef}>
              <button
                type="button"
                className={`${styles.catDropdownTrigger} ${
                  catDropdownOpen ? styles.catDropdownTriggerOpen : ""
                }`}
                onClick={() => setCatDropdownOpen((open) => !open)}
                aria-haspopup="listbox"
                aria-expanded={catDropdownOpen}
                aria-label="Pilih kategori tema"
              >
                <span className={styles.catDropdownTriggerLeft}>
                  {activeCategoryMeta.color ? (
                    <span
                      className={styles.catDropdownDot}
                      style={{ background: activeCategoryMeta.color }}
                      aria-hidden="true"
                    />
                  ) : (
                    <span className={styles.catDropdownAllIcon} aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <span />
                    </span>
                  )}
                  <span className={styles.catDropdownTextGroup}>
                    <span className={styles.catDropdownMiniLabel}>Kategori</span>
                    <span className={styles.catDropdownValue}>{activeCategoryMeta.label}</span>
                  </span>
                </span>
                <span className={styles.catDropdownTriggerRight}>
                  <span className={styles.catDropdownBadge}>{activeCategoryMeta.count}</span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`${styles.catDropdownChevron} ${
                      catDropdownOpen ? styles.catDropdownChevronOpen : ""
                    }`}
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </button>

              {catDropdownOpen ? (
                <div
                  className={styles.catDropdownMenu}
                  role="listbox"
                  aria-label="Daftar kategori tema"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedCategory === "semua"}
                    onClick={() => handleCategoryPick("semua")}
                    className={`${styles.catDropdownOption} ${
                      selectedCategory === "semua" ? styles.catDropdownOptionActive : ""
                    }`}
                  >
                    <span className={styles.catDropdownOptionLeft}>
                      <span className={styles.catDropdownAllIcon} aria-hidden="true">
                        <span />
                        <span />
                        <span />
                        <span />
                      </span>
                      <span className={styles.catDropdownOptionLabel}>Semua Kategori</span>
                    </span>
                    <span className={styles.catDropdownOptionRight}>
                      <span className={styles.catDropdownOptionCount}>
                        {categoryCounts.semua}
                      </span>
                      {selectedCategory === "semua" ? (
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      ) : null}
                    </span>
                  </button>

                  {CATEGORIES.map((category) => {
                    const isSelected = selectedCategory === category.id;
                    return (
                      <button
                        key={category.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleCategoryPick(category.id)}
                        className={`${styles.catDropdownOption} ${
                          isSelected ? styles.catDropdownOptionActive : ""
                        }`}
                      >
                        <span className={styles.catDropdownOptionLeft}>
                          <span
                            className={styles.catDropdownDot}
                            style={{ background: category.color }}
                            aria-hidden="true"
                          />
                          <span className={styles.catDropdownOptionLabel}>{category.label}</span>
                        </span>
                        <span className={styles.catDropdownOptionRight}>
                          <span className={styles.catDropdownOptionCount}>
                            {categoryCounts[category.id] ?? 0}
                          </span>
                          {isSelected ? (
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* INLINE SEARCH BAR (Desktop & Mobile) */}
            <div className={styles.catalogSearchWrap}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                className={styles.catalogSearchIcon}
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Cari tema, warna, atau gaya..."
                aria-label="Cari tema di katalog"
                className={styles.catalogSearchInput}
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Hapus pencarian"
                  className={styles.catalogSearchClear}
                >
                  ×
                </button>
              ) : null}
            </div>
          </div>

          {searchQuery.trim() ? (
            <div className={styles.catalogFilterMeta}>
              <span>
                Hasil pencarian <strong>&ldquo;{searchQuery.trim()}&rdquo;</strong>
                {selectedCategory !== "semua" ? ` di ${activeCategoryMeta.label}` : ""} ·{" "}
                <strong>{filteredThemes.length}</strong> tema
              </span>
              <button
                type="button"
                onClick={handleResetCatalogFilters}
                className={styles.catalogFilterReset}
              >
                Reset filter
              </button>
            </div>
          ) : null}

          {displayedThemes.length > 0 ? (
            <>
              <div className={styles.themeGrid} data-home-reveal="up">
                {displayedThemes.map((theme, idx) => {
                  const cat = getCategoryById(theme.category);
                  const previewMusicUrl = themePrices?.[theme.id]?.preview_musik_url;
                  const warmPreviewMusic = () => prefetchMusicAsset(previewMusicUrl);
                  return (
                    <article
                      key={`${selectedCategory}-${theme.id}`}
                      className={styles.themeCard}
                      style={{ "--card-stagger": `${Math.min(idx, 7) * 40}ms` } as CSSProperties}
                    >
                      <a
                        href={getThemePreviewPath(theme)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.themePreview}
                        aria-label={`Pratinjau tema ${theme.name}`}
                        onMouseEnter={warmPreviewMusic}
                        onTouchStart={warmPreviewMusic}
                        onFocus={warmPreviewMusic}
                      >
                        {!theme.isActive ? (
                          <span className={styles.unavailablePill}>
                            {/segera hadir|coming soon/i.test(theme.inactiveReason)
                              ? "Segera Hadir"
                              : "Dalam Perbaikan"}
                          </span>
                        ) : theme.hasLiveDemo ? (
                          <span className={styles.demoPill}>Demo Aktif</span>
                        ) : null}
                        <div className={styles.themeCoverInner}>
                          <ThemeCover theme={theme} />
                        </div>
                      </a>

                      <div className={styles.themeCatRow}>
                        <p className={styles.themeCat} style={{ color: cat.color }}>
                          {cat.label}
                        </p>
                        {(() => {
                          if (!theme.isActive) return null;
                          const customBadge = getCatalogBadgeOption(theme.catalogBadge);
                          if (customBadge) {
                            const toneClass =
                              customBadge.value === "unggulan"
                                ? styles.catalogBadgeGold
                                : customBadge.value === "rekomendasi"
                                  ? styles.catalogBadgeIndigo
                                  : customBadge.value === "terlaris"
                                    ? styles.catalogBadgeRose
                                    : styles.catalogBadgeTeal;
                            return (
                              <span className={`${styles.catalogBadgePill} ${toneClass}`}>
                                <span aria-hidden="true">{customBadge.symbol}</span>
                                <span>{customBadge.shortLabel}</span>
                              </span>
                            );
                          }
                          if (theme.id === featuredThemeItem.id) {
                            return (
                              <span className={styles.catalogFeaturedPill}>
                                <span aria-hidden="true">★</span>
                                <span>{featuredBadgeLabel}</span>
                              </span>
                            );
                          }
                          return null;
                        })()}
                      </div>
                      <h3 className={styles.themeName}>{theme.name}</h3>
                      <p className={styles.themeTags}>{theme.tags}</p>
                      <p className={styles.themePrice}>{theme.priceLabel}</p>
                      {!theme.isActive ? (
                        <p className={styles.themePausedNotice}>
                          {theme.inactiveReason || DEFAULT_INACTIVE_REASON}
                        </p>
                      ) : null}

                      <div className={styles.themeActions}>
                        <a
                          href={getThemePreviewPath(theme)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.previewBtn}
                          onMouseEnter={warmPreviewMusic}
                          onTouchStart={warmPreviewMusic}
                          onFocus={warmPreviewMusic}
                        >
                          Pratinjau
                        </a>
                        <button
                          type="button"
                          onClick={() => openOrderModal(theme.id)}
                          className={`${styles.orderBtn} ${
                            !theme.isActive ? styles.orderBtnPaused : ""
                          }`}
                        >
                          Pesan
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {filteredThemes.length > INITIAL_VISIBLE_THEMES ? (
                <div className={styles.catalogPagination}>
                  <div className={styles.catalogProgressWrap}>
                    <span className={styles.catalogProgressLabel}>
                      Menampilkan <strong>{displayedThemes.length}</strong> dari{" "}
                      <strong>{filteredThemes.length}</strong> tema
                    </span>
                    <div className={styles.catalogProgressTrack} aria-hidden="true">
                      <span
                        className={styles.catalogProgressFill}
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((displayedThemes.length / filteredThemes.length) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className={styles.catalogPaginationActions}>
                    {remainingThemes > 0 ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleCount((prev) =>
                              Math.min(filteredThemes.length, prev + LOAD_MORE_STEP)
                            )
                          }
                          className={styles.loadMoreBtn}
                        >
                          <span>
                            Muat {Math.min(LOAD_MORE_STEP, remainingThemes)} Tema Lainnya
                          </span>
                          <span className={styles.loadMoreMeta}>{remainingThemes} tersisa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setVisibleCount(filteredThemes.length)}
                          className={styles.showAllBtn}
                        >
                          Tampilkan Semua ({filteredThemes.length})
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleCollapseCatalog}
                        className={styles.showAllBtn}
                      >
                        Ringkas Tampilan
                      </button>
                    )}
                  </div>
                </div>
              ) : null}
            </>
          ) : !searchQuery.trim() &&
            selectedCategory !== "semua" &&
            categoryCounts[selectedCategory] === 0 ? (
            <div className={`${styles.emptyCatalog} ${styles.emptyCatalogCategory}`}>
              <span className={styles.emptyCatalogBadge}>
                <span
                  className={styles.tabDot}
                  style={{ background: activeCategoryMeta.color ?? "#2C5E6B" }}
                  aria-hidden="true"
                />
                <span>Kategori {activeCategoryMeta.label} · Segera Hadir</span>
              </span>
              <h3 className={styles.emptyCatalogTitle}>
                Koleksi tema {activeCategoryMeta.label} sedang disiapkan
              </h3>
              <p className={styles.emptyCatalogDesc}>
                Sudah memiliki jadwal seminar, workshop, launching, pameran, atau acara komunitas?
                Anda tetap bisa memilih fitur, melihat pratinjau struktur grid, dan memesan konsep
                kustom kategori {activeCategoryMeta.label} sekarang.
              </p>
              <div className={styles.emptyCatalogActions}>
                <button
                  type="button"
                  onClick={() => openOrderModal(undefined, selectedCategory)}
                  className={styles.loadMoreBtn}
                >
                  <span>Pesan Kategori {activeCategoryMeta.label}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetCatalogFilters}
                  className={styles.showAllBtn}
                >
                  Lihat Semua Tema
                </button>
              </div>
            </div>
          ) : (
            <div className={`${styles.emptyCatalog} ${styles.emptyCatalogCategory}`}>
              <p style={{ margin: 0 }}>
                Tidak ada tema yang cocok
                {searchQuery.trim() ? ` dengan pencarian “${searchQuery.trim()}”` : ""}
                {selectedCategory !== "semua" ? ` di kategori ${activeCategoryMeta.label}` : ""}.
              </p>
              <div className={styles.emptyCatalogActions}>
                <a
                  href={buildCustomThemeWaUrl({
                    categoryLabel:
                      selectedCategory !== "semua" ? activeCategoryMeta.label : undefined,
                    query: searchQuery.trim() || undefined,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.customWaBtn}
                >
                  <IconWhatsApp size={16} />
                  <span>
                    {searchQuery.trim()
                      ? `Request Tema “${searchQuery.trim()}” via WhatsApp`
                      : "Request Tema Kustom via WhatsApp"}
                  </span>
                  <span aria-hidden="true">→</span>
                </a>
                <button
                  type="button"
                  onClick={handleResetCatalogFilters}
                  className={styles.showAllBtn}
                >
                  Tampilkan Semua Tema
                </button>
              </div>
            </div>
          )}

          {/* BANNER REQUEST TEMA KUSTOM (MENGGUNAKAN PROPORSI & GAYA IDENTIK CTA BANNER) */}
          <aside className={styles.ctaBanner} aria-label="Request tema undangan kustom" data-home-reveal="scale">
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
              <p className={styles.ctaEyebrow}>Layanan Desain Kustom</p>
              <h3 className={styles.ctaTitle}>
                Ingin tema khusus sesuai{" "}
                <em className={styles.ctaTitleEm}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/flora-tr.png"
                    alt=""
                    aria-hidden="true"
                    className={styles.ctaTitleFlora}
                  />
                  <span className={styles.heroEmText}>keinginan</span>
                </em>{" "}
                Anda?
              </h3>
            </div>
            <a
              href={buildCustomThemeWaUrl({
                categoryLabel:
                  selectedCategory !== "semua" ? activeCategoryMeta.label : undefined,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ctaBtn}
            >
              <IconWhatsApp size={15} />
              <span>Request Tema</span>
              <span aria-hidden="true">→</span>
            </a>
          </aside>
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
          <div className={styles.sectionHeader} data-home-reveal="up">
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
            {PLATFORM_FEATURES.map((feature, idx) => (
              <div
                key={feature.no}
                className={styles.featureItem}
                data-home-reveal="up"
                style={{ "--reveal-delay": `${idx * 60}ms` } as CSSProperties}
              >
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
          <div className={styles.sectionHeader} data-home-reveal="up">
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
            {ORDER_STEPS.map((step, idx) => (
              <div
                key={step.no}
                className={styles.stepCard}
                data-home-reveal="up"
                style={{ "--reveal-delay": `${idx * 85}ms` } as CSSProperties}
              >
                <span className={styles.stepNo}>{step.no}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDesc}>{step.desc}</p>
              </div>
            ))}
          </div>

          <div className={styles.ctaBanner} data-home-reveal="scale">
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
        basePriceNominal={currentOrderBasePrice}
        customerName={customerName}
        customerWhatsapp={customerWhatsapp}
        eventTitle={eventTitle}
        eventDate={eventDate}
        orderNotes={orderNotes}
        voucherInput={voucherInput}
        appliedVoucher={appliedVoucher}
        voucherError={voucherError}
        applyingVoucher={applyingVoucher}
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
        onChangeVoucherInput={(val) => {
          setVoucherInput(val);
          if (voucherError) setVoucherError("");
        }}
        onApplyVoucher={() => void handleApplyVoucher()}
        onRemoveVoucher={handleRemoveVoucher}
        onClose={() => setOrderModalOpen(false)}
        onSubmit={handleSubmitOrder}
        onPayOrder={handlePayOrder}
      />
    </div>
  );
}
