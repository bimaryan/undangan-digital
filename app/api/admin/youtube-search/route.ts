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
      { maxBuffer: 32 * 1024 * 1024, windowsHide: true, timeout: 25000 },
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

async function searchViaYouTubeApi(
  query: string,
  maxResults: number,
  apiKey: string,
): Promise<YouTubeMusicResult[]> {
  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.searchParams.set("part", "snippet");
  url.searchParams.set("type", "video");
  url.searchParams.set("videoEmbeddable", "true");
  url.searchParams.set("maxResults", String(maxResults));
  url.searchParams.set("q", query);
  url.searchParams.set("key", apiKey);

  const res = await fetch(url.toString(), {
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`YouTube Data API error: ${res.status}`);
  }

  const data = (await res.json()) as {
    items?: Array<{
      id?: { videoId?: string };
      snippet?: {
        title?: string;
        channelTitle?: string;
        publishedAt?: string;
        thumbnails?: {
          high?: { url?: string };
          medium?: { url?: string };
          default?: { url?: string };
        };
      };
    }>;
  };

  const results: YouTubeMusicResult[] = [];
  for (const item of data.items || []) {
    const videoId = item.id?.videoId;
    if (!videoId) continue;
    const snip = item.snippet;
    results.push({
      videoId,
      title: snip?.title || "(tanpa judul)",
      channelTitle: snip?.channelTitle || "",
      thumbnail:
        snip?.thumbnails?.high?.url ||
        snip?.thumbnails?.medium?.url ||
        snip?.thumbnails?.default?.url ||
        `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      publishedAt: snip?.publishedAt || null,
      url: `https://www.youtube.com/watch?v=${videoId}`,
    });
    if (results.length >= maxResults) break;
  }
  return results;
}

/**
 * Ekstrak JSON `ytInitialData` dari HTML hasil pencarian YouTube secara aman
 * menggunakan penghitung kurung kurawal agar tahan terhadap perubahan markup.
 */
