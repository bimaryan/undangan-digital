"use client";

import React from "react";
import { IconCopy, IconLock, IconPlay, IconPlus, IconTrash } from "@/components/icons";
import { CATEGORIES } from "@/themes";
import type { CategoryId } from "@/themes/types";
import {
  AMBIENT_EFFECTS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DEFAULT_SCROLL_SETTINGS,
  DYNAMIC_TOKENS,
  ENTRANCE_ANIMATIONS,
  FONT_OPTIONS,
  LOOP_ANIMATIONS,
  ORNAMENT_CATALOG,
  PAGE_TRANSITIONS,
  type AmbientEffectType,
  type AnimationEasing,
  type AutoScrollSpeed,
  type ButtonAction,
  type CanvasElement,
  type CanvasPage,
  type EntranceAnimation,
  type LoopAnimation,
  type LoopSpeed,
  type OrnamentVariant,
  type PageTransitionType,
  type PhotoBinding,
  type PhotoMask,
  type ScrollBehaviorMode,
  type ScrollSettings,
  type ScrollSnapMode,
  type ThemeRevisionRecord,
  type TimelineItem,
} from "@/themes/customThemeTypes";
import styles from "./studio.module.css";

type InspectorPanelProps = {
  element: CanvasElement | null;
  page: CanvasPage;
  scrollSettings?: ScrollSettings;
  themeCategory: CategoryId;
  themePrice: string;
  themeTags: string;
  themeSummary: string;
  themeStatus: "draft" | "published";
  themeSlug: string;
  themeSource?: "builtin" | "custom";
  revisions: ThemeRevisionRecord[];
  restoringRevId: number | null;
  onUpdateElement: (patch: Partial<CanvasElement>) => void;
  onDeleteElement: () => void;
  onDuplicateElement: () => void;
  onReorderElement: (dir: "front" | "forward" | "backward" | "back") => void;
  onReplayAnimation: () => void;
  onUpdatePage: (patch: Partial<CanvasPage>) => void;
  onUpdateScrollSettings: (patch: Partial<ScrollSettings>) => void;
  onUpdateMeta: (patch: {
    category?: CategoryId;
    price_label?: string;
    tags?: string;
    summary?: string;
    status?: "draft" | "published";
    slug?: string;
  }) => void;
  onSaveSnapshot: () => void;
  onRestoreRevision: (revisionId: number) => void;
};

const WIDGET_TYPES = new Set([
  "countdown",
  "rekening",
  "rsvp",
  "maps-card",
  "calendar-btn",
  "timeline",
  "gallery",
  "music-badge",
  "quote-card",
  "family-card",
  "mini-calendar",
]);

