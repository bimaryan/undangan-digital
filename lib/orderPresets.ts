import type { CategoryId } from "@/themes/types";

export type RequiredFeatureId = "sampul" | "detail_acara" | "lokasi_maps" | "rsvp";

export type OptionalFeatureId =
  | "profil_mempelai"
  | "akad_resepsi"
  | "profil_utama"
  | "countdown"
  | "galeri"
  | "amplop"
  | "musik"
  | "turut_mengundang"
  | "hiburan"
  | "rundown"
  | "dresscode"
  | "love_story"
  | "susunan_kepanitiaan";

export type FeatureId = RequiredFeatureId | OptionalFeatureId;

export type LayoutId = "ringkas" | "galeri" | "editorial";

export type GalleryVariant =
  | "none"
  | "single"
  | "pair-landscape"
  | "triptych"
  | "grid2"
  | "prewed-masonry"
  | "prewed-editorial"
  | "polaroid"
  | "landscape-nostalgia";

export type GallerySlotSpec = {
  index: number;
  title: string;
  badge: string;
  hint: string;
  shape: "arch" | "rect" | "wide";
  captionPlaceholder: string;
};

export type CategoryGridSpec = {
  layoutId: LayoutId;
  label: string;
  tagline: string;
  desc: string;
  photoHint: string;
  galleryVariant: GalleryVariant;
  gallerySlotCount: number;
  galleryTitle: string;
  galleryKicker: string;
  allowNoPhoto?: boolean;
  timelineBeforeGallery?: boolean;
  slotSpecs: GallerySlotSpec[];
};

export type FeatureMeta = {
  id: FeatureId;
  label: string;
  shortDesc: string;
  required?: boolean;
};

export type LayoutPresetMeta = {
  id: LayoutId;
  label: string;
  tagline: string;
  desc: string;
  photoHint: string;
};

export type CategoryOrderPreset = {
  category: CategoryId;
  extraRequired?: OptionalFeatureId[];
  recommended: OptionalFeatureId[];
  optional: OptionalFeatureId[];
  defaultLayout: LayoutId;
  availableLayouts: LayoutId[];
};

export const REQUIRED_FEATURE_IDS: RequiredFeatureId[] = [
  "sampul",
  "detail_acara",
  "lokasi_maps",
  "rsvp",
];

export const FEATURE_CATALOG: Record<FeatureId, FeatureMeta> = {
  sampul: {
    id: "sampul",
    label: "Sampul Undangan",
    shortDesc: "Halaman pembuka dengan nama tamu otomatis",
    required: true,
  },
  detail_acara: {
    id: "detail_acara",
    label: "Detail Acara",
    shortDesc: "Hari, tanggal, jam, dan nama penyelenggara",
    required: true,
  },
  lokasi_maps: {
    id: "lokasi_maps",
    label: "Lokasi & Maps",
    shortDesc: "Alamat lengkap beserta tombol petunjuk arah",
    required: true,
  },
  rsvp: {
    id: "rsvp",
    label: "RSVP & Ucapan",
    shortDesc: "Konfirmasi kehadiran dan buku doa tamu",
    required: true,
  },
  profil_mempelai: {
    id: "profil_mempelai",
    label: "Profil 2 Mempelai",
    shortDesc: "Nama, foto, dan nama orang tua kedua mempelai",
  },
  akad_resepsi: {
    id: "akad_resepsi",
    label: "Akad & Resepsi",
    shortDesc: "Dua kartu jadwal terpisah untuk Akad & Resepsi",
  },
  profil_utama: {
    id: "profil_utama",
    label: "Profil Utama & Doa",
    shortDesc: "Sorotan nama anak/tuan rumah beserta ayat atau sambutan",
  },
  countdown: {
    id: "countdown",
    label: "Hitung Mundur",
    shortDesc: "Penghitung hari, jam, dan menit menuju acara",
  },
  galeri: {
    id: "galeri",
    label: "Galeri Foto",
    shortDesc: "Kumpulan foto momen atau prewedding dalam grid",
  },
  amplop: {
    id: "amplop",
    label: "Amplop Digital",
    shortDesc: "Nomor rekening bank & e-wallet dengan salin cepat",
  },
  musik: {
    id: "musik",
    label: "Musik Latar",
    shortDesc: "Lagu pengiring otomatis (upload audio / YouTube)",
  },
  turut_mengundang: {
    id: "turut_mengundang",
    label: "Turut Mengundang",
    shortDesc: "Daftar keluarga besar atau tokoh yang turut mengundang",
  },
  hiburan: {
    id: "hiburan",
    label: "Info Hiburan",
    shortDesc: "Keterangan hiburan atau pengisi acara",
  },
  rundown: {
    id: "rundown",
    label: "Rundown Acara",
    shortDesc: "Susunan rangkaian acara beserta jam pelaksanaan",
  },
  dresscode: {
    id: "dresscode",
    label: "Dresscode",
    shortDesc: "Panduan warna atau gaya busana tamu",
  },
  love_story: {
    id: "love_story",
    label: "Kisah Cinta",
    shortDesc: "Linimasa perjalanan cinta kedua mempelai",
  },
  susunan_kepanitiaan: {
    id: "susunan_kepanitiaan",
    label: "Susunan Kepanitiaan",
    shortDesc: "Daftar ketua, koordinator, dan divisi panitia penyelenggara acara",
  },
};

