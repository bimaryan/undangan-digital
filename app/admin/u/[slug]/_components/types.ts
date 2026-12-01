export type KelolaUndangan = {
  id: number;
  slug: string;
  nama_anak: string;
  nama_orang_tua: string;
  tanggal: string;
  jam: string;
  lokasi: string;
  akses_token?: string;
  orang_berbahagia?: Array<{ nama: string; keterangan?: string }> | string;
  data_json?: {
    label_acara?: string;
    tanggal_acara?: string;
    jam_acara?: string;
    sekeluarga?: string;
    alamat_keluarga?: string;
  };
};

export type TamuItem = {
  id: number;
  nama: string;
  short_code?: string | null;
  hadir?: boolean | null;
  ucapan?: string | null;
  rsvp_at?: string | null;
  created_at?: string;
};

export type RsvpItem = {
  id: number;
  nama: string;
  hadir: boolean;
  ucapan: string;
  created_at: string;
};

export type GuestFilter =
  | "all"
  | "hadir"
  | "berhalangan"
  | "unconfirmed"
  | "sent"
  | "unsent";
