import fs from "node:fs";
import path from "node:path";
import {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeWASocket,
  useMultiFileAuthState as createAuthState,
} from "@whiskeysockets/baileys";
import pino from "pino";

const DATA_DIR = path.join(process.cwd(), "data", "wa-bot");
const AUTH_DIR = path.join(DATA_DIR, "auth");
const STATUS_FILE = path.join(DATA_DIR, "status.json");
const CONFIG_FILE = path.join(DATA_DIR, "config.json");
const PID_FILE = path.join(DATA_DIR, "bot.pid");
const OUTBOX_DIR = path.join(DATA_DIR, "outbox");

const DEFAULT_CONFIG = {
  autoReply: true,
  message:
    'Halo {name}, terima kasih sudah menghubungi Inova Invite.\n\nPesan Anda sudah kami terima: "{text}"\n\nAdmin akan membalas secepatnya pada jam layanan.',
  cooldownMinutes: 30,
};

fs.mkdirSync(AUTH_DIR, { recursive: true });

const status = {
  state: "connecting",
  qr: null,
  phone: null,
  name: null,
  error: null,
  updatedAt: new Date().toISOString(),
};

function saveStatus() {
  status.updatedAt = new Date().toISOString();
  try {
    fs.writeFileSync(STATUS_FILE, JSON.stringify(status, null, 2));
  } catch (error) {
    console.error("Gagal menulis status:", error);
  }
}

