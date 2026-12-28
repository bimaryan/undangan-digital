import { connection, NextRequest, NextResponse } from "next/server";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import QRCode from "qrcode";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import {
  DEFAULT_WA_CONFIG,
  WA_AUTH_DIR as AUTH_DIR,
  WA_BOT_DIR as DATA_DIR,
  WA_CONFIG_FILE as CONFIG_FILE,
  WA_OUTBOX_DIR,
  WA_PID_FILE as PID_FILE,
  WA_STATUS_FILE as STATUS_FILE,
  readWaConfig,
  type WaBotConfig as BotConfig,
} from "@/lib/waBot";

const LOG_FILE = path.join(DATA_DIR, "bot.log");
const BOT_SCRIPT = path.join(process.cwd(), "scripts", "wa-bot.mjs");

type BotStatus = {
  state: "connecting" | "qr" | "open" | "close" | "stopped";
  qr: string | null;
  phone: string | null;
  name: string | null;
  error: string | null;
  updatedAt: string;
};

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function readPid(): number | null {
  try {
    const pid = Number(fs.readFileSync(PID_FILE, "utf8").trim());
    return Number.isInteger(pid) && pid > 0 ? pid : null;
  } catch {
    return null;
  }
}

function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function countQueuedMessages() {
  const countJson = (dir: string) => {
    try {
      return fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".json")).length;
    } catch {
      return 0;
    }
  };
  return {
    pending: countJson(WA_OUTBOX_DIR),
    sent: countJson(path.join(WA_OUTBOX_DIR, "sent")),
    failed: countJson(path.join(WA_OUTBOX_DIR, "failed")),
  };
}

function readBotLog(): string {
  try {
    const stat = fs.statSync(LOG_FILE);
    const maxBytes = 16_000;
    const start = Math.max(0, stat.size - maxBytes);
    const fd = fs.openSync(LOG_FILE, "r");
    const buffer = Buffer.alloc(stat.size - start);
    fs.readSync(fd, buffer, 0, buffer.length, start);
    fs.closeSync(fd);
    return buffer
      .toString("utf8")
      .split("\n")
      .slice(-20)
      .join("\n")
      .trim();
  } catch {
    return "";
  }
}

async function requireAdmin() {
  const admin = await getAdminSession();
  return admin ? null : NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
}

export async function GET() {
  await connection();
  const denied = await requireAdmin();
  if (denied) return denied;

  const pid = readPid();
  const running = pid ? isAlive(pid) : false;
  const stored = readJson<BotStatus>(STATUS_FILE, {
    state: "stopped",
    qr: null,
    phone: null,
    name: null,
    error: null,
    updatedAt: "",
  });

  const status: BotStatus = running
    ? stored
    : { ...stored, state: "stopped", qr: null, phone: null };

  let qrDataUrl: string | null = null;
  if (running && status.state === "qr" && status.qr) {
    try {
      qrDataUrl = await QRCode.toDataURL(status.qr, {
        margin: 1,
        width: 320,
        color: { dark: "#131b2e", light: "#ffffff" },
      });
    } catch {
      qrDataUrl = null;
    }
  }

  return NextResponse.json({
    status,
    running,
    qrDataUrl,
    config: readWaConfig(),
    log: readBotLog(),
    queue: countQueuedMessages(),
  });
}

export async function PUT(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
  }

  const denied = await requireAdmin();
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Data pengaturan tidak valid." }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.slice(0, 2000) : "";
  if (!message.trim()) {
    return NextResponse.json({ error: "Pesan balasan otomatis tidak boleh kosong." }, { status: 400 });
  }

  const tokenMessage =
    typeof body.tokenMessage === "string" && body.tokenMessage.trim()
      ? body.tokenMessage.slice(0, 4000)
      : DEFAULT_WA_CONFIG.tokenMessage;

  const rawCooldown = Number(body.cooldownMinutes);
  const config: BotConfig = {
    autoReply: Boolean(body.autoReply),
    message,
    cooldownMinutes: Number.isFinite(rawCooldown)
      ? Math.max(0, Math.min(1440, Math.round(rawCooldown)))
      : DEFAULT_WA_CONFIG.cooldownMinutes,
    tokenMessage,
  };

  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan konfigurasi bot di server." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, config });
}

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
  }

  const denied = await requireAdmin();
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const action = body?.action;
  if (action !== "start" && action !== "stop" && action !== "logout" && action !== "retry") {
    return NextResponse.json({ error: "Aksi tidak dikenal." }, { status: 400 });
  }

  const pid = readPid();
  const running = pid ? isAlive(pid) : false;

  if (action === "retry") {
    const failedDir = path.join(WA_OUTBOX_DIR, "failed");
    let moved = 0;
    try {
      for (const entry of fs.readdirSync(failedDir, { withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
        fs.renameSync(path.join(failedDir, entry.name), path.join(WA_OUTBOX_DIR, entry.name));
        moved += 1;
      }
    } catch {
      // tidak ada folder failed
    }
    return NextResponse.json({
      ok: true,
      moved,
      message:
        moved > 0
          ? `${moved} pesan gagal dikembalikan ke antrean.`
          : "Tidak ada pesan gagal untuk dikirim ulang.",
    });
  }

  if (action === "start") {
    if (running) {
      return NextResponse.json({ ok: true, running: true, message: "Bot sudah berjalan." });
    }
    if (!fs.existsSync(BOT_SCRIPT)) {
      return NextResponse.json(
        { error: "Script bot tidak ditemukan di server (scripts/wa-bot.mjs)." },
        { status: 500 }
      );
    }

    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(LOG_FILE, "");
      const logFd = fs.openSync(LOG_FILE, "a");
      const child = spawn(process.execPath, [BOT_SCRIPT], {
        cwd: process.cwd(),
        detached: true,
        stdio: ["ignore", logFd, logFd],
        env: process.env,
      });
      fs.closeSync(logFd);
      child.unref();
      if (child.pid) {
        fs.writeFileSync(PID_FILE, String(child.pid));
      }
    } catch (error) {
      return NextResponse.json(
        {
          error: `Gagal menjalankan bot: ${
            error instanceof Error ? error.message : String(error)
          }. Pastikan folder data/ bisa ditulis.`,
        },
        { status: 500 }
      );
    }
    return NextResponse.json({
      ok: true,
      running: true,
      message: "Bot dimulai. QR akan muncul setelah terhubung ke WhatsApp.",
    });
  }

  if (action === "stop") {
    if (running && pid) {
      try {
        process.kill(pid, "SIGTERM");
      } catch {
        // ignore
      }
    }
    return NextResponse.json({ ok: true, running: false, message: "Bot dihentikan." });
  }

  if (running && pid) {
    try {
      process.kill(pid, "SIGTERM");
    } catch {
      // ignore
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }
  fs.rmSync(AUTH_DIR, { recursive: true, force: true });
  fs.rmSync(STATUS_FILE, { force: true });
  fs.rmSync(PID_FILE, { force: true });

  return NextResponse.json({
    ok: true,
    running: false,
    message: "Sesi WhatsApp dihapus. Mulai bot lagi lalu scan QR baru.",
  });
}
