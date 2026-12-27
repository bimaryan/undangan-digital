export type Rekening = {
  type: "bank" | "wallet";
  label: string;
  no: string;
  name: string;
};

export type Orang = {
  nama: string;
  keterangan: string;
};

export type UploadedImageItem = {
  id: string;
  filename: string;
  content_type: string;
  size: number;
};

export type InvitationSummary = {
  id: number;
  slug: string;
  kategori?: string;
  tema_id?: string;
  nama_anak: string;
  nama_orang_tua: string;
  tanggal?: string;
  status?: "active" | "archived";
  archived_at?: string | null;
  total_tamu?: number;
  total_rsvp?: number;
};

export type GalleryItem = {
  url: string;
  caption?: string;
};

export type TimelineItem = {
  time: string;
  title: string;
  desc: string;
};

export type EventLineupItem = {
  nama: string;
  peran: string;
  sesi?: string;
};

export type AdminUndangan = {
  id: number;
  slug: string;
  status?: "active" | "archived";
  archived_at?: string | null;
  kategori?: string;
  tema_id?: string;
  fitur?: string[];
  layout_id?: string;
  gallery?: GalleryItem[];
  foto_mempelai_pria?: string;
  foto_mempelai_wanita?: string;
  akad_jam?: string;
  akad_lokasi?: string;
  resepsi_jam?: string;
  resepsi_lokasi?: string;
  timeline?: TimelineItem[];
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
  nama_anak: string;
  nama_orang_tua: string;
  tanggal: string;
  jam: string;
  lokasi: string;
  foto_cover: string;
  foto_acara: string;
  maps_url: string;
  hiburan: string;
  turut_mengundang: string[];
  orang_berbahagia: Orang[];
  rekening: Rekening[];
  ayat: string;
  akses_token?: string;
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
};

export const NAV_SECTIONS = [
  { id: "identitas", num: "01", label: "Sampul & Akses" },
  { id: "media", num: "02", label: "Foto Undangan" },
  { id: "acara", num: "03", label: "Jadwal & Lokasi" },
  { id: "keluarga", num: "04", label: "Keluarga & Doa" },
  { id: "amplop", num: "05", label: "Amplop Digital" },
  { id: "musik", num: "06", label: "Musik Latar" },
  { id: "status", num: "07", label: "Arsip & Hapus" },
] as const;

export type FeedbackMessage = {
  text: string;
  tipe: "success" | "error";
};
