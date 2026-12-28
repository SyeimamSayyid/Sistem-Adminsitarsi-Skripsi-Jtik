import type { KodeProdi } from "./pejabat";

export type DataBerkas = {
  nama: string;
  nim: string;
  prodi: KodeProdi | "";
  judul: string;
  pembimbing1Nama: string;
  pembimbing1Nip: string;
  pembimbing2Nama: string;
  pembimbing2Nip: string;
  penguji1Nama: string;
  penguji1Nip: string;
  penguji2Nama: string;
  penguji2Nip: string;
  sistem1Nama: string;
  sistem1Nip: string;
  sistem2Nama: string;
  sistem2Nip: string;
  media1Nama: string;
  media1Nip: string;
  media2Nama: string;
  media2Nip: string;
  angket1Nama: string;
  angket1Nip: string;
  angket2Nama: string;
  angket2Nip: string;
  tanggal: string;
  bulan: string;
  tahun: string;
};

export type Kolom = keyof DataBerkas;
export type Galat = Partial<Record<Kolom, string>>;

export const DATA_KOSONG: DataBerkas = {
  nama: "",
  nim: "",
  prodi: "",
  judul: "",
  pembimbing1Nama: "",
  pembimbing1Nip: "",
  pembimbing2Nama: "",
  pembimbing2Nip: "",
  penguji1Nama: "",
  penguji1Nip: "",
  penguji2Nama: "",
  penguji2Nip: "",
  sistem1Nama: "",
  sistem1Nip: "",
  sistem2Nama: "",
  sistem2Nip: "",
  media1Nama: "",
  media1Nip: "",
  media2Nama: "",
  media2Nip: "",
  angket1Nama: "",
  angket1Nip: "",
  angket2Nama: "",
  angket2Nip: "",
  tanggal: "",
  bulan: "",
  tahun: "",
};

export const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export const JUDUL_MAKS = 400;

export const rapikan = (teks: string) => teks.replace(/\s+/g, " ").trim();

/** 18 angka dicetak dengan format baku "19621005 198702 1 001"; selain itu apa adanya. */
export function formatNip(nip: string): string {
  const angka = nip.replace(/[\s.]/g, "");
  if (!/^\d{18}$/.test(angka)) return rapikan(nip);
  return `${angka.slice(0, 8)} ${angka.slice(8, 14)} ${angka.slice(14, 15)} ${angka.slice(15)}`;
}

/** Catatan yang tidak menghalangi unduhan: sebagian dosen memang tidak ber-NIP 18 angka. */
export function catatanNip(nip: string): string | undefined {
  const isi = nip.replace(/[\s.]/g, "");
  if (!isi || /^\d{18}$/.test(isi)) return undefined;
  return `NIP umumnya 18 angka, yang terisi ${isi.length} karakter. Periksa lagi.`;
}

export function tanggalValid(d: DataBerkas): boolean {
  const [t, b, y] = [Number(d.tanggal), Number(d.bulan), Number(d.tahun)];
  if (!/^\d{4}$/.test(d.tahun) || !t || !b) return false;
  const cek = new Date(y, b - 1, t);
  return cek.getFullYear() === y && cek.getMonth() === b - 1 && cek.getDate() === t;
}

export function formatTanggal(d: DataBerkas): string {
  if (!tanggalValid(d)) return "";
  return `${d.tanggal.padStart(2, "0")} ${BULAN[Number(d.bulan) - 1]} ${d.tahun}`;
}
