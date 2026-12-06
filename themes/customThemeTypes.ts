import type { CategoryId } from "./types";

export const CANVAS_WIDTH = 390;
export const CANVAS_HEIGHT = 690;

export type CanvasElementType =
  | "text"
  | "shape"
  | "photo"
  | "ornament"
  | "asset"
  | "countdown"
  | "button"
  | "rekening"
  | "rsvp"
  | "maps-card"
  | "calendar-btn"
  | "timeline"
  | "gallery"
  | "music-badge"
  | "quote-card"
  | "family-card"
  | "mini-calendar";

export type ShapeVariant =
  | "rect"
  | "rounded"
  | "pill"
  | "circle"
  | "arch"
  | "line"
  | "glass"
  | "double-frame"
  | "diamond"
  | "hexagon"
  | "scallop"
  | "ribbon";

export type PhotoMask = "arch" | "circle" | "rounded" | "square";
export type PhotoBinding = "cover" | "acara" | "custom";

export type OrnamentVariant =
  | "floral-corner"
  | "floral-divider"
  | "gold-frame"
  | "sparkle-crest"
  | "botanical-leaf"
  | "islamic-arch"
  | "rose-wreath"
  | "crescent-lantern"
  | "gunungan-wayang"
  | "mandala-medallion"
  | "bismillah-crest"
  | "double-rings"
  | "heart-flourish"
  | "heart-locket"
  | "velvet-heart-seal"
  | "royal-monogram"
  | "butterfly-pair"
  | "wax-seal"
  | "ornate-border"
  | "olive-branch"
  | "starburst-halo"
  | "batik-kawung"
  | "batik-parang"
  | "mega-mendung"
  | "rumah-gadang"
  | "gapura-bali"
  | "ulos-gorga"
  | "tongkonan-toraja"
  | "tameng-dayak"
  | "siger-lampung"
  | "gigi-balang-betawi"
  | "pinisi-bugis"
  | "pinto-aceh"
  | "honai-papua";

export type ButtonAction = "next_page" | "maps" | "rsvp_scroll" | "calendar" | "whatsapp" | "none";

export type EntranceAnimation =
  | "none"
  | "fade-in"
  | "fade-up"
  | "fade-down"
  | "slide-left"
  | "slide-right"
  | "zoom-in"
  | "zoom-out"
  | "pop-bounce"
  | "flip-x"
  | "flip-y"
  | "blur-in";

export type LoopAnimation =
  | "none"
  | "float"
  | "sway"
  | "pulse"
  | "spin-slow"
  | "shimmer"
  | "heartbeat"
  | "swing";

export type AnimationEasing = "ease-out" | "spring" | "smooth";
export type LoopSpeed = "slow" | "normal" | "fast";

export type PageTransitionType = "fade" | "slide-up" | "slide-left" | "zoom-fade" | "curtain";

export type AmbientEffectType =
  | "none"
  | "petals"
  | "sparkles"
  | "snow"
  | "hearts"
  | "lanterns"
  | "butterflies";

export type TimelineItem = {
  time: string;
  title: string;
  desc?: string;
};

export type CanvasElement = {
  id: string;
  type: CanvasElementType;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  opacity: number;
  locked?: boolean;
  hidden?: boolean;

  // Motion & Animation
  entranceAnim?: EntranceAnimation;
  animDelay?: number; // ms (0 - 3000)
  animDuration?: number; // ms (200 - 2500)
  animEasing?: AnimationEasing;
  loopAnim?: LoopAnimation;
  loopSpeed?: LoopSpeed;

  // Text / Button props
  text?: string;
  subText?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  fontStyle?: "normal" | "italic";
  textTransform?: "none" | "uppercase";
  textAlign?: "left" | "center" | "right";
  lineHeight?: number;
  letterSpacing?: number;
  color?: string;
  textShadow?: string;

  // Box / Shape props
  fill?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: "solid" | "dashed" | "double";
  borderRadius?: number;
  shadow?: "none" | "soft" | "elevated";
  padding?: number;
  shapeVariant?: ShapeVariant;

  // Photo / Asset props
  photoBinding?: PhotoBinding;
  imageUrl?: string;
  photoMask?: PhotoMask;
  blendMode?: "normal" | "multiply" | "screen";
  imageFilter?: string;

  // Ornament props
  ornamentVariant?: OrnamentVariant;
  accentColor?: string;

  // Button / Widget props
  buttonAction?: ButtonAction;
  widgetBg?: string;
  widgetInk?: string;
  widgetAccent?: string;
  timelineItems?: TimelineItem[];
  galleryLayout?: "grid-2" | "grid-3" | "polaroid";
  familyMode?: "orang_berbahagia" | "turut_mengundang";
};

