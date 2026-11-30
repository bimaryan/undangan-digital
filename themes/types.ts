export type CategoryId =
  | "pernikahan"
  | "khitanan"
  | "aqiqah"
  | "ulangtahun"
  | "syukuran"
  | "reuni";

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

export type InvitationDataJson = {
  kategori?: CategoryId;
  tema_id?: string;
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
  coverImage?: string;
  summary: string;
};
