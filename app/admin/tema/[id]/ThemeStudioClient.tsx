"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  IconCollapse,
  IconCopy,
  IconExternalLink,
  IconEye,
  IconLock,
  IconPhoto,
  IconPlay,
  IconPlus,
  IconSave,
  IconSparkles,
  IconTrash,
  IconUpload,
} from "@/components/icons";
import { getCategoryById, getCategoryUrlSlug } from "@/themes";
import type { CategoryId } from "@/themes/types";
import {
  AMBIENT_EFFECTS,
  BACKGROUND_PRESETS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  createStarterDesign,
  DEFAULT_SCROLL_SETTINGS,
  DYNAMIC_TOKENS,
  ORNAMENT_CATALOG,
  PAGE_TRANSITIONS,
  STARTER_TEMPLATES,
  type AutoScrollSpeed,
  type CanvasElement,
  type CanvasPage,
  type CustomThemeDesign,
  type CustomThemeRecord,
  type EntranceAnimation,
  type LoopAnimation,
  type PageTransitionType,
  type ScrollBehaviorMode,
  type ScrollSettings,
  type ScrollSnapMode,
  type ShapeVariant,
  type StarterTemplateKey,
  type ThemeMediaRecord,
  type ThemeRevisionRecord,
  type ThemeTemplateRecord,
} from "@/themes/customThemeTypes";
import {
  CustomElementVisual,
  getPagePatternStyle,
  OrnamentSvg,
} from "@/themes/CustomElementVisual";
import { AmbientEffectOverlay, MotionElementWrapper } from "@/themes/CustomMotionWrapper";
import CustomThemeRenderer from "@/themes/CustomThemeRenderer";
import { prepareImageForUpload } from "@/lib/imageUrl";
import { confirmDialog, toastError, toastSuccess } from "@/lib/swal";
import { InspectorPanel } from "./InspectorPanel";
import styles from "./studio.module.css";

type ToolTab =
  | "templates"
  | "text"
  | "elements"
  | "photos"
  | "widgets"
  | "animations"
  | "background"
  | "layers";
type ResizeDir = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

type DragSession =
  | {
      kind: "move";
      elementId: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      w: number;
      h: number;
    }
  | {
      kind: "resize";
      elementId: string;
      dir: ResizeDir;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
    }
  | {
      kind: "rotate";
      elementId: string;
      centerX: number;
      centerY: number;
    };

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function cloneDesign(d: CustomThemeDesign): CustomThemeDesign {
  return JSON.parse(JSON.stringify(d)) as CustomThemeDesign;
}

