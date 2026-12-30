"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconExternalLink, IconSave } from "@/components/icons";
import {
  CATEGORIES,
  THEMES,
  getCategoryById,
  getThemePreviewPath,
  type CategoryId,
} from "@/lib/catalog";
import { ThemeCover } from "@/themes/ThemeCover";
import { toastError, toastSuccess } from "@/lib/swal";
import {
  CUSTOM_INACTIVE_REASON_KEY,
  DEFAULT_INACTIVE_REASON,
  THEME_CATALOG_BADGE_OPTIONS,
  THEME_INACTIVE_REASONS,
  formatThemePriceLabel,
  getCatalogBadgeOption,
  getEffectiveInactiveReason,
  MAX_THEME_PRICE,
  MIN_THEME_PRICE,
  normalizeCatalogBadge,
  normalizePreviewMusikJudul,
  normalizePreviewMusikTime,
  normalizePreviewMusikUrl,
  normalizeRequestClient,
  normalizeRequestNotes,
  normalizeSortOrder,
  type ThemeCatalogBadge,
  type ThemePriceAdminItem,
} from "@/lib/themePriceFormat";
import {
  FEATURED_MODE_OPTIONS,
  getFeaturedModeOption,
  type FeaturedThemeMode,
  type ResolvedFeaturedTheme,
  type ThemeMetricsMap,
} from "@/lib/featuredThemeFormat";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import PreviewMusicPicker, { type PreviewMusicValue } from "./PreviewMusicPicker";
import styles from "./harga.module.css";

type DraftEntry = {
  nominal: string;
  label_prefix: string;
  is_active: boolean;
  is_hidden: boolean;
  reason_preset: string;
  custom_reason: string;
  custom_name: string;
  custom_tags: string;
  preview_musik_url: string;
  preview_musik_judul: string;
  preview_musik_start: string;
  preview_musik_end: string;
  sort_order: number;
  catalog_badge: ThemeCatalogBadge;
  is_custom_request: boolean;
  request_client: string;
  request_notes: string;
};

function resolveDraftReason(draft: DraftEntry): string {
  if (draft.is_active) return "";
  if (draft.reason_preset === CUSTOM_INACTIVE_REASON_KEY) {
    return draft.custom_reason.trim();
  }
  return draft.reason_preset || DEFAULT_INACTIVE_REASON;
}

function normalizeDraftCustomField(value: string, defaultVal: string): string {
  const clean = value.trim();
  return clean && clean !== defaultVal.trim() ? clean : "";
}

function buildDraftFromItem(item: ThemePriceAdminItem): DraftEntry {
  const isActive = item.is_active !== false;
  const savedReason = (item.inactive_reason || "").trim();
  const isPreset = savedReason ? THEME_INACTIVE_REASONS.includes(savedReason) : true;
  return {
    nominal: String(item.nominal),
    label_prefix: item.label_prefix,
    is_active: isActive,
    is_hidden: !isActive && item.is_hidden === true,
    reason_preset: isActive
      ? DEFAULT_INACTIVE_REASON
      : isPreset
        ? savedReason || DEFAULT_INACTIVE_REASON
        : CUSTOM_INACTIVE_REASON_KEY,
    custom_reason: !isActive && !isPreset ? savedReason : "",
    custom_name: item.custom_name || item.default_name,
    custom_tags: item.custom_tags || item.default_tags,
    preview_musik_url: item.preview_musik_url || "",
    preview_musik_judul: item.preview_musik_judul || "",
    preview_musik_start: item.preview_musik_start || "",
    preview_musik_end: item.preview_musik_end || "",
    sort_order: item.sort_order > 0 ? item.sort_order : 0,
    catalog_badge: normalizeCatalogBadge(item.catalog_badge),
    is_custom_request: item.is_custom_request === true,
    request_client: item.request_client || "",
    request_notes: item.request_notes || "",
  };
}

function buildDraftMap(items: ThemePriceAdminItem[]): Record<string, DraftEntry> {
  const out: Record<string, DraftEntry> = {};
  for (const item of items) {
    out[item.tema_id] = buildDraftFromItem(item);
  }
  return out;
}