export const LAYOUT_PRESETS: Record<LayoutId, LayoutPresetMeta> = {
  ringkas: {
    id: "ringkas",
    label: "Ringkas & Cepat",
    tagline: "Fokus info inti",
    desc: "Tampilan bersih dengan 1–2 foto utama dan alur baca singkat tanpa scroll panjang.",
    photoHint: "1–2 foto utama",
  },
  galeri: {
    id: "galeri",
    label: "Galeri Foto",
    tagline: "Menonjolkan momen",
    desc: "Dilengkapi blok grid foto 2 kolom rapi yang nyaman dilihat di layar ponsel.",
    photoHint: "4–10 foto galeri",
  },
  editorial: {
    id: "editorial",
    label: "Editorial Lengkap",
    tagline: "Majalah & cerita",
    desc: "Komposisi asimetris lapang untuk undangan penuh fitur seperti kisah cinta, rundown, dan galeri.",
    photoHint: "6–12 foto + cerita",
  },
};

export const CATEGORY_PRESETS: Record<CategoryId, CategoryOrderPreset> = {
  pernikahan: {
    category: "pernikahan",
    recommended: [
      "profil_mempelai",
      "akad_resepsi",
      "countdown",
      "galeri",
      "amplop",
      "musik",
    ],
    optional: ["love_story", "dresscode", "turut_mengundang", "rundown"],
    defaultLayout: "galeri",
    availableLayouts: ["galeri", "editorial", "ringkas"],
  },
  khitanan: {
    category: "khitanan",
    extraRequired: ["profil_utama", "countdown"],
    recommended: ["turut_mengundang", "hiburan", "amplop", "musik"],
    optional: ["galeri", "rundown", "dresscode"],
    defaultLayout: "ringkas",
    availableLayouts: ["ringkas", "galeri", "editorial"],
  },
  ulangtahun: {
    category: "ulangtahun",
    recommended: ["profil_utama", "countdown", "rundown", "galeri", "dresscode", "musik"],
    optional: ["amplop", "hiburan"],
    defaultLayout: "galeri",
    availableLayouts: ["galeri", "editorial", "ringkas"],
  },
  syukuran: {
    category: "syukuran",
    recommended: ["profil_utama", "countdown", "turut_mengundang"],
    optional: ["galeri", "rundown", "amplop", "musik", "hiburan", "dresscode"],
    defaultLayout: "ringkas",
    availableLayouts: ["ringkas", "galeri", "editorial"],
  },
  reuni: {
    category: "reuni",
    extraRequired: ["rundown", "hiburan"],
    recommended: ["profil_utama", "countdown", "dresscode", "galeri", "susunan_kepanitiaan"],
    optional: ["musik", "amplop"],
    defaultLayout: "editorial",
    availableLayouts: ["editorial", "galeri", "ringkas"],
  },
  event: {
    category: "event",
    extraRequired: ["rundown"],
    recommended: [
      "profil_utama",
      "countdown",
      "hiburan",
      "dresscode",
      "susunan_kepanitiaan",
      "galeri",
    ],
    optional: ["musik", "turut_mengundang", "amplop"],
    defaultLayout: "editorial",
    availableLayouts: ["editorial", "galeri", "ringkas"],
  },
};