export type CanvasPage = {
  id: string;
  name: string;
  background: string;
  backgroundImage?: string;
  pattern?: "none" | "dots" | "grid" | "linen";
  transition?: PageTransitionType;
  ambientEffect?: AmbientEffectType;
  elements: CanvasElement[];
};

export type ScrollBehaviorMode = "smooth" | "butter" | "instant";
export type ScrollSnapMode = "none" | "proximity" | "mandatory";
export type AutoScrollSpeed = "slow" | "normal" | "fast";

export type ScrollSettings = {
  behavior: ScrollBehaviorMode;
  snapMode: ScrollSnapMode;
  coverGate: boolean;
  showBottomNav: boolean;
  showScrollCue: boolean;
  autoScroll: boolean;
  autoScrollSpeed: AutoScrollSpeed;
};

export const DEFAULT_SCROLL_SETTINGS: ScrollSettings = {
  behavior: "smooth",
  snapMode: "proximity",
  coverGate: true,
  showBottomNav: true,
  showScrollCue: true,
  autoScroll: false,
  autoScrollSpeed: "slow",
};

export type CustomThemeDesign = {
  version: 1;
  width: number;
  height: number;
  palette: {
    bg: string;
    ink: string;
    accent: string;
  };
  scrollSettings?: ScrollSettings;
  pages: CanvasPage[];
};

export type CustomThemeRecord = {
  id: number;
  slug: string;
  name: string;
  category: CategoryId;
  tags: string;
  price_label: string;
  summary: string | null;
  status: "draft" | "published";
  bg: string;
  ink: string;
  accent: string;
  design_json: CustomThemeDesign;
  source: "builtin" | "custom";
  manifest_key: string | null;
  has_live_demo: boolean;
  customized: boolean;
  created_at: string;
  updated_at: string;
};

export type ThemeTemplateRecord = {
  id: number;
  key: string;
  name: string;
  category: CategoryId;
  description: string;
  bg: string;
  ink: string;
  accent: string;
  design_json: CustomThemeDesign;
  is_builtin: boolean;
  created_at: string;
  updated_at: string;
};

export type ThemeMediaRecord = {
  id: string;
  tema_id: number | null;
  filename: string;
  content_type: string;
  size: number;
  url: string;
  created_at: string;
};

export type ThemeRevisionRecord = {
  id: number;
  tema_id: number;
  label: string;
  page_count: number;
  element_count: number;
  created_at: string;
};

export const ENTRANCE_ANIMATIONS: Array<{ value: EntranceAnimation; label: string }> = [
  { value: "none", label: "Tanpa Animasi Masuk" },
  { value: "fade-in", label: "Fade In Halus" },
  { value: "fade-up", label: "Muncul dari Bawah" },
  { value: "fade-down", label: "Muncul dari Atas" },
  { value: "slide-left", label: "Geser dari Kiri" },
  { value: "slide-right", label: "Geser dari Kanan" },
  { value: "zoom-in", label: "Zoom Masuk" },
  { value: "zoom-out", label: "Zoom Keluar" },
  { value: "pop-bounce", label: "Pop Memantul (Spring)" },
  { value: "flip-x", label: "Flip 3D Horizontal" },
  { value: "flip-y", label: "Flip 3D Vertikal" },
  { value: "blur-in", label: "Sinematik Fokus Blur" },
];

export const LOOP_ANIMATIONS: Array<{ value: LoopAnimation; label: string }> = [
  { value: "none", label: "Diam (Tanpa Loop)" },
  { value: "float", label: "Melayang Lembut (Float)" },
  { value: "sway", label: "Bergoyang Angin (Sway)" },
  { value: "pulse", label: "Denyut Halus (Pulse)" },
  { value: "spin-slow", label: "Putar 360° Lambat" },
  { value: "shimmer", label: "Kilau Cahaya (Shimmer)" },
  { value: "heartbeat", label: "Detak Jantung (Heartbeat)" },
  { value: "swing", label: "Ayunan Lentera (Swing)" },
];

export const PAGE_TRANSITIONS: Array<{ value: PageTransitionType; label: string }> = [
  { value: "fade", label: "Crossfade Lembut" },
  { value: "slide-up", label: "Geser Naik" },
  { value: "slide-left", label: "Geser Samping" },
  { value: "zoom-fade", label: "Zoom & Fade" },
  { value: "curtain", label: "Buka Tirai Editorial" },
];

