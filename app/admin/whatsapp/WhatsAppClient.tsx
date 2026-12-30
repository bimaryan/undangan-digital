"use client";

import React, { useCallback, useEffect, useState } from "react";
import { IconRefresh, IconSave, IconWhatsApp } from "@/components/icons";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import styles from "../admin.module.css";
import waStyles from "./whatsapp.module.css";

type BotState = "connecting" | "qr" | "open" | "close" | "stopped";

type BotStatus = {
  state: BotState;
  qr: string | null;
  phone: string | null;
  name: string | null;
  error: string | null;
  updatedAt: string;
};

type BotConfig = {
  autoReply: boolean;
  message: string;
  cooldownMinutes: number;
  tokenMessage: string;
};

const DEFAULT_MESSAGE =
  'Halo {name}, terima kasih sudah menghubungi Inova Invite.\n\nPesan Anda sudah kami terima: "{text}"\n\nAdmin akan membalas secepatnya pada jam layanan.';

const DEFAULT_TOKEN_MESSAGE =
  "Halo {nama}, undangan digital Anda sudah aktif.\n\n" +
  "Kode pesanan: {kode}\n" +
  "Judul acara: {judul}\n" +
  "Tautan undangan: {link}\n\n" +
  "Token panel tuan rumah: {token}\n" +
  "Panel tuan rumah: {hostLink}\n\n" +
  "Simpan token ini untuk mengelola daftar tamu dan RSVP. Terima kasih.";

const STATUS_META: Record<BotState, { label: string; tone: "success" | "warning" | "danger" | "neutral" }> = {
  open: { label: "Terhubung", tone: "success" },
  qr: { label: "Menunggu scan QR", tone: "warning" },
  connecting: { label: "Menghubungkan", tone: "warning" },
  close: { label: "Terputus", tone: "danger" },
  stopped: { label: "Bot berhenti", tone: "neutral" },
};

const TONE_CLASS = {
  success: shellStyles.pillSuccess,
  warning: shellStyles.pillWarning,
  danger: shellStyles.pillDanger,
  neutral: "",
};