const ALL_VALID_FEATURE_IDS = new Set<string>(Object.keys(FEATURE_CATALOG));
const ALL_VALID_LAYOUT_IDS = new Set<string>(Object.keys(LAYOUT_PRESETS));

export function getCategoryOrderPreset(category?: string | null): CategoryOrderPreset {
  const normalized = category === "aqiqah" ? "syukuran" : category;
  if (normalized && normalized in CATEGORY_PRESETS) {
    return CATEGORY_PRESETS[normalized as CategoryId];
  }
  return CATEGORY_PRESETS.khitanan;
}

export function getRequiredFeaturesForCategory(category?: string | null): FeatureId[] {
  const preset = getCategoryOrderPreset(category);
  return [...REQUIRED_FEATURE_IDS, ...(preset.extraRequired || [])];
}

export function getDefaultFeaturesForCategory(category?: string | null): FeatureId[] {
  const preset = getCategoryOrderPreset(category);
  return [...getRequiredFeaturesForCategory(category), ...preset.recommended];
}

export function getRecommendedLayout(
  category: CategoryId,
  selectedFeatures: FeatureId[]
): LayoutId {
  const preset = getCategoryOrderPreset(category);
  const requiredSet = new Set<FeatureId>(getRequiredFeaturesForCategory(category));
  const selected = new Set<FeatureId>(selectedFeatures);
  const hasGallery = selected.has("galeri");
  const hasRichSections =
    selected.has("love_story") ||
    (category !== "ulangtahun" && selected.has("rundown") && hasGallery);
  const optionalCount = selectedFeatures.filter((id) => !requiredSet.has(id)).length;

  if (
    preset.availableLayouts.includes("editorial") &&
    (hasRichSections ||
      ((category === "reuni" || category === "event") && hasGallery) ||
      (hasGallery && optionalCount >= 7))
  ) {
    return "editorial";
  }

  if (hasGallery && preset.availableLayouts.includes("galeri")) {
    return "galeri";
  }

  if (!hasGallery && preset.availableLayouts.includes("ringkas")) {
    return "ringkas";
  }

  return preset.defaultLayout;
}

export function sanitizeFeatures(input: unknown, category: CategoryId): FeatureId[] {
  if (!Array.isArray(input) || input.length === 0) {
    return getDefaultFeaturesForCategory(category);
  }
  const unique = new Set<FeatureId>(getRequiredFeaturesForCategory(category));
  for (const item of input) {
    if (typeof item === "string" && ALL_VALID_FEATURE_IDS.has(item)) {
      unique.add(item as FeatureId);
    }
  }
  return Array.from(unique);
}

export function sanitizeLayoutId(input: unknown, fallback: LayoutId = "ringkas"): LayoutId {
  if (typeof input === "string" && ALL_VALID_LAYOUT_IDS.has(input)) {
    return input as LayoutId;
  }
  return fallback;
}

export function getFeatureLabel(id: string): string {
  return FEATURE_CATALOG[id as FeatureId]?.label || id;
}

export function getLayoutLabel(id?: string | null): string {
  if (id && id in LAYOUT_PRESETS) {
    return LAYOUT_PRESETS[id as LayoutId].label;
  }
  return LAYOUT_PRESETS.ringkas.label;
}

function makeSlots(
  count: number,
  config: {
    prefix: string;
    badgePrefix: string;
    hint: string;
    shape: "arch" | "rect" | "wide";
    captionPlaceholder: string;
    overrides?: Record<number, Partial<Omit<GallerySlotSpec, "index">>>;
  }
): GallerySlotSpec[] {
  return Array.from({ length: count }, (_, idx) => {
    const ov = config.overrides?.[idx] || {};
    return {
      index: idx,
      title: ov.title || `${config.prefix} ${idx + 1}`,
      badge: ov.badge || `${config.badgePrefix} #${idx + 1}`,
      hint: ov.hint || config.hint,
      shape: ov.shape || config.shape,
      captionPlaceholder: ov.captionPlaceholder || `${config.captionPlaceholder} ${idx + 1}`,
    };
  });
}

