export type WaUndanganContext = {
  slug: string;
  nama_anak: string;
  nama_orang_tua: string;
  jam?: string;
  lokasi?: string;
  orang_berbahagia?: Array<{ nama: string; keterangan?: string }> | string;
  data_json?: {
    label_acara?: string;
    tanggal_acara?: string;
    jam_acara?: string;
  };
};

export function getLongGuestPath(
  slug: string,
  tamuNama: string,
  tamuId?: number
): string {
  const namaSlug = tamuNama
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const tidParam = tamuId ? `&tid=${tamuId}` : "";
  return `/u/${encodeURIComponent(slug)}/${namaSlug || "tamu"}?to=${encodeURIComponent(tamuNama)}${tidParam}`;
}

export function getGuestLink(
  origin: string,
  slug: string,
  tamuNama: string,
  tamuId?: number,
  shortCode?: string | null
): string {
  if (shortCode && shortCode.trim()) {
    return `${origin}/i/${encodeURIComponent(shortCode.trim())}`;
  }
  return `${origin}${getLongGuestPath(slug, tamuNama, tamuId)}`;
}

export function buildGuestWaMessage(
  origin: string,
  undangan: WaUndanganContext | null,
  slug: string,
  tamuNama: string,
  tamuId?: number,
  shortCode?: string | null
): string {
  const link = getGuestLink(origin, slug, tamuNama, tamuId, shortCode);
  const namaAnak = undangan?.nama_anak || "Zayyan Arkana Alfarizqi";
  const labelAcara = (undangan?.data_json?.label_acara || "Khitanan :")
    .replace(/:/g, "")
    .trim();
  const hariTgl = undangan?.data_json?.tanggal_acara || "18 – 19 November 2026";
  const jam =
    undangan?.data_json?.jam_acara ||
    (undangan?.jam ? `Pkl. ${String(undangan.jam).slice(0, 5)} WIB` : "Pkl. 08.00 WIB");
  const lokasi =
    undangan?.lokasi ||
    "Desa Rambatan Kulon (Bangkir) Rt. 07 Rw. 01 blok Kangkung Kec. Lohbener Kab. Indramayu";

  let daftarOrang: string[] = [];
  if (undangan?.orang_berbahagia) {
    let raw: unknown = undangan.orang_berbahagia;
    if (typeof raw === "string") {
      try {
        raw = JSON.parse(raw);
      } catch {
        raw = [];
      }
    }
    if (Array.isArray(raw) && raw.length > 0) {
      daftarOrang = raw
        .map((item) =>
          typeof item === "object" && item !== null && "nama" in item
            ? String(item.nama).trim()
            : String(item).trim()
        )
        .filter((n) => n.length > 0);
    }
  }

  if (daftarOrang.length === 0) {
    if (undangan?.nama_orang_tua) {
      daftarOrang = [undangan.nama_orang_tua.trim()];
    } else {
      daftarOrang = ["Bpk. Kastam", "Ibu Sarinih"];
    }
  }

  const teksHormatKami = daftarOrang.map((nama) => `*${nama}*`).join("\n");

  return (
    `Kepada Yth.\n` +
    `Bapak/Ibu/Saudara/i: *${tamuNama}*\n` +
    `_________________________________\n\n` +
    `Assalamu'alaikum Warahmatullahi Wabarakatuh\n\n` +
    `Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara syukuran ${labelAcara} putra kami:\n\n` +
    `*${namaAnak}*\n\n` +
    `Waktu Acara:\n${hariTgl}\n${jam}\n\n` +
    `Lokasi:\n${lokasi}\n\n` +
    `Tautan Undangan Digital:\n` +
    `Silakan buka tautan undangan resmi untuk info lengkap, peta lokasi & do'a restu:\n` +
    `👉 ${link}\n\n` +
    `Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan do'a restu.\n\n` +
    `Wassalamu'alaikum Warahmatullahi Wabarakatuh\n\n` +
    `Hormat kami sekeluarga,\n` +
    `${teksHormatKami}`
  );
}
