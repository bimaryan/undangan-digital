export type CategoryId =
  | "pernikahan"
  | "khitanan"
  | "ulangtahun"
  | "syukuran"
  | "reuni"
  | "event";

export type CategoryMeta = {
  id: CategoryId;
  no: string;
  label: string;
  desc: string;
  color: string;
  sampleData: InvitationData;
};

export type AccountItem = {
  id?: string;
  type: "bank" | "wallet";
  label: string;
  no: string;
  name: string;
};

export type HostPerson = {
  nama: string;
  keterangan: string;
};

export type EventLineupItem = {
  nama: string;
  peran: string;
  sesi?: string;
};

export type InvitationDataJson = {
  kategori?: CategoryId;
  tema_id?: string;
  fitur?: string[];
  layout_id?: string;
  judul_sampul?: string;
  tanggal_sampul?: string;
  label_acara?: string;
  tempat_singkat?: string;
  hari_acara?: string;
  tanggal_acara?: string;
  jam_acara?: string;
  sekeluarga?: string;
  alamat_keluarga?: string;
  footer_text?: string;
  musik_url?: string;
  musik_judul?: string;
  musik_start?: string;
  musik_end?: string;
  musik_disabled?: boolean;
  gallery?: Array<{ url?: string; caption?: string }>;
  foto_mempelai_pria?: string;
  foto_mempelai_wanita?: string;
  akad_jam?: string;
  akad_lokasi?: string;
  resepsi_jam?: string;
  resepsi_lokasi?: string;
  timeline?: Array<{ time: string; title: string; desc: string }>;
  dresscode_note?: string;
  dresscode_colors?: string[];
  catatan_syukuran?: string;
  kata_pembuka?: string;
  event_access?: string;
  event_cta_label?: string;
  event_cta_url?: string;
  event_contact_name?: string;
  event_contact_wa?: string;
  event_lineup?: EventLineupItem[];
  [key: string]: unknown;
};

export type InvitationData = {
  id?: number;
  slug?: string;
  status?: "active" | "archived";
  archived_at?: string | null;
  kategori?: CategoryId;
  tema_id?: string;
  nama_anak?: string;
  nama_orang_tua?: string;
  tanggal?: string | Date;
  jam?: string;
  lokasi?: string;
  foto_cover?: string;
  foto_acara?: string;
  maps_url?: string;
  hiburan?: string;
  turut_mengundang?: string[];
  orang_berbahagia?: HostPerson[];
  rekening?: AccountItem[];
  ayat?: string;
  data_json?: InvitationDataJson;
};

export type ThemeProps = {
  data?: InvitationData | null;
  guest?: string;
  previewMode?: boolean;
  previewSection?: 1 | 2 | 3;
  onPreviewSectionChange?: (section: 1 | 2 | 3) => void;
};

export type ThemeManifest = {
  id: string;
  name: string;
  category: CategoryId;
  tags: string;
  priceLabel: string;
  bg: string;
  ink: string;
  accent: string;
  shape: string;
  radius: string;
  hasLiveDemo?: boolean;
  isCustomRequest?: boolean;
  coverImage?: string;
  summary: string;
};