function extractJsonObjectAfter(source: string, marker: string): unknown | null {
  const idx = source.indexOf(marker);
  if (idx === -1) return null;
  const start = source.indexOf("{", idx + marker.length);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(source.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function readYtText(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const rec = node as { simpleText?: unknown; runs?: Array<{ text?: unknown }> };
  if (typeof rec.simpleText === "string") return rec.simpleText;
  if (Array.isArray(rec.runs)) {
    return rec.runs
      .map((r) => (typeof r?.text === "string" ? r.text : ""))
      .join("")
      .trim();
  }
  return "";
}

function collectVideoRenderers(
  node: unknown,
  out: YouTubeMusicResult[],
  seen: Set<string>,
  maxResults: number,
) {
  if (!node || typeof node !== "object" || out.length >= maxResults) return;

  if (Array.isArray(node)) {
    for (const item of node) {
      collectVideoRenderers(item, out, seen, maxResults);
      if (out.length >= maxResults) return;
    }
    return;
  }

  const rec = node as Record<string, unknown>;
  const vr = rec.videoRenderer as Record<string, unknown> | undefined;
  if (vr && typeof vr === "object" && typeof vr.videoId === "string") {
    const videoId = vr.videoId.trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(videoId) && !seen.has(videoId)) {
      seen.add(videoId);
      const thumbs = (vr.thumbnail as { thumbnails?: Array<{ url?: string }> } | undefined)
        ?.thumbnails;
      const bestThumb =
        Array.isArray(thumbs) && thumbs.length > 0
          ? thumbs[thumbs.length - 1]?.url || null
          : null;

      out.push({
        videoId,
        title: readYtText(vr.title) || "(tanpa judul)",
        channelTitle:
          readYtText(vr.ownerText) ||
          readYtText(vr.longBylineText) ||
          readYtText(vr.shortBylineText) ||
          "",
        thumbnail: bestThumb || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        publishedAt: null,
        url: `https://www.youtube.com/watch?v=${videoId}`,
      });
      if (out.length >= maxResults) return;
    }
  }

  for (const val of Object.values(rec)) {
    if (val && typeof val === "object") {
      collectVideoRenderers(val, out, seen, maxResults);
      if (out.length >= maxResults) return;
    }
  }
}

async function searchViaYouTubeWeb(
  query: string,
  maxResults: number,
): Promise<YouTubeMusicResult[]> {
  // sp=EgIQAQ%3D%3D memfilter hasil khusus video (tanpa channel/playlist/shorts banner).
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgIQAQ%253D%253D`;
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`YouTube web search HTTP ${res.status}`);
  }

  const html = await res.text();
  const initialData =
    extractJsonObjectAfter(html, "var ytInitialData =") ??
    extractJsonObjectAfter(html, 'window["ytInitialData"] =') ??
    extractJsonObjectAfter(html, "ytInitialData =");

  if (!initialData) {
    throw new Error("ytInitialData tidak ditemukan pada respons YouTube.");
  }

  const results: YouTubeMusicResult[] = [];
  collectVideoRenderers(initialData, results, new Set<string>(), maxResults);
  return results;
}

async function searchViaYtDlp(
  query: string,
  maxResults: number,
): Promise<YouTubeMusicResult[]> {
  const args = [
    `ytsearch${maxResults}:${query}`,
    "--dump-json",
    "--flat-playlist",
    "--no-warnings",
    "--skip-download",
    "--no-cache-dir",
    "--quiet",
  ];

  let lastError: unknown = null;
  let stdout = "";
  let succeeded = false;

  for (const spec of ytDlpCandidates()) {
    try {
      stdout = await runCommand(spec, args);
      succeeded = true;
      break;
    } catch (error) {
      lastError = error;
    }
  }

  if (!succeeded) {
    throw lastError instanceof Error ? lastError : new Error("yt-dlp tidak ditemukan.");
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
      thumbnail: thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      publishedAt: ts ? new Date(ts * 1000).toISOString() : null,
      url: entry.webpage_url || entry.original_url || `https://www.youtube.com/watch?v=${videoId}`,
    });

    if (results.length >= maxResults) break;
  }

  return results;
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
    const query = (searchParams.get("q") || "").trim().slice(0, 200);
    if (!query) {
      return NextResponse.json({ error: "Kata kunci pencarian wajib diisi." }, { status: 400 });
    }

    const maxResults = Math.min(10, Math.max(1, Number(searchParams.get("maxResults")) || 8));

    // 1. Jika YOUTUBE_API_KEY diatur, prioritaskan YouTube Data API v3 resmi.
    const apiKey = (process.env.YOUTUBE_API_KEY || "").trim();
    if (apiKey) {
      try {
        const results = await searchViaYouTubeApi(query, maxResults, apiKey);
        if (results.length > 0) {
          return NextResponse.json({ results, source: "youtube-api" });
        }
      } catch (apiError) {
        console.warn("YouTube Data API fallback to web search:", apiError);
      }
    }

    // 2. Fallback utama tanpa binary eksternal: pencarian web YouTube langsung via HTTP.
    try {
      const results = await searchViaYouTubeWeb(query, maxResults);
      return NextResponse.json({ results, source: "youtube-web" });
    } catch (webError) {
      console.warn("YouTube web search gagal, mencoba yt-dlp:", webError);
    }

    // 3. Fallback terakhir: yt-dlp bila tersedia di server.
    try {
      const results = await searchViaYtDlp(query, maxResults);
      return NextResponse.json({ results, source: "yt-dlp" });
    } catch (ytDlpError) {
      const err = ytDlpError as NodeJS.ErrnoException & { stderr?: string };
      console.error("YouTube search failed across all providers:", err.message, err.stderr || "");
      return NextResponse.json(
        {
          error:
            "Gagal mencari musik YouTube saat ini. Periksa koneksi internet server atau tempel tautan YouTube secara manual.",
        },
        { status: 502 },
      );
    }
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/admin/youtube-search error:", error);
    return NextResponse.json({ error: "Gagal mencari musik." }, { status: 500 });
  }
}
