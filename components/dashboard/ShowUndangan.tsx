"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarDays,
  faArrowLeft,
  faArrowUpRightFromSquare,
  faCheck,
  faXmark,
  faQrcode,
  faUsers,
  faCommentDots,
  faPenToSquare,
  faCopy,
  faLocationDot,
  faClock,
  faChartSimple,
  faImage,
  faCreditCard,
  faMusic,
  faMobileScreen,
  faPalette,
} from "@fortawesome/free-solid-svg-icons";
import { getInvitationTheme } from "@/lib/invitation-themes";
import { useDashboard } from "@/components/dashboard/DashboardShell";
import EditorIdentitasSection from "@/components/dashboard/sections/EditorIdentitasSection";
import EditorMediaSection from "@/components/dashboard/sections/EditorMediaSection";
import EditorAcaraSection from "@/components/dashboard/sections/EditorAcaraSection";
import EditorKeluargaSection from "@/components/dashboard/sections/EditorKeluargaSection";
import EditorAmplopSection from "@/components/dashboard/sections/EditorAmplopSection";
import EditorMusikSection from "@/components/dashboard/sections/EditorMusikSection";
import EditorDesainSection from "@/components/dashboard/sections/EditorDesainSection";

type TamuRow = {
  id?: number;
  nama: string;
  hadir: boolean | null;
  ucapan?: string | null;
};

type RsvpRow = {
  id?: number;
  nama: string;
  hadir: boolean | null;
  ucapan?: string | null;
};

type TabId =
  | "overview"
  | "sampul"
  | "foto"
  | "waktu"
  | "keluarga"
  | "amplop"
  | "musik"
  | "desain"
  | "tamu";

const TAB_IDS: TabId[] = [
  "overview",
  "sampul",
  "foto",
  "waktu",
  "keluarga",
  "amplop",
  "musik",
  "desain",
  "tamu",
];

function isTabId(value: string | null): value is TabId {
  return !!value && TAB_IDS.includes(value as TabId);
}

