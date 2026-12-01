import { connection, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { execFile } from "node:child_process";
import { getAdminSession } from "@/lib/auth";

export type YouTubeMusicResult = {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnail: string | null;
  publishedAt: string | null;
  url: string;
};

type YtDlpEntry = {
  _type?: string;
  id?: string;
  title?: string;
  channel?: string;
  uploader?: string;
  webpage_url?: string;
  url?: string;
  original_url?: string;
  thumbnails?: { url?: string }[];
  release_timestamp?: number | null;
  timestamp?: number | null;
};

type CommandSpec = { cmd: string; baseArgs: string[] };

function ytDlpCandidates(): CommandSpec[] {
  const envPath = process.env.YTDLP_PATH || process.env.YOUTUBE_DL_PATH;
  const candidates: CommandSpec[] = [];
  if (envPath) candidates.push({ cmd: envPath, baseArgs: [] });
  candidates.push({ cmd: "yt-dlp", baseArgs: [] });
  candidates.push({ cmd: "yt-dlp.exe", baseArgs: [] });
  candidates.push({ cmd: "youtube-dl", baseArgs: [] });
  candidates.push({ cmd: "python", baseArgs: ["-m", "yt_dlp"] });
  candidates.push({ cmd: "python3", baseArgs: ["-m", "yt_dlp"] });
  return candidates;
}

function runCommand(spec: CommandSpec, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(
      spec.cmd,
      [...spec.baseArgs, ...args],
      { maxBuffer: 32 * 1024 * 1024, windowsHide: true, timeout: 30000 },
      (error, stdout, stderr) => {
        if (error) {
          reject(Object.assign(error, { stderr }));
          return;
        }
        resolve(stdout);
      },
    );
  });
}

async function runYtDlp(args: string[]): Promise<string> {
  let lastError: unknown = null;
  for (const spec of ytDlpCandidates()) {
    try {
      return await runCommand(spec, args);
    } catch (error) {
      lastError = error;
      const code = (error as NodeJS.ErrnoException)?.code;
      if (code && code !== "ENOENT") {
        // Binary ditemukan tapi pencarian gagal — coba kandidat lain.
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("yt-dlp tidak ditemukan.");
}

export async function GET(request: Request) {
  // Route ini butuh request (cookies admin); jangan ikut prerender saat build.
  await connection();

  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") || "").trim();
    if (!query) {
      return NextResponse.json({ error: "Kata kunci pencarian wajib diisi." }, { status: 400 });
    }

    const maxResults = Math.min(10, Math.max(1, Number(searchParams.get("maxResults")) || 8));

    const args = [
      `ytsearch${maxResults}:${query}`,
      "--dump-json",
      "--flat-playlist",
      "--no-warnings",
      "--skip-download",
      "--no-cache-dir",
      "--quiet",
    ];

    let stdout: string;
    try {
      stdout = await runYtDlp(args);
    } catch (error) {
      const err = error as NodeJS.ErrnoException & { stderr?: string };
      console.error("yt-dlp search error:", err.message, err.stderr || "");
      const notFound = err.code === "ENOENT" || /not found|tidak ditemukan/i.test(err.message || "");
      return NextResponse.json(
        {
          error: notFound
            ? "yt-dlp tidak ditemukan. Pasang yt-dlp (atau youtube-dl) dan taruh di PATH, atau setel YTDLP_PATH. Atau pakai YouTube Data API resmi."
            : "Gagal mencari musik via yt-dlp. Coba lagi, periksa koneksi, atau pakai tautan YouTube manual.",
        },
        { status: notFound ? 503 : 502 },
      );
    }

    const results: YouTubeMusicResult[] = [];
    for (const line of stdout.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      let entry: YtDlpEntry;
      try {
        entry = JSON.parse(trimmed) as YtDlpEntry;
      } catch {
        continue;
      }
      if (!entry.id) continue;
      if (entry._type && entry._type !== "url" && entry._type !== "video") continue;

      const thumbs = Array.isArray(entry.thumbnails) ? entry.thumbnails : [];
      const thumbnail = thumbs.length > 0 ? thumbs[thumbs.length - 1]?.url || null : null;
      const videoId = entry.id;
      const ts = entry.release_timestamp ?? entry.timestamp ?? null;

      results.push({
        videoId,
        title: entry.title || "(tanpa judul)",
        channelTitle: entry.channel || entry.uploader || "",
        thumbnail,
        publishedAt: ts ? new Date(ts * 1000).toISOString() : null,
        url: entry.webpage_url || entry.original_url || `https://www.youtube.com/watch?v=${videoId}`,
      });

      if (results.length >= maxResults) break;
    }

    return NextResponse.json({ results });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/admin/youtube-search error:", error);
    return NextResponse.json({ error: "Gagal mencari musik." }, { status: 500 });
  }
}
