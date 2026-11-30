"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faList,
  faPlus,
  faArrowUpRightFromSquare,
  faPenToSquare,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";
import { useDashboard } from "@/components/dashboard/DashboardShell";

export default function DaftarUndangan() {
  const { invitations, selectedSlug } = useDashboard();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return invitations;
    return invitations.filter(
      (item) =>
        item.nama_anak?.toLowerCase().includes(q) ||
        item.slug?.toLowerCase().includes(q) ||
        item.tenant_name?.toLowerCase().includes(q) ||
        item.tenant_email?.toLowerCase().includes(q)
    );
  }, [invitations, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-sky-600">
            Tenant / Client
          </p>
          <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
            Daftar Undangan
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            Semua undangan milik Anda. Pilih untuk mengelola isi undangan.
          </p>
        </div>
        <Link
          href="/dashboard/buat"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
        >
          <FontAwesomeIcon icon={faPlus} className="size-3.5" aria-hidden="true" />
          Buat Undangan
        </Link>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="relative mb-4">
          <FontAwesomeIcon
            icon={faSearch}
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama undangan, slug, atau pemilik…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 shadow-2xs outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          />
        </div>

        {invitations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <FontAwesomeIcon icon={faList} className="size-10 text-slate-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-bold text-slate-700">Belum ada undangan</p>
            <p className="mt-1 text-xs text-slate-500">
              Buat undangan pertama Anda sekarang.
            </p>
            <Link
              href="/dashboard/buat"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              <FontAwesomeIcon icon={faPlus} className="size-3.5" aria-hidden="true" />
              Buat Undangan
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-500">
            Tidak ada undangan yang cocok dengan pencarian.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((undangan) => {
              const active = undangan.slug === selectedSlug;
              return (
                <div
                  key={undangan.id}
                  className={`flex flex-col rounded-2xl border p-4 transition ${
                    active
                      ? "border-sky-300 bg-sky-50/60 shadow-xs"
                      : "border-slate-200 bg-slate-50/40 hover:border-sky-200 hover:bg-sky-50/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {undangan.nama_anak || "Tanpa Nama"}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                        /u/{undangan.slug}
                      </p>
                    </div>
                    {active && (
                      <span className="shrink-0 rounded-full bg-sky-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        Dipilih
                      </span>
                    )}
                  </div>

                  <div className="mt-3 space-y-1 text-[11px] text-slate-500">
                    <p>
                      <span className="font-semibold text-slate-600">Tanggal:</span>{" "}
                      {String(undangan.tanggal).slice(0, 10)}
                    </p>
                    {undangan.tenant_name && (
                      <p className="truncate">
                        <span className="font-semibold text-slate-600">Pemilik:</span>{" "}
                        {undangan.tenant_name}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/dashboard/undangan/show?slug=${encodeURIComponent(undangan.slug)}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-slate-800"
                    >
                      <FontAwesomeIcon icon={faPenToSquare} className="size-3" aria-hidden="true" />
                      Kelola
                    </Link>
                    <a
                      href={`/u/${encodeURIComponent(undangan.slug)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="size-3" aria-hidden="true" />
                      Buka
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
