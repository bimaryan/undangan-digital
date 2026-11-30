"use client";

import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPalette,
  faCheck,
  faFloppyDisk,
  faObjectGroup,
  faFont,
  faAlignCenter,
  faAlignLeft,
  faLeaf,
} from "@fortawesome/free-solid-svg-icons";
import {
  INVITATION_THEMES,
  getInvitationTheme,
} from "@/lib/invitation-themes";
import {
  DEFAULT_DESIGN,
  INVITATION_FONTS,
  INVITATION_LAYOUTS,
  normalizeDesign,
  type InvitationDesign,
} from "@/lib/invitation-design";

export default function EditorDesainSection({ slug }: { slug: string }) {
  const [theme, setTheme] = useState("classic");
  const [design, setDesign] = useState<InvitationDesign>(DEFAULT_DESIGN);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/admin/u/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!alive || !data?.undangan) return;
        const saved = data.undangan.data_json || {};
        setTheme(getInvitationTheme(saved.theme).id);
        setDesign(normalizeDesign(saved.design));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [slug]);

  const updateDesign = <K extends keyof InvitationDesign>(
    key: K,
    value: InvitationDesign[K]
  ) => setDesign((prev) => ({ ...prev, [key]: value }));

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/u/${encodeURIComponent(slug)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ themeOnly: true, theme, design }),
      });
      const data = await res.json().catch(() => ({}));
      setMessage(
        res.ok
          ? "Tema dan layout undangan berhasil disimpan."
          : data.error || "Gagal menyimpan desain undangan."
      );
    } catch {
      setMessage("Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-black text-slate-900">
              <FontAwesomeIcon icon={faPalette} className="text-sky-600" aria-hidden="true" />
              Desain Undangan
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Atur template, layout, tipografi, dan efek undangan Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" />
            {saving ? "Menyimpan…" : "Simpan Desain"}
          </button>
        </div>

        {message && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
            {message}
          </div>
        )}

        <div className="mt-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Template Warna
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {INVITATION_THEMES.map((item) => {
              const active = item.id === theme;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTheme(item.id)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-sky-400 bg-sky-50/70 ring-2 ring-sky-100"
                      : "border-slate-200 bg-white hover:border-sky-200 hover:bg-slate-50"
                  }`}
                >
                  <div
                    className="flex h-20 items-end justify-center gap-1 rounded-xl p-3"
                    style={{ background: item.colors.bg2 }}
                  >
                    <div className="h-12 w-14 rounded-t-lg" style={{ background: item.colors.navy }} />
                    <div className="h-16 w-14 rounded-t-lg" style={{ background: item.colors.rose }} />
                    <div className="h-9 w-14 rounded-t-lg" style={{ background: item.colors.panel }} />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">{item.name}</p>
                    {active && (
                      <span className="inline-flex size-5 items-center justify-center rounded-full bg-sky-600 text-white">
                        <FontAwesomeIcon icon={faCheck} className="size-3" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">{item.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <FontAwesomeIcon icon={faObjectGroup} aria-hidden="true" />
            Layout Sampul
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {INVITATION_LAYOUTS.map((item) => {
              const active = design.layout === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => updateDesign("layout", item.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    active
                      ? "border-sky-400 bg-sky-50/70"
                      : "border-slate-200 bg-white hover:border-sky-200"
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">{item.name}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div>
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <FontAwesomeIcon icon={faFont} aria-hidden="true" />
              Tipografi Judul
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {INVITATION_FONTS.map((font) => (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => updateDesign("font", font.id)}
                  className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${
                    design.font === font.id
                      ? "border-sky-400 bg-sky-50 text-sky-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-sky-200"
                  }`}
                >
                  {font.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Perataan Teks
            </h3>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => updateDesign("align", "center")}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition ${
                  design.align === "center"
                    ? "border-sky-400 bg-sky-50 text-sky-700"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                <FontAwesomeIcon icon={faAlignCenter} aria-hidden="true" />
                Tengah
              </button>
              <button
                type="button"
                onClick={() => updateDesign("align", "left")}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition ${
                  design.align === "left"
                    ? "border-sky-400 bg-sky-50 text-sky-700"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                <FontAwesomeIcon icon={faAlignLeft} aria-hidden="true" />
                Kiri
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={design.petals}
              onChange={(event) => updateDesign("petals", event.target.checked)}
              className="size-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <FontAwesomeIcon icon={faLeaf} className="text-emerald-500" aria-hidden="true" />
            Tampilkan animasi kelopak bunga
          </label>
        </div>
      </div>
    </div>
  );
}
