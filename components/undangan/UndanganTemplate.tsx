"use client";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowDown,
  faCheck,
  faCopy,
  faMusic,
} from "@fortawesome/free-solid-svg-icons";
import { getInvitationTheme } from "@/lib/invitation-themes";
import { normalizeDesign } from "@/lib/invitation-design";
import {
  BotanicalFrame,
  GoldLeaves,
  MonogramRing,
} from "@/components/undangan/InvitationDecor";
import type { Orang, Rekening, UndanganData } from "@/types";

type TamuItem = {
  id?: number;
  nama: string;
  hadir?: boolean | null;
  ucapan?: string | null;
};

type Props = {
  data: UndanganData | null;
  guest?: string;
  tamu?: TamuItem[];
  rsvp?: TamuItem[];
};

function parseArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed as T[];
    } catch {
      return [];
    }
  }
  return [];
}

function dateParts(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return { day: "", rest: value };
  const [, year, month, day] = match;
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  return {
    day,
    rest: `${months[Number(month) - 1] || month} ${year}`,
  };
}

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37 + 11) % 97}%`,
  top: `${(i * 53 + 7) % 93}%`,
  size: i % 3 === 0 ? 8 : i % 3 === 1 ? 4 : 6,
  delay: `${(i % 9) * 0.4}s`,
  duration: `${4 + (i % 5)}s`,
}));

function Particles({ color }: { color: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {PARTICLES.map((particle, index) => (
        <span
          key={index}
          className="absolute rounded-full opacity-40 blur-[1px] animate-pulse motion-reduce:hidden"
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            backgroundColor: color,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
        />
      ))}
    </div>
  );
}

function Ornament({ color }: { color: string }) {
  return (
    <div className="flex items-center gap-3" aria-hidden="true">
      <span className="h-px w-8" style={{ backgroundColor: color }} />
      <span className="size-1.5 rotate-45" style={{ backgroundColor: color }} />
      <span className="h-px w-8" style={{ backgroundColor: color }} />
    </div>
  );
}

export default function UndanganTemplate({ data, guest = "", tamu = [], rsvp = [] }: Props) {
  const dj = data?.data_json || {};
  const theme = getInvitationTheme(dj.theme);
  const design = normalizeDesign(dj.design);
  const wrap = "mx-auto w-full max-w-6xl px-6 md:px-10";
  const [entered, setEntered] = useState(false);
  const [nama, setNama] = useState(guest);
  const [hadir, setHadir] = useState<boolean | null>(null);
  const [ucapan, setUcapan] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    queueMicrotask(() => setEntered(true));
  }, []);

  const judul = dj.judul_sampul || "";
  const label = dj.label_acara || "";
  const namaAnak = data?.nama_anak || "";
  const orangTua = data?.nama_orang_tua || "";
  const tanggal = data?.tanggal ? String(data.tanggal).slice(0, 10) : "";
  const jam = data?.jam ? String(data.jam).slice(0, 5) : "";
  const lokasi = data?.lokasi || "";
  const fotoCover = data?.foto_cover ? String(data.foto_cover) : "";
  const fotoAcara = data?.foto_acara ? String(data.foto_acara) : "";
  const orangBerbahagia = parseArray<Orang>(data?.orang_berbahagia);
  const turutMengundang = parseArray<string>(data?.turut_mengundang);
  const rekening = parseArray<Rekening>(data?.rekening);
  const ayat = data?.ayat || "";
  const sekeluarga = dj.sekeluarga || "";
  const alamatKeluarga = dj.alamat_keluarga || "";
  const hariAcara = dj.hari_acara || "";
  const tanggalAcara = dj.tanggal_acara || "";
  const jamAcara = dj.jam_acara || "";
  const jenisAcara = dj.jenis_acara || "";
  const namaAcara = dj.nama_acara || "";
  const agama = dj.agama || "";
  const musikUrl = dj.musik_url || "";
  const musikJudul = dj.musik_judul || "";
  const musikStart = dj.musik_start || "";
  const musikEnd = dj.musik_end || "";
  const noWaPenerima = Array.isArray(dj.no_wa_penerima)
    ? dj.no_wa_penerima.filter((value): value is string => typeof value === "string" && !!value.trim())
    : [];
  const parts = dateParts(tanggal);
  const initials = namaAnak
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const titleFont: CSSProperties["fontFamily"] =
    design.font === "sans"
      ? "ui-sans-serif, system-ui, sans-serif"
      : design.font === "script"
        ? "'Pinyon Script', cursive"
        : "'Cormorant Garamond', serif";
  const onPhoto = design.layout === "photo" && !!fotoCover;
  const isSplit = design.layout === "split";
  const isArch = design.layout === "arch";
  const isVellum = design.layout === "vellum";
  const heroBackground: CSSProperties = onPhoto
    ? {
        backgroundImage: `url("${fotoCover}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { backgroundColor: theme.colors.bg2 };
  const heroInnerClass = isSplit
    ? "grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end"
    : "flex flex-col items-start";
  const momentPanelClass = isArch
    ? "rounded-t-[180px] rounded-b-3xl border border-white/60 px-8 pb-12 pt-24 text-center"
    : isVellum
      ? "rounded-3xl border border-white/70 bg-white/60 px-8 py-14 backdrop-blur-md"
      : "";

  const submitRsvp = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!nama.trim() || hadir === null) {
      setError("Nama dan konfirmasi kehadiran wajib diisi.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data?.slug,
          nama: nama.trim(),
          hadir,
          ucapan: ucapan.trim(),
        }),
      });
      if (!res.ok) throw new Error("Gagal mengirim konfirmasi.");
      setSent(true);
    } catch {
      setError("Gagal mengirim konfirmasi. Coba lagi nanti.");
    } finally {
      setSending(false);
    }
  };

  const copy = (value: string) => {
    navigator.clipboard.writeText(value);
    setCopied(value);
    window.setTimeout(() => setCopied(""), 1600);
  };

  const enter = entered ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0";

  return (
    <div className="min-h-screen" style={{ backgroundColor: theme.colors.bg, color: theme.colors.ink }}>
      <main className="pb-16">
        <section className="relative min-h-screen overflow-hidden" style={heroBackground}>
          {!onPhoto && fotoCover && !isSplit && (
            <img
              src={fotoCover}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-25 transition-transform duration-700 hover:scale-[1.03]"
            />
          )}
          {onPhoto && <div className="absolute inset-0 bg-black/45" />}
          {theme.id === "midnight-gold" && <GoldLeaves color={theme.colors.rose} />}
          {(theme.id === "ivory-floral" || theme.id === "garden-arch") && (
            <BotanicalFrame color={theme.colors.rose} />
          )}
          {theme.id === "blue-rose" && (
            <>
              <BotanicalFrame color={theme.colors.rose} />
              <MonogramRing initials={initials} color={theme.colors.rose} />
            </>
          )}
          <Particles color={onPhoto ? "#ffffff" : theme.colors.rose} />
          <div className={`relative flex min-h-screen flex-col justify-end pb-16 pt-32 ${wrap}`}>
            <div className={heroInnerClass}>
              <div className={`${momentPanelClass} transition-all duration-700 ${enter}`}>
                <Ornament color={onPhoto ? "rgba(255,255,255,.7)" : theme.colors.rose} />
                {(judul || jenisAcara || namaAcara) && (
                  <p
                    className="mt-6 text-[11px] font-semibold uppercase tracking-[0.45em]"
                    style={{ color: onPhoto ? "rgba(255,255,255,.8)" : theme.colors.muted }}
                  >
                    {[judul, jenisAcara || namaAcara].filter(Boolean).join(" · ")}
                    {agama ? ` · ${agama}` : ""}
                  </p>
                )}
                <h1
                  className="mt-6 text-6xl font-black leading-none tracking-tight md:text-8xl"
                  style={{ color: onPhoto ? "#fff" : theme.colors.rose, fontFamily: titleFont }}
                >
                  {namaAnak}
                </h1>
                {label && (
                  <p
                    className="mt-5 text-sm font-semibold uppercase tracking-[0.3em]"
                    style={{ color: onPhoto ? "rgba(255,255,255,.85)" : theme.colors.navy }}
                  >
                    {label}
                  </p>
                )}
                {orangTua && (
                  <p
                    className="mt-4 text-base"
                    style={{ color: onPhoto ? "rgba(255,255,255,.8)" : theme.colors.muted }}
                  >
                    {orangTua}
                  </p>
                )}
              </div>
              {isSplit && fotoCover && (
                <img
                  src={fotoCover}
                  alt=""
                  className="h-[60vh] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              )}
            </div>
            <a
              href="#acara"
              className="mt-12 inline-flex w-fit items-center gap-2 border-b pb-1 text-xs font-bold uppercase tracking-[0.2em] transition hover:-translate-y-0.5 hover:underline hover:underline-offset-4 active:translate-y-0"
              style={{ color: onPhoto ? "#fff" : theme.colors.navy }}
            >
              Lihat Detail Acara
              <FontAwesomeIcon icon={faArrowDown} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section id="acara" className={`${wrap} relative flex min-h-[80vh] flex-col justify-center py-24`}>
          <Particles color={theme.colors.panel} />
          <Ornament color={theme.colors.rose} />
          <p
            className="mt-6 text-[11px] font-bold uppercase tracking-[0.4em]"
            style={{ color: theme.colors.muted }}
          >
            Save the date
          </p>
          <div className="mt-8 border-t pt-8" style={{ borderColor: theme.colors.line }}>
            <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
              <span
                className="text-[7rem] font-black leading-[0.8] md:text-[12rem]"
                style={{ color: theme.colors.rose, fontFamily: titleFont }}
              >
                {parts.day}
              </span>
              <span className="pb-3 text-2xl font-semibold md:text-4xl" style={{ color: theme.colors.navy }}>
                {parts.rest}
              </span>
            </div>
            {hariAcara && (
              <p className="mt-6 text-lg" style={{ color: theme.colors.muted }}>
                {hariAcara}
              </p>
            )}
          </div>
          <p className="mt-10 max-w-xl text-lg" style={{ color: theme.colors.ink }}>
            {[label, namaAnak].filter(Boolean).join(" — ")}. Kami mengundang Bapak/Ibu/Saudara/i untuk hadir.
          </p>
        </section>

        <section id="detail" className={`${wrap} py-24`}>
          <h2 className="text-xs font-bold uppercase tracking-[0.4em]" style={{ color: theme.colors.muted }}>
            Waktu & Tempat
          </h2>
          <dl className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
            <Detail label="Tanggal" value={tanggalAcara || tanggal} color={theme.colors.navy} line={theme.colors.line} />
            <Detail label="Waktu" value={jamAcara || `${jam} WIB`} color={theme.colors.navy} line={theme.colors.line} />
            <div className="md:col-span-2">
              <Detail label="Lokasi" value={lokasi} color={theme.colors.navy} line={theme.colors.line} />
              {data?.maps_url && (
                <a
                  href={String(data.maps_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-xs font-bold uppercase tracking-wider underline underline-offset-4 hover:-translate-y-0.5"
                  style={{ color: theme.colors.royal }}
                >
                  Buka di Maps
                </a>
              )}
            </div>
            {data?.hiburan && (
              <Detail label="Hiburan" value={String(data.hiburan)} color={theme.colors.navy} line={theme.colors.line} />
            )}
          </dl>
        </section>

        {(fotoCover || fotoAcara) && (
          <section id="dokumentasi" className={`${wrap} py-16`}>
            <h2 className="text-xs font-bold uppercase tracking-[0.4em]" style={{ color: theme.colors.muted }}>
              Dokumentasi
            </h2>
            <div className="mt-10 grid gap-4 md:grid-cols-[1.3fr_1fr]">
              {fotoCover && (
                <img src={fotoCover} alt="" className="h-[52vh] w-full object-cover" />
              )}
              {fotoAcara && (
                <img src={fotoAcara} alt="" className="h-[52vh] w-full object-cover" />
              )}
            </div>
          </section>
        )}

        {(orangBerbahagia.length > 0 || turutMengundang.length > 0 || ayat) && (
          <section id="keluarga" className={`${wrap} py-24`}>
            <h2 className="text-xs font-bold uppercase tracking-[0.4em]" style={{ color: theme.colors.muted }}>
              Keluarga
            </h2>
            <div className="mt-12 grid gap-14 md:grid-cols-2">
              <div className="space-y-10">
                {orangBerbahagia.map((orang, index) => (
                  <div key={index}>
                    <p className="text-2xl font-bold" style={{ fontFamily: titleFont }}>
                      {orang.nama}
                    </p>
                    {orang.keterangan && (
                      <p className="mt-2 whitespace-pre-line text-sm" style={{ color: theme.colors.muted }}>
                        {orang.keterangan}
                      </p>
                    )}
                  </div>
                ))}
              </div>
              <div>
                {turutMengundang.length > 0 && (
                  <p className="text-base leading-loose" style={{ color: theme.colors.ink }}>
                    Turut mengundang: {turutMengundang.join(", ")}.
                  </p>
                )}
                {ayat && (
                  <blockquote
                    className="mt-10 border-l-2 pl-6 text-lg italic leading-relaxed"
                    style={{ borderColor: theme.colors.rose, color: theme.colors.muted }}
                  >
                    {ayat}
                  </blockquote>
                )}
                {sekeluarga && <p className="mt-8 text-sm font-semibold">{sekeluarga}</p>}
                {alamatKeluarga && (
                  <p className="mt-2 whitespace-pre-line text-sm" style={{ color: theme.colors.muted }}>
                    {alamatKeluarga}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {rekening.length > 0 && (
          <section id="amplop" className={`${wrap} py-24`}>
            <h2 className="text-xs font-bold uppercase tracking-[0.4em]" style={{ color: theme.colors.muted }}>
              Amplop Digital
            </h2>
            <div className="mt-12 max-w-2xl">
              {rekening.map((item, index) => (
                <div
                  key={item.id || index}
                  className="flex flex-wrap items-center justify-between gap-4 border-t py-5"
                  style={{ borderColor: theme.colors.line }}
                >
                  <div>
                    <p className="text-lg font-bold">{item.label}</p>
                    <p className="font-mono text-sm" style={{ color: theme.colors.muted }}>
                      {item.no} · a.n. {item.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copy(item.no)}
                    className="inline-flex items-center gap-2 border-b pb-1 text-xs font-bold uppercase tracking-wider transition hover:-translate-y-0.5 hover:underline hover:underline-offset-4 active:translate-y-0"
                    style={{ color: theme.colors.navy }}
                  >
                    <FontAwesomeIcon icon={copied === item.no ? faCheck : faCopy} aria-hidden="true" />
                    {copied === item.no ? "Tersalin" : "Salin"}
                  </button>
                </div>
              ))}
              {noWaPenerima.length > 0 && (
                <p className="mt-6 text-xs" style={{ color: theme.colors.muted }}>
                  Konfirmasi transfer: {noWaPenerima.join(", ")}
                </p>
              )}
            </div>
          </section>
        )}

        {musikUrl && (
          <section className={`${wrap} flex flex-wrap items-center justify-between gap-4 py-12`}>
            <div className="flex items-center gap-3">
              <FontAwesomeIcon icon={faMusic} aria-hidden="true" style={{ color: theme.colors.rose }} />
              <p className="text-sm font-semibold">{musikJudul || "Musik Latar"}</p>
              {(musikStart || musikEnd) && (
                <p className="text-xs" style={{ color: theme.colors.muted }}>
                  {musikStart || "00:00"} – {musikEnd || "selesai"}
                </p>
              )}
            </div>
            <audio controls src={musikUrl} className="h-9 w-64" />
          </section>
        )}

        <section id="rsvp" className={`${wrap} py-24`}>
          <h2 className="text-xs font-bold uppercase tracking-[0.4em]" style={{ color: theme.colors.muted }}>
            Konfirmasi Kehadiran
          </h2>
          {sent ? (
            <p className="mt-10 max-w-lg text-xl font-semibold" style={{ color: theme.colors.navy }}>
              Terima kasih. Konfirmasi Anda sudah tercatat.
            </p>
          ) : (
            <form onSubmit={submitRsvp} className="mt-10 max-w-xl space-y-8">
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: theme.colors.muted }}>
                  Nama
                </span>
                <input
                  value={nama}
                  onChange={(event) => setNama(event.target.value)}
                  placeholder="Nama Anda"
                  className="mt-2 w-full border-b bg-transparent pb-2 text-lg outline-none focus:border-current"
                  style={{ borderColor: theme.colors.line }}
                />
              </label>
              <div className="flex flex-wrap gap-8">
                {[
                  { value: true, label: "Hadir" },
                  { value: false, label: "Berhalangan" },
                ].map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => setHadir(option.value)}
                    className="border-b pb-1 text-sm font-bold uppercase tracking-wider transition hover:-translate-y-0.5 active:translate-y-0"
                    style={{
                      color: hadir === option.value ? theme.colors.rose : theme.colors.muted,
                      borderColor: hadir === option.value ? theme.colors.rose : "transparent",
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: theme.colors.muted }}>
                  Ucapan
                </span>
                <textarea
                  value={ucapan}
                  onChange={(event) => setUcapan(event.target.value)}
                  rows={3}
                  placeholder="Tulis ucapan"
                  className="mt-2 w-full border-b bg-transparent pb-2 text-lg outline-none focus:border-current"
                  style={{ borderColor: theme.colors.line }}
                />
              </label>
              {error && <p className="text-sm font-semibold text-rose-600">{error}</p>}
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 border px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] transition hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
                style={{ borderColor: theme.colors.navy, color: theme.colors.navy }}
              >
                {sending ? "Mengirim…" : "Kirim Konfirmasi"}
              </button>
            </form>
          )}
        </section>

        {tamu.length > 0 && (
          <section id="tamu" className={`${wrap} py-16`}>
            <h2 className="text-xs font-bold uppercase tracking-[0.4em]" style={{ color: theme.colors.muted }}>
              Tamu & RSVP
            </h2>
            <div className="mt-10 grid gap-x-16 md:grid-cols-2">
              {tamu.map((item, index) => (
                <div
                  key={item.id ?? index}
                  className="flex items-center justify-between gap-4 border-t py-4"
                  style={{ borderColor: theme.colors.line }}
                >
                  <span className="text-sm font-semibold">{item.nama}</span>
                  <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.colors.muted }}>
                    {item.hadir === true ? "Hadir" : item.hadir === false ? "Berhalangan" : "Belum konfirmasi"}
                  </span>
                </div>
              ))}
            </div>
            {rsvp.length > 0 && (
              <p className="mt-6 text-xs" style={{ color: theme.colors.muted }}>
                {rsvp.length} ucapan masuk
              </p>
            )}
          </section>
        )}

        {dj.footer_text && (
          <footer className={`${wrap} border-t py-10 text-center text-xs`} style={{ borderColor: theme.colors.line, color: theme.colors.muted }}>
            {dj.footer_text}
          </footer>
        )}
        <nav
          className="fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md"
          style={{ borderColor: theme.colors.line, backgroundColor: `${theme.colors.bg}ee` }}
        >
          <div className="mx-auto flex max-w-2xl items-stretch justify-between px-3">
            {[
              { href: "#sampul", label: "Sampul" },
              { href: "#acara", label: "Acara" },
              { href: "#keluarga", label: "Keluarga" },
              { href: "#amplop", label: "Amplop" },
              { href: "#rsvp", label: "RSVP" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex min-h-14 flex-1 items-center justify-center text-[10px] font-bold uppercase tracking-wider transition hover:-translate-y-0.5 active:translate-y-0"
                style={{ color: theme.colors.navy }}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      </main>
    </div>
  );
}

function Detail({
  label,
  value,
  color,
  line,
}: {
  label: string;
  value: string;
  color: string;
  line: string;
}) {
  return (
    <div className="border-t pt-4" style={{ borderColor: line }}>
      <dt className="text-[11px] font-bold uppercase tracking-[0.3em]" style={{ color }}>
        {label}
      </dt>
      <dd className="mt-3 text-xl font-semibold leading-snug">{value}</dd>
    </div>
  );
}