const CATEGORY_GRID_SPECS: Record<CategoryId, Record<LayoutId, CategoryGridSpec>> = {
  pernikahan: {
    ringkas: {
      layoutId: "ringkas",
      label: "Ringkas Elegan",
      tagline: "Simpel & intim",
      desc: "Menampilkan profil 2 mempelai, Akad & Resepsi, serta 2 foto sorotan prewed yang rapi tanpa scroll panjang.",
      photoHint: "2 profil + 2 foto prewed",
      galleryVariant: "pair-landscape",
      gallerySlotCount: 2,
      galleryTitle: "Sorotan Prewedding",
      galleryKicker: "Momen Pilihan",
      slotSpecs: makeSlots(2, {
        prefix: "Foto Prewed Sorotan",
        badgePrefix: "Sorotan",
        hint: "Disarankan foto prewedding berdua rasio 4:3 atau 16:10.",
        shape: "wide",
        captionPlaceholder: "Contoh: Prewedding Outdoor",
      }),
    },
    galeri: {
      layoutId: "galeri",
      label: "Galeri Prewed",
      tagline: "Menonjolkan foto prewed",
      desc: "Galeri spesial 8 foto prewedding dengan bentuk bingkai & komposisi eksklusif sesuai karakter tiap tema.",
      photoHint: "8 foto prewedding",
      galleryVariant: "prewed-masonry",
      gallerySlotCount: 8,
      galleryTitle: "Galeri Prewedding",
      galleryKicker: "Potret Kebersamaan",
      slotSpecs: makeSlots(8, {
        prefix: "Foto Prewed",
        badgePrefix: "Prewed",
        hint: "Foto prewedding untuk galeri spesial 8 bingkai eksklusif tema pernikahan.",
        shape: "rect",
        captionPlaceholder: "Contoh: Momen Prewed",
        overrides: {
          0: { title: "Foto Prewed 01 (Sorotan Utama)", badge: "01 · Hero", shape: "arch" },
          3: { title: "Foto Prewed 04 (Panorama Tengah)", badge: "04 · Panorama", shape: "wide" },
          5: { title: "Foto Prewed 06 (Bingkai Tengah Spesial)", badge: "06 · Centerpiece", shape: "arch" },
          7: { title: "Foto Prewed 08 (Kartu Penutup)", badge: "08 · Penutup", shape: "wide" },
        },
      }),
    },
    editorial: {
      layoutId: "editorial",
      label: "Editorial Majalah",
      tagline: "Prewed lengkap + kisah cinta",
      desc: "Komposisi bento majalah 8 foto prewedding (portrait tinggi, kotak, & panorama lebar) berpadu Kisah Cinta.",
      photoHint: "8 foto prewed + kisah",
      galleryVariant: "prewed-editorial",
      gallerySlotCount: 8,
      galleryTitle: "Cerita dalam Bingkai",
      galleryKicker: "Editorial Prewedding",
      slotSpecs: makeSlots(8, {
        prefix: "Foto Prewed",
        badgePrefix: "Editorial",
        hint: "Foto momen prewedding untuk tata letak majalah editorial.",
        shape: "rect",
        captionPlaceholder: "Contoh: Babak Bahagia",
        overrides: {
          0: { title: "Foto Prewed 01 (Hero Tinggi)", badge: "01 · Hero Arch", shape: "arch", hint: "Disarankan portrait vertikal (3:4) sebagai sorotan utama." },
          3: { title: "Foto Prewed 04 (Panorama Tengah)", badge: "04 · Panorama", shape: "wide", hint: "Disarankan foto landscape lebar (16:9 / 3:2)." },
          7: { title: "Foto Prewed 08 (Penutup Lebar)", badge: "08 · Panorama", shape: "wide", hint: "Foto landscape lebar penutup galeri." },
        },
      }),
    },
  },
  khitanan: {
    ringkas: {
      layoutId: "ringkas",
      label: "Ringkas & Cepat",
      tagline: "Fokus info anak & keluarga",
      desc: "Alur baca cepat menonjolkan foto anak, jadwal acara, hiburan, dan Turut Mengundang tanpa scroll panjang.",
      photoHint: "1–2 foto utama",
      galleryVariant: "single",
      gallerySlotCount: 1,
      galleryTitle: "Sorotan Momen",
      galleryKicker: "Potret Ananda",
      slotSpecs: makeSlots(1, {
        prefix: "Foto Sorotan Ananda",
        badgePrefix: "Sorotan",
        hint: "1 foto tambahan anak/keluarga berbingkai lengkung (tampil bila fitur Galeri aktif).",
        shape: "arch",
        captionPlaceholder: "Contoh: Potret Keluarga",
      }),
    },
    galeri: {
      layoutId: "galeri",
      label: "Galeri Keluarga",
      tagline: "Momen anak & keluarga",
      desc: "Grid 2×2 rapi berisi 4 foto momen anak bersama orang tua dan keluarga besar.",
      photoHint: "4 foto keluarga",
      galleryVariant: "grid2",
      gallerySlotCount: 4,
      galleryTitle: "Galeri Keluarga",
      galleryKicker: "Momen Kebersamaan",
      slotSpecs: makeSlots(4, {
        prefix: "Foto Keluarga",
        badgePrefix: "Grid 2×2",
        hint: "Foto rasio 4:3 atau 1:1 untuk grid 2 kolom keluarga.",
        shape: "rect",
        captionPlaceholder: "Contoh: Momen Keluarga",
      }),
    },
    editorial: {
      layoutId: "editorial",
      label: "Editorial Lengkap",
      tagline: "Bento + susunan acara",
      desc: "Tata letak bento asimetris 4 foto dengan sorotan utama tinggi dan panorama keluarga di bawah.",
      photoHint: "4 foto bento + rundown",
      galleryVariant: "grid2",
      gallerySlotCount: 4,
      galleryTitle: "Momen Istimewa",
      galleryKicker: "Album Khitanan",
      slotSpecs: makeSlots(4, {
        prefix: "Foto Momen",
        badgePrefix: "Bento",
        hint: "Foto momen khitanan & keluarga.",
        shape: "rect",
        captionPlaceholder: "Contoh: Momen Bahagia",
        overrides: {
          0: { shape: "arch", badge: "01 · Utama" },
          3: { shape: "wide", badge: "04 · Panorama" },
        },
      }),
    },
  },
  ulangtahun: {
    ringkas: {
      layoutId: "ringkas",
      label: "Ringkas Party",
      tagline: "Cepat & langsung ke info",
      desc: "Fokus ke foto utama, hitung mundur, dresscode, lokasi acara, dan konfirmasi kehadiran.",
      photoHint: "1–2 foto utama",
      galleryVariant: "single",
      gallerySlotCount: 1,
      galleryTitle: "Momen Spesial",
      galleryKicker: "Highlight",
      timelineBeforeGallery: true,
      slotSpecs: makeSlots(1, {
        prefix: "Foto Sorotan Party",
        badgePrefix: "Sorotan",
        hint: "1 foto terbaik untuk halaman detail perayaan.",
        shape: "arch",
        captionPlaceholder: "Contoh: Celebrating Moment",
      }),
    },
    galeri: {
      layoutId: "galeri",
      label: "Kolase Polaroid",
      tagline: "4 foto polaroid + rundown",
      desc: "4 foto gaya Polaroid berbingkai putih + susunan sesi perayaan — cocok untuk ulang tahun anak maupun Sweet 17.",
      photoHint: "4 foto polaroid",
      galleryVariant: "polaroid",
      gallerySlotCount: 4,
      galleryTitle: "Kolase Momen",
      galleryKicker: "Memories Scrapbook",
      timelineBeforeGallery: true,
      slotSpecs: makeSlots(4, {
        prefix: "Foto Polaroid",
        badgePrefix: "Polaroid",
        hint: "Foto ceria rasio 1:1 atau 4:3; isi keterangan singkat agar tampil di bawah bingkai polaroid.",
        shape: "rect",
        captionPlaceholder: "Contoh: Besties 2026",
      }),
    },
    editorial: {
      layoutId: "editorial",
      label: "Editorial Party",
      tagline: "6 foto polaroid + rundown",
      desc: "6 foto kolase Polaroid lebih lapang lengkap dengan Dresscode & Rundown sesi perayaan di bagian atas.",
      photoHint: "6 foto polaroid + rundown",
      galleryVariant: "polaroid",
      gallerySlotCount: 6,
      galleryTitle: "Galeri Perayaan",
      galleryKicker: "Party Scrapbook",
      timelineBeforeGallery: true,
      slotSpecs: makeSlots(6, {
        prefix: "Foto Polaroid",
        badgePrefix: "Polaroid",
        hint: "Foto kebersamaan/pertumbuhan untuk kolase 6 polaroid.",
        shape: "rect",
        captionPlaceholder: "Contoh: Sweet Memories",
      }),
    },
  },
  syukuran: {
    ringkas: {
      layoutId: "ringkas",
      label: "Tipografi Ringkas",
      tagline: "Khidmat, boleh tanpa foto",
      desc: "Tampilan bersih fokus pada kaligrafi, doa syukur, jadwal, lokasi, dan Turut Mengundang tanpa kotak foto kosong.",
      photoHint: "0–1 foto (opsional)",
      galleryVariant: "none",
      gallerySlotCount: 0,
      galleryTitle: "Dokumentasi",
      galleryKicker: "Syukuran",
      allowNoPhoto: true,
      slotSpecs: [],
    },
    galeri: {
      layoutId: "galeri",
      label: "Dokumentasi Keluarga",
      tagline: "2 foto landscape rapi",
      desc: "Dilengkapi 2 foto mendatar (foto keluarga atau tempat acara/rumah baru) yang tetap khidmat & rapi.",
      photoHint: "2 foto keluarga/lokasi",
      galleryVariant: "pair-landscape",
      gallerySlotCount: 2,
      galleryTitle: "Dokumentasi Keluarga",
      galleryKicker: "Rasa Syukur",
      slotSpecs: makeSlots(2, {
        prefix: "Foto Dokumentasi",
        badgePrefix: "Landscape",
        hint: "Disarankan foto mendatar (16:10) keluarga atau lokasi syukuran.",
        shape: "wide",
        captionPlaceholder: "Contoh: Kediaman Baru / Keluarga Besar",
      }),
    },
    editorial: {
      layoutId: "editorial",
      label: "Album Momen & Aqiqah",
      tagline: "4 foto (newborn / keluarga)",
      desc: "Tata letak album 4 foto (1 sorotan utama lebar + 3 foto momen) — cocok untuk Aqiqah newborn, 7 bulanan, maupun syukuran keluarga besar.",
      photoHint: "4 foto momen / newborn",
      galleryVariant: "triptych",
      gallerySlotCount: 4,
      galleryTitle: "Album Momen Syukur",
      galleryKicker: "Kenangan & Rasa Syukur",
      slotSpecs: makeSlots(4, {
        prefix: "Foto Momen",
        badgePrefix: "Album",
        hint: "Foto momen syukuran, newborn aqiqah, atau kebersamaan keluarga (rasio 4:3 atau 1:1).",
        shape: "rect",
        captionPlaceholder: "Contoh: Momen Bahagia",
        overrides: {
          0: {
            title: "Foto Sorotan Utama (Lebar)",
            badge: "01 · Sorotan Utama",
            shape: "wide",
            hint: "Foto utama posisi atas (disarankan mendatar/landscape).",
          },
        },
      }),
    },
  },
  reuni: {
    ringkas: {
      layoutId: "ringkas",
      label: "Ringkas Info Acara",
      tagline: "Jadwal, rundown & RSVP",
      desc: "Tampilan praktis dengan 1 foto banner angkatan, rundown, dresscode, peta lokasi, dan konfirmasi kehadiran.",
      photoHint: "1 foto banner grup",
      galleryVariant: "single",
      gallerySlotCount: 1,
      galleryTitle: "Foto Angkatan",
      galleryKicker: "Kebersamaan",
      timelineBeforeGallery: true,
      slotSpecs: makeSlots(1, {
        prefix: "Foto Banner Angkatan",
        badgePrefix: "Banner 16:10",
        hint: "Foto grup/angkatan mendatar (landscape).",
        shape: "wide",
        captionPlaceholder: "Contoh: Angkatan 2016",
      }),
    },
    galeri: {
      layoutId: "galeri",
      label: "Galeri Angkatan",
      tagline: "4 foto grup landscape",
      desc: "Rundown & Dresscode tampil lebih dulu, diikuti 4 foto kenangan mendatar (16:10) dengan caption tahun.",
      photoHint: "4 foto grup landscape",
      galleryVariant: "landscape-nostalgia",
      gallerySlotCount: 4,
      galleryTitle: "Album Nostalgia",
      galleryKicker: "Kenangan Angkatan",
      timelineBeforeGallery: true,
      slotSpecs: makeSlots(4, {
        prefix: "Foto Nostalgia",
        badgePrefix: "Landscape 16:10",
        hint: "Foto grup mendatar (landscape); isi tahun/kelas pada keterangan foto.",
        shape: "wide",
        captionPlaceholder: "Contoh: Kelas XII · 2016",
      }),
    },
    editorial: {
      layoutId: "editorial",
      label: "Editorial Nostalgia",
      tagline: "6 foto kenangan + rundown",
      desc: "Gaya majalah alumni: Rundown & Dresscode di prioritas atas + 6 foto nostalgia landscape lengkap dengan caption.",
      photoHint: "6 foto grup + rundown",
      galleryVariant: "landscape-nostalgia",
      gallerySlotCount: 6,
      galleryTitle: "Album Nostalgia",
      galleryKicker: "Arsip Kenangan",
      timelineBeforeGallery: true,
      slotSpecs: makeSlots(6, {
        prefix: "Foto Nostalgia",
        badgePrefix: "Arsip 16:10",
        hint: "Foto grup/kenangan mendatar (landscape) dengan caption tahun atau momen.",
        shape: "wide",
        captionPlaceholder: "Contoh: Perpisahan · 2016",
      }),
    },
  },
  event: {
    ringkas: {
      layoutId: "ringkas",
      label: "Ringkas Info Event",
      tagline: "Agenda, lokasi & RSVP",
      desc: "Tampilan praktis dengan 1 poster/banner utama, rundown sesi, pengisi acara, peta lokasi, dan konfirmasi kehadiran.",
      photoHint: "1 banner / poster event",
      galleryVariant: "single",
      gallerySlotCount: 1,
      galleryTitle: "Sorotan Event",
      galleryKicker: "Highlight Acara",
      timelineBeforeGallery: true,
      slotSpecs: makeSlots(1, {
        prefix: "Banner Event",
        badgePrefix: "Banner 16:10",
        hint: "Poster atau banner utama acara mendatar (landscape).",
        shape: "wide",
        captionPlaceholder: "Contoh: Creative Summit 2027",
      }),
    },
    galeri: {
      layoutId: "galeri",
      label: "Galeri & Highlight Event",
      tagline: "4 foto sesi / pembicara",
      desc: "Rundown & Dresscode tampil di prioritas atas, diikuti 4 foto highlight pembicara, venue, atau dokumentasi event sebelumnya.",
      photoHint: "4 foto highlight event",
      galleryVariant: "landscape-nostalgia",
      gallerySlotCount: 4,
      galleryTitle: "Highlight & Dokumentasi",
      galleryKicker: "Preview Event",
      timelineBeforeGallery: true,
      slotSpecs: makeSlots(4, {
        prefix: "Foto Highlight",
        badgePrefix: "Event 16:10",
        hint: "Foto pembicara, venue, atau dokumentasi event (mendatar/landscape).",
        shape: "wide",
        captionPlaceholder: "Contoh: Keynote Stage / Workshop Session",
      }),
    },
    editorial: {
      layoutId: "editorial",
      label: "Editorial Event & Agenda",
      tagline: "6 foto + rundown lengkap",
      desc: "Tata letak lengkap untuk seminar, launching, pameran, maupun festival: rundown sesi, daftar pengisi acara, panitia, dan 6 foto galeri.",
      photoHint: "6 foto + rundown lengkap",
      galleryVariant: "landscape-nostalgia",
      gallerySlotCount: 6,
      galleryTitle: "Galeri & Momen Event",
      galleryKicker: "Event Showcase",
      timelineBeforeGallery: true,
      slotSpecs: makeSlots(6, {
        prefix: "Foto Event",
        badgePrefix: "Showcase 16:10",
        hint: "Foto pembicara, produk, venue, atau dokumentasi acara sebelumnya.",
        shape: "wide",
        captionPlaceholder: "Contoh: Main Stage · Session 1",
      }),
    },
  },
};

export function getCategoryGridSpec(
  category?: string | null,
  layoutId?: string | null
): CategoryGridSpec {
  const normalized = category === "aqiqah" ? "syukuran" : category;
  const cat: CategoryId =
    normalized && normalized in CATEGORY_GRID_SPECS ? (normalized as CategoryId) : "khitanan";
  const lid: LayoutId =
    layoutId === "galeri" || layoutId === "editorial" ? layoutId : "ringkas";
  return CATEGORY_GRID_SPECS[cat][lid];
}

export function getCategoryLayoutLabel(
  category?: string | null,
  layoutId?: string | null
): string {
  return getCategoryGridSpec(category, layoutId).label;
}