export function InspectorPanel({
  element,
  page,
  scrollSettings,
  themeCategory,
  themePrice,
  themeTags,
  themeSummary,
  themeStatus,
  themeSlug,
  themeSource = "custom",
  revisions,
  restoringRevId,
  onUpdateElement,
  onDeleteElement,
  onDuplicateElement,
  onReorderElement,
  onReplayAnimation,
  onUpdatePage,
  onUpdateScrollSettings,
  onUpdateMeta,
  onSaveSnapshot,
  onRestoreRevision,
}: InspectorPanelProps) {
  const scrollCfg: ScrollSettings = {
    ...DEFAULT_SCROLL_SETTINGS,
    ...(scrollSettings || {}),
  };

  if (!element) {
    return (
      <aside className={styles.inspector} aria-label="Pengaturan halaman dan tema">
        <div className={styles.insSection}>
          <span className={styles.insLabel}>Halaman Aktif</span>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Nama Halaman</label>
            <input
              type="text"
              value={page.name}
              onChange={(e) => onUpdatePage({ name: e.target.value })}
              className={styles.insInput}
            />
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Warna / Gradasi Latar</label>
            <div className={styles.insColorRow}>
              <input
                type="color"
                value={page.background.startsWith("#") ? page.background : "#f7f4ec"}
                onChange={(e) => onUpdatePage({ background: e.target.value })}
                className={styles.insColorSwatch}
              />
              <input
                type="text"
                value={page.background}
                onChange={(e) => onUpdatePage({ background: e.target.value })}
                className={styles.insInput}
              />
            </div>
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Tekstur Pola</label>
            <select
              value={page.pattern || "none"}
              onChange={(e) =>
                onUpdatePage({ pattern: e.target.value as CanvasPage["pattern"] })
              }
              className={styles.insSelect}
            >
              <option value="none">Tanpa Pola</option>
              <option value="dots">Titik Halus (Dots)</option>
              <option value="grid">Garis Kotak (Grid)</option>
              <option value="linen">Tekstur Linen</option>
            </select>
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Transisi Halaman</label>
            <select
              value={page.transition || "fade"}
              onChange={(e) =>
                onUpdatePage({ transition: e.target.value as PageTransitionType })
              }
              className={styles.insSelect}
            >
              {PAGE_TRANSITIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Efek Partikel Ambien</label>
            <select
              value={page.ambientEffect || "none"}
              onChange={(e) =>
                onUpdatePage({ ambientEffect: e.target.value as AmbientEffectType })
              }
              className={styles.insSelect}
            >
              {AMBIENT_EFFECTS.map((ef) => (
                <option key={ef.value} value={ef.value}>
                  {ef.icon} {ef.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.insSection}>
          <span className={styles.insLabel}>Smooth Scroll &amp; Navigasi</span>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Gaya Smooth Scroll</label>
            <select
              value={scrollCfg.behavior}
              onChange={(e) =>
                onUpdateScrollSettings({ behavior: e.target.value as ScrollBehaviorMode })
              }
              className={styles.insSelect}
            >
              <option value="smooth">Halus (Smooth Scroll)</option>
              <option value="butter">Sinematik Ekstra Lembut (900ms)</option>
              <option value="instant">Cepat / Instan</option>
            </select>
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Snap Section Saat Scroll</label>
            <select
              value={scrollCfg.snapMode}
              onChange={(e) =>
                onUpdateScrollSettings({ snapMode: e.target.value as ScrollSnapMode })
              }
              className={styles.insSelect}
            >
              <option value="proximity">Snap Lembut (Proximity)</option>
              <option value="mandatory">Snap Penuh (1 Layar / Gulir)</option>
              <option value="none">Scroll Bebas (Tanpa Snap)</option>
            </select>
          </div>
          <div className={styles.insGrid2}>
            <button
              type="button"
              onClick={() => onUpdateScrollSettings({ coverGate: !scrollCfg.coverGate })}
              className={`${styles.insBtn} ${scrollCfg.coverGate ? styles.insBtnActive : ""}`}
            >
              Kunci Sampul
            </button>
            <button
              type="button"
              onClick={() => onUpdateScrollSettings({ showBottomNav: !scrollCfg.showBottomNav })}
              className={`${styles.insBtn} ${scrollCfg.showBottomNav ? styles.insBtnActive : ""}`}
            >
              Nav Bawah
            </button>
            <button
              type="button"
              onClick={() => onUpdateScrollSettings({ showScrollCue: !scrollCfg.showScrollCue })}
              className={`${styles.insBtn} ${scrollCfg.showScrollCue ? styles.insBtnActive : ""}`}
            >
              Panah Gulir ↓
            </button>
            <button
              type="button"
              onClick={() => onUpdateScrollSettings({ autoScroll: !scrollCfg.autoScroll })}
              className={`${styles.insBtn} ${scrollCfg.autoScroll ? styles.insBtnActive : ""}`}
            >
              Auto-Scroll
            </button>
          </div>
          {scrollCfg.autoScroll ? (
            <div className={styles.insField}>
              <label className={styles.insFieldLabel}>Kecepatan Auto-Scroll</label>
              <select
                value={scrollCfg.autoScrollSpeed}
                onChange={(e) =>
                  onUpdateScrollSettings({ autoScrollSpeed: e.target.value as AutoScrollSpeed })
                }
                className={styles.insSelect}
              >
                <option value="slow">Santai (Lambat)</option>
                <option value="normal">Sedang (Normal)</option>
                <option value="fast">Cepat</option>
              </select>
            </div>
          ) : null}
        </div>

        <div className={styles.insSection}>
          <span className={styles.insLabel}>Metadata Tema</span>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Kategori Undangan</label>
            <select
              value={themeCategory}
              onChange={(e) => onUpdateMeta({ category: e.target.value as CategoryId })}
              className={styles.insSelect}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Label Harga Katalog</label>
            <input
              type="text"
              value={themePrice}
              onChange={(e) => onUpdateMeta({ price_label: e.target.value })}
              placeholder="Mulai Rp 129.000"
              className={styles.insInput}
            />
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Tag / Gaya Katalog</label>
            <input
              type="text"
              value={themeTags}
              onChange={(e) => onUpdateMeta({ tags: e.target.value })}
              placeholder="Adat Jawa · Elegan · Emas"
              className={styles.insInput}
            />
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Ringkasan Tema</label>
            <textarea
              value={themeSummary}
              onChange={(e) => onUpdateMeta({ summary: e.target.value })}
              placeholder="Deskripsi singkat yang tampil di pratinjau & katalog"
              className={styles.insTextarea}
              rows={2}
            />
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Slug Tema</label>
            <input
              type="text"
              value={themeSlug}
              disabled={themeSource === "builtin"}
              onChange={(e) =>
                onUpdateMeta({
                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                })
              }
              className={styles.insInput}
            />
            {themeSource === "builtin" ? (
              <span style={{ fontSize: 10.5, color: "#64748b", marginTop: 2 }}>
                Slug tema bawaan dikunci agar sinkronisasi tetap aman.
              </span>
            ) : null}
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Status Publikasi</label>
            <select
              value={themeStatus}
              onChange={(e) =>
                onUpdateMeta({ status: e.target.value as "draft" | "published" })
              }
              className={styles.insSelect}
            >
              <option value="published">Dipublikasikan (Katalog &amp; Editor)</option>
              <option value="draft">Draft (Disembunyikan)</option>
            </select>
          </div>
        </div>

        <div className={styles.insSection}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
            <span className={styles.insLabel} style={{ marginBottom: 0 }}>
              Riwayat Versi (DB)
            </span>
            <button
              type="button"
              onClick={onSaveSnapshot}
              className={styles.insBtn}
              style={{ padding: "3px 8px", fontSize: 10.5 }}
            >
              + Snapshot
            </button>
          </div>
          {revisions.length === 0 ? (
            <p className={styles.drawerHint} style={{ margin: 0 }}>
              Klik Simpan Tema atau + Snapshot untuk mencatat versi desain di database.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 220, overflowY: "auto" }}>
              {revisions.map((rev) => {
                const dt = rev.created_at ? rev.created_at.slice(0, 16).replace("T", " ") : "";
                return (
                  <div
                    key={rev.id}
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: 8,
                      padding: "7px 8px",
                      background: "#f8fafc",
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 6, alignItems: "center" }}>
                      <strong style={{ fontSize: 11.5, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {rev.label}
                      </strong>
                      <button
                        type="button"
                        disabled={restoringRevId !== null}
                        onClick={() => onRestoreRevision(rev.id)}
                        className={styles.insBtn}
                        style={{ padding: "2px 7px", fontSize: 10.5, flexShrink: 0 }}
                      >
                        {restoringRevId === rev.id ? "..." : "Pulihkan"}
                      </button>
                    </div>
                    <span style={{ fontSize: 10, color: "#64748b" }}>
                      {dt} · {rev.page_count} hal · {rev.element_count} elemen
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    );
  }

  const timelineItems: TimelineItem[] =
    element.timelineItems && element.timelineItems.length > 0
      ? element.timelineItems
      : [
          { time: "08.00 WIB", title: "Akad / Pembukaan", desc: "Sambutan & doa bersama" },
          { time: "10.00 WIB", title: "Resepsi & Ramah Tamah", desc: "Foto bersama & santap siang" },
          { time: "13.00 WIB", title: "Penutupan", desc: "Selesai & doa penutup" },
        ];

  return (
    <aside className={styles.inspector} aria-label="Properti elemen terpilih">
      {/* Element Header & Quick Actions */}
      <div className={styles.insSection}>
        <span className={styles.insLabel}>Elemen · {element.type}</span>
        <input
          type="text"
          value={element.name}
          onChange={(e) => onUpdateElement({ name: e.target.value })}
          className={styles.insInput}
          aria-label="Nama layer elemen"
        />
        <div className={styles.insGrid3}>
          <button type="button" onClick={onDuplicateElement} className={styles.insBtn}>
            <IconCopy size={11} /> Duplikat
          </button>
          <button
            type="button"
            onClick={() => onUpdateElement({ locked: !element.locked })}
            className={`${styles.insBtn} ${element.locked ? styles.insBtnActive : ""}`}
          >
            <IconLock size={11} /> {element.locked ? "Terkunci" : "Kunci"}
          </button>
          <button
            type="button"
            onClick={onDeleteElement}
            className={`${styles.insBtn} ${styles.insBtnDanger}`}
          >
            <IconTrash size={11} /> Hapus
          </button>
        </div>
      </div>

      {/* Motion & Animation Controls */}
      <div className={styles.insSection}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span className={styles.insLabel}>Animasi Elemen</span>
          <button type="button" onClick={onReplayAnimation} className={styles.insBtn}>
            <IconPlay size={10} /> Tes
          </button>
        </div>
        <div className={styles.insField}>
          <label className={styles.insFieldLabel}>Animasi Masuk (Entrance)</label>
          <select
            value={element.entranceAnim || "none"}
            onChange={(e) =>
              onUpdateElement({ entranceAnim: e.target.value as EntranceAnimation })
            }
            className={styles.insSelect}
          >
            {ENTRANCE_ANIMATIONS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
        </div>

        {element.entranceAnim && element.entranceAnim !== "none" ? (
          <>
            <div className={styles.insGrid2}>
              <div className={styles.insField}>
                <label className={styles.insFieldLabel}>
                  Delay ({element.animDelay ?? 0}ms)
                </label>
                <input
                  type="range"
                  min={0}
                  max={2500}
                  step={50}
                  value={element.animDelay ?? 0}
                  onChange={(e) => onUpdateElement({ animDelay: Number(e.target.value) })}
                />
              </div>
              <div className={styles.insField}>
                <label className={styles.insFieldLabel}>
                  Durasi ({element.animDuration ?? 700}ms)
                </label>
                <input
                  type="range"
                  min={200}
                  max={2000}
                  step={50}
                  value={element.animDuration ?? 700}
                  onChange={(e) => onUpdateElement({ animDuration: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className={styles.insField}>
              <label className={styles.insFieldLabel}>Kurva Gerak (Easing)</label>
              <select
                value={element.animEasing || "ease-out"}
                onChange={(e) =>
                  onUpdateElement({ animEasing: e.target.value as AnimationEasing })
                }
                className={styles.insSelect}
              >
                <option value="ease-out">Elegan Halus (Ease Out)</option>
                <option value="spring">Memantul (Spring)</option>
                <option value="smooth">Sinematik (Smooth)</option>
              </select>
            </div>
          </>
        ) : null}

        <div className={styles.insField}>
          <label className={styles.insFieldLabel}>Animasi Berkelanjutan (Loop)</label>
          <select
            value={element.loopAnim || "none"}
            onChange={(e) => onUpdateElement({ loopAnim: e.target.value as LoopAnimation })}
            className={styles.insSelect}
          >
            {LOOP_ANIMATIONS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
        </div>

        {element.loopAnim && element.loopAnim !== "none" ? (
          <div className={styles.insGrid3}>
            {(
              [
                ["slow", "Lambat"],
                ["normal", "Normal"],
                ["fast", "Cepat"],
              ] as Array<[LoopSpeed, string]>
            ).map(([sp, lbl]) => (
              <button
                key={sp}
                type="button"
                onClick={() => onUpdateElement({ loopSpeed: sp })}
                className={`${styles.insBtn} ${
                  (element.loopSpeed || "normal") === sp ? styles.insBtnActive : ""
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Position, Size, Align & Layer Order */}
      <div className={styles.insSection}>
        <span className={styles.insLabel}>Posisi &amp; Ukuran</span>
        <div className={styles.insGrid2}>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>X (px)</label>
            <input
              type="number"
              value={Math.round(element.x)}
              onChange={(e) => onUpdateElement({ x: Number(e.target.value) || 0 })}
              className={styles.insInput}
            />
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Y (px)</label>
            <input
              type="number"
              value={Math.round(element.y)}
              onChange={(e) => onUpdateElement({ y: Number(e.target.value) || 0 })}
              className={styles.insInput}
            />
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Lebar (W)</label>
            <input
              type="number"
              min={12}
              value={Math.round(element.w)}
              onChange={(e) => onUpdateElement({ w: Math.max(12, Number(e.target.value) || 12) })}
              className={styles.insInput}
            />
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Tinggi (H)</label>
            <input
              type="number"
              min={2}
              value={Math.round(element.h)}
              onChange={(e) => onUpdateElement({ h: Math.max(2, Number(e.target.value) || 2) })}
              className={styles.insInput}
            />
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Rotasi (°)</label>
            <input
              type="number"
              value={Math.round(element.rotation || 0)}
              onChange={(e) => onUpdateElement({ rotation: Number(e.target.value) || 0 })}
              className={styles.insInput}
            />
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>
              Opasitas ({Math.round((element.opacity ?? 1) * 100)}%)
            </label>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={element.opacity ?? 1}
              onChange={(e) => onUpdateElement({ opacity: Number(e.target.value) })}
            />
          </div>
        </div>

        <span className={styles.insFieldLabel} style={{ marginTop: 4 }}>
          Rata Kanvas Cepat
        </span>
        <div className={styles.insGrid3}>
          <button type="button" onClick={() => onUpdateElement({ x: 16 })} className={styles.insBtn}>
            Kiri
          </button>
          <button
            type="button"
            onClick={() => onUpdateElement({ x: Math.round((CANVAS_WIDTH - element.w) / 2) })}
            className={styles.insBtn}
          >
            Tengah H
          </button>
          <button
            type="button"
            onClick={() => onUpdateElement({ x: Math.round(CANVAS_WIDTH - element.w - 16) })}
            className={styles.insBtn}
          >
            Kanan
          </button>
          <button type="button" onClick={() => onUpdateElement({ y: 20 })} className={styles.insBtn}>
            Atas
          </button>
          <button
            type="button"
            onClick={() => onUpdateElement({ y: Math.round((CANVAS_HEIGHT - element.h) / 2) })}
            className={styles.insBtn}
          >
            Tengah V
          </button>
          <button
            type="button"
            onClick={() => onUpdateElement({ y: Math.round(CANVAS_HEIGHT - element.h - 20) })}
            className={styles.insBtn}
          >
            Bawah
          </button>
        </div>

        <span className={styles.insFieldLabel} style={{ marginTop: 4 }}>
          Urutan Layer
        </span>
        <div className={styles.insGrid4}>
          <button type="button" onClick={() => onReorderElement("front")} className={styles.insBtn}>
            Depan
          </button>
          <button
            type="button"
            onClick={() => onReorderElement("forward")}
            className={styles.insBtn}
          >
            Naik
          </button>
          <button
            type="button"
            onClick={() => onReorderElement("backward")}
            className={styles.insBtn}
          >
            Turun
          </button>
          <button type="button" onClick={() => onReorderElement("back")} className={styles.insBtn}>
            Belakang
          </button>
        </div>
      </div>

      {/* Typography for Text & Button */}
      {element.type === "text" || element.type === "button" ? (
        <div className={styles.insSection}>
          <span className={styles.insLabel}>Teks &amp; Tipografi</span>
          <textarea
            rows={element.type === "text" ? 3 : 1}
            value={element.text || ""}
            onChange={(e) => onUpdateElement({ text: e.target.value })}
            className={styles.insTextarea}
          />
          {element.type === "text" ? (
            <div className={styles.tokenGrid}>
              {DYNAMIC_TOKENS.slice(0, 6).map((t) => (
                <button
                  key={t.token}
                  type="button"
                  onClick={() =>
                    onUpdateElement({
                      text: `${element.text || ""}${element.text ? " " : ""}${t.token}`,
                    })
                  }
                  className={styles.tokenPill}
                  title={`Sisipkan ${t.label}`}
                >
                  {t.token}
                </button>
              ))}
            </div>
          ) : null}

          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Font</label>
            <select
              value={element.fontFamily || FONT_OPTIONS[0].value}
              onChange={(e) => onUpdateElement({ fontFamily: e.target.value })}
              className={styles.insSelect}
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.insGrid2}>
            <div className={styles.insField}>
              <label className={styles.insFieldLabel}>Ukuran (px)</label>
              <input
                type="number"
                min={8}
                max={96}
                value={element.fontSize || 16}
                onChange={(e) => onUpdateElement({ fontSize: Number(e.target.value) || 14 })}
                className={styles.insInput}
              />
            </div>
            <div className={styles.insField}>
              <label className={styles.insFieldLabel}>Ketebalan</label>
              <select
                value={element.fontWeight || 500}
                onChange={(e) => onUpdateElement({ fontWeight: Number(e.target.value) })}
                className={styles.insSelect}
              >
                <option value={400}>Regular (400)</option>
                <option value={500}>Medium (500)</option>
                <option value={600}>SemiBold (600)</option>
                <option value={700}>Bold (700)</option>
              </select>
            </div>
          </div>

          <div className={styles.insGrid3}>
            <button
              type="button"
              onClick={() => onUpdateElement({ textAlign: "left" })}
              className={`${styles.insBtn} ${element.textAlign === "left" ? styles.insBtnActive : ""}`}
            >
              Kiri
            </button>
            <button
              type="button"
              onClick={() => onUpdateElement({ textAlign: "center" })}
              className={`${styles.insBtn} ${
                (element.textAlign || "center") === "center" ? styles.insBtnActive : ""
              }`}
            >
              Tengah
            </button>
            <button
              type="button"
              onClick={() => onUpdateElement({ textAlign: "right" })}
              className={`${styles.insBtn} ${
                element.textAlign === "right" ? styles.insBtnActive : ""
              }`}
            >
              Kanan
            </button>
          </div>

          <div className={styles.insGrid2}>
            <button
              type="button"
              onClick={() =>
                onUpdateElement({
                  fontStyle: element.fontStyle === "italic" ? "normal" : "italic",
                })
              }
              className={`${styles.insBtn} ${
                element.fontStyle === "italic" ? styles.insBtnActive : ""
              }`}
            >
              Miring (Italic)
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateElement({
                  textTransform: element.textTransform === "uppercase" ? "none" : "uppercase",
                })
              }
              className={`${styles.insBtn} ${
                element.textTransform === "uppercase" ? styles.insBtnActive : ""
              }`}
            >
              HURUF BESAR
            </button>
          </div>

          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Warna Teks</label>
            <div className={styles.insColorRow}>
              <input
                type="color"
                value={element.color?.startsWith("#") ? element.color : "#131b2e"}
                onChange={(e) => onUpdateElement({ color: e.target.value })}
                className={styles.insColorSwatch}
              />
              <input
                type="text"
                value={element.color || "#131b2e"}
                onChange={(e) => onUpdateElement({ color: e.target.value })}
                className={styles.insInput}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Button Action */}
      {element.type === "button" ? (
        <div className={styles.insSection}>
          <span className={styles.insLabel}>Aksi Tombol</span>
          <select
            value={element.buttonAction || "next_page"}
            onChange={(e) => onUpdateElement({ buttonAction: e.target.value as ButtonAction })}
            className={styles.insSelect}
          >
            <option value="next_page">Buka Halaman Berikutnya</option>
            <option value="maps">Buka Google Maps Lokasi</option>
            <option value="rsvp_scroll">Lompat ke Halaman RSVP</option>
            <option value="calendar">Simpan ke Kalender (.ics)</option>
            <option value="whatsapp">Buka WhatsApp Konfirmasi</option>
            <option value="none">Tanpa Aksi</option>
          </select>
        </div>
      ) : null}

      {/* Fill, Border & Radius for Shape / Button / Text */}
      {element.type === "shape" || element.type === "button" || element.type === "text" ? (
        <div className={styles.insSection}>
          <span className={styles.insLabel}>Warna Latar &amp; Bingkai</span>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Warna Isi (Fill)</label>
            <div className={styles.insColorRow}>
              <input
                type="color"
                value={element.fill?.startsWith("#") ? element.fill : "#ffffff"}
                onChange={(e) => onUpdateElement({ fill: e.target.value })}
                className={styles.insColorSwatch}
              />
              <input
                type="text"
                value={element.fill || "transparent"}
                onChange={(e) => onUpdateElement({ fill: e.target.value })}
                className={styles.insInput}
              />
            </div>
          </div>
          <div className={styles.insGrid2}>
            <div className={styles.insField}>
              <label className={styles.insFieldLabel}>Radius (px)</label>
              <input
                type="number"
                min={0}
                max={999}
                value={element.borderRadius ?? 12}
                onChange={(e) => onUpdateElement({ borderRadius: Number(e.target.value) || 0 })}
                className={styles.insInput}
              />
            </div>
            <div className={styles.insField}>
              <label className={styles.insFieldLabel}>Tebal Garis</label>
              <input
                type="number"
                min={0}
                max={12}
                value={element.borderWidth ?? 0}
                onChange={(e) => onUpdateElement({ borderWidth: Number(e.target.value) || 0 })}
                className={styles.insInput}
              />
            </div>
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Warna Garis</label>
            <div className={styles.insColorRow}>
              <input
                type="color"
                value={element.borderColor?.startsWith("#") ? element.borderColor : "#d4cdbd"}
                onChange={(e) => onUpdateElement({ borderColor: e.target.value })}
                className={styles.insColorSwatch}
              />
              <input
                type="text"
                value={element.borderColor || "#d4cdbd"}
                onChange={(e) => onUpdateElement({ borderColor: e.target.value })}
                className={styles.insInput}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Photo Props */}
      {element.type === "photo" ? (
        <div className={styles.insSection}>
          <span className={styles.insLabel}>Pengaturan Foto</span>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Sumber Foto</label>
            <select
              value={element.photoBinding || "cover"}
              onChange={(e) => onUpdateElement({ photoBinding: e.target.value as PhotoBinding })}
              className={styles.insSelect}
            >
              <option value="cover">Dinamis: Foto Sampul Undangan</option>
              <option value="acara">Dinamis: Foto Acara Undangan</option>
              <option value="custom">URL / Upload Gambar Kustom</option>
            </select>
          </div>
          {element.photoBinding === "custom" ? (
            <div className={styles.insField}>
              <label className={styles.insFieldLabel}>URL Gambar</label>
              <input
                type="text"
                value={element.imageUrl || ""}
                onChange={(e) => onUpdateElement({ imageUrl: e.target.value })}
                placeholder="https://... atau unggah dari tab Foto"
                className={styles.insInput}
              />
            </div>
          ) : null}
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Bentuk Bingkai</label>
            <select
              value={element.photoMask || "arch"}
              onChange={(e) => onUpdateElement({ photoMask: e.target.value as PhotoMask })}
              className={styles.insSelect}
            >
              <option value="arch">Lengkung (Arch)</option>
              <option value="circle">Lingkaran</option>
              <option value="rounded">Kotak Melengkung</option>
              <option value="square">Kotak Tegas</option>
            </select>
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Warna &amp; Tebal Bingkai</label>
            <div className={styles.insColorRow}>
              <input
                type="color"
                value={element.borderColor?.startsWith("#") ? element.borderColor : "#a44b5c"}
                onChange={(e) => onUpdateElement({ borderColor: e.target.value })}
                className={styles.insColorSwatch}
              />
              <input
                type="number"
                min={0}
                max={12}
                value={element.borderWidth ?? 3}
                onChange={(e) => onUpdateElement({ borderWidth: Number(e.target.value) || 0 })}
                className={styles.insInput}
              />
            </div>
          </div>
        </div>
      ) : null}

      {element.type === "asset" ? (
        <div className={styles.insSection}>
          <span className={styles.insLabel}>Aset Elemen Kustom</span>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>URL Aset</label>
            <input
              type="text"
              value={element.imageUrl || ""}
              onChange={(e) => onUpdateElement({ imageUrl: e.target.value })}
              placeholder="/api/theme-media/... atau URL gambar"
              className={styles.insInput}
            />
          </div>
          <p className={styles.drawerHint}>
            Aset diunggah lewat tab Elemen dan bisa dipakai di tema mana pun.
          </p>
        </div>
      ) : null}

      {/* Ornament Props (All 18 variants) */}
      {element.type === "ornament" ? (
        <div className={styles.insSection}>
          <span className={styles.insLabel}>Ornamen SVG</span>
          <select
            value={element.ornamentVariant || "floral-corner"}
            onChange={(e) =>
              onUpdateElement({ ornamentVariant: e.target.value as OrnamentVariant })
            }
            className={styles.insSelect}
          >
            {ORNAMENT_CATALOG.map((o) => (
              <option key={o.variant} value={o.variant}>
                {o.label}
              </option>
            ))}
          </select>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Warna Ornamen</label>
            <div className={styles.insColorRow}>
              <input
                type="color"
                value={element.accentColor?.startsWith("#") ? element.accentColor : "#a44b5c"}
                onChange={(e) => onUpdateElement({ accentColor: e.target.value })}
                className={styles.insColorSwatch}
              />
              <input
                type="text"
                value={element.accentColor || "#a44b5c"}
                onChange={(e) => onUpdateElement({ accentColor: e.target.value })}
                className={styles.insInput}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Timeline Editor */}
      {element.type === "timeline" ? (
        <div className={styles.insSection}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span className={styles.insLabel}>Isi Rundown</span>
            <button
              type="button"
              onClick={() =>
                onUpdateElement({
                  timelineItems: [
                    ...timelineItems,
                    { time: "14.00 WIB", title: "Sesi Baru", desc: "Keterangan sesi" },
                  ],
                })
              }
              className={styles.insBtn}
            >
              <IconPlus size={10} /> Sesi
            </button>
          </div>
          {timelineItems.map((item, idx) => (
            <div
              key={idx}
              style={{
                padding: 8,
                borderRadius: 8,
                background: "#faf8f2",
                border: "1px solid #e2dcd0",
                display: "flex",
                flexDirection: "column",
                gap: 5,
              }}
            >
              <div style={{ display: "flex", gap: 5 }}>
                <input
                  type="text"
                  value={item.time}
                  onChange={(e) => {
                    const next = [...timelineItems];
                    next[idx] = { ...item, time: e.target.value };
                    onUpdateElement({ timelineItems: next });
                  }}
                  placeholder="09.00 WIB"
                  className={styles.insInput}
                  style={{ width: 92 }}
                />
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...timelineItems];
                    next[idx] = { ...item, title: e.target.value };
                    onUpdateElement({ timelineItems: next });
                  }}
                  placeholder="Nama Sesi"
                  className={styles.insInput}
                />
                {timelineItems.length > 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateElement({
                        timelineItems: timelineItems.filter((_, i) => i !== idx),
                      })
                    }
                    className={`${styles.insBtn} ${styles.insBtnDanger}`}
                  >
                    ×
                  </button>
                ) : null}
              </div>
              <input
                type="text"
                value={item.desc || ""}
                onChange={(e) => {
                  const next = [...timelineItems];
                  next[idx] = { ...item, desc: e.target.value };
                  onUpdateElement({ timelineItems: next });
                }}
                placeholder="Keterangan singkat..."
                className={styles.insInput}
              />
            </div>
          ))}
        </div>
      ) : null}

      {/* Gallery Layout */}
      {element.type === "gallery" ? (
        <div className={styles.insSection}>
          <span className={styles.insLabel}>Tata Letak Galeri</span>
          <select
            value={element.galleryLayout || "grid-2"}
            onChange={(e) =>
              onUpdateElement({
                galleryLayout: e.target.value as CanvasElement["galleryLayout"],
              })
            }
            className={styles.insSelect}
          >
            <option value="grid-2">Grid 2 Kolom</option>
            <option value="grid-3">Grid 3 Kolom</option>
            <option value="polaroid">Polaroid Miring</option>
          </select>
        </div>
      ) : null}

      {/* Family Card Mode */}
      {element.type === "family-card" ? (
        <div className={styles.insSection}>
          <span className={styles.insLabel}>Sumber Daftar Keluarga</span>
          <select
            value={element.familyMode || "orang_berbahagia"}
            onChange={(e) =>
              onUpdateElement({
                familyMode: e.target.value as CanvasElement["familyMode"],
              })
            }
            className={styles.insSelect}
          >
            <option value="orang_berbahagia">Keluarga Berbahagia</option>
            <option value="turut_mengundang">Turut Mengundang</option>
          </select>
        </div>
      ) : null}

      {/* Text/Subtext for Quote, Maps, Music, Timeline, Family */}
      {element.type === "quote-card" ||
      element.type === "maps-card" ||
      element.type === "music-badge" ||
      element.type === "timeline" ||
      element.type === "family-card" ? (
        <div className={styles.insSection}>
          <span className={styles.insLabel}>Konten Widget</span>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Teks / Judul</label>
            <textarea
              rows={2}
              value={element.text || ""}
              onChange={(e) => onUpdateElement({ text: e.target.value })}
              className={styles.insTextarea}
            />
          </div>
          {element.type === "quote-card" || element.type === "maps-card" ? (
            <div className={styles.insField}>
              <label className={styles.insFieldLabel}>Subjudul / Sumber</label>
              <input
                type="text"
                value={element.subText || ""}
                onChange={(e) => onUpdateElement({ subText: e.target.value })}
                className={styles.insInput}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Widget Styling */}
      {WIDGET_TYPES.has(element.type) ? (
        <div className={styles.insSection}>
          <span className={styles.insLabel}>Warna Widget</span>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Latar Kartu</label>
            <div className={styles.insColorRow}>
              <input
                type="color"
                value={element.widgetBg?.startsWith("#") ? element.widgetBg : "#ffffff"}
                onChange={(e) => onUpdateElement({ widgetBg: e.target.value })}
                className={styles.insColorSwatch}
              />
              <input
                type="text"
                value={element.widgetBg || "#ffffff"}
                onChange={(e) => onUpdateElement({ widgetBg: e.target.value })}
                className={styles.insInput}
              />
            </div>
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Warna Teks</label>
            <div className={styles.insColorRow}>
              <input
                type="color"
                value={element.widgetInk?.startsWith("#") ? element.widgetInk : "#131b2e"}
                onChange={(e) => onUpdateElement({ widgetInk: e.target.value })}
                className={styles.insColorSwatch}
              />
              <input
                type="text"
                value={element.widgetInk || "#131b2e"}
                onChange={(e) => onUpdateElement({ widgetInk: e.target.value })}
                className={styles.insInput}
              />
            </div>
          </div>
          <div className={styles.insField}>
            <label className={styles.insFieldLabel}>Warna Aksen</label>
            <div className={styles.insColorRow}>
              <input
                type="color"
                value={element.widgetAccent?.startsWith("#") ? element.widgetAccent : "#a44b5c"}
                onChange={(e) => onUpdateElement({ widgetAccent: e.target.value })}
                className={styles.insColorSwatch}
              />
              <input
                type="text"
                value={element.widgetAccent || "#a44b5c"}
                onChange={(e) => onUpdateElement({ widgetAccent: e.target.value })}
                className={styles.insInput}
              />
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
