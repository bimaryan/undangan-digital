"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconCopy,
  IconEdit,
  IconExternalLink,
  IconPlus,
  IconRefresh,
  IconSparkles,
  IconTrash,
} from "@/components/icons";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import styles from "./tema.module.css";
import { getCategoryById, getCategoryUrlSlug, getThemeById } from "@/themes";
import { ThemeCover } from "@/themes/ThemeCover";
import {
  STARTER_TEMPLATES,
  type CustomThemeRecord,
  type ThemeTemplateRecord,
} from "@/themes/customThemeTypes";
import { CustomElementVisual, getPagePatternStyle } from "@/themes/CustomElementVisual";
import { confirmDialog, toastError, toastSuccess } from "@/lib/swal";

type TemaGalleryClientProps = {
  initialThemes: CustomThemeRecord[];
  initialTemplates: ThemeTemplateRecord[];
  adminEmail?: string;
  pendingOrdersCount?: number;
};

export default function TemaGalleryClient({
  initialThemes,
  initialTemplates,
  adminEmail,
  pendingOrdersCount = 0,
}: TemaGalleryClientProps) {
  const router = useRouter();
  const [themes, setThemes] = useState<CustomThemeRecord[]>(initialThemes);
  const [templates, setTemplates] = useState<ThemeTemplateRecord[]>(initialTemplates);
  const [creatingKey, setCreatingKey] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [resettingId, setResettingId] = useState<number | null>(null);
  const [sourceFilter, setSourceFilter] = useState<"all" | "custom" | "builtin">("all");

  const customCount = useMemo(
    () => themes.filter((t) => t.source !== "builtin").length,
    [themes]
  );
  const builtinCount = useMemo(
    () => themes.filter((t) => t.source === "builtin").length,
    [themes]
  );

  const visibleThemes = useMemo(() => {
    if (sourceFilter === "custom") return themes.filter((t) => t.source !== "builtin");
    if (sourceFilter === "builtin") return themes.filter((t) => t.source === "builtin");
    return themes;
  }, [themes, sourceFilter]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/admin/login");
    router.refresh();
  };

  const handleSyncBuiltins = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/admin/themes/sync", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toastError("Sinkronisasi gagal", data.error || "Terjadi kesalahan.");
        return;
      }
      if (Array.isArray(data.themes)) {
        setThemes(data.themes as CustomThemeRecord[]);
      }
      if (Array.isArray(data.templates)) {
        setTemplates(data.templates as ThemeTemplateRecord[]);
      }
      const syncedCount = Number(data.synced ?? 0);
      const preservedCount = Number(data.preservedCustomized ?? 0);
      toastSuccess(
        "Tema bawaan tersinkronisasi!",
        preservedCount > 0
          ? `${syncedCount} tema diperbarui, ${preservedCount} tema hasil kustom Studio tetap aman.`
          : `${syncedCount} tema bawaan dari folder themes/ tersimpan di database.`
      );
      router.refresh();
    } catch {
      toastError("Sinkronisasi gagal", "Koneksi ke server bermasalah.");
    } finally {
      setSyncing(false);
    }
  };

  const handleResetBuiltin = async (theme: CustomThemeRecord) => {
    const ok = await confirmDialog({
      title: `Kembalikan "${theme.name}" ke desain bawaan?`,
      text: "Perubahan Studio pada tema bawaan ini akan direset ke manifest awal.",
      confirmText: "Ya, Reset ke Bawaan",
      danger: true,
    });
    if (!ok) return;

    setResettingId(theme.id);
    try {
      const res = await fetch(`/api/admin/themes/${theme.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.theme) {
        toastError("Gagal mereset tema", data.error || "Terjadi kesalahan.");
        return;
      }
      const updated = data.theme as CustomThemeRecord;
      setThemes((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      toastSuccess("Tema dikembalikan ke bawaan", updated.name);
      router.refresh();
    } catch {
      toastError("Gagal mereset tema", "Koneksi bermasalah.");
    } finally {
      setResettingId(null);
    }
  };

  const createFromDbTemplate = async (tpl: ThemeTemplateRecord) => {
    setCreatingKey(`tpl-${tpl.id}`);
    try {
      const res = await fetch("/api/admin/themes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: tpl.key === "blank" ? "Tema Kustom Baru" : tpl.name,
          category: tpl.category,
          templateId: tpl.id,
          status: "published",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.theme) {
        toastError("Gagal membuat tema", data.error || "Terjadi kesalahan.");
        return;
      }
      toastSuccess("Tema dibuat di database", "Membuka Studio Desain...");
      router.push(`/admin/tema/${data.theme.id}`);
    } catch {
      toastError("Gagal membuat tema", "Koneksi ke server bermasalah.");
    } finally {
      setCreatingKey(null);
    }
  };

  const createFromFallbackStarter = async (starterKey: string) => {
    const starter = STARTER_TEMPLATES.find((s) => s.key === starterKey) || STARTER_TEMPLATES[0];
    setCreatingKey(starterKey);
    try {
      const res = await fetch("/api/admin/themes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: starter.key === "blank" ? "Tema Kustom Baru" : starter.name,
          category: starter.category,
          starterTemplate: starter.key,
          status: "published",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.theme) {
        toastError("Gagal membuat tema", data.error || "Terjadi kesalahan.");
        return;
      }
      toastSuccess("Tema dibuat di database", "Membuka Studio Desain...");
      router.push(`/admin/tema/${data.theme.id}`);
    } catch {
      toastError("Gagal membuat tema", "Koneksi ke server bermasalah.");
    } finally {
      setCreatingKey(null);
    }
  };

  const handleCreateDefault = () => {
    const firstTpl = templates.find((t) => t.key === "royal-ivory") || templates[0];
    if (firstTpl) {
      void createFromDbTemplate(firstTpl);
    } else {
      void createFromFallbackStarter("royal-ivory");
    }
  };

  const handleDeleteTemplate = async (tpl: ThemeTemplateRecord) => {
    const ok = await confirmDialog({
      title: `Hapus template "${tpl.name}"?`,
      text: "Template ini akan dihapus permanen dari database.",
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

  const handleDuplicate = async (theme: CustomThemeRecord) => {
    try {
      const res = await fetch(`/api/admin/themes/${theme.id}`, { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.theme) {
        toastError("Gagal menduplikat", data.error || "Terjadi kesalahan.");
        return;
      }
      setThemes((prev) => [data.theme as CustomThemeRecord, ...prev]);
      toastSuccess("Tema diduplikat di database", data.theme.name);
    } catch {
      toastError("Gagal menduplikat", "Koneksi ke server bermasalah.");
    }
  };

  const handleDelete = async (theme: CustomThemeRecord) => {
    const ok = await confirmDialog({
      title: `Hapus tema "${theme.name}"?`,
      text: "Tema yang dihapus tidak lagi tersedia di katalog publik maupun editor undangan.",
      confirmText: "Ya, Hapus",
      danger: true,
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/admin/themes/${theme.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toastError("Gagal menghapus tema", data.error || "Terjadi kesalahan.");
        return;
      }
      setThemes((prev) => prev.filter((t) => t.id !== theme.id));
      toastSuccess("Tema dihapus dari database");
    } catch {
      toastError("Gagal menghapus tema", "Koneksi bermasalah.");
    }
  };

  return (
    <div className={styles.page}>
      <AdminShell
        eyebrow="Kreatif & Desain · Database PostgreSQL"
        title="Studio Tema Visual"
        subtitle="Rancang tema undangan digital bergaya Canva dengan drag & drop, ornamen Adat Nusantara, widget interaktif, dan sinkronisasi penuh ke database."
        status={
          <span className={`${shellStyles.pill} ${shellStyles.pillSuccess}`}>
            {themes.length} tema ({customCount} studio · {builtinCount} bawaan)
          </span>
        }
        actions={
          <>
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleSyncBuiltins()}
              className={shellStyles.btn}
              title="Sinkronkan daftar tema bawaan dari folder themes/ ke database tanpa menimpa hasil edit Studio"
            >
              <IconRefresh size={14} />
              <span>{syncing ? "Menyinkronkan..." : "Sinkron Tema Bawaan"}</span>
            </button>
            <button
              type="button"
              disabled={creatingKey !== null}
              onClick={handleCreateDefault}
              className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
            >
              <IconPlus size={14} />
              <span>{creatingKey ? "Menyiapkan Studio..." : "Buat Tema Baru"}</span>
            </button>
          </>
        }
        email={adminEmail}
        pendingOrdersCount={pendingOrdersCount}
        onLogout={logout}
      >
        <div className={styles.container}>
          {/* Starter & Saved Templates from PostgreSQL */}
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <div>
                <h2 className={styles.cardTitle}>Template Dasar Studio (Database)</h2>
                <p className={styles.cardSub}>
                  Seluruh template bawaan &amp; template kustom tersimpan di PostgreSQL. Klik salah
                  satu untuk langsung membuat tema baru dan memodifikasinya di Studio.
                </p>
              </div>
            </div>

            <div className={styles.starterGrid}>
              {templates.length > 0
                ? templates.map((tpl) => (
                    <div
                      key={tpl.id}
                      style={{ position: "relative", display: "flex", flexDirection: "column" }}
                    >
                      <button
                        type="button"
                        disabled={creatingKey !== null}
                        onClick={() => void createFromDbTemplate(tpl)}
                        className={styles.starterCard}
                        style={{ height: "100%" }}
                      >
                        <div
                          className={styles.starterSwatch}
                          style={{ background: tpl.bg, color: tpl.accent }}
                        >
                          <div className={styles.starterSwatchArch} />
                          <span
                            style={{
                              fontSize: 9.5,
                              fontWeight: 700,
                              letterSpacing: "0.14em",
                              color: tpl.ink,
                              textTransform: "uppercase",
                            }}
                          >
                            {tpl.key === "blank"
                              ? "+ KOSONG"
                              : tpl.is_builtin
                                ? "STUDIO"
                                : "CUSTOM DB"}
                          </span>
                        </div>
                        <div>
                          <div className={styles.starterName}>
                            {creatingKey === `tpl-${tpl.id}` ? "Membuat..." : tpl.name}
                          </div>
                          <div className={styles.starterDesc}>{tpl.description}</div>
                        </div>
                      </button>
                      {!tpl.is_builtin ? (
                        <button
                          type="button"
                          onClick={() => void handleDeleteTemplate(tpl)}
                          title="Hapus template kustom"
                          style={{
                            position: "absolute",
                            top: 8,
                            right: 8,
                            width: 24,
                            height: 24,
                            borderRadius: 999,
                            border: "1px solid rgba(220,38,38,0.25)",
                            background: "rgba(255,255,255,0.92)",
                            color: "#dc2626",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <IconTrash size={11} />
                        </button>
                      ) : null}
                    </div>
                  ))
                : STARTER_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.key}
                      type="button"
                      disabled={creatingKey !== null}
                      onClick={() => void createFromFallbackStarter(tpl.key)}
                      className={styles.starterCard}
                    >
                      <div
                        className={styles.starterSwatch}
                        style={{ background: tpl.bg, color: tpl.accent }}
                      >
                        <div className={styles.starterSwatchArch} />
                        <span
                          style={{
                            fontSize: 9.5,
                            fontWeight: 700,
                            letterSpacing: "0.14em",
                            color: tpl.ink,
                            textTransform: "uppercase",
                          }}
                        >
                          {tpl.key === "blank" ? "+ KOSONG" : "STUDIO"}
                        </span>
                      </div>
                      <div>
                        <div className={styles.starterName}>
                          {creatingKey === tpl.key ? "Membuat..." : tpl.name}
                        </div>
                        <div className={styles.starterDesc}>{tpl.desc}</div>
                      </div>
                    </button>
                  ))}
            </div>
          </section>

          {/* Saved & Synced Themes in PostgreSQL */}
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <div>
                <h2 className={styles.cardTitle}>Tema Tersimpan di Database</h2>
                <p className={styles.cardSub}>
                  Semua tema buatan Studio &amp; tema bawaan yang tersinkron dikelola di sini. Tema
                  berstatus <strong>Dipublikasikan</strong> langsung tampil di Katalog Utama &amp;
                  Editor tanpa duplikat.
                </p>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                {(
                  [
                    { id: "all", label: `Semua (${themes.length})` },
                    { id: "custom", label: `Studio (${customCount})` },
                    { id: "builtin", label: `Bawaan (${builtinCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSourceFilter(tab.id)}
                    className={`${styles.actionBtn} ${
                      sourceFilter === tab.id ? styles.actionBtnPrimary : ""
                    }`}
                    style={{ padding: "6px 11px", fontSize: 12 }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleThemes.length === 0 ? (
              <div className={styles.emptyBox}>
                <IconSparkles size={20} />
                <p style={{ margin: "8px 0 0" }}>
                  {sourceFilter === "custom"
                    ? "Belum ada tema buatan Studio. Pilih salah satu template di atas untuk mulai mendesain!"
                    : "Belum ada tema pada filter ini. Klik Sinkron Tema Bawaan atau buat tema baru di atas."}
                </p>
              </div>
            ) : (
              <div className={styles.themeGrid}>
                {visibleThemes.map((theme) => {
                  const cat = getCategoryById(theme.category);
                  const firstPage = theme.design_json?.pages?.[0];
                  const previewHref = `/${getCategoryUrlSlug(theme.category)}/${theme.slug}`;
                  const isBuiltin = theme.source === "builtin";
                  const builtinManifest = isBuiltin
                    ? getThemeById(theme.manifest_key || theme.slug)
                    : undefined;

                  return (
                    <article key={theme.id} className={styles.themeCard}>
                      <div className={styles.thumbStage}>
                        <span
                          style={{
                            position: "absolute",
                            top: 10,
                            left: 10,
                            zIndex: 5,
                            fontSize: 10,
                            fontWeight: 700,
                            padding: "3px 8px",
                            borderRadius: 999,
                            background: isBuiltin
                              ? theme.customized
                                ? "rgba(124, 58, 237, 0.9)"
                                : "rgba(15, 23, 42, 0.78)"
                              : "rgba(37, 99, 235, 0.88)",
                            color: "#ffffff",
                            letterSpacing: "0.03em",
                          }}
                        >
                          {isBuiltin
                            ? theme.customized
                              ? "Bawaan · Dikustom"
                              : "Bawaan"
                            : "Studio"}
                        </span>

                        <span
                          className={`${styles.statusCorner} ${
                            theme.status === "published"
                              ? styles.statusPublished
                              : styles.statusDraft
                          }`}
                        >
                          {theme.status === "published" ? "Dipublikasikan" : "Draft"}
                        </span>

                        {isBuiltin && !theme.customized && builtinManifest ? (
                          <div className={styles.miniCanvasFrame}>
                            <ThemeCover theme={builtinManifest} />
                          </div>
                        ) : firstPage ? (
                          <div className={styles.miniCanvasFrame}>
                            <div
                              className={styles.miniCanvasInner}
                              style={{
                                background: firstPage.background || theme.bg,
                                ...getPagePatternStyle(firstPage.pattern),
                              }}
                            >
                              {firstPage.elements
                                .filter((e) => !e.hidden)
                                .map((el) => (
                                  <div
                                    key={el.id}
                                    style={{
                                      position: "absolute",
                                      left: el.x,
                                      top: el.y,
                                      width: el.w,
                                      height: el.h,
                                      transform: el.rotation
                                        ? `rotate(${el.rotation}deg)`
                                        : undefined,
                                      opacity: el.opacity ?? 1,
                                    }}
                                  >
                                    <CustomElementVisual element={el} data={cat.sampleData} />
                                  </div>
                                ))}
                            </div>
                          </div>
                        ) : null}
                      </div>

                      <div className={styles.themeBody}>
                        <div className={styles.themeMetaTop}>
                          <span>{cat.label}</span>
                          <span>{theme.price_label}</span>
                        </div>
                        <h3 className={styles.themeTitle}>{theme.name}</h3>
                        <div className={styles.themeSlug}>
                          /{getCategoryUrlSlug(theme.category)}/{theme.slug} ·{" "}
                          {theme.design_json.pages.length} halaman
                        </div>

                        <div className={styles.themeActions}>
                          <Link
                            href={`/admin/tema/${theme.id}`}
                            prefetch={false}
                            className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                          >
                            <IconEdit size={12} />
                            <span>Buka Studio</span>
                          </Link>
                          <a
                            href={previewHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.actionBtn}
                            title="Buka pratinjau live"
                          >
                            <IconExternalLink size={12} />
                          </a>
                          <button
                            type="button"
                            onClick={() => void handleDuplicate(theme)}
                            className={styles.actionBtn}
                            title="Duplikat tema"
                          >
                            <IconCopy size={12} />
                          </button>
                          {isBuiltin ? (
                            theme.customized ? (
                              <button
                                type="button"
                                disabled={resettingId === theme.id}
                                onClick={() => void handleResetBuiltin(theme)}
                                className={styles.actionBtn}
                                title="Reset ke desain bawaan awal"
                              >
                                <IconRefresh size={12} />
                              </button>
                            ) : null
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleDelete(theme)}
                              className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                              title="Hapus tema"
                            >
                              <IconTrash size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </AdminShell>
    </div>
  );
}