export const AMBIENT_EFFECTS: Array<{ value: AmbientEffectType; label: string; icon: string }> = [
  { value: "none", label: "Tanpa Efek", icon: "○" },
  { value: "petals", label: "Kelopak Bunga", icon: "❀" },
  { value: "sparkles", label: "Kilau Emas", icon: "✦" },
  { value: "snow", label: "Debu Cahaya", icon: "❄" },
  { value: "hearts", label: "Hati Melayang", icon: "♥" },
  { value: "lanterns", label: "Lampion Hangat", icon: "◈" },
  { value: "butterflies", label: "Kupu-Kupu", icon: "🦋" },
];

export const ORNAMENT_CATALOG: Array<{
  variant: OrnamentVariant;
  label: string;
  group: "adat" | "floral" | "islami" | "bingkai" | "romantis";
  w: number;
  h: number;
}> = [
  // Suku & Adat Nusantara (14 ornamen)
  { variant: "gunungan-wayang", label: "Gunungan (Jawa)", group: "adat", w: 130, h: 170 },
  { variant: "batik-kawung", label: "Batik Kawung (Jawa)", group: "adat", w: 150, h: 150 },
  { variant: "batik-parang", label: "Batik Parang (Jawa)", group: "adat", w: 220, h: 48 },
  { variant: "mega-mendung", label: "Mega Mendung (Cirebon)", group: "adat", w: 200, h: 86 },
  { variant: "siger-lampung", label: "Mahkota Siger (Sunda/Lampung)", group: "adat", w: 170, h: 96 },
  { variant: "rumah-gadang", label: "Rumah Gadang (Minang)", group: "adat", w: 200, h: 120 },
  { variant: "gapura-bali", label: "Candi Bentar (Bali)", group: "adat", w: 180, h: 150 },
  { variant: "ulos-gorga", label: "Gorga & Ulos (Batak)", group: "adat", w: 210, h: 64 },
  { variant: "tongkonan-toraja", label: "Tongkonan (Toraja)", group: "adat", w: 190, h: 136 },
  { variant: "tameng-dayak", label: "Ukiran Dayak (Kalimantan)", group: "adat", w: 124, h: 174 },
  { variant: "gigi-balang-betawi", label: "Gigi Balang (Betawi)", group: "adat", w: 240, h: 52 },
  { variant: "pinisi-bugis", label: "Perahu Pinisi (Bugis)", group: "adat", w: 190, h: 136 },
  { variant: "pinto-aceh", label: "Pinto Aceh (Aceh)", group: "adat", w: 140, h: 156 },
  { variant: "honai-papua", label: "Honai & Tifa (Papua)", group: "adat", w: 164, h: 130 },

  // Floral
  { variant: "floral-corner", label: "Sudut Floral", group: "floral", w: 110, h: 110 },
  { variant: "floral-divider", label: "Pembatas Floral", group: "floral", w: 180, h: 32 },
  { variant: "botanical-leaf", label: "Daun Botani", group: "floral", w: 110, h: 110 },
  { variant: "rose-wreath", label: "Wreath Mawar", group: "floral", w: 190, h: 190 },
  { variant: "olive-branch", label: "Ranting Zaitun", group: "floral", w: 180, h: 48 },

  // Islami
  { variant: "islamic-arch", label: "Kubah Islami", group: "islami", w: 230, h: 280 },
  { variant: "crescent-lantern", label: "Lentera & Sabit", group: "islami", w: 92, h: 132 },
  { variant: "bismillah-crest", label: "Kaligrafi Arab", group: "islami", w: 200, h: 52 },
  { variant: "mandala-medallion", label: "Medali Mandala", group: "islami", w: 130, h: 130 },

  // Bingkai
  { variant: "gold-frame", label: "Sudut Emas", group: "bingkai", w: 110, h: 110 },
  { variant: "ornate-border", label: "Bingkai Penuh", group: "bingkai", w: 354, h: 650 },
  { variant: "wax-seal", label: "Stempel Lilin", group: "bingkai", w: 72, h: 72 },
  { variant: "sparkle-crest", label: "Kilau Bintang", group: "bingkai", w: 80, h: 80 },
  { variant: "starburst-halo", label: "Halo Cahaya", group: "bingkai", w: 160, h: 160 },

  // Romantis
  { variant: "double-rings", label: "Cincin Kembar", group: "romantis", w: 100, h: 76 },
  { variant: "heart-flourish", label: "Sulur Hati", group: "romantis", w: 160, h: 48 },
  { variant: "heart-locket", label: "Liontin Hati Ganda", group: "romantis", w: 260, h: 86 },
  { variant: "velvet-heart-seal", label: "Segel Hati Velvet", group: "romantis", w: 88, h: 88 },
  { variant: "royal-monogram", label: "Karangan Monogram", group: "bingkai", w: 108, h: 108 },
  { variant: "butterfly-pair", label: "Kupu-Kupu", group: "romantis", w: 108, h: 84 },
];