export default function HargaTemaClient({
  email,
  initialItems,
  initialFeatured,
  initialMetrics,
  pendingOrdersCount = 0,
}: {
  email: string;
  initialItems: ThemePriceAdminItem[];
  initialFeatured: ResolvedFeaturedTheme;
  initialMetrics: ThemeMetricsMap;
  pendingOrdersCount?: number;
}) {
  const router = useRouter();
  const [items, setItems] = useState<ThemePriceAdminItem[]>(initialItems);
  const [drafts, setDrafts] = useState<Record<string, DraftEntry>>(() =>
    buildDraftMap(initialItems)
  );
  const [featured, setFeatured] = useState<ResolvedFeaturedTheme>(initialFeatured);
  const [metrics, setMetrics] = useState<ThemeMetricsMap>(initialMetrics);
  const [featuredModeDraft, setFeaturedModeDraft] = useState<FeaturedThemeMode>(
    initialFeatured.mode
  );
  const [featuredManualDraft, setFeaturedManualDraft] = useState<string>(
    initialFeatured.manualThemeId
  );
  const [savingFeatured, setSavingFeatured] = useState(false);
  const [pinningThemeId, setPinningThemeId] = useState<string | null>(null);
  const [catalogScope, setCatalogScope] = useState<"public" | "request">("public");
  const [selectedCategory, setSelectedCategory] = useState<"semua" | CategoryId>("semua");
  const [statusFilter, setStatusFilter] = useState<"semua" | "aktif" | "nonaktif">("semua");
  const [requestCategory, setRequestCategory] = useState<"semua" | CategoryId>("semua");
  const [requestSearch, setRequestSearch] = useState("");
  const [copiedPreviewId, setCopiedPreviewId] = useState<string | null>(null);
  const [expandedMetaIds, setExpandedMetaIds] = useState<Record<string, boolean>>({});
  const [expandedMusicIds, setExpandedMusicIds] = useState<Record<string, boolean>>({});
  const [activeAudioPreviewKey, setActiveAudioPreviewKey] = useState<string | null>(null);
  const [bulkMusicOpen, setBulkMusicOpen] = useState(false);
  const [bulkMusic, setBulkMusic] = useState<PreviewMusicValue>({
    preview_musik_url: "",
    preview_musik_judul: "",
    preview_musik_start: "",
    preview_musik_end: "",
  });
  const [search, setSearch] = useState("");
  const [bulkNominal, setBulkNominal] = useState("");
  const [bulkPrefix, setBulkPrefix] = useState("Mulai");
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const originalById = useMemo(() => {
    const map = new Map<string, ThemePriceAdminItem>();
    for (const it of items) map.set(it.tema_id, it);
    return map;
  }, [items]);

  const featuredDirty =
    featuredModeDraft !== featured.mode || featuredManualDraft !== featured.manualThemeId;

  const activeFeaturedItem = originalById.get(featured.themeId) ?? items[0];
  const activeFeaturedModeMeta = getFeaturedModeOption(featured.mode);

  const dirtyIds = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      const d = drafts[item.tema_id];
      if (!d) continue;
      const parsed = Number(d.nominal.replace(/[^0-9]/g, "")) || 0;
      const origActive = item.is_active !== false;
      const origReason = origActive ? "" : getEffectiveInactiveReason(item.inactive_reason);
      const nextReason = d.is_active ? "" : getEffectiveInactiveReason(resolveDraftReason(d));
      const origHidden = !origActive && item.is_hidden === true;
      const nextHidden = !d.is_active && d.is_hidden === true;
      const nextCustomName = normalizeDraftCustomField(d.custom_name, item.default_name);
      const nextCustomTags = normalizeDraftCustomField(d.custom_tags, item.default_tags);
      const nextMusikUrl = normalizePreviewMusikUrl(d.preview_musik_url);
      const nextMusikJudul = nextMusikUrl ? normalizePreviewMusikJudul(d.preview_musik_judul) : "";
      const nextMusikStart = nextMusikUrl ? normalizePreviewMusikTime(d.preview_musik_start) : "";
      const nextMusikEnd = nextMusikUrl ? normalizePreviewMusikTime(d.preview_musik_end) : "";
      const nextSortOrder = normalizeSortOrder(d.sort_order, item.sort_order);
      const nextCatalogBadge = normalizeCatalogBadge(d.catalog_badge);
      const nextIsCustomRequest = d.is_custom_request === true;
      const nextRequestClient = normalizeRequestClient(d.request_client);
      const nextRequestNotes = normalizeRequestNotes(d.request_notes);
      if (
        parsed !== item.nominal ||
        d.label_prefix.trim() !== item.label_prefix.trim() ||
        d.is_active !== origActive ||
        nextReason !== origReason ||
        nextHidden !== origHidden ||
        nextCustomName !== (item.custom_name || "") ||
        nextCustomTags !== (item.custom_tags || "") ||
        nextMusikUrl !== (item.preview_musik_url || "") ||
        nextMusikJudul !== (item.preview_musik_judul || "") ||
        nextMusikStart !== (item.preview_musik_start || "") ||
        nextMusikEnd !== (item.preview_musik_end || "") ||
        nextSortOrder !== item.sort_order ||
        nextCatalogBadge !== normalizeCatalogBadge(item.catalog_badge) ||
        nextIsCustomRequest !== (item.is_custom_request === true) ||
        nextRequestClient !== (item.request_client || "") ||
        nextRequestNotes !== (item.request_notes || "")
      ) {
        set.add(item.tema_id);
      }
    }
    return set;
  }, [items, drafts]);

  const manifestById = useMemo(() => {
    const map = new Map<string, (typeof THEMES)[number]>();
    for (const t of THEMES) map.set(t.id, t);
    return map;
  }, []);

  const publicItems = useMemo(() => {
    return items.filter((item) => {
      const d = drafts[item.tema_id];
      const isReq = d ? d.is_custom_request : item.is_custom_request === true;
      return !isReq;
    });
  }, [items, drafts]);

  const requestItems = useMemo(() => {
    return items.filter((item) => {
      const d = drafts[item.tema_id];
      const isReq = d ? d.is_custom_request : item.is_custom_request === true;
      return isReq;
    });
  }, [items, drafts]);

  const statusCounts = useMemo(() => {
    let aktif = 0;
    let nonaktif = 0;
    let withMusic = 0;
    for (const item of publicItems) {
      const d = drafts[item.tema_id];
      const active = d ? d.is_active : item.is_active !== false;
      if (active) aktif += 1;
      else nonaktif += 1;
      const musikUrl = d ? d.preview_musik_url : item.preview_musik_url;
      if (musikUrl && musikUrl.trim()) withMusic += 1;
    }
    return { aktif, nonaktif, withMusic };
  }, [publicItems, drafts]);

  const categoryOrderIndex = useMemo(() => {
    const map = new Map<string, number>();
    CATEGORIES.forEach((c, idx) => map.set(c.id, idx));
    return map;
  }, []);

  const orderedCategoryIdsMap = useMemo(() => {
    const byCat = new Map<CategoryId, ThemePriceAdminItem[]>();
    for (const item of publicItems) {
      const list = byCat.get(item.category) ?? [];
      list.push(item);
      byCat.set(item.category, list);
    }
    const indexMap = new Map<string, { pos: number; total: number }>();
    for (const [, list] of byCat) {
      const sorted = [...list].sort((a, b) => {
        const ao = drafts[a.tema_id]?.sort_order ?? a.sort_order;
        const bo = drafts[b.tema_id]?.sort_order ?? b.sort_order;
        const sa = ao > 0 ? ao : 9999;
        const sb = bo > 0 ? bo : 9999;
        if (sa !== sb) return sa - sb;
        return items.indexOf(a) - items.indexOf(b);
      });
      sorted.forEach((it, idx) => {
        indexMap.set(it.tema_id, { pos: idx + 1, total: sorted.length });
      });
    }
    return indexMap;
  }, [publicItems, items, drafts]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publicItems
      .filter((item) => {
        if (selectedCategory !== "semua" && item.category !== selectedCategory) return false;
        const d = drafts[item.tema_id];
        const active = d ? d.is_active : item.is_active !== false;
        if (statusFilter === "aktif" && !active) return false;
        if (statusFilter === "nonaktif" && active) return false;
        if (
          q &&
          !item.name.toLowerCase().includes(q) &&
          !item.default_name.toLowerCase().includes(q) &&
          !item.tags.toLowerCase().includes(q) &&
          !item.tema_id.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ca = categoryOrderIndex.get(a.category) ?? 999;
        const cb = categoryOrderIndex.get(b.category) ?? 999;
        if (ca !== cb) return ca - cb;
        const ao = drafts[a.tema_id]?.sort_order ?? a.sort_order;
        const bo = drafts[b.tema_id]?.sort_order ?? b.sort_order;
        const sa = ao > 0 ? ao : 9999;
        const sb = bo > 0 ? bo : 9999;
        if (sa !== sb) return sa - sb;
        return items.indexOf(a) - items.indexOf(b);
      });
  }, [publicItems, items, drafts, selectedCategory, statusFilter, search, categoryOrderIndex]);

  const filteredRequestItems = useMemo(() => {
    const q = requestSearch.trim().toLowerCase();
    return requestItems
      .filter((item) => {
        if (requestCategory !== "semua" && item.category !== requestCategory) return false;
        const d = drafts[item.tema_id];
        const clientText = (d?.request_client ?? item.request_client ?? "").toLowerCase();
        const notesText = (d?.request_notes ?? item.request_notes ?? "").toLowerCase();
        const displayName = (d?.custom_name ?? item.name).toLowerCase();
        if (
          q &&
          !displayName.includes(q) &&
          !item.default_name.toLowerCase().includes(q) &&
          !item.tema_id.toLowerCase().includes(q) &&
          !clientText.includes(q) &&
          !notesText.includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ca = categoryOrderIndex.get(a.category) ?? 999;
        const cb = categoryOrderIndex.get(b.category) ?? 999;
        if (ca !== cb) return ca - cb;
        return items.indexOf(a) - items.indexOf(b);
      });
  }, [requestItems, items, drafts, requestCategory, requestSearch, categoryOrderIndex]);

  const requestCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = { semua: requestItems.length };
    for (const it of requestItems) {
      counts[it.category] = (counts[it.category] || 0) + 1;
    }
    return counts;
  }, [requestItems]);

  const handleCopyPreviewLink = async (item: ThemePriceAdminItem) => {
    const manifest = manifestById.get(item.tema_id);
    if (!manifest || typeof window === "undefined") return;
    const url = `${window.location.origin}${getThemePreviewPath(manifest)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedPreviewId(item.tema_id);
      window.setTimeout(() => {
        setCopiedPreviewId((prev) => (prev === item.tema_id ? null : prev));
      }, 2200);
      void toastSuccess(
        "Link pratinjau tersalin",
        `Tautan ${url} siap ditempel ke WhatsApp klien untuk review.`
      );
    } catch {
      void toastError("Gagal menyalin link", url);
    }
  };

  const moveThemeInCategory = (temaId: string, direction: "up" | "down" | "top") => {
    const target = originalById.get(temaId);
    if (!target) return;

    setDrafts((prev) => {
      const catItems = items
        .filter((it) => {
          if (it.category !== target.category) return false;
          const isReq = prev[it.tema_id]
            ? prev[it.tema_id].is_custom_request
            : it.is_custom_request === true;
          return !isReq;
        })
        .sort((a, b) => {
          const ao = prev[a.tema_id]?.sort_order ?? a.sort_order;
          const bo = prev[b.tema_id]?.sort_order ?? b.sort_order;
          const sa = ao > 0 ? ao : 9999;
          const sb = bo > 0 ? bo : 9999;
          if (sa !== sb) return sa - sb;
          return items.indexOf(a) - items.indexOf(b);
        });

      const idx = catItems.findIndex((it) => it.tema_id === temaId);
      if (idx < 0) return prev;
      if (direction === "up" && idx === 0) return prev;
      if (direction === "top" && idx === 0) return prev;
      if (direction === "down" && idx >= catItems.length - 1) return prev;

      const reordered = [...catItems];
      if (direction === "top") {
        const [moved] = reordered.splice(idx, 1);
        reordered.unshift(moved);
      } else if (direction === "up") {
        const tmp = reordered[idx - 1];
        reordered[idx - 1] = reordered[idx];
        reordered[idx] = tmp;
      } else {
        const tmp = reordered[idx + 1];
        reordered[idx + 1] = reordered[idx];
        reordered[idx] = tmp;
      }

      const next = { ...prev };
      reordered.forEach((it, orderIdx) => {
        const cur = prev[it.tema_id] || buildDraftFromItem(it);
        next[it.tema_id] = {
          ...cur,
          sort_order: orderIdx + 1,
        };
      });
      return next;
    });
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { semua: publicItems.length };
    for (const it of publicItems) {
      counts[it.category] = (counts[it.category] || 0) + 1;
    }
    return counts;
  }, [publicItems]);

  const updateDraft = (temaId: string, patch: Partial<DraftEntry>) => {
    const orig = originalById.get(temaId);
    setDrafts((prev) => ({
      ...prev,
      [temaId]: {
        ...(prev[temaId] ||
          (orig
            ? buildDraftFromItem(orig)
            : {
                nominal: "",
                label_prefix: "Mulai",
                is_active: true,
                is_hidden: false,
                reason_preset: DEFAULT_INACTIVE_REASON,
                custom_reason: "",
                custom_name: "",
                custom_tags: "",
                preview_musik_url: "",
                preview_musik_judul: "",
                preview_musik_start: "",
                preview_musik_end: "",
                sort_order: 0,
                catalog_badge: "",
                is_custom_request: false,
                request_client: "",
                request_notes: "",
              })),
        ...patch,
      },
    }));
  };

  const toggleMetaEditor = (temaId: string) => {
    setExpandedMetaIds((prev) => ({ ...prev, [temaId]: !prev[temaId] }));
  };

  const toggleMusicEditor = (temaId: string) => {
    setExpandedMusicIds((prev) => {
      const nextOpen = !prev[temaId];
      if (!nextOpen && activeAudioPreviewKey?.startsWith(`theme:${temaId}:`)) {
        setActiveAudioPreviewKey(null);
      }
      return { ...prev, [temaId]: nextOpen };
    });
  };

  const handleBulkMusicApply = () => {
    const cleanUrl = normalizePreviewMusikUrl(bulkMusic.preview_musik_url);
    if (!cleanUrl) {
      void toastError(
        "Musik belum dipilih",
        "Pilih lagu dari YouTube, unggah file MP3/M4A, atau tempel URL musik terlebih dahulu."
      );
      return;
    }
    if (filteredItems.length === 0) return;

    const cleanJudul = normalizePreviewMusikJudul(bulkMusic.preview_musik_judul);
    const cleanStart = normalizePreviewMusikTime(bulkMusic.preview_musik_start);
    const cleanEnd = normalizePreviewMusikTime(bulkMusic.preview_musik_end);

    setDrafts((prev) => {
      const next = { ...prev };
      for (const item of filteredItems) {
        const current = prev[item.tema_id] || buildDraftFromItem(item);
        next[item.tema_id] = {
          ...current,
          preview_musik_url: cleanUrl,
          preview_musik_judul: cleanJudul,
          preview_musik_start: cleanStart,
          preview_musik_end: cleanEnd,
        };
      }
      return next;
    });

    const scopeLabel =
      selectedCategory === "semua"
        ? `${filteredItems.length} tema yang tampil`
        : `semua tema ${getCategoryById(selectedCategory).label} (${filteredItems.length} tema)`;
    void toastSuccess(
      "Musik pratinjau diterapkan ke draf",
      `${cleanJudul || "Musik pratinjau"} diterapkan ke ${scopeLabel}. Klik Simpan Perubahan untuk mengaktifkan.`
    );
  };

  const handleBulkMusicClear = () => {
    if (filteredItems.length === 0) return;
    setDrafts((prev) => {
      const next = { ...prev };
      for (const item of filteredItems) {
        const current = prev[item.tema_id] || buildDraftFromItem(item);
        next[item.tema_id] = {
          ...current,
          preview_musik_url: "",
          preview_musik_judul: "",
          preview_musik_start: "",
          preview_musik_end: "",
        };
      }
      return next;
    });
    const scopeLabel =
      selectedCategory === "semua"
        ? `${filteredItems.length} tema yang tampil`
        : `semua tema ${getCategoryById(selectedCategory).label} (${filteredItems.length} tema)`;
    void toastSuccess(
      "Musik pratinjau dihapus dari draf",
      `Musik pratinjau dikosongkan untuk ${scopeLabel}. Klik Simpan Perubahan untuk menyimpan.`
    );
  };

  const resetOne = (temaId: string) => {
    const orig = originalById.get(temaId);
    if (!orig) return;
    setDrafts((prev) => ({
      ...prev,
      [temaId]: buildDraftFromItem(orig),
    }));
  };

  const resetAll = () => {
    setDrafts(buildDraftMap(items));
  };

  const handleBulkApply = () => {
    const cleanNum = Number(bulkNominal.replace(/[^0-9]/g, ""));
    if (!Number.isFinite(cleanNum) || cleanNum < MIN_THEME_PRICE || cleanNum > MAX_THEME_PRICE) {
      void toastError(
        "Nominal tidak valid",
        "Masukkan nominal harga antara Rp 1.000 hingga Rp 100.000.000."
      );
      return;
    }
    if (filteredItems.length === 0) return;

    setDrafts((prev) => {
      const next = { ...prev };
      for (const item of filteredItems) {
        const current = prev[item.tema_id] || buildDraftFromItem(item);
        next[item.tema_id] = {
          ...current,
          nominal: String(Math.round(cleanNum)),
          label_prefix: bulkPrefix,
        };
      }
      return next;
    });

    const scopeLabel =
      selectedCategory === "semua"
        ? `${filteredItems.length} tema yang tampil`
        : `semua tema ${getCategoryById(selectedCategory).label} (${filteredItems.length} tema)`;
    void toastSuccess(
      "Harga diterapkan ke draf",
      `${formatThemePriceLabel(cleanNum, bulkPrefix)} diterapkan ke ${scopeLabel}. Klik Simpan Perubahan untuk mengaktifkan.`
    );
  };

  const handleSave = async () => {
    if (dirtyIds.size === 0) return;

    const updates: Array<{
      tema_id: string;
      nominal: number;
      label_prefix: string;
      is_active: boolean;
      inactive_reason: string;
      is_hidden: boolean;
      custom_name: string;
      custom_tags: string;
      preview_musik_url: string;
      preview_musik_judul: string;
      preview_musik_start: string;
      preview_musik_end: string;
      sort_order: number;
      catalog_badge: ThemeCatalogBadge;
      is_custom_request: boolean;
      request_client: string;
      request_notes: string;
    }> = [];
    for (const temaId of dirtyIds) {
      const orig = originalById.get(temaId);
      const d = drafts[temaId];
      const parsed = Number((d?.nominal || "").replace(/[^0-9]/g, ""));
      if (!Number.isFinite(parsed) || parsed < MIN_THEME_PRICE || parsed > MAX_THEME_PRICE) {
        const name = orig?.name || temaId;
        void toastError(
          "Nominal tidak valid",
          `Harga untuk tema "${name}" harus antara Rp 1.000 hingga Rp 100.000.000.`
        );
        return;
      }
      const isActive = d ? d.is_active : true;
      if (!isActive && d?.reason_preset === CUSTOM_INACTIVE_REASON_KEY && !d.custom_reason.trim()) {
        const name = orig?.name || temaId;
        void toastError(
          "Alasan belum diisi",
          `Tulis alasan kustom untuk tema "${name}" atau pilih alasan dari dropdown.`
        );
        return;
      }
      const nextCustomName =
        d && orig ? normalizeDraftCustomField(d.custom_name, orig.default_name) : "";
      const nextCustomTags =
        d && orig ? normalizeDraftCustomField(d.custom_tags, orig.default_tags) : "";
      const nextMusikUrl = normalizePreviewMusikUrl(d?.preview_musik_url);
      updates.push({
        tema_id: temaId,
        nominal: Math.round(parsed),
        label_prefix: (d?.label_prefix ?? "").trim(),
        is_active: isActive,
        inactive_reason: isActive ? "" : getEffectiveInactiveReason(d ? resolveDraftReason(d) : ""),
        is_hidden: !isActive && Boolean(d?.is_hidden),
        custom_name: nextCustomName,
        custom_tags: nextCustomTags,
        preview_musik_url: nextMusikUrl,
        preview_musik_judul: nextMusikUrl ? normalizePreviewMusikJudul(d?.preview_musik_judul) : "",
        preview_musik_start: nextMusikUrl ? normalizePreviewMusikTime(d?.preview_musik_start) : "",
        preview_musik_end: nextMusikUrl ? normalizePreviewMusikTime(d?.preview_musik_end) : "",
        sort_order: normalizeSortOrder(d?.sort_order, orig?.sort_order ?? 0),
        catalog_badge: normalizeCatalogBadge(d?.catalog_badge),
        is_custom_request: d ? d.is_custom_request === true : orig?.is_custom_request === true,
        request_client: normalizeRequestClient(d?.request_client),
        request_notes: normalizeRequestNotes(d?.request_notes),
      });
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/theme-prices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.replace("/login?next=/admin/harga");
        router.refresh();
        return;
      }
      if (!res.ok || !Array.isArray(data.items)) {
        void toastError("Gagal menyimpan", data.error || "Gagal menyimpan harga tema.");
        return;
      }
      const nextItems = data.items as ThemePriceAdminItem[];
      setItems(nextItems);
      setDrafts(buildDraftMap(nextItems));
      if (data.featured) {
        const nextFeatured = data.featured as ResolvedFeaturedTheme;
        setFeatured(nextFeatured);
        setFeaturedModeDraft(nextFeatured.mode);
        setFeaturedManualDraft(nextFeatured.manualThemeId);
      }
      if (data.metrics) {
        setMetrics(data.metrics as ThemeMetricsMap);
      }
      void toastSuccess(
        "Pengaturan tema tersimpan",
        `${updates.length} tema diperbarui. Urutan, lencana sorotan, nama, tag, harga, musik pratinjau, dan status katalog langsung tersinkronisasi.`
      );
    } catch {
      void toastError("Koneksi terputus", "Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFeatured = async (override?: {
    mode: FeaturedThemeMode;
    manualThemeId: string;
  }) => {
    const targetMode = override ? override.mode : featuredModeDraft;
    const targetManualId = override ? override.manualThemeId : featuredManualDraft;
    if (override) {
      setPinningThemeId(targetManualId);
    } else {
      setSavingFeatured(true);
    }

    try {
      const res = await fetch("/api/admin/featured-theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: targetMode,
          manual_theme_id: targetManualId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.replace("/login?next=/admin/harga");
        router.refresh();
        return;
      }
      if (!res.ok || !data.featured) {
        void toastError(
          "Gagal menyimpan tema unggulan",
          data.error || "Terjadi kesalahan saat memperbarui tema unggulan."
        );
        return;
      }
      const nextFeatured = data.featured as ResolvedFeaturedTheme;
      setFeatured(nextFeatured);
      setFeaturedModeDraft(nextFeatured.mode);
      setFeaturedManualDraft(nextFeatured.manualThemeId);
      if (data.metrics) {
        setMetrics(data.metrics as ThemeMetricsMap);
      }
      const nextName = originalById.get(nextFeatured.themeId)?.name || nextFeatured.themeId;
      void toastSuccess(
        "Tema unggulan diperbarui",
        `Hero beranda sekarang menampilkan "${nextName}" (${getFeaturedModeOption(nextFeatured.mode).shortLabel}).`
      );
    } catch {
      void toastError("Koneksi terputus", "Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSavingFeatured(false);
      setPinningThemeId(null);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <AdminShell
      email={email}
      pendingOrdersCount={pendingOrdersCount}
      onLogout={handleLogout}
      loggingOut={loggingOut}
      eyebrow="Pengaturan Katalog"
      title="Kelola Tema & Harga"
      subtitle="Atur nama tampil, tag orientasi, nominal harga, musik pratinjau, status aktif/nonaktif, dan tema unggulan tanpa mengubah kode. Tema nonaktif dapat tetap tampil untuk pratinjau atau disembunyikan sementara saat rombak total konsep."
      status={
        <span
          className={`${shellStyles.pill} ${
            dirtyIds.size > 0 ? shellStyles.pillAmber : shellStyles.pillSage
          }`}
        >
          <span className={shellStyles.pillDot} />
          {dirtyIds.size > 0 ? `${dirtyIds.size} perubahan belum disimpan` : "Semua tersimpan"}
        </span>
      }
      actions={
        <a
          href="/#katalog"
          target="_blank"
          rel="noopener noreferrer"
          className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
        >
          <span>Lihat Katalog</span>
          <IconExternalLink size={13} />
        </a>
      }
    >
      <div className={styles.stack}>
        {/* 2-TAB UTAMA: KATALOG PUBLIK VS KATALOG REQUEST (EKSKLUSIF) */}
        <div className={styles.scopeTabs} role="tablist" aria-label="Pilih katalog tema">
          <button
            type="button"
            role="tab"
            aria-selected={catalogScope === "public"}
            onClick={() => setCatalogScope("public")}
            className={`${styles.scopeTabBtn} ${
              catalogScope === "public" ? styles.scopeTabBtnActive : ""
            }`}
          >
            <span className={styles.scopeTabTitle}>Katalog Publik</span>
            <span className={styles.scopeTabBadge}>{publicItems.length}</span>
            <span className={styles.scopeTabDesc}>
              Tampil di etalase beranda &amp; pemesanan umum
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={catalogScope === "request"}
            onClick={() => setCatalogScope("request")}
            className={`${styles.scopeTabBtn} ${
              catalogScope === "request" ? styles.scopeTabBtnRequestActive : ""
            }`}
          >
            <span className={styles.scopeTabTitle}>✦ Katalog Request (Eksklusif)</span>
            <span className={styles.scopeTabBadge}>{requestItems.length}</span>
            <span className={styles.scopeTabDesc}>
              Khusus hasil request klien · tersembunyi dari publik
            </span>
          </button>
        </div>

        {catalogScope === "public" ? (
          <>
        {/* PENGATURAN TEMA UNGGULAN (MODE HYBRID: MANUAL + OTOMATIS) */}
        <section className={styles.featuredCard} aria-label="Pengaturan Tema Unggulan">
          <div className={styles.featuredHeader}>
            <div className={styles.featuredHeaderLeft}>
              <span className={styles.featuredEyebrow}>★ Hero Beranda · Mode Hybrid</span>
              <h2 className={styles.featuredTitle}>Pengaturan Tema Unggulan</h2>
              <p className={styles.featuredDesc}>
                Pilih apakah tema unggulan di Hero beranda ditentukan manual oleh admin, otomatis
                dari tema terbanyak dibeli, atau otomatis dari skor gabungan pembelian &amp;
                kunjungan pratinjau.
              </p>
            </div>

            {activeFeaturedItem ? (
              <div className={styles.featuredLiveBox}>
                <span className={styles.featuredLiveLabel}>Sedang Tampil di Hero</span>
                <div className={styles.featuredLiveTheme}>
                  <span
                    className={styles.featuredLiveDot}
                    style={{ background: activeFeaturedItem.accent }}
                    aria-hidden="true"
                  />
                  <strong>{activeFeaturedItem.name}</strong>
                </div>
                <span className={styles.featuredLiveMeta}>
                  {featured.badgeLabel} · {activeFeaturedModeMeta.shortLabel}
                </span>
                <span className={styles.featuredLiveStats}>
                  {featured.ordersCount} dibeli · {featured.previewViews} pratinjau
                  {featured.usedFallback ? " · pakai cadangan" : ""}
                </span>
              </div>
            ) : null}
          </div>

          <div className={styles.featuredModeGrid} role="radiogroup" aria-label="Mode tema unggulan">
            {FEATURED_MODE_OPTIONS.map((opt) => {
              const selected = featuredModeDraft === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setFeaturedModeDraft(opt.id)}
                  className={`${styles.featuredModeBtn} ${
                    selected ? styles.featuredModeBtnActive : ""
                  }`}
                >
                  <div className={styles.featuredModeTop}>
                    <span className={styles.featuredRadio} aria-hidden="true" />
                    <span className={styles.featuredModeName}>{opt.label}</span>
                  </div>
                  <span className={styles.featuredModeDesc}>{opt.description}</span>
                </button>
              );
            })}
          </div>

          <div className={styles.featuredFooter}>
            <div className={styles.fieldCol} style={{ flex: "1 1 280px" }}>
              <label htmlFor="featured-manual-select" className={styles.fieldLabel}>
                {featuredModeDraft === "manual"
                  ? "Tema Unggulan Pilihan Admin"
                  : "Tema Cadangan / Fallback (Jika Data Masih Kosong)"}
              </label>
              <select
                id="featured-manual-select"
                value={featuredManualDraft}
                onChange={(e) => setFeaturedManualDraft(e.target.value)}
                className={styles.select}
              >
                {CATEGORIES.map((cat) => {
                  const catItems = publicItems.filter((it) => it.category === cat.id);
                  if (catItems.length === 0) return null;
                  return (
                    <optgroup key={cat.id} label={cat.label}>
                      {catItems.map((it) => {
                        const m = metrics[it.tema_id];
                        const statSuffix = m
                          ? ` (${m.ordersCount} beli · ${m.previewViews} lihat)`
                          : "";
                        return (
                          <option key={it.tema_id} value={it.tema_id}>
                            {it.name}
                            {it.is_active === false ? " [Nonaktif]" : ""}
                            {statSuffix}
                          </option>
                        );
                      })}
                    </optgroup>
                  );
                })}
              </select>
            </div>

            <button
              type="button"
              onClick={() => void handleSaveFeatured()}
              disabled={savingFeatured || !featuredDirty}
              className={styles.btnPrimary}
            >
              <IconSave size={14} />
              <span>
                {savingFeatured
                  ? "Menyimpan..."
                  : featuredDirty
                    ? "Simpan Tema Unggulan"
                    : "Tema Unggulan Tersimpan"}
              </span>
            </button>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.toolbar}>
            <div className={styles.tabs} role="tablist" aria-label="Filter kategori tema">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "semua"}
                className={`${styles.tabBtn} ${
                  selectedCategory === "semua" ? styles.tabBtnActive : ""
                }`}
                onClick={() => setSelectedCategory("semua")}
              >
                <span>Semua</span>
                <span className={styles.tabCount}>({categoryCounts.semua || 0})</span>
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  className={`${styles.tabBtn} ${
                    selectedCategory === cat.id ? styles.tabBtnActive : ""
                  }`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  <span>{cat.label}</span>
                  <span className={styles.tabCount}>({categoryCounts[cat.id] || 0})</span>
                </button>
              ))}
            </div>

            <div className={styles.toolbarRight}>
              <div className={styles.statusFilterGroup} role="group" aria-label="Filter status tema">
                <button
                  type="button"
                  onClick={() => setStatusFilter("semua")}
                  className={`${styles.statusFilterBtn} ${
                    statusFilter === "semua" ? styles.statusFilterBtnActive : ""
                  }`}
                >
                  Semua
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("aktif")}
                  className={`${styles.statusFilterBtn} ${
                    statusFilter === "aktif" ? styles.statusFilterBtnActive : ""
                  }`}
                >
                  Aktif ({statusCounts.aktif})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("nonaktif")}
                  className={`${styles.statusFilterBtn} ${
                    statusFilter === "nonaktif" ? styles.statusFilterBtnActive : ""
                  }`}
                >
                  Nonaktif ({statusCounts.nonaktif})
                </button>
              </div>

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau slug tema..."
                className={styles.searchInput}
                aria-label="Cari nama atau slug tema"
              />
            </div>
          </div>

          <div className={styles.bulkBar}>
            <div className={styles.bulkIntro}>
              <span className={styles.bulkTitle}>Atur Harga Massal</span>
              <span className={styles.bulkDesc}>
                Terapkan nominal yang sama ke seluruh{" "}
                <strong>
                  {selectedCategory === "semua"
                    ? "tema yang sedang tampil"
                    : `tema ${getCategoryById(selectedCategory).label}`}
                </strong>{" "}
                ({filteredItems.length} tema).
              </span>
            </div>

            <div className={styles.bulkControls}>
              <div className={styles.fieldCol}>
                <label htmlFor="bulk-nominal" className={styles.fieldLabel}>
                  Nominal
                </label>
                <div className={styles.priceInputWrap}>
                  <span className={styles.pricePrefixRp}>Rp</span>
                  <input
                    id="bulk-nominal"
                    type="text"
                    inputMode="numeric"
                    value={bulkNominal}
                    onChange={(e) => setBulkNominal(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="129000"
                    className={styles.priceInput}
                  />
                </div>
              </div>

              <div className={styles.fieldCol}>
                <label htmlFor="bulk-prefix" className={styles.fieldLabel}>
                  Awalan Label
                </label>
                <select
                  id="bulk-prefix"
                  value={bulkPrefix}
                  onChange={(e) => setBulkPrefix(e.target.value)}
                  className={styles.select}
                >
                  <option value="Mulai">Mulai Rp ...</option>
                  <option value="">Harga pas (Rp ...)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleBulkApply}
                disabled={!bulkNominal || filteredItems.length === 0}
                className={styles.btnSecondary}
              >
                Terapkan ({filteredItems.length})
              </button>
            </div>
          </div>

          <div className={styles.bulkMusicCard}>
            <div className={styles.bulkMusicHeader}>
              <div className={styles.bulkIntro}>
                <span className={styles.bulkTitle}>
                  ♪ Musik Pratinjau Massal ({statusCounts.withMusic}/{items.length} tema bermusik)
                </span>
                <span className={styles.bulkDesc}>
                  Pasang satu lagu latar yang sama ke seluruh{" "}
                  <strong>
                    {selectedCategory === "semua"
                      ? "tema yang sedang tampil"
                      : `tema ${getCategoryById(selectedCategory).label}`}
                  </strong>{" "}
                  ({filteredItems.length} tema) agar calon pembeli langsung merasakan suasana audio
                  saat membuka pratinjau.
                </span>
              </div>

              <button
                type="button"
                aria-expanded={bulkMusicOpen}
                onClick={() => {
                  setBulkMusicOpen((cur) => {
                    if (cur && activeAudioPreviewKey?.startsWith("bulk:")) {
                      setActiveAudioPreviewKey(null);
                    }
                    return !cur;
                  });
                }}
                className={bulkMusicOpen ? styles.metaEditBtnOpen : styles.btnSecondary}
                style={{ height: 36, padding: "0 14px", fontSize: 12 }}
              >
                {bulkMusicOpen ? "Tutup Panel Musik Massal" : "♪ Atur Musik Massal"}
              </button>
            </div>

            {bulkMusicOpen ? (
              <div className={styles.bulkMusicBody}>
                <PreviewMusicPicker
                  scopeId="bulk"
                  value={bulkMusic}
                  onChange={(patch) => setBulkMusic((prev) => ({ ...prev, ...patch }))}
                  defaultQueryHint={
                    selectedCategory === "pernikahan"
                      ? "instrumental piano romantis pernikahan"
                      : selectedCategory === "syukuran"
                        ? "instrumental islami lembut akustik"
                        : selectedCategory === "event"
                          ? "ambient lounge corporate jazz instrumental"
                          : "instrumental akustik lembut undangan"
                  }
                  activePreviewKey={activeAudioPreviewKey}
                  onTogglePreview={setActiveAudioPreviewKey}
                  footerActions={
                    <>
                      <button
                        type="button"
                        disabled={!bulkMusic.preview_musik_url.trim() || filteredItems.length === 0}
                        onClick={handleBulkMusicApply}
                        className={styles.btnPrimary}
                        style={{ height: 34, padding: "0 14px", fontSize: 12 }}
                      >
                        Terapkan ke {filteredItems.length} Tema
                      </button>
                      <button
                        type="button"
                        disabled={filteredItems.length === 0}
                        onClick={handleBulkMusicClear}
                        className={styles.btnGhost}
                        style={{ height: 34, padding: "0 12px" }}
                      >
                        Kosongkan ({filteredItems.length})
                      </button>
                    </>
                  }
                />
              </div>
            ) : null}
          </div>

          <div className={styles.list}>
            {filteredItems.length === 0 ? (
              <div className={styles.empty}>Tidak ada tema yang cocok dengan filter.</div>
            ) : (
              filteredItems.map((item) => {
                const draft = drafts[item.tema_id] || buildDraftFromItem(item);
                const numericVal = Number(draft.nominal.replace(/[^0-9]/g, "")) || 0;
                const isDirty = dirtyIds.has(item.tema_id);
                const cat = getCategoryById(item.category);
                const effectiveReason = getEffectiveInactiveReason(resolveDraftReason(draft));
                const itemMetrics = metrics[item.tema_id] || {
                  ordersCount: 0,
                  previewViews: 0,
                  popularityScore: 0,
                };
                const isLiveHero = featured.themeId === item.tema_id;
                const isPinnedManual =
                  featured.mode === "manual" && featured.manualThemeId === item.tema_id;
                const liveDisplayName = draft.custom_name.trim() || item.default_name;
                const liveDisplayTags = draft.custom_tags.trim() || item.default_tags;
                const hasCustomMeta =
                  Boolean(normalizeDraftCustomField(draft.custom_name, item.default_name)) ||
                  Boolean(normalizeDraftCustomField(draft.custom_tags, item.default_tags));
                const metaOpen = Boolean(expandedMetaIds[item.tema_id]);
                const musicOpen = Boolean(expandedMusicIds[item.tema_id]);
                const hasPreviewMusic = Boolean(draft.preview_musik_url.trim());
                const orderMeta = orderedCategoryIdsMap.get(item.tema_id) || {
                  pos: 1,
                  total: 1,
                };
                const catalogBadgeMeta = getCatalogBadgeOption(draft.catalog_badge);

                return (
                  <div
                    key={item.tema_id}
                    className={`${styles.rowWrap} ${isDirty ? styles.rowDirty : ""} ${
                      !draft.is_active ? styles.rowInactive : ""
                    }`}
                  >
                    <div className={styles.row}>
                      <div className={styles.themeInfo}>
                        <div className={styles.swatch} style={{ background: item.bg }}>
                          <span
                            className={styles.swatchDot}
                            style={{ background: item.accent }}
                          />
                        </div>
                        <div className={styles.themeMeta}>
                          <div className={styles.themeNameRow}>
                            <span className={styles.orderIndexPill} title={`Urutan ke-${orderMeta.pos} di kategori ${cat.label}`}>
                              #{orderMeta.pos}
                            </span>
                            <span className={styles.themeName}>{liveDisplayName}</span>
                            <span className={styles.catBadge}>{cat.label}</span>
                            {catalogBadgeMeta ? (
                              <span
                                className={`${styles.rowCatalogBadge} ${
                                  catalogBadgeMeta.value === "unggulan"
                                    ? styles.rowCatalogBadgeGold
                                    : catalogBadgeMeta.value === "rekomendasi"
                                      ? styles.rowCatalogBadgeIndigo
                                      : catalogBadgeMeta.value === "terlaris"
                                        ? styles.rowCatalogBadgeRose
                                        : styles.rowCatalogBadgeTeal
                                }`}
                              >
                                {catalogBadgeMeta.label}
                              </span>
                            ) : null}
                            {hasCustomMeta ? (
                              <span className={styles.customMetaBadge}>Kustom</span>
                            ) : null}
                            {hasPreviewMusic ? (
                              <span
                                className={styles.musicBadge}
                                title={
                                  draft.preview_musik_judul.trim() || draft.preview_musik_url.trim()
                                }
                              >
                                ♪ {draft.preview_musik_judul.trim() || "Musik Aktif"}
                              </span>
                            ) : null}
                            {isLiveHero ? (
                              <span className={styles.featuredRowBadge}>★ Hero</span>
                            ) : null}
                            {!draft.is_active ? (
                              <span className={styles.inactiveBadge}>
                                {draft.is_hidden ? "Disembunyikan" : "Nonaktif"}
                              </span>
                            ) : null}
                            {isDirty ? <span className={styles.dirtyBadge}>Diubah</span> : null}
                          </div>
                          <span className={styles.themeSub}>
                            {liveDisplayTags} · {item.tema_id} · {itemMetrics.ordersCount} dibeli ·{" "}
                            {itemMetrics.previewViews} pratinjau
                          </span>
                        </div>
                      </div>

                      <div className={styles.fieldCol}>
                        <label htmlFor={`price-${item.tema_id}`} className={styles.fieldLabel}>
                          Nominal (Rp)
                        </label>
                        <div className={styles.priceInputWrap}>
                          <span className={styles.pricePrefixRp}>Rp</span>
                          <input
                            id={`price-${item.tema_id}`}
                            type="text"
                            inputMode="numeric"
                            value={draft.nominal}
                            onChange={(e) =>
                              updateDraft(item.tema_id, {
                                nominal: e.target.value.replace(/[^0-9]/g, ""),
                              })
                            }
                            className={styles.priceInput}
                          />
                        </div>
                      </div>

                      <div className={styles.fieldCol}>
                        <label htmlFor={`prefix-${item.tema_id}`} className={styles.fieldLabel}>
                          Format Tampilan
                        </label>
                        <select
                          id={`prefix-${item.tema_id}`}
                          value={draft.label_prefix}
                          onChange={(e) =>
                            updateDraft(item.tema_id, { label_prefix: e.target.value })
                          }
                          className={styles.select}
                        >
                          <option value="Mulai">Mulai Rp ...</option>
                          <option value="">Harga pas (Rp ...)</option>
                        </select>
                      </div>

                      <div className={styles.fieldCol}>
                        <span className={styles.fieldLabel}>Status Pesan</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={draft.is_active}
                          aria-label={`Ubah status aktif tema ${liveDisplayName}`}
                          onClick={() => {
                            const nextActive = !draft.is_active;
                            updateDraft(item.tema_id, {
                              is_active: nextActive,
                              is_hidden: nextActive ? false : draft.is_hidden,
                              reason_preset:
                                draft.reason_preset || DEFAULT_INACTIVE_REASON,
                            });
                          }}
                          className={`${styles.statusToggle} ${
                            draft.is_active ? styles.statusToggleOn : styles.statusToggleOff
                          }`}
                        >
                          <span className={styles.statusToggleTrack} aria-hidden="true">
                            <span className={styles.statusToggleThumb} />
                          </span>
                          <span>{draft.is_active ? "Aktif" : "Nonaktif"}</span>
                        </button>
                      </div>

                      <div className={styles.previewPill} title="Tampilan di katalog">
                        {numericVal > 0
                          ? formatThemePriceLabel(numericVal, draft.label_prefix)
                          : "Nominal belum valid"}
                      </div>

                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          onClick={() => toggleMusicEditor(item.tema_id)}
                          aria-expanded={musicOpen}
                          className={`${styles.musicBtn} ${
                            hasPreviewMusic ? styles.musicBtnHasTrack : ""
                          } ${musicOpen ? styles.musicBtnOpen : ""}`}
                          title="Atur musik latar untuk halaman pratinjau tema ini"
                        >
                          {musicOpen ? "Tutup Musik" : hasPreviewMusic ? "♪ Musik" : "♪ + Musik"}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleMetaEditor(item.tema_id)}
                          aria-expanded={metaOpen}
                          className={`${styles.metaEditBtn} ${
                            metaOpen ? styles.metaEditBtnOpen : ""
                          }`}
                          title="Ubah nama tampil dan tag orientasi tema"
                        >
                          {metaOpen ? "Tutup Edit" : "Edit Nama & Tag"}
                        </button>
                        <button
                          type="button"
                          disabled={
                            !draft.is_active ||
                            isPinnedManual ||
                            pinningThemeId === item.tema_id ||
                            savingFeatured
                          }
                          onClick={() =>
                            void handleSaveFeatured({
                              mode: "manual",
                              manualThemeId: item.tema_id,
                            })
                          }
                          className={`${styles.pinBtn} ${isPinnedManual ? styles.pinBtnActive : ""}`}
                          title={
                            !draft.is_active
                              ? "Aktifkan tema terlebih dahulu untuk menjadikannya unggulan"
                              : isPinnedManual
                                ? "Tema ini sedang dipin sebagai unggulan manual"
                                : "Jadikan tema unggulan di Hero beranda"
                          }
                        >
                          {pinningThemeId === item.tema_id
                            ? "..."
                            : isPinnedManual
                              ? "★ Unggulan"
                              : "☆ Unggulan"}
                        </button>
                        {isDirty ? (
                          <button
                            type="button"
                            onClick={() => resetOne(item.tema_id)}
                            className={styles.btnGhost}
                          >
                            Batal
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className={styles.catalogControlsBar}>
                      <div className={styles.orderControlsGroup}>
                        <span className={styles.catalogControlsLabel}>
                          Urutan di {cat.label}: <strong>#{orderMeta.pos}</strong>/{orderMeta.total}
                        </span>
                        <div className={styles.orderBtns}>
                          <button
                            type="button"
                            disabled={orderMeta.pos <= 1}
                            onClick={() => moveThemeInCategory(item.tema_id, "top")}
                            className={styles.orderBtn}
                            title={`Pindahkan ${liveDisplayName} ke posisi paling atas di kategori ${cat.label}`}
                          >
                            ⤒ Atas
                          </button>
                          <button
                            type="button"
                            disabled={orderMeta.pos <= 1}
                            onClick={() => moveThemeInCategory(item.tema_id, "up")}
                            className={styles.orderBtn}
                            title="Geser naik 1 posisi"
                          >
                            ↑ Naik
                          </button>
                          <button
                            type="button"
                            disabled={orderMeta.pos >= orderMeta.total}
                            onClick={() => moveThemeInCategory(item.tema_id, "down")}
                            className={styles.orderBtn}
                            title="Geser turun 1 posisi"
                          >
                            ↓ Turun
                          </button>
                        </div>
                      </div>

                      <div className={styles.badgeControlGroup}>
                        <label
                          htmlFor={`badge-${item.tema_id}`}
                          className={styles.catalogControlsLabel}
                        >
                          Lencana Sorotan:
                        </label>
                        <select
                          id={`badge-${item.tema_id}`}
                          value={draft.catalog_badge}
                          onChange={(e) =>
                            updateDraft(item.tema_id, {
                              catalog_badge: normalizeCatalogBadge(e.target.value),
                            })
                          }
                          className={styles.badgeSelect}
                        >
                          {THEME_CATALOG_BADGE_OPTIONS.map((opt) => (
                            <option key={opt.value || "none"} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft(item.tema_id, {
                              is_custom_request: true,
                              is_active: true,
                              is_hidden: false,
                            })
                          }
                          className={styles.moveScopeBtn}
                          title="Pindahkan tema ini ke Katalog Request (Eksklusif) agar tidak tampil di etalase publik"
                        >
                          ✦ Pindah ke Request
                        </button>
                      </div>
                    </div>

                    {musicOpen ? (
                      <div className={styles.musicEditBar}>
                        <PreviewMusicPicker
                          scopeId={`theme:${item.tema_id}`}
                          value={{
                            preview_musik_url: draft.preview_musik_url,
                            preview_musik_judul: draft.preview_musik_judul,
                            preview_musik_start: draft.preview_musik_start,
                            preview_musik_end: draft.preview_musik_end,
                          }}
                          onChange={(patch) => updateDraft(item.tema_id, patch)}
                          defaultQueryHint={`${cat.label.toLowerCase()} instrumental`}
                          activePreviewKey={activeAudioPreviewKey}
                          onTogglePreview={setActiveAudioPreviewKey}
                        />
                        <p className={styles.metaEditHint}>
                          Musik ini otomatis diputar di latar saat pengunjung membuka pratinjau{" "}
                          <code>
                            /{item.category}/{item.tema_id}
                          </code>
                          . Tidak memengaruhi lagu undangan pembeli.
                        </p>
                      </div>
                    ) : null}

                    {metaOpen ? (
                      <div className={styles.metaEditBar}>
                        <div className={styles.metaEditControls}>
                          <div className={styles.fieldCol} style={{ flex: "1 1 230px" }}>
                            <label
                              htmlFor={`name-${item.tema_id}`}
                              className={styles.fieldLabel}
                            >
                              Nama Tampil di Katalog &amp; Pesanan
                            </label>
                            <input
                              id={`name-${item.tema_id}`}
                              type="text"
                              maxLength={120}
                              value={draft.custom_name}
                              onChange={(e) =>
                                updateDraft(item.tema_id, {
                                  custom_name: e.target.value,
                                })
                              }
                              placeholder={item.default_name}
                              className={styles.customReasonInput}
                            />
                          </div>

                          <div className={styles.fieldCol} style={{ flex: "1.2 1 260px" }}>
                            <label
                              htmlFor={`tags-${item.tema_id}`}
                              className={styles.fieldLabel}
                            >
                              Tag / Orientasi Tema (Tampil di Bawah Nama)
                            </label>
                            <input
                              id={`tags-${item.tema_id}`}
                              type="text"
                              maxLength={160}
                              value={draft.custom_tags}
                              onChange={(e) =>
                                updateDraft(item.tema_id, {
                                  custom_tags: e.target.value,
                                })
                              }
                              placeholder={item.default_tags}
                              className={styles.customReasonInput}
                            />
                          </div>

                          <button
                            type="button"
                            disabled={!hasCustomMeta}
                            onClick={() =>
                              updateDraft(item.tema_id, {
                                custom_name: item.default_name,
                                custom_tags: item.default_tags,
                              })
                            }
                            className={styles.btnGhost}
                            style={{ height: 38, padding: "0 12px" }}
                          >
                            Reset Bawaan
                          </button>
                        </div>

                        <p className={styles.metaEditHint}>
                          Nama bawaan: <strong>{item.default_name}</strong> · ID permanen:{" "}
                          <code>{item.tema_id}</code> (tetap dikunci agar undangan pembeli lama
                          dan statistik tidak rusak).
                        </p>
                      </div>
                    ) : null}

                    {!draft.is_active ? (
                      <div className={styles.inactiveReasonBar}>
                        <div className={styles.inactiveReasonControls}>
                          <div className={styles.fieldCol} style={{ flex: "1 1 240px" }}>
                            <label
                              htmlFor={`reason-${item.tema_id}`}
                              className={styles.fieldLabel}
                            >
                              Alasan Pemberitahuan (Alert Saat Pembeli Klik Pesan)
                            </label>
                            <select
                              id={`reason-${item.tema_id}`}
                              value={draft.reason_preset}
                              onChange={(e) =>
                                updateDraft(item.tema_id, {
                                  reason_preset: e.target.value,
                                })
                              }
                              className={styles.select}
                            >
                              {THEME_INACTIVE_REASONS.map((reason) => (
                                <option key={reason} value={reason}>
                                  {reason}
                                </option>
                              ))}
                              <option value={CUSTOM_INACTIVE_REASON_KEY}>
                                Tulis alasan kustom...
                              </option>
                            </select>
                          </div>

                          {draft.reason_preset === CUSTOM_INACTIVE_REASON_KEY ? (
                            <div className={styles.fieldCol} style={{ flex: "1.3 1 260px" }}>
                              <label
                                htmlFor={`custom-reason-${item.tema_id}`}
                                className={styles.fieldLabel}
                              >
                                Teks Alasan Kustom
                              </label>
                              <input
                                id={`custom-reason-${item.tema_id}`}
                                type="text"
                                maxLength={160}
                                value={draft.custom_reason}
                                onChange={(e) =>
                                  updateDraft(item.tema_id, {
                                    custom_reason: e.target.value,
                                  })
                                }
                                placeholder="Contoh: Sedang pemeliharaan aset gambar HD hingga besok"
                                className={styles.customReasonInput}
                              />
                            </div>
                          ) : null}

                          <label className={styles.hiddenToggleLabel}>
                            <input
                              type="checkbox"
                              checked={draft.is_hidden}
                              onChange={(e) =>
                                updateDraft(item.tema_id, {
                                  is_hidden: e.target.checked,
                                })
                              }
                            />
                            <span>Sembunyikan dari katalog publik</span>
                          </label>
                        </div>

                        <p className={styles.inactiveReasonHint}>
                          {draft.is_hidden ? (
                            <>
                              Tema ini <strong>disembunyikan</strong> dari katalog publik dan modal
                              pemesanan (cocok saat rombak total konsep/orientasi). Pratinjau
                              langsung tetap bisa dibuka admin.
                            </>
                          ) : (
                            <>
                              Pratinjau tetap bisa dibuka calon pembeli. Saat klik{" "}
                              <strong>Pesan</strong>, alert menampilkan:{" "}
                              <em>&ldquo;{effectiveReason}&rdquo;</em>.
                            </>
                          )}
                        </p>
                      </div>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>
        </section>
          </>
        ) : (
          /* ================================================================
             TAB 2: KATALOG REQUEST (EKSKLUSIF ADMIN — HASIL REQUEST KLIEN)
             ================================================================ */
          <section className={styles.card} aria-label="Katalog Tema Request Eksklusif">
            <div className={styles.requestHeroBanner}>
              <div className={styles.requestHeroCopy}>
                <span className={styles.requestHeroEyebrow}>
                  ✦ Eksklusif Admin · Personalisasi Klien
                </span>
                <h2 className={styles.requestHeroTitle}>Katalog Tema Request</h2>
                <p className={styles.requestHeroDesc}>
                  Tema di katalog ini tetap <strong>aktif dipakai di Editor Undangan</strong> dan
                  bisa dibuka lewat tautan pratinjau untuk dikirim ke WhatsApp klien, tetapi{" "}
                  <strong>otomatis disembunyikan dari Katalog Publik beranda</strong>, pencarian
                  umum, modal pemesanan publik, dan Hero Tema Unggulan.
                </p>
              </div>
              <Link href="/admin/undangan" className={styles.btnSecondary}>
                Buka Daftar Undangan →
              </Link>
            </div>

            <div className={styles.toolbar}>
              <div className={styles.tabs} role="tablist" aria-label="Filter kategori tema request">
                <button
                  type="button"
                  role="tab"
                  aria-selected={requestCategory === "semua"}
                  className={`${styles.tabBtn} ${
                    requestCategory === "semua" ? styles.tabBtnActive : ""
                  }`}
                  onClick={() => setRequestCategory("semua")}
                >
                  <span>Semua</span>
                  <span className={styles.tabCount}>({requestCategoryCounts.semua || 0})</span>
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={requestCategory === cat.id}
                    className={`${styles.tabBtn} ${
                      requestCategory === cat.id ? styles.tabBtnActive : ""
                    }`}
                    onClick={() => setRequestCategory(cat.id)}
                  >
                    <span>{cat.label}</span>
                    <span className={styles.tabCount}>
                      ({requestCategoryCounts[cat.id] || 0})
                    </span>
                  </button>
                ))}
              </div>

              <div className={styles.toolbarRight}>
                <input
                  type="search"
                  value={requestSearch}
                  onChange={(e) => setRequestSearch(e.target.value)}
                  placeholder="Cari nama tema, klien, atau catatan..."
                  className={styles.searchInput}
                  aria-label="Cari tema request atau nama klien"
                />
              </div>
            </div>

            {filteredRequestItems.length === 0 ? (
              <div className={styles.requestEmptyBox}>
                <div className={styles.requestEmptyIcon} aria-hidden="true">
                  ✦
                </div>
                <h3 className={styles.requestEmptyTitle}>
                  {requestItems.length === 0
                    ? "Belum ada tema di Katalog Request"
                    : "Tidak ada tema request yang cocok dengan filter"}
                </h3>
                <p className={styles.requestEmptyDesc}>
                  {requestItems.length === 0 ? (
                    <>
                      Saat membuat tema baru hasil request klien, tambahkan{" "}
                      <code>isCustomRequest: true</code> pada file <code>manifest.ts</code> tema
                      tersebut agar otomatis masuk ke sini — atau klik tombol{" "}
                      <strong>✦ Pindah ke Request</strong> pada tema yang ada di tab{" "}
                      <strong>Katalog Publik</strong>.
                    </>
                  ) : (
                    "Coba ubah kata kunci pencarian atau pilih kategori Semua."
                  )}
                </p>
                {requestItems.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => setCatalogScope("public")}
                    className={styles.btnSecondary}
                  >
                    Lihat Katalog Publik
                  </button>
                ) : null}
              </div>
            ) : (
              <div className={styles.requestGrid}>
                {filteredRequestItems.map((item) => {
                  const draft = drafts[item.tema_id] || buildDraftFromItem(item);
                  const manifest = manifestById.get(item.tema_id);
                  const cat = getCategoryById(item.category);
                  const isDirty = dirtyIds.has(item.tema_id);
                  const numericVal = Number(draft.nominal.replace(/[^0-9]/g, "")) || 0;
                  const liveDisplayName = draft.custom_name.trim() || item.default_name;
                  const musicOpen = Boolean(expandedMusicIds[item.tema_id]);
                  const hasPreviewMusic = Boolean(draft.preview_musik_url.trim());
                  const previewHref = manifest ? getThemePreviewPath(manifest) : "#";

                  return (
                    <article
                      key={item.tema_id}
                      className={`${styles.requestCard} ${isDirty ? styles.rowDirty : ""}`}
                    >
                      <div className={styles.requestCardTop}>
                        <div className={styles.requestCoverThumb}>
                          {manifest ? (
                            <ThemeCover
                              theme={{
                                ...manifest,
                                name: liveDisplayName,
                              }}
                            />
                          ) : (
                            <div
                              className={styles.requestCoverFallback}
                              style={{ background: item.bg, color: item.ink }}
                            >
                              {liveDisplayName}
                            </div>
                          )}
                        </div>

                        <div className={styles.requestCardHeader}>
                          <div className={styles.requestBadgeRow}>
                            <span className={styles.requestExclusivePill}>✦ Eksklusif Request</span>
                            <span className={styles.catBadge}>{cat.label}</span>
                            {isDirty ? <span className={styles.dirtyBadge}>Diubah</span> : null}
                          </div>
                          <h3 className={styles.requestCardName}>{liveDisplayName}</h3>
                          <span className={styles.themeSub}>
                            ID: <code>{item.tema_id}</code> ·{" "}
                            {numericVal > 0
                              ? formatThemePriceLabel(numericVal, draft.label_prefix)
                              : "Nominal belum valid"}
                          </span>

                          <div className={styles.requestQuickActions}>
                            <a
                              href={previewHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.requestActionBtnPrimary}
                            >
                              <span>Pratinjau</span>
                              <IconExternalLink size={12} />
                            </a>
                            <button
                              type="button"
                              onClick={() => void handleCopyPreviewLink(item)}
                              className={styles.requestActionBtn}
                            >
                              {copiedPreviewId === item.tema_id
                                ? "✓ Link Tersalin"
                                : "Salin Link WA"}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleMusicEditor(item.tema_id)}
                              className={`${styles.musicBtn} ${
                                hasPreviewMusic ? styles.musicBtnHasTrack : ""
                              } ${musicOpen ? styles.musicBtnOpen : ""}`}
                            >
                              {musicOpen
                                ? "Tutup Musik"
                                : hasPreviewMusic
                                  ? "♪ Musik"
                                  : "♪ + Musik"}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className={styles.requestFieldsGrid}>
                        <div className={styles.fieldCol}>
                          <label
                            htmlFor={`req-client-${item.tema_id}`}
                            className={styles.fieldLabel}
                          >
                            Nama Klien / Pemesan
                          </label>
                          <input
                            id={`req-client-${item.tema_id}`}
                            type="text"
                            maxLength={120}
                            value={draft.request_client}
                            onChange={(e) =>
                              updateDraft(item.tema_id, { request_client: e.target.value })
                            }
                            placeholder="Contoh: Pernikahan Raka & Nadya"
                            className={styles.customReasonInput}
                          />
                        </div>

                        <div className={styles.fieldCol}>
                          <label
                            htmlFor={`req-price-${item.tema_id}`}
                            className={styles.fieldLabel}
                          >
                            Harga Kesepakatan (Rp)
                          </label>
                          <div className={styles.priceInputWrap}>
                            <span className={styles.pricePrefixRp}>Rp</span>
                            <input
                              id={`req-price-${item.tema_id}`}
                              type="text"
                              inputMode="numeric"
                              value={draft.nominal}
                              onChange={(e) =>
                                updateDraft(item.tema_id, {
                                  nominal: e.target.value.replace(/[^0-9]/g, ""),
                                })
                              }
                              className={styles.priceInput}
                            />
                          </div>
                        </div>

                        <div className={styles.fieldCol} style={{ gridColumn: "1 / -1" }}>
                          <label
                            htmlFor={`req-name-${item.tema_id}`}
                            className={styles.fieldLabel}
                          >
                            Nama Tampil Tema
                          </label>
                          <input
                            id={`req-name-${item.tema_id}`}
                            type="text"
                            maxLength={120}
                            value={draft.custom_name}
                            onChange={(e) =>
                              updateDraft(item.tema_id, { custom_name: e.target.value })
                            }
                            placeholder={item.default_name}
                            className={styles.customReasonInput}
                          />
                        </div>

                        <div className={styles.fieldCol} style={{ gridColumn: "1 / -1" }}>
                          <label
                            htmlFor={`req-notes-${item.tema_id}`}
                            className={styles.fieldLabel}
                          >
                            Catatan Request / Eksklusivitas
                          </label>
                          <input
                            id={`req-notes-${item.tema_id}`}
                            type="text"
                            maxLength={255}
                            value={draft.request_notes}
                            onChange={(e) =>
                              updateDraft(item.tema_id, { request_notes: e.target.value })
                            }
                            placeholder="Contoh: Desain adat khusus keluarga, eksklusif hingga Des 2026"
                            className={styles.customReasonInput}
                          />
                        </div>
                      </div>

                      {musicOpen ? (
                        <div className={styles.musicEditBar}>
                          <PreviewMusicPicker
                            scopeId={`theme:${item.tema_id}`}
                            value={{
                              preview_musik_url: draft.preview_musik_url,
                              preview_musik_judul: draft.preview_musik_judul,
                              preview_musik_start: draft.preview_musik_start,
                              preview_musik_end: draft.preview_musik_end,
                            }}
                            onChange={(patch) => updateDraft(item.tema_id, patch)}
                            defaultQueryHint={`${cat.label.toLowerCase()} instrumental`}
                            activePreviewKey={activeAudioPreviewKey}
                            onTogglePreview={setActiveAudioPreviewKey}
                          />
                        </div>
                      ) : null}

                      <div className={styles.requestCardFooter}>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft(item.tema_id, {
                              is_custom_request: false,
                            })
                          }
                          className={styles.promotePublicBtn}
                          title="Promosikan tema ini agar tampil di Katalog Publik beranda"
                        >
                          ↑ Promosikan ke Katalog Publik
                        </button>
                        {isDirty ? (
                          <button
                            type="button"
                            onClick={() => resetOne(item.tema_id)}
                            className={styles.btnGhost}
                          >
                            Batal
                          </button>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        <div className={styles.saveBar}>
          <div className={styles.saveBarInfo}>
            <strong>
              {dirtyIds.size > 0
                ? `${dirtyIds.size} tema memiliki perubahan yang belum disimpan`
                : "Semua nama, harga & status tema sudah tersimpan di database"}
            </strong>
            <span>
              Pesanan baru otomatis mengunci nama &amp; nominal saat dipesan; pesanan lama tetap
              aman.
            </span>
          </div>
          <div className={styles.saveBarActions}>
            {dirtyIds.size > 0 ? (
              <button
                type="button"
                onClick={resetAll}
                disabled={saving}
                className={styles.btnGhost}
                style={{ height: 40, padding: "0 14px" }}
              >
                Batalkan Semua
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || dirtyIds.size === 0}
              className={styles.btnPrimary}
            >
              <IconSave size={14} />
              <span>
                {saving
                  ? "Menyimpan..."
                  : dirtyIds.size > 0
                    ? `Simpan ${dirtyIds.size} Perubahan`
                    : "Tersimpan"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