export default function ShowUndangan() {
  const searchParams = useSearchParams();
  const { selectedUndangan, selectedSlug } = useDashboard();
  const [tab, setTab] = useState<TabId>(() => {
    const requested = searchParams.get("tab");
    return isTabId(requested) ? requested : "overview";
  });
  const [tamu, setTamu] = useState<TamuRow[]>([]);
  const [rsvp, setRsvp] = useState<RsvpRow[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!selectedSlug) return;
    let alive = true;
    fetch(`/api/admin/u/${encodeURIComponent(selectedSlug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!alive || !data) return;
        setTamu(Array.isArray(data.tamu) ? data.tamu : []);
        setRsvp(Array.isArray(data.rsvp) ? data.rsvp : []);
      })
      .catch(() => {
        if (alive) {
          setTamu([]);
          setRsvp([]);
        }
      });
    return () => {
      alive = false;
    };
  }, [selectedSlug]);

  if (!selectedUndangan) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Pilih undangan terlebih dahulu.
      </div>
    );
  }

  const u = selectedUndangan;
  const dj = u.data_json || {};
  const publicPath = `/u/${encodeURIComponent(u.slug)}`;
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "";
  const publicUrl = `${origin}${publicPath}`;
  const hadirCount = tamu.filter((item) => item.hadir === true).length;
  const berhalanganCount = tamu.filter((item) => item.hadir === false).length;
  const labelAcara = dj.label_acara || "Undangan";
  const theme = getInvitationTheme(dj.theme);

  const copyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const tabs: Array<{ id: TabId; label: string; icon: typeof faChartSimple }> = [
    { id: "overview", label: "Overview", icon: faChartSimple },
    { id: "sampul", label: "Sampul", icon: faPenToSquare },
    { id: "foto", label: "Foto", icon: faImage },
    { id: "waktu", label: "Waktu", icon: faCalendarDays },
    { id: "keluarga", label: "Keluarga", icon: faUsers },
    { id: "amplop", label: "Amplop", icon: faCreditCard },
    { id: "musik", label: "Musik", icon: faMusic },
    { id: "desain", label: "Desain", icon: faPalette },
    { id: "tamu", label: "Tamu", icon: faCommentDots },
  ];

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center border border-slate-200 bg-slate-50 text-sky-600">
            <FontAwesomeIcon icon={faCalendarDays} className="text-2xl" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-sky-600">
              Detail Undangan
            </p>
            <h1 className="mt-1 truncate text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
              {u.nama_anak || "Undangan"}
            </h1>
            {dj.jenis_acara && (
              <span className="mr-1.5 mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700">
                <FontAwesomeIcon icon={faCalendarDays} className="size-3" aria-hidden="true" />
                Jenis Acara: {dj.jenis_acara}
              </span>
            )}
            <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
              <FontAwesomeIcon icon={faPalette} className="size-3" aria-hidden="true" />
              Tema: {theme.name}
            </span>
            <a
              href={publicPath}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-sky-600 hover:underline"
            >
              /u/{u.slug}
              <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-[10px]" aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/undangan"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
          >
            <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
            Kembali
          </Link>
        </div>
      </header>

      <div className="flex gap-1 overflow-x-auto border border-slate-200 bg-white p-1.5 shadow-xs">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-xs font-bold transition ${
              tab === item.id
                ? "bg-slate-900 text-white"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <FontAwesomeIcon icon={item.icon} aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                  <FontAwesomeIcon icon={faMobileScreen} className="text-sky-600" aria-hidden="true" />
                  Preview Mobile · iPhone 18 Pro Max
                </div>
                <a
                  href={publicPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:text-sky-700"
                >
                  Buka Undangan
                  <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-[10px]" aria-hidden="true" />
                </a>
              </div>
              <div className="flex min-h-[560px] items-center justify-center bg-gradient-to-b from-slate-100 to-slate-200 p-6">
                <div className="relative w-[300px] rounded-[46px] border-[10px] border-slate-900 bg-slate-900 shadow-2xl">
                  <span className="absolute -left-[13px] top-24 h-8 w-[3px] rounded-l bg-slate-700" />
                  <span className="absolute -left-[13px] top-36 h-12 w-[3px] rounded-l bg-slate-700" />
                  <span className="absolute -right-[13px] top-32 h-16 w-[3px] rounded-r bg-slate-700" />
                  <div className="relative h-[620px] overflow-hidden rounded-[36px] bg-white">
                    <div className="absolute left-1/2 top-2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-slate-900" />
                    <iframe
                      src={publicPath}
                      title="Preview Undangan Mobile"
                      className="h-full w-full border-0 bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Total Tamu", value: tamu.length, icon: faUsers, tone: "text-slate-900" },
                { label: "Hadir", value: hadirCount, icon: faCheck, tone: "text-emerald-600" },
                { label: "Berhalangan", value: berhalanganCount, icon: faXmark, tone: "text-rose-600" },
                { label: "Ucapan", value: rsvp.length, icon: faCommentDots, tone: "text-amber-600" },
              ].map((card) => (
                <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{card.label}</p>
                  <div className={`mt-2 flex items-end gap-2 text-2xl font-black ${card.tone}`}>
                    <FontAwesomeIcon icon={card.icon} className="mb-1 text-base" aria-hidden="true" />
                    {card.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="border-b border-slate-100 pb-3 text-sm font-black text-slate-900">Informasi Acara</h2>
              <div className="mt-3 space-y-3 text-sm">
                <InfoRow icon={faCalendarDays} label="Tanggal" value={String(u.tanggal || "").slice(0, 10)} />
                <InfoRow icon={faClock} label="Jam" value={String(u.jam || "").slice(0, 5)} />
                <InfoRow icon={faLocationDot} label="Lokasi" value={u.lokasi || "-"} />
                <InfoRow icon={faPenToSquare} label="Label" value={labelAcara} />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-xs">
              <h3 className="mb-4 flex items-center justify-center gap-2 border-b border-slate-100 pb-3 text-sm font-black text-slate-900">
                <FontAwesomeIcon icon={faQrcode} className="text-sky-600" aria-hidden="true" />
                QR Code Undangan
              </h3>
              {origin && (
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(publicUrl)}`}
                  alt="QR Code Undangan"
                  className="mx-auto size-32 border border-slate-200 bg-white p-2"
                />
              )}
              <button
                type="button"
                onClick={copyLink}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                <FontAwesomeIcon icon={faCopy} aria-hidden="true" />
                {copied ? "Tersalin" : "Salin Link"}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === "sampul" && <EditorIdentitasSection slug={u.slug} />}
      {tab === "foto" && <EditorMediaSection slug={u.slug} />}
      {tab === "waktu" && <EditorAcaraSection slug={u.slug} />}
      {tab === "keluarga" && <EditorKeluargaSection slug={u.slug} />}
      {tab === "amplop" && <EditorAmplopSection slug={u.slug} />}
      {tab === "musik" && <EditorMusikSection slug={u.slug} />}
      {tab === "desain" && <EditorDesainSection slug={u.slug} />}

      {tab === "tamu" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3">
            <div>
              <h2 className="text-sm font-black text-slate-900">Tamu & RSVP</h2>
              <p className="text-xs text-slate-500">{tamu.length} tamu terdaftar</p>
            </div>
            <Link
              href={`/dashboard/tamu?slug=${encodeURIComponent(u.slug)}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
            >
              <FontAwesomeIcon icon={faUsers} aria-hidden="true" />
              Kelola Tamu
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3">Nama</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Ucapan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tamu.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-slate-500">
                      Belum ada tamu terdaftar.
                    </td>
                  </tr>
                ) : (
                  tamu.map((item, index) => (
                    <tr key={item.id ?? index}>
                      <td className="px-5 py-3 font-semibold text-slate-800">{item.nama}</td>
                      <td className="px-5 py-3">
                        {item.hadir === true ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700">
                            <FontAwesomeIcon icon={faCheck} aria-hidden="true" /> Hadir
                          </span>
                        ) : item.hadir === false ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700">
                            <FontAwesomeIcon icon={faXmark} aria-hidden="true" /> Berhalangan
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-500">
                            Belum konfirmasi
                          </span>
                        )}
                      </td>
                      <td className="max-w-xs truncate px-5 py-3 text-slate-500">{item.ucapan || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: typeof faCalendarDays;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-3">
      <span className="flex shrink-0 items-center gap-2 text-xs font-bold text-slate-500">
        <FontAwesomeIcon icon={icon} className="size-3.5 text-slate-400" aria-hidden="true" />
        {label}
      </span>
      <span className="min-w-0 truncate text-right text-sm font-semibold text-slate-900" title={value}>
        {value}
      </span>
    </div>
  );
}