export const FONT_OPTIONS = [
  { label: "Playfair Display (Serif Elegan)", value: '"Playfair Display", Georgia, serif' },
  { label: "Cormorant Garamond (Editorial)", value: '"Cormorant Garamond", Georgia, serif' },
  { label: "Pinyon Script (Kaligrafi)", value: '"Pinyon Script", cursive' },
  { label: "Inter (Modern Sans)", value: "Inter, -apple-system, sans-serif" },
  { label: "Georgia (Klasik)", value: "Georgia, serif" },
  { label: "Monospace (Kode / Tanggal)", value: "ui-monospace, SFMono-Regular, monospace" },
];

export const DYNAMIC_TOKENS = [
  { token: "{{nama_anak}}", label: "Nama Anak / Mempelai" },
  { token: "{{tamu}}", label: "Nama Tamu" },
  { token: "{{judul_sampul}}", label: "Judul Sampul" },
  { token: "{{label_acara}}", label: "Label Acara" },
  { token: "{{tanggal_sampul}}", label: "Tanggal Singkat" },
  { token: "{{hari_acara}}", label: "Hari Acara" },
  { token: "{{tanggal_acara}}", label: "Tanggal Lengkap" },
  { token: "{{jam_acara}}", label: "Jam Acara" },
  { token: "{{lokasi}}", label: "Lokasi Acara" },
  { token: "{{nama_orang_tua}}", label: "Nama Orang Tua" },
  { token: "{{ayat}}", label: "Ayat / Doa" },
  { token: "{{footer_text}}", label: "Teks Penutup" },
  { token: "{{musik_judul}}", label: "Judul Musik Aktif" },
];

export const BACKGROUND_PRESETS = [
  { name: "Warm Ivory", value: "#f7f4ec" },
  { name: "Midnight Navy", value: "linear-gradient(160deg, #131b2e 0%, #1d2945 100%)" },
  { name: "Rose Blush", value: "linear-gradient(160deg, #fdf6f7 0%, #f5e5e8 100%)" },
  { name: "Sage Mist", value: "linear-gradient(160deg, #f1f7f3 0%, #dfeee6 100%)" },
  { name: "Champagne Silk", value: "linear-gradient(160deg, #fbf7ee 0%, #efe3cc 100%)" },
  { name: "Lavender Dream", value: "linear-gradient(160deg, #f3f1fb 0%, #e1ddf4 100%)" },
  { name: "Emerald Velvet", value: "linear-gradient(160deg, #102a22 0%, #1d473a 100%)" },
  { name: "Obsidian Gold", value: "linear-gradient(160deg, #141312 0%, #2a241d 100%)" },
];

export type StarterTemplateKey =
  | "blank"
  | "royal-ivory"
  | "adat-nusantara"
  | "midnight-gold"
  | "sage-botanical"
  | "rose-romantic";

export type StarterTemplateMeta = {
  key: StarterTemplateKey;
  name: string;
  desc: string;
  bg: string;
  ink: string;
  accent: string;
  category: CategoryId;
};

export const STARTER_TEMPLATES: StarterTemplateMeta[] = [
  {
    key: "royal-ivory",
    name: "Royal Ivory Editorial",
    desc: "Krem hangat elegan dengan bingkai lengkung, animasi kelopak bunga & aksen dusty rose.",
    bg: "#f7f4ec",
    ink: "#131b2e",
    accent: "#a44b5c",
    category: "pernikahan",
  },
  {
    key: "adat-nusantara",
    name: "Adat Nusantara Keraton",
    desc: "Nuansa coklat sogan & emas keraton dengan ornamen Gunungan Wayang & kilau emas hangat.",
    bg: "#231914",
    ink: "#f8ecd7",
    accent: "#d4a853",
    category: "pernikahan",
  },
  {
    key: "midnight-gold",
    name: "Midnight Gold Luxury",
    desc: "Nuansa malam biru tua mewah dengan kilau emas sampanye & bingkai ornamen.",
    bg: "#131b2e",
    ink: "#f7f4ec",
    accent: "#d4af6a",
    category: "syukuran",
  },
  {
    key: "sage-botanical",
    name: "Sage Botanical Garden",
    desc: "Hijau sage lembut bernuansa alami dengan ranting daun bergoyang & kartu bersih.",
    bg: "#f1f7f3",
    ink: "#173c2e",
    accent: "#3d7a5f",
    category: "aqiqah",
  },
  {
    key: "rose-romantic",
    name: "Dusty Rose Romantic",
    desc: "Blush pink lembut dengan aksen mawar, efek kelopak jatuh & bingkai foto melingkar.",
    bg: "#fdf6f7",
    ink: "#3f1d28",
    accent: "#a44b5c",
    category: "pernikahan",
  },
  {
    key: "blank",
    name: "Kanvas Kosong",
    desc: "Mulai dari halaman kosong dan susun sendiri elemen & animasi sesuai imajinasi Anda.",
    bg: "#ffffff",
    ink: "#131b2e",
    accent: "#a44b5c",
    category: "pernikahan",
  },
];