function readConfig() {
  try {
    const parsed = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

function cleanupPid() {
  try {
    if (fs.existsSync(PID_FILE) && Number(fs.readFileSync(PID_FILE, "utf8")) === process.pid) {
      fs.rmSync(PID_FILE, { force: true });
    }
  } catch {
    // ignore
  }
}

function ensureSingleInstance() {
  try {
    const existing = Number(fs.readFileSync(PID_FILE, "utf8").trim());
    if (Number.isInteger(existing) && existing > 0 && existing !== process.pid) {
      try {
        process.kill(existing, 0);
        console.error(`[wa-bot] sudah ada instance berjalan (pid ${existing}), keluar.`);
        process.exit(1);
      } catch {
        // pid lama sudah mati, lanjutkan
      }
    }
  } catch {
    // belum ada pid file
  }
  fs.writeFileSync(PID_FILE, String(process.pid));
}

ensureSingleInstance();
console.log(`[wa-bot] mulai · Node ${process.version} · ${new Date().toISOString()}`);

let sock = null;
let stopped = false;
let reconnectTimer = null;
const repliedAt = new Map();

function scheduleReconnect(delayMs) {
  if (stopped || reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    if (stopped) return;
    start().catch((error) => {
      status.state = "close";
      status.error = error instanceof Error ? error.message : String(error);
      saveStatus();
      scheduleReconnect(5000);
    });
  }, delayMs);
}

function extractText(message) {
  if (!message) return "";
  return (
    message.conversation ||
    message.extendedTextMessage?.text ||
    message.imageMessage?.caption ||
    message.videoMessage?.caption ||
    ""
  );
}

async function handleMessages({ messages, type }) {
  if (type !== "notify") return;

  for (const item of messages) {
    try {
      if (!item.message || item.key.fromMe) continue;
      const jid = item.key.remoteJid;
      if (!jid) continue;
      if (jid.endsWith("@g.us") || jid === "status@broadcast") continue;
      if (!jid.endsWith("@s.whatsapp.net") && !jid.endsWith("@lid")) continue;

      const text = extractText(item.message).trim();
      if (!text) continue;

      const config = readConfig();
      if (!config.autoReply) continue;

      const cooldownMs = Math.max(0, Number(config.cooldownMinutes) || 0) * 60_000;
      const last = repliedAt.get(jid) || 0;
      if (Date.now() - last < cooldownMs) continue;

      const reply = String(config.message || "")
        .replaceAll("{name}", item.pushName || "Kak")
        .replaceAll("{text}", text);
      if (!reply.trim()) continue;

      repliedAt.set(jid, Date.now());
      await sock.sendMessage(jid, { text: reply });
    } catch (error) {
      console.error("Gagal membalas pesan:", error);
    }
  }
}

function normalizeNumber(raw) {
  const digits = String(raw || "").replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

let processingOutbox = false;

async function processOutbox() {
  if (processingOutbox || status.state !== "open" || !sock) return;
  processingOutbox = true;

  try {
    let entries = [];
    try {
      entries = fs.readdirSync(OUTBOX_DIR, { withFileTypes: true });
    } catch {
      entries = [];
    }

    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
      const file = path.join(OUTBOX_DIR, entry.name);

      let job;
      try {
        job = JSON.parse(fs.readFileSync(file, "utf8"));
      } catch {
        fs.rmSync(file, { force: true });
        continue;
      }

      try {
        const number = normalizeNumber(job.to);
        if (!number || number.length < 8) throw new Error("Nomor tujuan tidak valid");
        const text = String(job.message || "").trim();
        if (!text) throw new Error("Pesan kosong");

        await sock.sendMessage(`${number}@s.whatsapp.net`, { text });
        fs.mkdirSync(path.join(OUTBOX_DIR, "sent"), { recursive: true });
        fs.renameSync(file, path.join(OUTBOX_DIR, "sent", entry.name));
        console.log(`[wa-bot] pesan terkirim ke ${number}`);
      } catch (error) {
        fs.mkdirSync(path.join(OUTBOX_DIR, "failed"), { recursive: true });
        try {
          fs.renameSync(file, path.join(OUTBOX_DIR, "failed", entry.name));
        } catch {
          fs.rmSync(file, { force: true });
        }
        console.error(`[wa-bot] gagal kirim ${entry.name}:`, error?.message || error);
      }

      await new Promise((resolve) => setTimeout(resolve, 1200));
    }
  } finally {
    processingOutbox = false;
  }
}

async function start() {
  const { state, saveCreds } = await createAuthState(AUTH_DIR);

  let version;
  try {
    ({ version } = await fetchLatestBaileysVersion());
  } catch {
    version = undefined;
  }

  sock = makeWASocket({
    auth: state,
    version,
    logger: pino({ level: "silent" }),
    browser: Browsers.ubuntu("Chrome"),
    printQRInTerminal: false,
    markOnlineOnConnect: false,
  });

  sock.ev.on("creds.update", saveCreds);
  sock.ev.on("messages.upsert", handleMessages);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      status.state = "qr";
      status.qr = qr;
      status.error = null;
      saveStatus();
      console.log("[wa-bot] QR baru dibuat, menunggu scan.");
    }

    if (connection === "open") {
      status.state = "open";
      status.qr = null;
      status.error = null;
      status.phone = sock.user?.id?.split(":")[0] ?? null;
      status.name = sock.user?.name ?? null;
      saveStatus();
      console.log("WhatsApp terhubung:", status.phone);
      void processOutbox();
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;
      const loggedOut = code === DisconnectReason.loggedOut;
      const replaced = code === DisconnectReason.connectionReplaced;
      const restartRequired = code === DisconnectReason.restartRequired;

      status.state = "close";
      status.qr = null;
      status.phone = null;
      status.name = null;

      if (loggedOut || replaced) {
        status.error = loggedOut
          ? "Sesi keluar dari perangkat. Scan ulang QR untuk menghubungkan."
          : "Koneksi digantikan oleh perangkat lain.";
        saveStatus();
        console.log(status.error);
        process.exit(0);
      }

      // Status 515 (restart required) normal terjadi, mis. setelah pairing: langsung sambung ulang.
      if (restartRequired) {
        status.state = "connecting";
        status.error = null;
        saveStatus();
        scheduleReconnect(0);
        return;
      }

      status.error = lastDisconnect?.error?.message || "Koneksi terputus.";
      saveStatus();

      if (!stopped) {
        scheduleReconnect(3000);
      }
    }
  });
}

function shutdown() {
  stopped = true;
  status.state = "close";
  status.qr = null;
  status.error = null;
  saveStatus();
  cleanupPid();
  try {
    sock?.end(undefined);
  } catch {
    // ignore
  }
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
process.on("exit", cleanupPid);

saveStatus();
setInterval(() => {
  void processOutbox();
}, 3000);
start().catch((error) => {
  status.state = "close";
  status.error = error instanceof Error ? error.message : String(error);
  saveStatus();
  cleanupPid();
  process.exit(1);
});