function formatPhone(value: string | null): string {
  if (!value) return "-";
  const digits = value.replace(/[^0-9]/g, "");
  if (!digits.startsWith("62")) return `+${digits}`;
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)}-${digits.slice(5, 9)}-${digits.slice(9)}`;
}

export default function WhatsAppClient({
  email,
  pendingOrdersCount = 0,
}: {
  email: string;
  pendingOrdersCount?: number;
}) {
  const [status, setStatus] = useState<BotStatus>({
    state: "stopped",
    qr: null,
    phone: null,
    name: null,
    error: null,
    updatedAt: "",
  });
  const [running, setRunning] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [log, setLog] = useState("");
  const [queue, setQueue] = useState({ pending: 0, sent: 0, failed: 0 });
  const [config, setConfig] = useState<BotConfig>({
    autoReply: true,
    message: DEFAULT_MESSAGE,
    cooldownMinutes: 30,
    tokenMessage: DEFAULT_TOKEN_MESSAGE,
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const load = useCallback(async (includeConfig = false) => {
    try {
      const res = await fetch("/api/admin/whatsapp", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.status) setStatus(data.status as BotStatus);
      setRunning(Boolean(data.running));
      setQrDataUrl(typeof data.qrDataUrl === "string" ? data.qrDataUrl : null);
      setLog(typeof data.log === "string" ? data.log : "");
      if (data.queue) {
        setQueue({
          pending: Number(data.queue.pending) || 0,
          sent: Number(data.queue.sent) || 0,
          failed: Number(data.queue.failed) || 0,
        });
      }
      if (includeConfig && data.config) setConfig(data.config as BotConfig);
    } catch {
      // diamkan, coba lagi pada polling berikutnya
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- memuat status dari API eksternal saat halaman dibuka
    void load(true);
    const timer = setInterval(() => {
      if (!document.hidden) void load(false);
    }, 4000);
    return () => clearInterval(timer);
  }, [load]);

  const callAction = async (action: "start" | "stop" | "logout" | "retry") => {
    setBusy(action);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menjalankan aksi.");
      setNotice({ type: "success", text: data.message || "Berhasil." });
      await load(true);
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal menjalankan aksi.",
      });
    } finally {
      setBusy(null);
    }
  };

  const saveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/whatsapp", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan konfigurasi bot.");
      setNotice({ type: "success", text: "Konfigurasi balasan otomatis tersimpan." });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal menyimpan konfigurasi bot.",
      });
    } finally {
      setSaving(false);
    }
  };

  const meta = STATUS_META[status.state] ?? STATUS_META.stopped;

  return (
    <div className={styles.page}>
      <AdminShell
        email={email}
        pendingOrdersCount={pendingOrdersCount}
        eyebrow="Pengaturan Beranda"
        title="Bot WhatsApp"
        subtitle="Hubungkan nomor WhatsApp admin lewat scan QR, lalu atur balasan otomatis untuk pesan masuk."
        status={
          <span className={`${shellStyles.pill} ${TONE_CLASS[meta.tone]}`}>
            {meta.label}
          </span>
        }
        actions={
          <a
            href="https://wa.me/6287892603030"
            target="_blank"
            rel="noopener noreferrer"
            className={shellStyles.btn}
          >
            <IconWhatsApp size={14} />
            <span>Buka WhatsApp</span>
          </a>
        }
      >
        {notice ? (
          <div
            role="status"
            className={`${styles.alert} ${
              notice.type === "success" ? styles.alertSuccess : styles.alertError
            }`}
            style={{ marginBottom: 18 }}
          >
            <span>
              {notice.type === "success" ? "✓ " : "⚠ "}
              {notice.text}
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className={styles.alertClose}
              aria-label="Tutup pemberitahuan"
            >
              ✕
            </button>
          </div>
        ) : null}

        <div className={waStyles.layout}>
          <article className={`${styles.card} ${waStyles.card}`}>
            <div className={styles.cardHeader}>
              <div className={styles.cardHeaderLeft}>
                <span className={styles.sectionBadge}>01</span>
                <div className={styles.cardHeaderText}>
                  <h2 className={styles.cardTitle}>Koneksi Perangkat</h2>
                  <p className={styles.cardDesc}>
                    Scan QR dari WhatsApp di HP: Perangkat tertaut → Tautkan perangkat.
                  </p>
                </div>
              </div>
            </div>

            <div className={waStyles.statusRow}>
              <span className={`${shellStyles.pill} ${TONE_CLASS[meta.tone]}`}>
                {meta.label}
              </span>
              {status.state === "open" ? (
                <span className={waStyles.meta}>
                  {status.name ? `${status.name} · ` : ""}
                  {formatPhone(status.phone)}
                </span>
              ) : status.updatedAt ? (
                <span className={waStyles.meta}>
                  Diperbarui {new Date(status.updatedAt).toLocaleTimeString("id-ID")}
                </span>
              ) : null}
            </div>

            <div className={waStyles.queueRow}>
              <span className={waStyles.queueChip}>
                Antrean <strong>{queue.pending}</strong>
              </span>
              <span className={waStyles.queueChip}>
                Terkirim <strong>{queue.sent}</strong>
              </span>
              <span className={waStyles.queueChip}>
                Gagal <strong>{queue.failed}</strong>
              </span>
              <button
                type="button"
                className={waStyles.queueRetry}
                disabled={busy !== null || queue.failed === 0}
                onClick={() => void callAction("retry")}
              >
                <IconRefresh size={12} />
                <span>{busy === "retry" ? "Mengirim ulang..." : "Kirim Ulang yang Gagal"}</span>
              </button>
            </div>

            {qrDataUrl ? (
              <div className={waStyles.qrBox}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrDataUrl} alt="QR pairing WhatsApp" className={waStyles.qrImage} />
              </div>
            ) : (
              <div className={waStyles.qrPlaceholder}>
                {status.state === "open"
                  ? "Perangkat sudah tertaut. Tidak perlu scan QR."
                  : running
                    ? "Menunggu QR dari server WhatsApp..."
                    : "Bot belum berjalan. Klik “Mulai Bot” untuk menampilkan QR."}
              </div>
            )}

            {status.error ? <p className={waStyles.errorText}>{status.error}</p> : null}

            {log && status.state !== "open" ? (
              <pre className={waStyles.logBox} aria-label="Log bot">
                {log}
              </pre>
            ) : null}

            <div className={waStyles.actions}>
              {running ? (
                <button
                  type="button"
                  className={styles.btnSecondary}
                  disabled={busy !== null}
                  onClick={() => void callAction("stop")}
                >
                  {busy === "stop" ? "Menghentikan..." : "Hentikan Bot"}
                </button>
              ) : (
                <button
                  type="button"
                  className={styles.btnPrimary}
                  disabled={busy !== null}
                  onClick={() => void callAction("start")}
                >
                  {busy === "start" ? "Menjalankan..." : "Mulai Bot"}
                </button>
              )}
              <button
                type="button"
                className={styles.btnRoseOutline}
                disabled={busy !== null}
                onClick={() => void callAction("logout")}
              >
                {busy === "logout" ? "Memproses..." : "Putuskan Sesi & Scan Ulang"}
              </button>
              <button
                type="button"
                className={styles.btnSecondary}
                onClick={() => void load(true)}
              >
                <IconRefresh size={13} />
                <span>Segarkan</span>
              </button>
            </div>

            <p className={styles.fieldHint}>
              Bot berjalan sebagai proses Node terpisah di server ini. Jika server di-restart, bot
              perlu dijalankan ulang dari halaman ini.
            </p>
          </article>

          <article className={`${styles.card} ${waStyles.card}`}>
            <div className={styles.cardHeader}>
              <div className={styles.cardHeaderLeft}>
                <span className={styles.sectionBadge}>02</span>
                <div className={styles.cardHeaderText}>
                  <h2 className={styles.cardTitle}>Balasan Otomatis</h2>
                  <p className={styles.cardDesc}>
                    Pesan ini dikirim otomatis saat ada chat masuk, dengan jeda agar tidak spam.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={saveConfig} className={waStyles.form}>
              <label className={waStyles.toggleRow}>
                <input
                  type="checkbox"
                  className={waStyles.checkbox}
                  checked={config.autoReply}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, autoReply: e.target.checked }))
                  }
                />
                <span>Aktifkan balasan otomatis</span>
              </label>

              <div className={styles.field}>
                <label htmlFor="wa-message" className={styles.fieldLabel}>
                  Pesan Balasan
                </label>
                <textarea
                  id="wa-message"
                  value={config.message}
                  onChange={(e) => setConfig((prev) => ({ ...prev, message: e.target.value }))}
                  rows={6}
                  className={styles.textarea}
                  placeholder={DEFAULT_MESSAGE}
                />
                <p className={styles.fieldHint}>
                  Gunakan <code>{"{name}"}</code> untuk nama pengirim dan <code>{"{text}"}</code>{" "}
                  untuk isi pesannya.
                </p>
              </div>

              <div className={styles.field}>
                <label htmlFor="wa-cooldown" className={styles.fieldLabel}>
                  Jeda Balasan per Kontak (menit)
                </label>
                <input
                  id="wa-cooldown"
                  type="number"
                  min={0}
                  max={1440}
                  value={config.cooldownMinutes}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      cooldownMinutes: Number(e.target.value),
                    }))
                  }
                  className={styles.input}
                />
                <p className={styles.fieldHint}>
                  Setelah dibalas, pesan berikutnya dari kontak yang sama diabaikan selama jeda ini.
                </p>
              </div>

              <div className={waStyles.formDivider} />

              <div className={styles.field}>
                <label htmlFor="wa-token-message" className={styles.fieldLabel}>
                  Pesan Kirim Token (saat pesanan dikonfirmasi)
                </label>
                <textarea
                  id="wa-token-message"
                  value={config.tokenMessage}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, tokenMessage: e.target.value }))
                  }
                  rows={7}
                  className={styles.textarea}
                />
                <p className={styles.fieldHint}>
                  Dikirim otomatis lewat bot ketika admin menekan konfirmasi pesanan. Placeholder:{" "}
                  <code>{"{nama}"}</code>, <code>{"{kode}"}</code>, <code>{"{judul}"}</code>,{" "}
                  <code>{"{link}"}</code>, <code>{"{token}"}</code>, <code>{"{hostLink}"}</code>.
                </p>
              </div>

              <button type="submit" className={styles.btnPrimary} disabled={saving}>
                <IconSave size={14} />
                <span>{saving ? "Menyimpan..." : "Simpan Konfigurasi"}</span>
              </button>
            </form>
          </article>
        </div>
      </AdminShell>
    </div>
  );
}