export function createStarterDesign(key: StarterTemplateKey = "royal-ivory"): CustomThemeDesign {
  if (key === "blank") {
    return {
      version: 1,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      palette: { bg: "#ffffff", ink: "#131b2e", accent: "#a44b5c" },
      pages: [
        {
          id: "page-1",
          name: "Sampul",
          background: "#ffffff",
          pattern: "none",
          transition: "fade",
          ambientEffect: "none",
          elements: [
            {
              id: "el-1",
              type: "text",
              name: "Judul Sampul",
              x: 45,
              y: 90,
              w: 300,
              h: 34,
              rotation: 0,
              opacity: 1,
              entranceAnim: "fade-down",
              animDelay: 80,
              animDuration: 650,
              text: "{{judul_sampul}}",
              fontFamily: "Inter, -apple-system, sans-serif",
              fontSize: 12,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: 3,
              textAlign: "center",
              color: "#a44b5c",
            },
            {
              id: "el-2",
              type: "text",
              name: "Nama Utama",
              x: 25,
              y: 138,
              w: 340,
              h: 72,
              rotation: 0,
              opacity: 1,
              entranceAnim: "blur-in",
              animDelay: 220,
              animDuration: 850,
              text: "{{nama_anak}}",
              fontFamily: '"Pinyon Script", cursive',
              fontSize: 42,
              fontWeight: 400,
              textAlign: "center",
              lineHeight: 1.15,
              color: "#131b2e",
            },
            {
              id: "el-3",
              type: "button",
              name: "Tombol Buka",
              x: 95,
              y: 560,
              w: 200,
              h: 46,
              rotation: 0,
              opacity: 1,
              entranceAnim: "pop-bounce",
              animDelay: 420,
              animDuration: 700,
              loopAnim: "pulse",
              text: "Buka Undangan",
              fontFamily: "Inter, -apple-system, sans-serif",
              fontSize: 13,
              fontWeight: 600,
              color: "#f7f4ec",
              fill: "#131b2e",
              borderRadius: 999,
              buttonAction: "next_page",
            },
          ],
        },
      ],
    };
  }

  const presetMap: Record<
    Exclude<StarterTemplateKey, "blank">,
    {
      bg: string;
      pageBg: string;
      cardBg: string;
      ink: string;
      muted: string;
      accent: string;
      btnBg: string;
      btnInk: string;
      mask: PhotoMask;
      ornament: OrnamentVariant;
      ambient: AmbientEffectType;
    }
  > = {
    "royal-ivory": {
      bg: "#f7f4ec",
      pageBg: "linear-gradient(170deg, #faf8f2 0%, #f1eadb 100%)",
      cardBg: "#ffffff",
      ink: "#131b2e",
      muted: "#586074",
      accent: "#a44b5c",
      btnBg: "#131b2e",
      btnInk: "#f7f4ec",
      mask: "arch",
      ornament: "floral-corner",
      ambient: "petals",
    },
    "adat-nusantara": {
      bg: "#231914",
      pageBg: "linear-gradient(168deg, #2b1e17 0%, #19110d 100%)",
      cardBg: "rgba(248, 236, 215, 0.08)",
      ink: "#f8ecd7",
      muted: "#d8c3a5",
      accent: "#d4a853",
      btnBg: "#d4a853",
      btnInk: "#1d140f",
      mask: "arch",
      ornament: "gunungan-wayang",
      ambient: "sparkles",
    },
    "midnight-gold": {
      bg: "#131b2e",
      pageBg: "linear-gradient(165deg, #131b2e 0%, #1d2a47 100%)",
      cardBg: "rgba(255, 255, 255, 0.08)",
      ink: "#f7f4ec",
      muted: "#c6cedf",
      accent: "#d4af6a",
      btnBg: "#d4af6a",
      btnInk: "#131b2e",
      mask: "arch",
      ornament: "gold-frame",
      ambient: "sparkles",
    },
    "sage-botanical": {
      bg: "#f1f7f3",
      pageBg: "linear-gradient(165deg, #f4f9f6 0%, #e2efe7 100%)",
      cardBg: "#ffffff",
      ink: "#173c2e",
      muted: "#4b6b5d",
      accent: "#3d7a5f",
      btnBg: "#1f6347",
      btnInk: "#f7f4ec",
      mask: "circle",
      ornament: "botanical-leaf",
      ambient: "butterflies",
    },
    "rose-romantic": {
      bg: "#fdf6f7",
      pageBg: "linear-gradient(165deg, #fff8f9 0%, #f6e4e8 100%)",
      cardBg: "#ffffff",
      ink: "#3f1d28",
      muted: "#7c5260",
      accent: "#a44b5c",
      btnBg: "#a44b5c",
      btnInk: "#ffffff",
      mask: "circle",
      ornament: "floral-corner",
      ambient: "petals",
    },
  };

  const p = presetMap[key];

  return {
    version: 1,
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    palette: { bg: p.bg, ink: p.ink, accent: p.accent },
    pages: [
      {
        id: "page-cover",
        name: "1. Sampul",
        background: p.pageBg,
        pattern: "none",
        transition: "curtain",
        ambientEffect: p.ambient,
        elements: [
          {
            id: "cov-orn-tl",
            type: "ornament",
            name: "Ornamen Atas",
            x: 15,
            y: 14,
            w: 110,
            h: 110,
            rotation: 0,
            opacity: 0.72,
            entranceAnim: "fade-in",
            animDelay: 0,
            animDuration: 900,
            loopAnim: "sway",
            loopSpeed: "slow",
            ornamentVariant: p.ornament,
            accentColor: p.accent,
          },
          {
            id: "cov-orn-br",
            type: "ornament",
            name: "Ornamen Bawah",
            x: 265,
            y: 566,
            w: 110,
            h: 110,
            rotation: 180,
            opacity: 0.72,
            entranceAnim: "fade-in",
            animDelay: 120,
            animDuration: 900,
            loopAnim: "sway",
            loopSpeed: "slow",
            ornamentVariant: p.ornament,
            accentColor: p.accent,
          },
          {
            id: "cov-eyebrow",
            type: "text",
            name: "Judul Sampul",
            x: 45,
            y: 58,
            w: 300,
            h: 26,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-down",
            animDelay: 100,
            animDuration: 650,
            text: "{{judul_sampul}}",
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: 11,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 3.2,
            textAlign: "center",
            color: p.accent,
          },
          {
            id: "cov-photo",
            type: "photo",
            name: "Foto Sampul",
            x: 105,
            y: 102,
            w: 180,
            h: 224,
            rotation: 0,
            opacity: 1,
            entranceAnim: "zoom-in",
            animDelay: 220,
            animDuration: 850,
            photoBinding: "cover",
            photoMask: p.mask,
            borderColor: p.accent,
            borderWidth: 3,
            shadow: "elevated",
          },
          {
            id: "cov-label",
            type: "text",
            name: "Label Acara",
            x: 45,
            y: 344,
            w: 300,
            h: 24,
            rotation: 0,
            opacity: 0.9,
            entranceAnim: "fade-up",
            animDelay: 360,
            animDuration: 650,
            text: "{{label_acara}}",
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 15,
            fontWeight: 500,
            fontStyle: "italic",
            textAlign: "center",
            color: p.muted,
          },
          {
            id: "cov-name",
            type: "text",
            name: "Nama Mempelai / Anak",
            x: 20,
            y: 372,
            w: 350,
            h: 78,
            rotation: 0,
            opacity: 1,
            entranceAnim: "blur-in",
            animDelay: 460,
            animDuration: 900,
            text: "{{nama_anak}}",
            fontFamily: '"Pinyon Script", cursive',
            fontSize: 42,
            fontWeight: 400,
            lineHeight: 1.12,
            textAlign: "center",
            color: p.ink,
          },
          {
            id: "cov-date",
            type: "text",
            name: "Tanggal Sampul",
            x: 55,
            y: 452,
            w: 280,
            h: 26,
            rotation: 0,
            opacity: 0.95,
            entranceAnim: "fade-up",
            animDelay: 560,
            animDuration: 650,
            text: "{{tanggal_sampul}}",
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: 1.8,
            textAlign: "center",
            color: p.accent,
          },
          {
            id: "cov-guest-box",
            type: "shape",
            name: "Kartu Tamu",
            x: 52,
            y: 492,
            w: 286,
            h: 78,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-up",
            animDelay: 640,
            animDuration: 700,
            shapeVariant: "rounded",
            fill: p.cardBg,
            borderColor: p.accent,
            borderWidth: 1,
            borderRadius: 16,
            shadow: "soft",
          },
          {
            id: "cov-guest-label",
            type: "text",
            name: "Kepada Yth",
            x: 68,
            y: 504,
            w: 254,
            h: 18,
            rotation: 0,
            opacity: 0.8,
            entranceAnim: "fade-in",
            animDelay: 700,
            animDuration: 600,
            text: "Kepada Yth. Bapak/Ibu/Saudara/i",
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: 10.5,
            fontWeight: 500,
            textAlign: "center",
            color: p.muted,
          },
          {
            id: "cov-guest-name",
            type: "text",
            name: "Nama Tamu",
            x: 68,
            y: 526,
            w: 254,
            h: 32,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-up",
            animDelay: 760,
            animDuration: 650,
            text: "{{tamu}}",
            fontFamily: '"Playfair Display", Georgia, serif',
            fontSize: 17,
            fontWeight: 600,
            textAlign: "center",
            color: p.ink,
          },
          {
            id: "cov-btn",
            type: "button",
            name: "Tombol Buka Undangan",
            x: 92,
            y: 592,
            w: 206,
            h: 44,
            rotation: 0,
            opacity: 1,
            entranceAnim: "pop-bounce",
            animDelay: 860,
            animDuration: 750,
            loopAnim: "pulse",
            loopSpeed: "normal",
            text: "Buka Undangan",
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: 12.5,
            fontWeight: 600,
            letterSpacing: 0.8,
            color: p.btnInk,
            fill: p.btnBg,
            borderRadius: 999,
            shadow: "soft",
            buttonAction: "next_page",
          },
        ],
      },
      {
        id: "page-acara",
        name: "2. Detail Acara",
        background: p.pageBg,
        pattern: "none",
        transition: "slide-up",
        ambientEffect: p.ambient,
        elements: [
          {
            id: "ac-eyebrow",
            type: "text",
            name: "Label Waktu",
            x: 45,
            y: 44,
            w: 300,
            h: 22,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-down",
            animDelay: 80,
            animDuration: 600,
            text: "RANGKAIAN ACARA",
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: 10.5,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 3,
            textAlign: "center",
            color: p.accent,
          },
          {
            id: "ac-title",
            type: "text",
            name: "Judul Acara",
            x: 30,
            y: 72,
            w: 330,
            h: 44,
            rotation: 0,
            opacity: 1,
            entranceAnim: "blur-in",
            animDelay: 180,
            animDuration: 750,
            text: "Waktu & Lokasi",
            fontFamily: '"Playfair Display", Georgia, serif',
            fontSize: 28,
            fontWeight: 600,
            textAlign: "center",
            color: p.ink,
          },
          {
            id: "ac-divider",
            type: "ornament",
            name: "Pembatas Floral",
            x: 115,
            y: 116,
            w: 160,
            h: 28,
            rotation: 0,
            opacity: 0.85,
            entranceAnim: "zoom-in",
            animDelay: 260,
            animDuration: 650,
            ornamentVariant: "floral-divider",
            accentColor: p.accent,
          },
          {
            id: "ac-countdown",
            type: "countdown",
            name: "Hitung Mundur",
            x: 28,
            y: 160,
            w: 334,
            h: 82,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-up",
            animDelay: 340,
            animDuration: 750,
            widgetBg: p.cardBg,
            widgetInk: p.ink,
            widgetAccent: p.accent,
            borderRadius: 16,
          },
          {
            id: "ac-card",
            type: "shape",
            name: "Kartu Jadwal",
            x: 28,
            y: 262,
            w: 334,
            h: 264,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-up",
            animDelay: 460,
            animDuration: 750,
            shapeVariant: "rounded",
            fill: p.cardBg,
            borderColor: p.accent,
            borderWidth: 1,
            borderRadius: 20,
            shadow: "soft",
          },
          {
            id: "ac-day",
            type: "text",
            name: "Hari & Tanggal",
            x: 46,
            y: 288,
            w: 298,
            h: 52,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-in",
            animDelay: 560,
            animDuration: 650,
            text: "{{hari_acara}}\n{{tanggal_acara}}",
            fontFamily: '"Playfair Display", Georgia, serif',
            fontSize: 18,
            fontWeight: 600,
            lineHeight: 1.35,
            textAlign: "center",
            color: p.ink,
          },
          {
            id: "ac-time",
            type: "text",
            name: "Jam Acara",
            x: 46,
            y: 350,
            w: 298,
            h: 28,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-in",
            animDelay: 620,
            animDuration: 650,
            text: "Pukul {{jam_acara}}",
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: 13,
            fontWeight: 600,
            textAlign: "center",
            color: p.accent,
          },
          {
            id: "ac-line",
            type: "shape",
            name: "Garis Pemisah",
            x: 115,
            y: 392,
            w: 160,
            h: 2,
            rotation: 0,
            opacity: 0.4,
            shapeVariant: "line",
            fill: p.accent,
          },
          {
            id: "ac-loc",
            type: "text",
            name: "Alamat Lokasi",
            x: 46,
            y: 410,
            w: 298,
            h: 96,
            rotation: 0,
            opacity: 0.92,
            entranceAnim: "fade-in",
            animDelay: 680,
            animDuration: 650,
            text: "{{lokasi}}",
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: 12.5,
            fontWeight: 400,
            lineHeight: 1.55,
            textAlign: "center",
            color: p.muted,
          },
          {
            id: "ac-maps",
            type: "button",
            name: "Tombol Google Maps",
            x: 88,
            y: 554,
            w: 214,
            h: 44,
            rotation: 0,
            opacity: 1,
            entranceAnim: "pop-bounce",
            animDelay: 760,
            animDuration: 700,
            text: "Buka Google Maps",
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: 12.5,
            fontWeight: 600,
            color: p.btnInk,
            fill: p.btnBg,
            borderRadius: 999,
            shadow: "soft",
            buttonAction: "maps",
          },
        ],
      },
      {
        id: "page-doa",
        name: "3. Keluarga & Doa",
        background: p.pageBg,
        pattern: "none",
        transition: "zoom-fade",
        ambientEffect: p.ambient,
        elements: [
          {
            id: "doa-eyebrow",
            type: "text",
            name: "Label Doa",
            x: 45,
            y: 44,
            w: 300,
            h: 22,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-down",
            animDelay: 80,
            animDuration: 600,
            text: "DOA & KELUARGA",
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: 10.5,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 3,
            textAlign: "center",
            color: p.accent,
          },
          {
            id: "doa-photo",
            type: "photo",
            name: "Foto Acara",
            x: 115,
            y: 84,
            w: 160,
            h: 160,
            rotation: 0,
            opacity: 1,
            entranceAnim: "zoom-in",
            animDelay: 180,
            animDuration: 800,
            photoBinding: "acara",
            photoMask: "circle",
            borderColor: p.accent,
            borderWidth: 3,
            shadow: "soft",
          },
          {
            id: "doa-parents",
            type: "text",
            name: "Nama Orang Tua",
            x: 30,
            y: 262,
            w: 330,
            h: 48,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-up",
            animDelay: 320,
            animDuration: 700,
            text: "{{nama_orang_tua}}",
            fontFamily: '"Playfair Display", Georgia, serif',
            fontSize: 21,
            fontWeight: 600,
            textAlign: "center",
            color: p.ink,
          },
          {
            id: "doa-quote",
            type: "quote-card",
            name: "Kartu Doa & Ayat",
            x: 28,
            y: 328,
            w: 334,
            h: 196,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-up",
            animDelay: 460,
            animDuration: 750,
            text: "{{ayat}}",
            subText: "Do'a & Harapan",
            widgetBg: p.cardBg,
            widgetInk: p.ink,
            widgetAccent: p.accent,
            borderRadius: 18,
          },
          {
            id: "doa-footer",
            type: "text",
            name: "Penutup",
            x: 34,
            y: 556,
            w: 322,
            h: 64,
            rotation: 0,
            opacity: 0.9,
            entranceAnim: "fade-in",
            animDelay: 620,
            animDuration: 700,
            text: "{{footer_text}}",
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: 12.5,
            fontWeight: 500,
            lineHeight: 1.5,
            textAlign: "center",
            color: p.muted,
          },
        ],
      },
      {
        id: "page-rsvp",
        name: "4. Amplop & RSVP",
        background: p.pageBg,
        pattern: "none",
        transition: "slide-left",
        ambientEffect: p.ambient,
        elements: [
          {
            id: "rsvp-eyebrow",
            type: "text",
            name: "Label Hadiah",
            x: 45,
            y: 36,
            w: 300,
            h: 22,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-down",
            animDelay: 80,
            animDuration: 600,
            text: "TANDA KASIH & UCAPAN",
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: 10.5,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 2.8,
            textAlign: "center",
            color: p.accent,
          },
          {
            id: "rsvp-rekening",
            type: "rekening",
            name: "Amplop Digital",
            x: 24,
            y: 72,
            w: 342,
            h: 196,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-up",
            animDelay: 180,
            animDuration: 700,
            widgetBg: p.cardBg,
            widgetInk: p.ink,
            widgetAccent: p.accent,
            borderRadius: 16,
          },
          {
            id: "rsvp-widget",
            type: "rsvp",
            name: "Konfirmasi & Ucapan",
            x: 24,
            y: 284,
            w: 342,
            h: 360,
            rotation: 0,
            opacity: 1,
            entranceAnim: "fade-up",
            animDelay: 340,
            animDuration: 750,
            widgetBg: p.cardBg,
            widgetInk: p.ink,
            widgetAccent: p.accent,
            borderRadius: 16,
          },
        ],
      },
    ],
  };
}
