import type { RsvpItem, TamuItem } from "./types";

export type GuestbookRecapRow = {
  key: string;
  nama: string;
  hadir: boolean | null;
  ucapan: string;
  rsvpAt: string | null;
  source: "daftar_tamu" | "rsvp_umum";
};

export type GuestbookRecapResult = {
  allRows: GuestbookRecapRow[];
  hadirRows: GuestbookRecapRow[];
  totalDiundang: number;
  totalKonfirmasiHadir: number;
  totalBerhalangan: number;
  totalBelumKonfirmasi: number;
  tambahanRsvpUmum: number;
};

function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Menggabungkan daftar tamu yang ditambahkan tuan rumah (`tamu`) dengan
 * konfirmasi RSVP umum (`rsvp`) tanpa duplikasi nama, sehingga seluruh tamu
 * yang konfirmasi hadir tetap tercatat di Buku Tamu Cetak meski mengisi
 * lewat tautan undangan umum.
 */
export function buildGuestbookEntries(
  tamu: TamuItem[],
  rsvpList: RsvpItem[]
): GuestbookRecapResult {
  const seenNames = new Set<string>();
  const allRows: GuestbookRecapRow[] = [];

  for (const t of tamu) {
    const cleanName = (t.nama || "").trim();
    if (!cleanName) continue;
    const norm = normalizeName(cleanName);
    seenNames.add(norm);
    allRows.push({
      key: `tamu-${t.id}`,
      nama: cleanName,
      hadir: t.hadir === true ? true : t.hadir === false ? false : null,
      ucapan: (t.ucapan || "").trim(),
      rsvpAt: t.rsvp_at || null,
      source: "daftar_tamu",
    });
  }

  // rsvpList diurutkan DESC (terbaru dulu) oleh API, jadi entri pertama per nama adalah status terbaru.
  let tambahanRsvpUmum = 0;
  for (const r of rsvpList) {
    const cleanName = (r.nama || "").trim();
    if (!cleanName) continue;
    const norm = normalizeName(cleanName);
    if (seenNames.has(norm)) continue;
    seenNames.add(norm);
    tambahanRsvpUmum += 1;
    allRows.push({
      key: `rsvp-${r.id}`,
      nama: cleanName,
      hadir: r.hadir === true,
      ucapan: (r.ucapan || "").trim(),
      rsvpAt: r.created_at || null,
      source: "rsvp_umum",
    });
  }

  const hadirRows = allRows.filter((row) => row.hadir === true);
  const totalBerhalangan = allRows.filter((row) => row.hadir === false).length;
  const totalBelumKonfirmasi = allRows.filter((row) => row.hadir === null).length;

  return {
    allRows,
    hadirRows,
    // Hanya tamu bernama yang masuk daftar (baris kosong dilewati di atas),
    // agar total tidak melebihi jumlah baris pada rekap/cetak.
    totalDiundang: allRows.filter((row) => row.source === "daftar_tamu").length,
    totalKonfirmasiHadir: hadirRows.length,
    totalBerhalangan,
    totalBelumKonfirmasi,
    tambahanRsvpUmum,
  };
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/\r?\n/g, " ");
  if (/[",;]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildGuestbookCsv(
  rows: GuestbookRecapRow[],
  options: { includeStatus: boolean; includeUcapan: boolean }
): string {
  const headers = ["No", "Nama Tamu"];
  if (options.includeStatus) headers.push("Status RSVP");
  headers.push("Sumber", "Waktu Konfirmasi");
  if (options.includeUcapan) headers.push("Ucapan / Doa");
  headers.push("Check-in Lokasi", "Jumlah Hadir (Pax)", "Catatan / Paraf");

  const lines: string[] = [headers.map(escapeCsvCell).join(",")];

  rows.forEach((row, idx) => {
    const statusLabel =
      row.hadir === true
        ? "Hadir"
        : row.hadir === false
          ? "Berhalangan"
          : "Belum Konfirmasi";
    const sourceLabel = row.source === "daftar_tamu" ? "Daftar Tamu" : "RSVP Umum";
    const timeLabel = row.rsvpAt
      ? new Date(row.rsvpAt).toLocaleString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-";

    const cells: string[] = [String(idx + 1), row.nama];
    if (options.includeStatus) cells.push(statusLabel);
    cells.push(sourceLabel, timeLabel);
    if (options.includeUcapan) cells.push(row.ucapan || "-");
    cells.push("", "", "");

    lines.push(cells.map(escapeCsvCell).join(","));
  });

  // UTF-8 BOM agar Excel di Windows langsung membaca karakter Indonesia tanpa rusak
  return `\uFEFF${lines.join("\r\n")}`;
}