export default function ThemeStudioClient({
  initialTheme,
  initialTemplates = [],
  initialMedia = [],
  initialRevisions = [],
}: {
  initialTheme: CustomThemeRecord;
  initialTemplates?: ThemeTemplateRecord[];
  initialMedia?: ThemeMediaRecord[];
  initialRevisions?: ThemeRevisionRecord[];
}) {
  const [themeId] = useState(initialTheme.id);
  const [name, setName] = useState(initialTheme.name);
  const [slug, setSlug] = useState(initialTheme.slug);
  const [category, setCategory] = useState<CategoryId>(initialTheme.category);
  const [priceLabel, setPriceLabel] = useState(initialTheme.price_label);
  const [tags, setTags] = useState(initialTheme.tags || "Custom Studio");
  const [summary, setSummary] = useState(initialTheme.summary || "");
  const [status, setStatus] = useState<"draft" | "published">(initialTheme.status);
  const [design, setDesign] = useState<CustomThemeDesign>(initialTheme.design_json);

  // Database-backed Studio collections
  const [templates, setTemplates] = useState<ThemeTemplateRecord[]>(initialTemplates);
  const [mediaList, setMediaList] = useState<ThemeMediaRecord[]>(initialMedia);
  const [revisions, setRevisions] = useState<ThemeRevisionRecord[]>(initialRevisions);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [restoringRevId, setRestoringRevId] = useState<number | null>(null);
  const [autoSaving, setAutoSaving] = useState(false);

  const [activePageId, setActivePageId] = useState<string>(
    initialTheme.design_json.pages[0]?.id || "page-1"
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<ToolTab>("elements");
  const [ornamentGroup, setOrnamentGroup] = useState<
    "all" | "adat" | "floral" | "islami" | "bingkai" | "romantis"
  >("all");
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [zoom, setZoom] = useState(0.85);
  const [showGrid, setShowGrid] = useState(false);
  const [animPlaying, setAnimPlaying] = useState(false);
  const [animReplayKey, setAnimReplayKey] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // Undo / Redo History
  const [history, setHistory] = useState<CustomThemeDesign[]>([]);
  const [future, setFuture] = useState<CustomThemeDesign[]>([]);

  // Snap guides while dragging
  const [snapGuideX, setSnapGuideX] = useState<number | null>(null);
  const [snapGuideY, setSnapGuideY] = useState<number | null>(null);

  const artboardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragSession | null>(null);
  const designRef = useRef(design);
  useEffect(() => {
    designRef.current = design;
  }, [design]);

  const activePage = useMemo(() => {
    return design.pages.find((p) => p.id === activePageId) || design.pages[0];
  }, [design.pages, activePageId]);

  const selectedElement = useMemo(() => {
    if (!selectedId || !activePage) return null;
    return activePage.elements.find((e) => e.id === selectedId) || null;
  }, [activePage, selectedId]);

  const sampleData = useMemo(() => getCategoryById(category).sampleData, [category]);

  const scrollCfg: ScrollSettings = useMemo(
    () => ({
      ...DEFAULT_SCROLL_SETTINGS,
      ...(design.scrollSettings || {}),
    }),
    [design.scrollSettings]
  );

  const triggerReplayAnimation = useCallback(() => {
    setAnimPlaying(true);
    setAnimReplayKey((k) => k + 1);
  }, []);

  const commitDesign = useCallback((next: CustomThemeDesign, recordHistory = true) => {
    if (recordHistory) {
      setHistory((prev) => [...prev.slice(-39), cloneDesign(designRef.current)]);
      setFuture([]);
    }
    setDesign(next);
    setIsDirty(true);
  }, []);

  const updateScrollSettings = useCallback(
    (patch: Partial<ScrollSettings>) => {
      const cur = designRef.current;
      commitDesign({
        ...cur,
        scrollSettings: {
          ...DEFAULT_SCROLL_SETTINGS,
          ...(cur.scrollSettings || {}),
          ...patch,
        },
      });
    },
    [commitDesign]
  );

  const updateActivePage = useCallback(
    (updater: (page: CanvasPage) => CanvasPage, recordHistory = true) => {
      const cur = designRef.current;
      const targetId = cur.pages.some((p) => p.id === activePageId)
        ? activePageId
        : cur.pages[0]?.id;
      const next: CustomThemeDesign = {
        ...cur,
        pages: cur.pages.map((p) => (p.id === targetId ? updater(p) : p)),
      };
      commitDesign(next, recordHistory);
    },
    [activePageId, commitDesign]
  );

  const updateSelectedElement = useCallback(
    (patch: Partial<CanvasElement>, recordHistory = true) => {
      if (!selectedId) return;
      updateActivePage(
        (page) => ({
          ...page,
          elements: page.elements.map((el) => (el.id === selectedId ? { ...el, ...patch } : el)),
        }),
        recordHistory
      );
    },
    [selectedId, updateActivePage]
  );

  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setFuture((f) => [cloneDesign(designRef.current), ...f.slice(0, 39)]);
      setDesign(previous);
      setIsDirty(true);
      return prev.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFuture((prev) => {
      if (prev.length === 0) return prev;
      const nextState = prev[0];
      setHistory((h) => [...h.slice(-39), cloneDesign(designRef.current)]);
      setDesign(nextState);
      setIsDirty(true);
      return prev.slice(1);
    });
  }, []);

  const saveTheme = useCallback(
    async (options?: { silent?: boolean; createRevision?: boolean; revisionLabel?: string }) => {
      const silent = options?.silent === true;
      const createRevision = options?.createRevision ?? !silent;
      if (silent) setAutoSaving(true);
      else setSaving(true);

      try {
        const firstBg = designRef.current.pages[0]?.background || designRef.current.palette.bg;
        const paletteBg = firstBg.startsWith("#") ? firstBg : designRef.current.palette.bg;
        const payloadDesign: CustomThemeDesign = {
          ...designRef.current,
          palette: {
            ...designRef.current.palette,
            bg: paletteBg,
          },
        };

        const res = await fetch(`/api/admin/themes/${themeId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim() || "Tema Kustom",
            slug: slug.trim() || undefined,
            category,
            tags: tags.trim() || "Custom Studio",
            summary: summary.trim(),
            price_label: priceLabel.trim() || "Mulai Rp 129.000",
            status,
            design_json: payloadDesign,
            createRevision,
            revisionLabel: options?.revisionLabel,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.theme) {
          if (!silent) toastError("Gagal menyimpan tema", data.error || "Terjadi kesalahan.");
          return;
        }
        setSlug(data.theme.slug);
        setIsDirty(false);

        if (createRevision) {
          fetch(`/api/admin/themes/${themeId}/revisions`, { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .then((revData) => {
              if (revData && Array.isArray(revData.revisions)) {
                setRevisions(revData.revisions as ThemeRevisionRecord[]);
              }
            })
            .catch(() => {});
        }

        if (!silent) {
          toastSuccess("Desain tema tersimpan di database!", `Slug aktif: ${data.theme.slug}`);
        }
      } catch {
        if (!silent) toastError("Gagal menyimpan tema", "Koneksi ke server bermasalah.");
      } finally {
        if (silent) setAutoSaving(false);
        else setSaving(false);
      }
    },
    [themeId, name, slug, category, tags, summary, priceLabel, status]
  );

  // Auto-save changes to PostgreSQL 2 seconds after editing stops
  useEffect(() => {
    if (!isDirty || saving || autoSaving) return;
    const timer = window.setTimeout(() => {
      if (!dragRef.current) {
        void saveTheme({ silent: true, createRevision: false });
      }
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [isDirty, saving, autoSaving, design, name, slug, category, tags, summary, priceLabel, status, saveTheme]);

  // Warn before closing tab if there are still pending unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const addElement = (el: Omit<CanvasElement, "id">) => {
    const newEl: CanvasElement = { ...el, id: uid("el") };
    updateActivePage((page) => ({
      ...page,
      elements: [...page.elements, newEl],
    }));
    setSelectedId(newEl.id);
    setEditingTextId(null);
  };

  const insertAssetElement = (media: ThemeMediaRecord) => {
    const w = 140;
    const h = 140;
    addElement({
      type: "asset",
      name: media.filename.slice(0, 24),
      x: Math.round((CANVAS_WIDTH - w) / 2),
      y: 120,
      w,
      h,
      rotation: 0,
      opacity: 1,
      entranceAnim: "fade-in",
      animDuration: 800,
      loopAnim: "sway",
      loopSpeed: "slow",
      imageUrl: media.url,
    });
  };

  const duplicateSelected = useCallback(() => {
    if (!selectedElement) return;
    const copy: CanvasElement = {
      ...JSON.parse(JSON.stringify(selectedElement)),
      id: uid("el"),
      name: `${selectedElement.name} (Copy)`,
      x: Math.min(CANVAS_WIDTH - 24, selectedElement.x + 14),
      y: Math.min(CANVAS_HEIGHT - 24, selectedElement.y + 14),
    };
    updateActivePage((page) => ({
      ...page,
      elements: [...page.elements, copy],
    }));
    setSelectedId(copy.id);
  }, [selectedElement, updateActivePage]);

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    updateActivePage((page) => ({
      ...page,
      elements: page.elements.filter((el) => el.id !== selectedId),
    }));
    setSelectedId(null);
    setEditingTextId(null);
  }, [selectedId, updateActivePage]);

  const reorderElement = useCallback(
    (targetId: string, dir: "front" | "forward" | "backward" | "back") => {
      updateActivePage((page) => {
        const list = [...page.elements];
        const idx = list.findIndex((e) => e.id === targetId);
        if (idx < 0) return page;
        const [item] = list.splice(idx, 1);
        if (dir === "front") list.push(item);
        else if (dir === "back") list.unshift(item);
        else if (dir === "forward") list.splice(Math.min(list.length, idx + 1), 0, item);
        else if (dir === "backward") list.splice(Math.max(0, idx - 1), 0, item);
        return { ...page, elements: list };
      });
    },
    [updateActivePage]
  );

  // Magic Animate (1-Click Choreographed Page Stagger!)
  const applyMagicAnimate = (preset: "elegant" | "cinematic" | "playful" | "clear") => {
    updateActivePage((page) => {
      if (preset === "clear") {
        return {
          ...page,
          ambientEffect: "none",
          elements: page.elements.map((el) => ({
            ...el,
            entranceAnim: "none",
            loopAnim: "none",
            animDelay: 0,
          })),
        };
      }

      const sorted = [...page.elements].sort((a, b) => a.y - b.y);
      const orderMap = new Map(sorted.map((el, idx) => [el.id, idx]));

      const elements = page.elements.map((el) => {
        const idx = orderMap.get(el.id) ?? 0;
        const delay = Math.min(1800, idx * 110);

        let entrance: EntranceAnimation = "fade-up";
        let loop: LoopAnimation = "none";
        let duration = 700;
        let easing: CanvasElement["animEasing"] = "ease-out";

        if (preset === "elegant") {
          entrance = el.type === "ornament" ? "fade-in" : el.type === "photo" ? "zoom-in" : "fade-up";
          loop =
            el.type === "ornament"
              ? el.ornamentVariant === "crescent-lantern"
                ? "swing"
                : "sway"
              : el.type === "button"
              ? "pulse"
              : "none";
          duration = 750;
          easing = "smooth";
        } else if (preset === "cinematic") {
          entrance = el.type === "text" ? "blur-in" : el.type === "photo" ? "zoom-out" : "fade-up";
          loop =
            el.type === "ornament"
              ? el.ornamentVariant === "mandala-medallion" || el.ornamentVariant === "starburst-halo"
                ? "spin-slow"
                : "shimmer"
              : el.type === "button"
              ? "shimmer"
              : "none";
          duration = 900;
          easing = "smooth";
        } else {
          // playful
          entrance = el.type === "button" || el.type === "photo" ? "pop-bounce" : idx % 2 === 0 ? "slide-left" : "slide-right";
          loop = el.type === "ornament" ? "float" : el.type === "button" ? "heartbeat" : "none";
          duration = 650;
          easing = "spring";
        }

        return {
          ...el,
          entranceAnim: entrance,
          animDelay: delay,
          animDuration: duration,
          animEasing: easing,
          loopAnim: loop,
          loopSpeed: "normal" as const,
        };
      });

      return {
        ...page,
        transition: preset === "cinematic" ? "curtain" : preset === "playful" ? "zoom-fade" : "slide-up",
        elements,
      };
    });

    if (preset === "clear") {
      setAnimPlaying(false);
      toastSuccess("Animasi halaman dibersihkan");
    } else {
      triggerReplayAnimation();
      toastSuccess("Magic Animate diterapkan!", "Seluruh elemen halaman sudah dikoreografi otomatis.");
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void saveTheme();
        return;
      }

      if (inInput) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        if (selectedId) {
          e.preventDefault();
          duplicateSelected();
        }
        return;
      }
      if (e.key === "Escape") {
        setSelectedId(null);
        setEditingTextId(null);
        setPreviewOpen(false);
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        deleteSelected();
        return;
      }

      if (
        selectedElement &&
        !selectedElement.locked &&
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        updateSelectedElement({
          x: Math.round(selectedElement.x + dx),
          y: Math.round(selectedElement.y + dy),
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    saveTheme,
    undo,
    redo,
    duplicateSelected,
    deleteSelected,
    selectedId,
    selectedElement,
    updateSelectedElement,
  ]);

  // Global Pointer Move / Up
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const session = dragRef.current;
      if (!session) return;

      if (session.kind === "move") {
        const dx = (e.clientX - session.startClientX) / zoom;
        const dy = (e.clientY - session.startClientY) / zoom;
        let nextX = Math.round(session.origX + dx);
        let nextY = Math.round(session.origY + dy);

        const centerX = CANVAS_WIDTH / 2;
        const centerY = CANVAS_HEIGHT / 2;
        const elCenterX = nextX + session.w / 2;
        const elCenterY = nextY + session.h / 2;

        if (Math.abs(elCenterX - centerX) <= 5) {
          nextX = Math.round(centerX - session.w / 2);
          setSnapGuideX(centerX);
        } else {
          setSnapGuideX(null);
        }

        if (Math.abs(elCenterY - centerY) <= 5) {
          nextY = Math.round(centerY - session.h / 2);
          setSnapGuideY(centerY);
        } else {
          setSnapGuideY(null);
        }

        updateActivePage(
          (page) => ({
            ...page,
            elements: page.elements.map((el) =>
              el.id === session.elementId ? { ...el, x: nextX, y: nextY } : el
            ),
          }),
          false
        );
        return;
      }

      if (session.kind === "resize") {
        const dx = (e.clientX - session.startClientX) / zoom;
        const dy = (e.clientY - session.startClientY) / zoom;
        let x = session.origX;
        let y = session.origY;
        let w = session.origW;
        let h = session.origH;

        if (session.dir.includes("e")) w = Math.max(20, session.origW + dx);
        if (session.dir.includes("s")) h = Math.max(12, session.origH + dy);
        if (session.dir.includes("w")) {
          const nw = Math.max(20, session.origW - dx);
          x = session.origX + (session.origW - nw);
          w = nw;
        }
        if (session.dir.includes("n")) {
          const nh = Math.max(12, session.origH - dy);
          y = session.origY + (session.origH - nh);
          h = nh;
        }

        updateActivePage(
          (page) => ({
            ...page,
            elements: page.elements.map((el) =>
              el.id === session.elementId
                ? { ...el, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) }
                : el
            ),
          }),
          false
        );
        return;
      }

      if (session.kind === "rotate") {
        const angle =
          (Math.atan2(e.clientY - session.centerY, e.clientX - session.centerX) * 180) / Math.PI -
          90;
        let deg = Math.round(angle);
        if (e.shiftKey) deg = Math.round(deg / 15) * 15;
        updateActivePage(
          (page) => ({
            ...page,
            elements: page.elements.map((el) =>
              el.id === session.elementId ? { ...el, rotation: deg } : el
            ),
          }),
          false
        );
      }
    };

    const onPointerUp = () => {
      if (dragRef.current) {
        dragRef.current = null;
        setSnapGuideX(null);
        setSnapGuideY(null);
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [zoom, updateActivePage]);

  const startMove = (e: React.PointerEvent, el: CanvasElement) => {
    e.stopPropagation();
    setSelectedId(el.id);
    if (el.locked || editingTextId === el.id) return;
    setHistory((prev) => [...prev.slice(-39), cloneDesign(designRef.current)]);
    setFuture([]);
    dragRef.current = {
      kind: "move",
      elementId: el.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: el.x,
      origY: el.y,
      w: el.w,
      h: el.h,
    };
  };

  const startResize = (e: React.PointerEvent, el: CanvasElement, dir: ResizeDir) => {
    e.stopPropagation();
    if (el.locked) return;
    setHistory((prev) => [...prev.slice(-39), cloneDesign(designRef.current)]);
    setFuture([]);
    dragRef.current = {
      kind: "resize",
      elementId: el.id,
      dir,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: el.x,
      origY: el.y,
      origW: el.w,
      origH: el.h,
    };
  };

  const startRotate = (e: React.PointerEvent, el: CanvasElement) => {
    e.stopPropagation();
    if (el.locked || !artboardRef.current) return;
    const rect = artboardRef.current.getBoundingClientRect();
    const centerX = rect.left + (el.x + el.w / 2) * zoom;
    const centerY = rect.top + (el.y + el.h / 2) * zoom;
    setHistory((prev) => [...prev.slice(-39), cloneDesign(designRef.current)]);
    setFuture([]);
    dragRef.current = {
      kind: "rotate",
      elementId: el.id,
      centerX,
      centerY,
    };
  };

  const addPage = () => {
    const newPage: CanvasPage = {
      id: uid("page"),
      name: `${design.pages.length + 1}. Halaman Baru`,
      background: activePage?.background || "#f7f4ec",
      pattern: activePage?.pattern || "none",
      transition: "fade",
      ambientEffect: activePage?.ambientEffect || "none",
      elements: [],
    };
    commitDesign({ ...design, pages: [...design.pages, newPage] });
    setActivePageId(newPage.id);
    setSelectedId(null);
  };

  const duplicatePage = () => {
    if (!activePage) return;
    const copy: CanvasPage = {
      ...JSON.parse(JSON.stringify(activePage)),
      id: uid("page"),
      name: `${activePage.name} (Salinan)`,
      elements: activePage.elements.map((el) => ({ ...el, id: uid("el") })),
    };
    const idx = design.pages.findIndex((p) => p.id === activePage.id);
    const pages = [...design.pages];
    pages.splice(idx + 1, 0, copy);
    commitDesign({ ...design, pages });
    setActivePageId(copy.id);
    setSelectedId(null);
  };

  const deletePage = async () => {
    if (design.pages.length <= 1 || !activePage) return;
    const ok = await confirmDialog({
      title: `Hapus halaman "${activePage.name}"?`,
      text: "Seluruh elemen di halaman ini akan dihapus.",
      confirmText: "Ya, Hapus",
      danger: true,
    });
    if (!ok) return;
    const remaining = design.pages.filter((p) => p.id !== activePage.id);
    commitDesign({ ...design, pages: remaining });
    setActivePageId(remaining[0].id);
    setSelectedId(null);
  };

  const applyDbTemplate = async (tpl: ThemeTemplateRecord) => {
    const ok = await confirmDialog({
      title: `Ganti desain dengan template "${tpl.name}"?`,
      text: "Anda tetap bisa menekan Undo (Ctrl+Z) atau memulihkan dari Riwayat Versi (DB).",
      confirmText: "Terapkan Template",
    });
    if (!ok) return;
    const next = cloneDesign(tpl.design_json);
    commitDesign(next);
    setActivePageId(next.pages[0]?.id || "page-1");
    setSelectedId(null);
    toastSuccess("Template diterapkan", tpl.name);
  };

  const applyStarterTemplate = async (key: StarterTemplateKey) => {
    const ok = await confirmDialog({
      title: "Ganti seluruh desain dengan template ini?",
      text: "Anda tetap bisa menekan Undo (Ctrl+Z) jika ingin kembali.",
      confirmText: "Terapkan Template",
    });
    if (!ok) return;
    const next = createStarterDesign(key);
    commitDesign(next);
    setActivePageId(next.pages[0].id);
    setSelectedId(null);
    toastSuccess("Template diterapkan");
  };

  const handleSaveAsTemplate = async () => {
    setSavingTemplate(true);
    try {
      const tplName = `${name.trim() || "Tema Studio"} (Template)`;
      const res = await fetch("/api/admin/theme-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: tplName,
          category,
          description: summary.trim() || `Template dari tema ${name.trim() || "Studio"}`,
          design_json: designRef.current,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.template) {
        toastError("Gagal menyimpan template", data.error || "Terjadi kesalahan.");
        return;
      }
      setTemplates((prev) => [data.template as ThemeTemplateRecord, ...prev]);
      toastSuccess("Template disimpan ke database!", data.template.name);
    } catch {
      toastError("Gagal menyimpan template", "Koneksi ke server bermasalah.");
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteTemplate = async (tpl: ThemeTemplateRecord) => {
    const ok = await confirmDialog({
      title: `Hapus template "${tpl.name}"?`,
      text: "Template akan dihapus permanen dari database.",
      confirmText: "Ya, Hapus",
      danger: true,
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/admin/theme-templates/${tpl.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toastError("Gagal menghapus template", data.error || "Terjadi kesalahan.");
        return;
      }
      setTemplates((prev) => prev.filter((item) => item.id !== tpl.id));
      toastSuccess("Template dihapus dari database");
    } catch {
      toastError("Gagal menghapus template", "Koneksi bermasalah.");
    }
  };

  const handleUploadCustomImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: "photo" | "background" | "asset" = "photo"
  ) => {
    const rawFile = e.target.files?.[0];
    e.target.value = "";
    if (!rawFile) return;

    setUploadingMedia(true);
    try {
      const isSvg =
        rawFile.type === "image/svg+xml" || rawFile.name.toLowerCase().endsWith(".svg");
      const { file } = isSvg
        ? { file: rawFile }
        : await prepareImageForUpload(rawFile);
      if (file.size > 10 * 1024 * 1024) {
        toastError("File terlalu besar", "Ukuran gambar maksimal 10 MB.");
        return;
      }

      const formData = new FormData();
      formData.append("file", file);
      if (mode !== "asset") formData.append("temaId", String(themeId));

      const res = await fetch("/api/admin/themes/media", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.media) {
        toastError("Gagal mengunggah gambar", data.error || "Terjadi kesalahan.");
        return;
      }

      const uploaded = data.media as ThemeMediaRecord;
      setMediaList((prev) => [uploaded, ...prev]);

      if (mode === "background") {
        updateActivePage((p) => ({ ...p, backgroundImage: uploaded.url }));
        toastSuccess("Gambar latar tersimpan di database");
      } else if (mode === "asset") {
        toastSuccess("Aset elemen tersimpan & bisa dipakai di semua tema");
      } else {
        addElement({
          type: "photo",
          name: uploaded.filename.slice(0, 24),
          x: 95,
          y: 160,
          w: 200,
          h: 200,
          rotation: 0,
          opacity: 1,
          entranceAnim: "zoom-in",
          animDuration: 750,
          photoBinding: "custom",
          imageUrl: uploaded.url,
          photoMask: "rounded",
          borderColor: design.palette.accent,
          borderWidth: 2,
          shadow: "soft",
        });
        toastSuccess("Gambar tersimpan di database & masuk kanvas");
      }
    } catch {
      toastError("Gagal mengunggah gambar", "Koneksi ke server bermasalah.");
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleDeleteMedia = async (media: ThemeMediaRecord) => {
    const ok = await confirmDialog({
      title: `Hapus media "${media.filename}"?`,
      text: "Gambar akan dihapus dari pustaka database. Pastikan tidak sedang dipakai di tema lain.",
      confirmText: "Ya, Hapus",
      danger: true,
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/admin/themes/media/${media.id}`, { method: "DELETE" });
      if (!res.ok) {
        toastError("Gagal menghapus media");
        return;
      }
      setMediaList((prev) => prev.filter((item) => item.id !== media.id));
      toastSuccess("Media dihapus dari database");
    } catch {
      toastError("Gagal menghapus media", "Koneksi bermasalah.");
    }
  };

  const handleSaveSnapshot = async () => {
    await saveTheme({
      silent: false,
      createRevision: true,
      revisionLabel: `Snapshot (${new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })})`,
    });
  };

  const handleRestoreRevision = async (revisionId: number) => {
    const ok = await confirmDialog({
      title: "Pulihkan desain ke versi ini?",
      text: "Desain saat ini akan diganti dengan snapshot yang dipilih (versi baru akan dicatat di riwayat).",
      confirmText: "Pulihkan Versi",
    });
    if (!ok) return;
    setRestoringRevId(revisionId);
    try {
      const res = await fetch(`/api/admin/themes/${themeId}/revisions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore", revisionId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.theme) {
        toastError("Gagal memulihkan versi", data.error || "Terjadi kesalahan.");
        return;
      }
      const restoredTheme = data.theme as CustomThemeRecord;
      setHistory((prev) => [...prev.slice(-39), cloneDesign(designRef.current)]);
      setDesign(restoredTheme.design_json);
      setActivePageId(restoredTheme.design_json.pages[0]?.id || "page-1");
      setSelectedId(null);
      setIsDirty(false);
      if (Array.isArray(data.revisions)) {
        setRevisions(data.revisions as ThemeRevisionRecord[]);
      }
      toastSuccess("Versi desain berhasil dipulihkan dari database!");
    } catch {
      toastError("Gagal memulihkan versi", "Koneksi bermasalah.");
    } finally {
      setRestoringRevId(null);
    }
  };

  const previewHref = `/${getCategoryUrlSlug(category)}/${slug}`;

  const railItems: Array<{ id: ToolTab; label: string; glyph: string }> = [
    { id: "templates", label: "Template", glyph: "❖" },
    { id: "text", label: "Teks", glyph: "T" },
    { id: "elements", label: "Elemen", glyph: "✦" },
    { id: "photos", label: "Foto", glyph: "▣" },
    { id: "widgets", label: "Widget", glyph: "⊞" },
    { id: "animations", label: "Animasi", glyph: "✧" },
    { id: "background", label: "Latar", glyph: "◐" },
    { id: "layers", label: "Layer", glyph: "☰" },
  ];

  const filteredOrnaments = useMemo(
    () =>
      ornamentGroup === "all"
        ? ORNAMENT_CATALOG
        : ORNAMENT_CATALOG.filter((o) => o.group === ornamentGroup),
    [ornamentGroup]
  );

  const resizeHandles: Array<{ dir: ResizeDir; cls: string }> = [
    { dir: "nw", cls: styles.hNW },
    { dir: "n", cls: styles.hN },
    { dir: "ne", cls: styles.hNE },
    { dir: "e", cls: styles.hE },
    { dir: "se", cls: styles.hSE },
    { dir: "s", cls: styles.hS },
    { dir: "sw", cls: styles.hSW },
    { dir: "w", cls: styles.hW },
  ];

  return (
    <div className={styles.studioRoot}>
      {/* TOP BAR */}
      <header className={styles.topBar}>
        <div className={styles.topLeft}>
          <Link href="/admin/tema" prefetch={false} className={styles.topBtn}>
            <IconCollapse size={13} />
            <span>Galeri</span>
          </Link>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setIsDirty(true);
            }}
            className={styles.titleInput}
            aria-label="Nama tema"
          />
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              padding: "4px 9px",
              borderRadius: 999,
              whiteSpace: "nowrap",
              background:
                saving || autoSaving
                  ? "rgba(250, 204, 21, 0.16)"
                  : isDirty
                    ? "rgba(251, 146, 60, 0.16)"
                    : "rgba(34, 197, 94, 0.16)",
              color:
                saving || autoSaving
                  ? "#fde047"
                  : isDirty
                    ? "#fdba74"
                    : "#86efac",
            }}
            title="Perubahan otomatis tersinkron ke database PostgreSQL"
          >
            {saving || autoSaving
              ? "Menyimpan ke DB..."
              : isDirty
                ? "● Menunggu auto-save"
                : "✓ Tersimpan di DB"}
          </span>
        </div>

        <div className={styles.topCenter}>
          <button
            type="button"
            onClick={undo}
            disabled={history.length === 0}
            className={styles.topBtn}
            title="Undo (Ctrl+Z)"
          >
            ↶ Undo
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={future.length === 0}
            className={styles.topBtn}
            title="Redo (Ctrl+Y)"
          >
            ↷ Redo
          </button>
          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            className={`${styles.topBtn} ${showGrid ? styles.topBtnActive : ""}`}
            title="Tampilkan Grid Bantu"
          >
            # Grid
          </button>
          <button
            type="button"
            onClick={() => {
              if (animPlaying) setAnimPlaying(false);
              else triggerReplayAnimation();
            }}
            className={`${styles.topBtn} ${animPlaying ? styles.topBtnActive : ""}`}
            title="Putar / Hentikan Animasi di Kanvas"
          >
            <IconSparkles size={12} />
            <span>{animPlaying ? "Stop Gerak" : "Putar Animasi"}</span>
          </button>
          <select
            value={String(zoom)}
            onChange={(e) => setZoom(Number(e.target.value))}
            className={styles.zoomSelect}
            aria-label="Zoom kanvas"
          >
            <option value="0.6">60%</option>
            <option value="0.75">75%</option>
            <option value="0.85">85%</option>
            <option value="1">100%</option>
            <option value="1.15">115%</option>
          </select>
        </div>

        <div className={styles.topRight}>
          <button type="button" onClick={() => setPreviewOpen(true)} className={styles.topBtn}>
            <IconPlay size={12} />
            <span>Pratinjau</span>
          </button>
          <a
            href={previewHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.topBtn}
            title="Buka URL publik tema"
          >
            <IconExternalLink size={12} />
          </a>
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveTheme()}
            className={`${styles.topBtn} ${styles.topBtnPrimary}`}
          >
            <IconSave size={13} />
            <span>{saving ? "Menyimpan..." : "Simpan Tema"}</span>
          </button>
        </div>
      </header>

      {/* WORKSPACE 4 ZONES */}
      <div className={`${styles.workspace} ${!drawerOpen ? styles.workspaceCollapsed : ""}`}>
        {/* 1. LEFT TOOL RAIL */}
        <nav className={styles.toolRail} aria-label="Alat desain tema">
          {railItems.map((item) => {
            const active = activeTool === item.id && drawerOpen;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (activeTool === item.id) setDrawerOpen((o) => !o);
                  else {
                    setActiveTool(item.id);
                    setDrawerOpen(true);
                  }
                }}
                className={`${styles.railBtn} ${active ? styles.railBtnActive : ""}`}
              >
                <span style={{ fontSize: 16, lineHeight: 1 }}>{item.glyph}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 2. LEFT TOOL DRAWER */}
        <aside className={styles.drawer} aria-label="Panel alat">
          {drawerOpen ? (
            <div className={styles.drawerInner}>
              {/* TEMPLATES (FROM DATABASE) */}
              {activeTool === "templates" ? (
                <>
                  <h2 className={styles.drawerTitle}>
                    Template Studio ({templates.length || STARTER_TEMPLATES.length})
                  </h2>
                  <p className={styles.drawerHint}>
                    Semua template tersimpan di database PostgreSQL dan siap dipakai ulang.
                  </p>
                  <button
                    type="button"
                    disabled={savingTemplate}
                    onClick={() => void handleSaveAsTemplate()}
                    className={styles.toolBtnFull}
                    style={{
                      background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
                      color: "#ffffff",
                      borderColor: "#0f172a",
                    }}
                  >
                    <strong style={{ fontSize: 12.5 }}>
                      {savingTemplate
                        ? "Menyimpan Template..."
                        : "+ Simpan Desain Ini ke Database Template"}
                    </strong>
                    <span style={{ fontSize: 11, color: "#cbd5e1" }}>
                      Agar desain ini bisa dipakai ulang sebagai dasar tema baru
                    </span>
                  </button>

                  {templates.length > 0
                    ? templates.map((tpl) => (
                        <div
                          key={tpl.id}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 4,
                            position: "relative",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => void applyDbTemplate(tpl)}
                            className={styles.toolBtnFull}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 8,
                                width: "100%",
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                                <span
                                  style={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: 6,
                                    background: tpl.bg,
                                    border: `2px solid ${tpl.accent}`,
                                    flexShrink: 0,
                                  }}
                                />
                                <strong
                                  style={{
                                    fontSize: 12.5,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {tpl.name}
                                </strong>
                              </div>
                              <span
                                style={{
                                  fontSize: 9.5,
                                  padding: "2px 6px",
                                  borderRadius: 999,
                                  background: tpl.is_builtin ? "#e2e8f0" : "#ede9fe",
                                  color: tpl.is_builtin ? "#475569" : "#6d28d9",
                                  fontWeight: 700,
                                  flexShrink: 0,
                                }}
                              >
                                {tpl.is_builtin ? "Bawaan" : "Custom"}
                              </span>
                            </div>
                            <span style={{ fontSize: 11, color: "#64748b" }}>
                              {tpl.description}
                            </span>
                          </button>
                          {!tpl.is_builtin ? (
                            <button
                              type="button"
                              onClick={() => void handleDeleteTemplate(tpl)}
                              className={styles.insBtn}
                              style={{
                                alignSelf: "flex-end",
                                padding: "2px 8px",
                                fontSize: 10.5,
                                color: "#dc2626",
                              }}
                            >
                              Hapus Template
                            </button>
                          ) : null}
                        </div>
                      ))
                    : STARTER_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.key}
                          type="button"
                          onClick={() => void applyStarterTemplate(tpl.key)}
                          className={styles.toolBtnFull}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span
                              style={{
                                width: 24,
                                height: 24,
                                borderRadius: 6,
                                background: tpl.bg,
                                border: `2px solid ${tpl.accent}`,
                                flexShrink: 0,
                              }}
                            />
                            <strong style={{ fontSize: 12.5 }}>{tpl.name}</strong>
                          </div>
                          <span style={{ fontSize: 11, color: "#64748b" }}>{tpl.desc}</span>
                        </button>
                      ))}
                </>
              ) : null}

              {/* TEXT */}
              {activeTool === "text" ? (
                <>
                  <h2 className={styles.drawerTitle}>Tambah Teks</h2>
                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "text",
                        name: "Judul Utama",
                        x: 35,
                        y: 120,
                        w: 320,
                        h: 54,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-up",
                        animDuration: 700,
                        text: "Judul Undangan",
                        fontFamily: '"Playfair Display", Georgia, serif',
                        fontSize: 30,
                        fontWeight: 600,
                        textAlign: "center",
                        color: design.palette.ink,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong style={{ fontFamily: '"Playfair Display", serif', fontSize: 20 }}>
                      Tambahkan Judul
                    </strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Playfair Display · 30px</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "text",
                        name: "Kaligrafi",
                        x: 25,
                        y: 190,
                        w: 340,
                        h: 68,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "blur-in",
                        animDuration: 850,
                        text: "Aisyah & Farhan",
                        fontFamily: '"Pinyon Script", cursive',
                        fontSize: 42,
                        fontWeight: 400,
                        textAlign: "center",
                        color: design.palette.ink,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong style={{ fontFamily: '"Pinyon Script", cursive', fontSize: 26 }}>
                      Teks Kaligrafi
                    </strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Pinyon Script · 42px</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "text",
                        name: "Subjudul",
                        x: 45,
                        y: 270,
                        w: 300,
                        h: 36,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-down",
                        animDuration: 650,
                        text: "SUBJUDUL ACARA",
                        fontFamily: "Inter, -apple-system, sans-serif",
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: 2.5,
                        textAlign: "center",
                        color: design.palette.accent,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong style={{ fontSize: 12, letterSpacing: "0.14em" }}>
                      SUBJUDUL TRACKED
                    </strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Inter Uppercase · 12px</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "text",
                        name: "Paragraf",
                        x: 40,
                        y: 330,
                        w: 310,
                        h: 72,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-in",
                        animDuration: 700,
                        text: "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Anda.",
                        fontFamily: "Inter, -apple-system, sans-serif",
                        fontSize: 13,
                        fontWeight: 400,
                        lineHeight: 1.5,
                        textAlign: "center",
                        color: design.palette.ink,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <span style={{ fontSize: 13 }}>Tambahkan Paragraf Isi</span>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Inter Regular · 13px</span>
                  </button>

                  <h2 className={styles.drawerTitle} style={{ marginTop: 6 }}>
                    Data Dinamis Undangan
                  </h2>
                  <div className={styles.tokenGrid}>
                    {DYNAMIC_TOKENS.map((t) => (
                      <button
                        key={t.token}
                        type="button"
                        onClick={() =>
                          addElement({
                            type: "text",
                            name: t.label,
                            x: 45,
                            y: 260,
                            w: 300,
                            h: 44,
                            rotation: 0,
                            opacity: 1,
                            entranceAnim: "fade-up",
                            animDuration: 700,
                            text: t.token,
                            fontFamily:
                              t.token === "{{nama_anak}}"
                                ? '"Pinyon Script", cursive'
                                : '"Playfair Display", Georgia, serif',
                            fontSize: t.token === "{{nama_anak}}" ? 40 : 16,
                            fontWeight: t.token === "{{nama_anak}}" ? 400 : 600,
                            textAlign: "center",
                            color: design.palette.ink,
                          })
                        }
                        className={styles.tokenPill}
                      >
                        + {t.label}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}

              {/* ELEMENTS: 12 SHAPES + 18 ORNAMENTS */}
              {activeTool === "elements" ? (
                <>
                  <h2 className={styles.drawerTitle}>12 Bentuk (Shapes)</h2>
                  <div className={styles.toolGrid2}>
                    {(
                      [
                        ["rounded", "Kartu", 280, 140],
                        ["glass", "Glass Blur", 280, 140],
                        ["double-frame", "Bingkai Ganda", 310, 220],
                        ["arch", "Lengkung Arch", 180, 220],
                        ["circle", "Lingkaran", 140, 140],
                        ["pill", "Kapsul Pill", 200, 44],
                        ["diamond", "Diamond", 100, 100],
                        ["hexagon", "Segi Enam", 120, 110],
                        ["scallop", "Badge Awan", 150, 130],
                        ["ribbon", "Pita Banner", 250, 46],
                        ["rect", "Kotak Tegas", 220, 120],
                        ["line", "Garis", 180, 3],
                      ] as Array<[ShapeVariant, string, number, number]>
                    ).map(([variant, label, w, h]) => (
                      <button
                        key={variant}
                        type="button"
                        onClick={() =>
                          addElement({
                            type: "shape",
                            name: label,
                            x: Math.round((CANVAS_WIDTH - w) / 2),
                            y: 200,
                            w,
                            h,
                            rotation: 0,
                            opacity: 1,
                            entranceAnim: "zoom-in",
                            animDuration: 650,
                            shapeVariant: variant,
                            fill:
                              variant === "line" || variant === "diamond" || variant === "ribbon"
                                ? design.palette.accent
                                : variant === "double-frame"
                                ? "transparent"
                                : "#ffffff",
                            borderColor: design.palette.accent,
                            borderWidth: variant === "line" || variant === "ribbon" || variant === "diamond" ? 0 : 1,
                            borderRadius: variant === "rounded" || variant === "glass" ? 18 : 0,
                            shadow: variant === "line" ? "none" : "soft",
                          })
                        }
                        className={styles.toolCard}
                      >
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>

                  <h2 className={styles.drawerTitle} style={{ marginTop: 6 }}>
                    {ORNAMENT_CATALOG.length} Ornamen &amp; Adat Nusantara
                  </h2>
                  <div className={styles.tokenGrid}>
                    {(
                      [
                        ["all", "Semua"],
                        ["adat", "Adat Nusantara"],
                        ["floral", "Floral"],
                        ["islami", "Islami"],
                        ["bingkai", "Bingkai"],
                        ["romantis", "Romantis"],
                      ] as Array<[typeof ornamentGroup, string]>
                    ).map(([grp, lbl]) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setOrnamentGroup(grp)}
                        className={styles.tokenPill}
                        style={
                          ornamentGroup === grp
                            ? { background: "#131b2e", color: "#f7f4ec", borderColor: "#131b2e" }
                            : undefined
                        }
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>

                  <div className={styles.toolGrid2}>
                    {filteredOrnaments.map((o) => (
                      <button
                        key={o.variant}
                        type="button"
                        onClick={() =>
                          addElement({
                            type: "ornament",
                            name: o.label,
                            x: Math.round((CANVAS_WIDTH - o.w) / 2),
                            y: o.variant === "ornate-border" ? 20 : 120,
                            w: o.w,
                            h: o.h,
                            rotation: 0,
                            opacity: 0.88,
                            entranceAnim: "fade-in",
                            animDuration: 800,
                            loopAnim:
                              o.variant === "crescent-lantern"
                                ? "swing"
                                : o.variant === "mandala-medallion" || o.variant === "starburst-halo"
                                ? "spin-slow"
                                : o.variant === "butterfly-pair"
                                ? "float"
                                : "sway",
                            loopSpeed: "slow",
                            ornamentVariant: o.variant,
                            accentColor: design.palette.accent,
                          })
                        }
                        className={styles.toolCard}
                      >
                        <div style={{ width: 46, height: 46 }}>
                          <OrnamentSvg variant={o.variant} color={design.palette.accent} />
                        </div>
                        <span>{o.label}</span>
                      </button>
                    ))}
                  </div>

                  <h2 className={styles.drawerTitle} style={{ marginTop: 10 }}>
                    Aset Elemen Kustom
                  </h2>
                  <p className={styles.drawerHint}>
                    Unggah SVG, PNG transparan, WebP, GIF, atau JPG. Tersimpan di database dan
                    bisa dipakai ulang di tema mana pun.
                  </p>
                  <label
                    className={styles.toolBtnFull}
                    style={{ cursor: uploadingMedia ? "wait" : "pointer" }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
                      <IconUpload size={13} />{" "}
                      {uploadingMedia ? "Mengunggah Aset..." : "Unggah Aset Elemen"}
                    </span>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Maksimal 10 MB per aset</span>
                    <input
                      type="file"
                      accept="image/png,image/webp,image/gif,image/jpeg,image/avif,image/bmp,image/svg+xml,.svg"
                      disabled={uploadingMedia}
                      onChange={(e) => void handleUploadCustomImage(e, "asset")}
                      style={{ display: "none" }}
                    />
                  </label>

                  <h2 className={styles.drawerTitle} style={{ marginTop: 10 }}>
                    Pustaka Aset Elemen ({mediaList.length})
                  </h2>
                  {mediaList.length === 0 ? (
                    <p className={styles.drawerHint}>
                      Belum ada aset. Unggah aset pertamamu di atas, lalu klik &quot;＋ Aset&quot;
                      untuk memasukkannya ke kanvas.
                    </p>
                  ) : (
                    <div className={styles.toolGrid2}>
                      {mediaList.map((m) => (
                        <div
                          key={m.id}
                          style={{
                            border: "1px solid #e2e8f0",
                            borderRadius: 10,
                            overflow: "hidden",
                            background: "#ffffff",
                            display: "flex",
                            flexDirection: "column",
                          }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={m.url}
                            alt={m.filename}
                            style={{
                              width: "100%",
                              height: 76,
                              objectFit: "contain",
                              padding: 4,
                              display: "block",
                              background: "#f8fafc",
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => insertAssetElement(m)}
                            className={styles.insBtn}
                            style={{ margin: 5, fontSize: 10 }}
                            title="Masukkan aset ke kanvas"
                          >
                            ＋ Aset
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : null}

              {/* PHOTOS */}
              {activeTool === "photos" ? (
                <>
                  <h2 className={styles.drawerTitle}>Bingkai Foto Dinamis</h2>
                  <p className={styles.drawerHint}>
                    Otomatis menampilkan foto yang diunggah di Editor Undangan.
                  </p>
                  <div className={styles.toolGrid2}>
                    <button
                      type="button"
                      onClick={() =>
                        addElement({
                          type: "photo",
                          name: "Foto Sampul",
                          x: 105,
                          y: 110,
                          w: 180,
                          h: 224,
                          rotation: 0,
                          opacity: 1,
                          entranceAnim: "zoom-in",
                          animDuration: 800,
                          photoBinding: "cover",
                          photoMask: "arch",
                          borderColor: design.palette.accent,
                          borderWidth: 3,
                          shadow: "elevated",
                        })
                      }
                      className={styles.toolCard}
                    >
                      <IconPhoto size={20} />
                      <span>Foto Sampul (Arch)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        addElement({
                          type: "photo",
                          name: "Foto Acara",
                          x: 115,
                          y: 120,
                          w: 160,
                          h: 160,
                          rotation: 0,
                          opacity: 1,
                          entranceAnim: "zoom-in",
                          animDuration: 800,
                          photoBinding: "acara",
                          photoMask: "circle",
                          borderColor: design.palette.accent,
                          borderWidth: 3,
                          shadow: "soft",
                        })
                      }
                      className={styles.toolCard}
                    >
                      <IconPhoto size={20} />
                      <span>Foto Acara (Bulat)</span>
                    </button>
                  </div>

                  <h2 className={styles.drawerTitle} style={{ marginTop: 8 }}>
                    Unggah ke Database Media
                  </h2>
                  <label className={styles.toolBtnFull} style={{ cursor: uploadingMedia ? "wait" : "pointer" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
                      <IconUpload size={13} />{" "}
                      {uploadingMedia ? "Mengunggah ke Database..." : "Unggah Gambar ke Database"}
                    </span>
                    <span style={{ fontSize: 11, color: "#64748b" }}>
                      Disimpan di PostgreSQL (maks 10 MB) · bisa dipakai ulang
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingMedia}
                      onChange={(e) => void handleUploadCustomImage(e, "photo")}
                      style={{ display: "none" }}
                    />
                  </label>

                  <h2 className={styles.drawerTitle} style={{ marginTop: 10 }}>
                    Pustaka Media Database ({mediaList.length})
                  </h2>
                  {mediaList.length === 0 ? (
                    <p className={styles.drawerHint}>
                      Belum ada gambar di database media Studio. Unggah gambar di atas untuk
                      menyimpannya secara permanen.
                    </p>
                  ) : (
                    <div className={styles.toolGrid2}>
                      {mediaList.map((m) => (
                        <div
                          key={m.id}
                          style={{
                            border: "1px solid #e2e8f0",
                            borderRadius: 10,
                            overflow: "hidden",
                            background: "#ffffff",
                            display: "flex",
                            flexDirection: "column",
                          }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={m.url}
                            alt={m.filename}
                            style={{
                              width: "100%",
                              height: 76,
                              objectFit: "cover",
                              display: "block",
                              background: "#f1f5f9",
                            }}
                          />
                          <div
                            style={{
                              padding: 5,
                              display: "flex",
                              gap: 4,
                              justifyContent: "space-between",
                            }}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                addElement({
                                  type: "photo",
                                  name: m.filename.slice(0, 24),
                                  x: 95,
                                  y: 160,
                                  w: 200,
                                  h: 200,
                                  rotation: 0,
                                  opacity: 1,
                                  entranceAnim: "zoom-in",
                                  animDuration: 750,
                                  photoBinding: "custom",
                                  imageUrl: m.url,
                                  photoMask: "rounded",
                                  borderColor: design.palette.accent,
                                  borderWidth: 2,
                                  shadow: "soft",
                                })
                              }
                              className={styles.insBtn}
                              style={{ flex: 1, padding: "3px 4px", fontSize: 10 }}
                              title="Masukkan ke kanvas"
                            >
                              + Foto
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updateActivePage((p) => ({ ...p, backgroundImage: m.url }));
                                toastSuccess("Gambar latar diterapkan");
                              }}
                              className={styles.insBtn}
                              style={{ padding: "3px 5px", fontSize: 10 }}
                              title="Jadikan gambar latar halaman"
                            >
                              Latar
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteMedia(m)}
                              className={styles.insBtn}
                              style={{ padding: "3px 5px", fontSize: 10, color: "#dc2626" }}
                              title="Hapus dari database"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : null}

              {/* 11 INTERACTIVE WIDGETS */}
              {activeTool === "widgets" ? (
                <>
                  <h2 className={styles.drawerTitle}>11 Widget Interaktif</h2>
                  <p className={styles.drawerHint}>
                    Semua widget aktif bekerja nyata saat undangan dibuka tamu.
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "countdown",
                        name: "Hitung Mundur",
                        x: 28,
                        y: 160,
                        w: 334,
                        h: 82,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-up",
                        animDuration: 700,
                        widgetBg: "#ffffff",
                        widgetInk: design.palette.ink,
                        widgetAccent: design.palette.accent,
                        borderRadius: 14,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong>Hitung Mundur Acara</strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Hari, Jam, Menit, Detik live</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "maps-card",
                        name: "Kartu Peta & Lokasi",
                        x: 24,
                        y: 260,
                        w: 342,
                        h: 144,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-up",
                        animDuration: 700,
                        text: "{{lokasi}}",
                        subText: "Lokasi Acara",
                        widgetBg: "#ffffff",
                        widgetInk: design.palette.ink,
                        widgetAccent: design.palette.accent,
                        borderRadius: 18,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong>Kartu Peta &amp; Lokasi</strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Alamat dinamis + tombol arah Google Maps</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "calendar-btn",
                        name: "Pengingat Kalender",
                        x: 24,
                        y: 420,
                        w: 342,
                        h: 74,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-up",
                        animDuration: 700,
                        widgetBg: "#ffffff",
                        widgetInk: design.palette.ink,
                        widgetAccent: design.palette.accent,
                        borderRadius: 16,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong>Simpan ke Kalender (.ics)</strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Kartu jadwal + tombol unduh kalender</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "timeline",
                        name: "Susunan Acara",
                        x: 24,
                        y: 180,
                        w: 342,
                        h: 224,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-up",
                        animDuration: 750,
                        text: "Susunan Acara",
                        timelineItems: [
                          { time: "08.00 WIB", title: "Akad / Pembukaan", desc: "Sambutan & doa bersama" },
                          { time: "10.00 WIB", title: "Resepsi & Ramah Tamah", desc: "Foto bersama & santap siang" },
                          { time: "13.00 WIB", title: "Penutupan", desc: "Selesai & doa penutup" },
                        ],
                        widgetBg: "#ffffff",
                        widgetInk: design.palette.ink,
                        widgetAccent: design.palette.accent,
                        borderRadius: 18,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong>Timeline Rundown Acara</strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Daftar sesi waktu bisa diedit di Inspector</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "gallery",
                        name: "Galeri Foto",
                        x: 24,
                        y: 200,
                        w: 342,
                        h: 170,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "zoom-in",
                        animDuration: 750,
                        galleryLayout: "polaroid",
                        widgetBg: "#ffffff",
                        widgetInk: design.palette.ink,
                        widgetAccent: design.palette.accent,
                        borderRadius: 14,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong>Galeri Foto / Polaroid</strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Grid 2-3 kolom atau Polaroid miring</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "music-badge",
                        name: "Pemutar Musik Vinyl",
                        x: 45,
                        y: 26,
                        w: 300,
                        h: 48,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-down",
                        animDuration: 650,
                        text: "{{musik_judul}}",
                        widgetBg: "#131b2e",
                        widgetInk: "#f7f4ec",
                        widgetAccent: "#d4af6a",
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong>Pemutar Musik Vinyl</strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Piringan berputar + equalizer + judul lagu</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "quote-card",
                        name: "Kartu Kutipan & Ayat",
                        x: 28,
                        y: 300,
                        w: 334,
                        h: 180,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-up",
                        animDuration: 750,
                        text: "{{ayat}}",
                        subText: "Do'a & Harapan",
                        widgetBg: "#ffffff",
                        widgetInk: design.palette.ink,
                        widgetAccent: design.palette.accent,
                        borderRadius: 18,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong>Kartu Kutipan &amp; Ayat</strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Tanda petik editorial + teks doa dinamis</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "family-card",
                        name: "Keluarga Berbahagia",
                        x: 24,
                        y: 160,
                        w: 342,
                        h: 210,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-up",
                        animDuration: 750,
                        text: "Keluarga Berbahagia",
                        familyMode: "orang_berbahagia",
                        widgetBg: "#ffffff",
                        widgetInk: design.palette.ink,
                        widgetAccent: design.palette.accent,
                        borderRadius: 18,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong>Kartu Keluarga / Turut Mengundang</strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Otomatis memuat daftar keluarga dari DB</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "button",
                        name: "Tombol Aksi",
                        x: 92,
                        y: 540,
                        w: 206,
                        h: 44,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "pop-bounce",
                        animDuration: 700,
                        loopAnim: "pulse",
                        text: "Buka Undangan",
                        fontFamily: "Inter, sans-serif",
                        fontSize: 12.5,
                        fontWeight: 600,
                        color: "#ffffff",
                        fill: design.palette.accent,
                        borderRadius: 999,
                        shadow: "soft",
                        buttonAction: "next_page",
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong>Tombol Interaktif</strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Buka / Maps / RSVP / Kalender / WA</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "rekening",
                        name: "Amplop Digital",
                        x: 24,
                        y: 90,
                        w: 342,
                        h: 200,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-up",
                        animDuration: 700,
                        widgetBg: "#ffffff",
                        widgetInk: design.palette.ink,
                        widgetAccent: design.palette.accent,
                        borderRadius: 16,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong>Amplop Digital (Rekening)</strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Daftar rekening + tombol salin</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      addElement({
                        type: "rsvp",
                        name: "Form RSVP & Ucapan",
                        x: 24,
                        y: 260,
                        w: 342,
                        h: 350,
                        rotation: 0,
                        opacity: 1,
                        entranceAnim: "fade-up",
                        animDuration: 750,
                        widgetBg: "#ffffff",
                        widgetInk: design.palette.ink,
                        widgetAccent: design.palette.accent,
                        borderRadius: 16,
                      })
                    }
                    className={styles.toolBtnFull}
                  >
                    <strong>Form RSVP &amp; Buku Ucapan</strong>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Terhubung langsung ke database RSVP</span>
                  </button>
                </>
              ) : null}

              {/* ANIMATIONS STUDIO PANEL */}
              {activeTool === "animations" ? (
                <>
                  <h2 className={styles.drawerTitle}>Magic Animate (1-Klik)</h2>
                  <p className={styles.drawerHint}>
                    Koreografi animasi berurutan (stagger) untuk seluruh elemen halaman ini.
                  </p>
                  <div className={styles.toolGrid2}>
                    <button
                      type="button"
                      onClick={() => applyMagicAnimate("elegant")}
                      className={styles.toolCard}
                    >
                      <span style={{ fontSize: 18 }}>✦</span>
                      <span>Elegan Halus</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyMagicAnimate("cinematic")}
                      className={styles.toolCard}
                    >
                      <span style={{ fontSize: 18 }}>✧</span>
                      <span>Sinematik Blur</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyMagicAnimate("playful")}
                      className={styles.toolCard}
                    >
                      <span style={{ fontSize: 18 }}>★</span>
                      <span>Dinamis Bounce</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyMagicAnimate("clear")}
                      className={styles.toolCard}
                    >
                      <span style={{ fontSize: 16 }}>○</span>
                      <span>Hapus Animasi</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={triggerReplayAnimation}
                    className={styles.toolBtnFull}
                    style={{ background: "#131b2e", color: "#f7f4ec", borderColor: "#131b2e" }}
                  >
                    <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <IconPlay size={12} /> Putar Ulang Animasi Halaman
                    </strong>
                    <span style={{ fontSize: 11, opacity: 0.78 }}>
                      Lihat hasil koreografi langsung di kanvas
                    </span>
                  </button>

                  <h2 className={styles.drawerTitle} style={{ marginTop: 6 }}>
                    Efek Partikel Ambien
                  </h2>
                  <div className={styles.toolGrid2}>
                    {AMBIENT_EFFECTS.map((ef) => {
                      const active = (activePage?.ambientEffect || "none") === ef.value;
                      return (
                        <button
                          key={ef.value}
                          type="button"
                          onClick={() => {
                            updateActivePage((p) => ({ ...p, ambientEffect: ef.value }));
                            if (ef.value !== "none") setAnimPlaying(true);
                          }}
                          className={styles.toolCard}
                          style={
                            active
                              ? { borderColor: "#7c3aed", background: "rgba(124,58,237,0.1)" }
                              : undefined
                          }
                        >
                          <span style={{ fontSize: 18 }}>{ef.icon}</span>
                          <span>{ef.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <h2 className={styles.drawerTitle} style={{ marginTop: 6 }}>
                    Transisi Halaman
                  </h2>
                  <select
                    value={activePage?.transition || "fade"}
                    onChange={(e) =>
                      updateActivePage((p) => ({
                        ...p,
                        transition: e.target.value as PageTransitionType,
                      }))
                    }
                    className={styles.insSelect}
                  >
                    {PAGE_TRANSITIONS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>

                  <h2 className={styles.drawerTitle} style={{ marginTop: 10 }}>
                    Pengaturan Smooth Scroll
                  </h2>
                  <p className={styles.drawerHint}>
                    Atur cara perpindahan antar-section saat tamu menggulir undangan.
                  </p>

                  <div className={styles.insField}>
                    <label className={styles.insFieldLabel}>Gaya Smooth Scroll</label>
                    <select
                      value={scrollCfg.behavior}
                      onChange={(e) =>
                        updateScrollSettings({
                          behavior: e.target.value as ScrollBehaviorMode,
                        })
                      }
                      className={styles.insSelect}
                    >
                      <option value="smooth">Halus (Smooth Scroll)</option>
                      <option value="butter">Sinematik Ekstra Lembut (900ms)</option>
                      <option value="instant">Cepat / Instan</option>
                    </select>
                  </div>

                  <div className={styles.insField}>
                    <label className={styles.insFieldLabel}>Mode Snap Halaman</label>
                    <select
                      value={scrollCfg.snapMode}
                      onChange={(e) =>
                        updateScrollSettings({
                          snapMode: e.target.value as ScrollSnapMode,
                        })
                      }
                      className={styles.insSelect}
                    >
                      <option value="proximity">Snap Lembut (Proximity)</option>
                      <option value="mandatory">Snap Penuh (1 Layar / Gulir)</option>
                      <option value="none">Bebas (Tanpa Snap)</option>
                    </select>
                  </div>

                  <div className={styles.toolGrid2}>
                    <button
                      type="button"
                      onClick={() => updateScrollSettings({ coverGate: !scrollCfg.coverGate })}
                      className={styles.toolCard}
                      style={
                        scrollCfg.coverGate
                          ? { borderColor: "#7c3aed", background: "rgba(124,58,237,0.1)" }
                          : undefined
                      }
                    >
                      <span>{scrollCfg.coverGate ? "🔒 Kunci Sampul" : "🔓 Bebas Scroll"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateScrollSettings({ showScrollCue: !scrollCfg.showScrollCue })
                      }
                      className={styles.toolCard}
                      style={
                        scrollCfg.showScrollCue
                          ? { borderColor: "#7c3aed", background: "rgba(124,58,237,0.1)" }
                          : undefined
                      }
                    >
                      <span>{scrollCfg.showScrollCue ? "↓ Panah Gulir: ON" : "↓ Panah Gulir: OFF"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateScrollSettings({ showBottomNav: !scrollCfg.showBottomNav })
                      }
                      className={styles.toolCard}
                      style={
                        scrollCfg.showBottomNav
                          ? { borderColor: "#7c3aed", background: "rgba(124,58,237,0.1)" }
                          : undefined
                      }
                    >
                      <span>{scrollCfg.showBottomNav ? "☰ Nav Bawah: ON" : "☰ Nav Bawah: OFF"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateScrollSettings({ autoScroll: !scrollCfg.autoScroll })}
                      className={styles.toolCard}
                      style={
                        scrollCfg.autoScroll
                          ? { borderColor: "#7c3aed", background: "rgba(124,58,237,0.1)" }
                          : undefined
                      }
                    >
                      <span>{scrollCfg.autoScroll ? "▶ Auto-Scroll: ON" : "▶ Auto-Scroll: OFF"}</span>
                    </button>
                  </div>

                  {scrollCfg.autoScroll ? (
                    <div className={styles.insField}>
                      <label className={styles.insFieldLabel}>Kecepatan Auto-Scroll</label>
                      <select
                        value={scrollCfg.autoScrollSpeed}
                        onChange={(e) =>
                          updateScrollSettings({
                            autoScrollSpeed: e.target.value as AutoScrollSpeed,
                          })
                        }
                        className={styles.insSelect}
                      >
                        <option value="slow">Santai (24 px/dtk)</option>
                        <option value="normal">Sedang (44 px/dtk)</option>
                        <option value="fast">Cepat (72 px/dtk)</option>
                      </select>
                    </div>
                  ) : null}
                </>
              ) : null}

              {/* BACKGROUND */}
              {activeTool === "background" ? (
                <>
                  <h2 className={styles.drawerTitle}>Latar Halaman</h2>
                  <div className={styles.swatchGrid}>
                    {BACKGROUND_PRESETS.map((bg) => (
                      <button
                        key={bg.name}
                        type="button"
                        onClick={() => updateActivePage((p) => ({ ...p, background: bg.value }))}
                        className={styles.swatchBtn}
                        style={{
                          background: bg.value,
                          color:
                            bg.name.includes("Navy") ||
                            bg.name.includes("Emerald") ||
                            bg.name.includes("Obsidian")
                              ? "#f7f4ec"
                              : "#131b2e",
                        }}
                      >
                        {bg.name}
                      </button>
                    ))}
                  </div>

                  <label className={styles.toolBtnFull} style={{ cursor: uploadingMedia ? "wait" : "pointer" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
                      <IconUpload size={13} />{" "}
                      {uploadingMedia ? "Mengunggah ke Database..." : "Unggah Gambar Latar (DB)"}
                    </span>
                    <span style={{ fontSize: 11, color: "#64748b" }}>
                      Disimpan di PostgreSQL · menjadi background penuh halaman ini
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingMedia}
                      onChange={(e) => void handleUploadCustomImage(e, "background")}
                      style={{ display: "none" }}
                    />
                  </label>

                  {activePage?.backgroundImage ? (
                    <button
                      type="button"
                      onClick={() => updateActivePage((p) => ({ ...p, backgroundImage: undefined }))}
                      className={styles.insBtn}
                    >
                      Hapus Gambar Latar
                    </button>
                  ) : null}
                </>
              ) : null}

              {/* LAYERS */}
              {activeTool === "layers" ? (
                <>
                  <h2 className={styles.drawerTitle}>
                    Urutan Layer ({activePage?.elements.length || 0})
                  </h2>
                  <p className={styles.drawerHint}>
                    Layer paling atas tampil di posisi terdepan.
                  </p>
                  <div className={styles.layerList}>
                    {[...(activePage?.elements || [])].reverse().map((el) => (
                      <div
                        key={el.id}
                        onClick={() => setSelectedId(el.id)}
                        className={`${styles.layerItem} ${
                          selectedId === el.id ? styles.layerItemActive : ""
                        }`}
                      >
                        <span className={styles.layerName}>{el.name}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            reorderElement(el.id, "forward");
                          }}
                          className={styles.layerMiniBtn}
                          title="Naikkan layer"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            reorderElement(el.id, "backward");
                          }}
                          className={styles.layerMiniBtn}
                          title="Turunkan layer"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateActivePage((p) => ({
                              ...p,
                              elements: p.elements.map((item) =>
                                item.id === el.id ? { ...item, hidden: !item.hidden } : item
                              ),
                            }));
                          }}
                          className={styles.layerMiniBtn}
                          title={el.hidden ? "Tampilkan" : "Sembunyikan"}
                        >
                          <IconEye open={Boolean(el.hidden)} size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateActivePage((p) => ({
                              ...p,
                              elements: p.elements.map((item) =>
                                item.id === el.id ? { ...item, locked: !item.locked } : item
                              ),
                            }));
                          }}
                          className={styles.layerMiniBtn}
                          title={el.locked ? "Buka kunci" : "Kunci"}
                          style={{ color: el.locked ? "#7c3aed" : undefined }}
                        >
                          <IconLock size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          ) : null}
        </aside>

        {/* 3. CENTER CANVAS STAGE + PAGE STRIP */}
        <div className={styles.stageColumn}>
          <div
            className={styles.stageViewport}
            onPointerDown={() => {
              setSelectedId(null);
              setEditingTextId(null);
            }}
          >
            <div
              className={styles.artboardScaler}
              style={{
                width: Math.round(CANVAS_WIDTH * zoom),
                height: Math.round(CANVAS_HEIGHT * zoom),
              }}
            >
              <div
                ref={artboardRef}
                className={styles.artboard}
                style={{
                  transform: `scale(${zoom})`,
                  background: activePage?.background || "#ffffff",
                }}
              >
                {activePage?.backgroundImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activePage.backgroundImage}
                    alt=""
                    draggable={false}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      pointerEvents: "none",
                    }}
                  />
                ) : null}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    ...getPagePatternStyle(activePage?.pattern),
                  }}
                />
                {showGrid ? <div className={styles.gridOverlay} /> : null}

                {/* Ambient Particle Overlay when playing animations */}
                {animPlaying ? (
                  <AmbientEffectOverlay
                    effect={activePage?.ambientEffect}
                    accent={design.palette?.accent || "#a44b5c"}
                  />
                ) : null}

                {/* Smart Center Snap Guides */}
                {snapGuideX !== null ? (
                  <div className={styles.guideV} style={{ left: snapGuideX }} />
                ) : null}
                {snapGuideY !== null ? (
                  <div className={styles.guideH} style={{ top: snapGuideY }} />
                ) : null}

                {/* Render Elements */}
                {activePage?.elements
                  .filter((el) => !el.hidden)
                  .map((el) => {
                    const isSelected = selectedId === el.id;
                    const isEditingInline = editingTextId === el.id;

                    return (
                      <div
                        key={el.id}
                        onPointerDown={(e) => startMove(e, el)}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          if ((el.type === "text" || el.type === "button") && !el.locked) {
                            setEditingTextId(el.id);
                          }
                        }}
                        className={`${styles.canvasEl} ${
                          el.locked ? styles.canvasElLocked : styles.canvasElHover
                        } ${isSelected ? styles.canvasElSelected : ""}`}
                        style={{
                          left: el.x,
                          top: el.y,
                          width: el.w,
                          height: el.h,
                          transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                          opacity: el.opacity ?? 1,
                        }}
                      >
                        {isEditingInline ? (
                          <textarea
                            autoFocus
                            value={el.text || ""}
                            onChange={(e) => updateSelectedElement({ text: e.target.value }, false)}
                            onBlur={() => setEditingTextId(null)}
                            onPointerDown={(e) => e.stopPropagation()}
                            className={styles.inlineEditor}
                            style={{
                              fontFamily: el.fontFamily,
                              fontSize: el.fontSize,
                              fontWeight: el.fontWeight,
                            }}
                          />
                        ) : (
                          <MotionElementWrapper
                            element={el}
                            active={animPlaying}
                            replayKey={animReplayKey}
                          >
                            <CustomElementVisual element={el} data={sampleData} />
                          </MotionElementWrapper>
                        )}

                        {isSelected && !el.locked && !isEditingInline ? (
                          <>
                            {resizeHandles.map((h) => (
                              <div
                                key={h.dir}
                                className={`${styles.handle} ${h.cls}`}
                                onPointerDown={(e) => startResize(e, el, h.dir)}
                              />
                            ))}
                            <div
                              className={styles.rotateHandle}
                              onPointerDown={(e) => startRotate(e, el)}
                              title="Putar elemen (tahan Shift untuk 15°)"
                            >
                              ↻
                            </div>
                          </>
                        ) : null}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Bottom Canva Page Strip */}
          <div className={styles.pageStrip}>
            {design.pages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setActivePageId(p.id);
                  setSelectedId(null);
                  setEditingTextId(null);
                  if (animPlaying) setAnimReplayKey((k) => k + 1);
                }}
                className={`${styles.pageTab} ${
                  activePage?.id === p.id ? styles.pageTabActive : ""
                }`}
              >
                <span>{p.name}</span>
              </button>
            ))}
            <button type="button" onClick={addPage} className={styles.pageAddBtn}>
              <IconPlus size={12} />
              <span>Halaman</span>
            </button>
            <button
              type="button"
              onClick={duplicatePage}
              className={styles.pageAddBtn}
              title="Duplikat halaman aktif"
            >
              <IconCopy size={12} />
              <span>Duplikat</span>
            </button>
            {design.pages.length > 1 ? (
              <button
                type="button"
                onClick={() => void deletePage()}
                className={styles.pageAddBtn}
                title="Hapus halaman aktif"
              >
                <IconTrash size={12} />
              </button>
            ) : null}
          </div>
        </div>

        {/* 4. RIGHT INSPECTOR PANEL */}
        {activePage ? (
          <InspectorPanel
            element={selectedElement}
            page={activePage}
            scrollSettings={scrollCfg}
            themeCategory={category}
            themePrice={priceLabel}
            themeTags={tags}
            themeSummary={summary}
            themeStatus={status}
            themeSlug={slug}
            themeSource={initialTheme.source}
            revisions={revisions}
            restoringRevId={restoringRevId}
            onUpdateElement={(patch) => updateSelectedElement(patch)}
            onDeleteElement={deleteSelected}
            onDuplicateElement={duplicateSelected}
            onReorderElement={(dir) => {
              if (selectedId) reorderElement(selectedId, dir);
            }}
            onReplayAnimation={triggerReplayAnimation}
            onUpdatePage={(patch) => updateActivePage((p) => ({ ...p, ...patch }))}
            onUpdateScrollSettings={updateScrollSettings}
            onUpdateMeta={(patch) => {
              if (patch.category) setCategory(patch.category);
              if (patch.price_label !== undefined) setPriceLabel(patch.price_label);
              if (patch.tags !== undefined) setTags(patch.tags);
              if (patch.summary !== undefined) setSummary(patch.summary);
              if (patch.status) setStatus(patch.status);
              if (patch.slug !== undefined) setSlug(patch.slug);
              setIsDirty(true);
            }}
            onSaveSnapshot={() => void handleSaveSnapshot()}
            onRestoreRevision={(revId) => void handleRestoreRevision(revId)}
          />
        ) : null}
      </div>

      {/* LIVE INTERACTIVE FULL-SCREEN PREVIEW MODAL */}
      {previewOpen ? (
        <div
          className={styles.previewModal}
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Live Tema"
        >
          <div className={styles.previewFloatingBar}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <IconSparkles size={13} /> Pratinjau · {name}
            </span>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className={styles.topBtn}
              style={{ height: 28, padding: "0 10px", borderRadius: 999 }}
            >
              Tutup ×
            </button>
          </div>
          <CustomThemeRenderer
            design={design}
            data={sampleData}
            guest="Bpk. & Ibu Tamu Undangan"
            previewMode
          />
        </div>
      ) : null}
    </div>
  );
}
