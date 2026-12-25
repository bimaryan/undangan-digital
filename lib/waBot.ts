import fs from "node:fs";
import path from "node:path";

export const WA_BOT_DIR = path.join(process.cwd(), "data", "wa-bot");
export const WA_AUTH_DIR = path.join(WA_BOT_DIR, "auth");
export const WA_OUTBOX_DIR = path.join(WA_BOT_DIR, "outbox");
export const WA_STATUS_FILE = path.join(WA_BOT_DIR, "status.json");
export const WA_CONFIG_FILE = path.join(WA_BOT_DIR, "config.json");
export const WA_PID_FILE = path.join(WA_BOT_DIR, "bot.pid");

export type WaBotConfig = {
  autoReply: boolean;
  message: string;
  cooldownMinutes: number;
  tokenMessage: string;
};

export const DEFAULT_TOKEN_MESSAGE =
  "Halo {nama}, undangan digital Anda sudah aktif.\n\n" +
  "Kode pesanan: {kode}\n" +
  "Judul acara: {judul}\n" +
  "Tautan undangan: {link}\n\n" +
  "Token panel tuan rumah: {token}\n" +
  "Panel tuan rumah: {hostLink}\n\n" +
  "Simpan token ini untuk mengelola daftar tamu dan RSVP. Terima kasih.";

export const DEFAULT_WA_CONFIG: WaBotConfig = {
  autoReply: true,
  message:
    'Halo {name}, terima kasih sudah menghubungi Inova Invite.\n\nPesan Anda sudah kami terima: "{text}"\n\nAdmin akan membalas secepatnya pada jam layanan.',
  cooldownMinutes: 30,
  tokenMessage: DEFAULT_TOKEN_MESSAGE,
};

export function readWaConfig(): WaBotConfig {
  try {
    const stored = JSON.parse(fs.readFileSync(WA_CONFIG_FILE, "utf8")) as Partial<WaBotConfig>;
    return {
      autoReply: stored.autoReply ?? DEFAULT_WA_CONFIG.autoReply,
      message:
        typeof stored.message === "string" ? stored.message : DEFAULT_WA_CONFIG.message,
      cooldownMinutes:
        typeof stored.cooldownMinutes === "number"
          ? stored.cooldownMinutes
          : DEFAULT_WA_CONFIG.cooldownMinutes,
      tokenMessage:
        typeof stored.tokenMessage === "string" && stored.tokenMessage.trim()
          ? stored.tokenMessage
          : DEFAULT_WA_CONFIG.tokenMessage,
    };
  } catch {
    return { ...DEFAULT_WA_CONFIG };
  }
}

export function normalizeWaNumber(raw: string): string {
  const digits = String(raw || "").replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function renderWaTemplate(template: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, value),
    template
  );
}

export function getWaBotRuntime(): {
  running: boolean;
  state: string;
  phone: string | null;
} {
  let running = false;
  try {
    const pid = Number(fs.readFileSync(WA_PID_FILE, "utf8").trim());
    if (Number.isInteger(pid) && pid > 0) {
      process.kill(pid, 0);
      running = true;
    }
  } catch {
    running = false;
  }

  let state = "stopped";
  let phone: string | null = null;
  try {
    const status = JSON.parse(fs.readFileSync(WA_STATUS_FILE, "utf8")) as {
      state?: string;
      phone?: string | null;
    };
    state = running ? status.state || "connecting" : "stopped";
    phone = running ? status.phone ?? null : null;
  } catch {
    // status belum ada
  }

  return { running, state, phone };
}

export function enqueueWaMessage(input: {
  to: string;
  message: string;
  orderId?: number;
}): { id: string } | null {
  const to = normalizeWaNumber(input.to);
  if (!to || to.length < 8 || !input.message.trim()) return null;

  try {
    fs.mkdirSync(WA_OUTBOX_DIR, { recursive: true });
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const job = {
      id,
      to,
      message: input.message,
      orderId: input.orderId ?? null,
      createdAt: new Date().toISOString(),
    };
    fs.writeFileSync(path.join(WA_OUTBOX_DIR, `${id}.json`), JSON.stringify(job, null, 2));
    return { id };
  } catch {
    return null;
  }
}
