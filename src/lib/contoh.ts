import { DATA_KOSONG, type DataBerkas, type Kolom } from "./data";
import type { Halaman } from "./tata-letak";

/** Data karangan untuk gambar dan animasi di beranda; NIP berakhiran 000 tidak dimiliki siapa pun. */
export const CONTOH: DataBerkas = {
  ...DATA_KOSONG,
  nama: "Nama Mahasiswa",
  nim: "230209500000",
  prodi: "ptik",
  judul: "Judul penelitian Anda tercetak di sini, rapi mengikuti format jurusan",
  pembimbing1Nama: "Nama Pembimbing I, S.Pd., M.T.",
  pembimbing1Nip: "198001012005011000",
  pembimbing2Nama: "Nama Pembimbing II, M.Kom.",
  pembimbing2Nip: "198202022008022000",
  penguji1Nama: "Nama Penguji I, S.T., M.T.",
  penguji1Nip: "198303032010031000",
  penguji2Nama: "Nama Penguji II, S.Kom., M.Pd.",
  penguji2Nip: "198504042012042000",
};

/** Yang diketik di kolom pencarian dosen sebelum namanya dipilih dari daftar. */
export const KATA_CARI = "pembimbing";

type Langkah = { kolom: Kolom; cara: "ketik" | "pilih" | "cari"; lama: number };

/** Urutan pengisian di animasi, lamanya dalam milidetik. */
const LANGKAH: Langkah[] = [
  { kolom: "nama", cara: "ketik", lama: 900 },
  { kolom: "nim", cara: "ketik", lama: 800 },
  { kolom: "prodi", cara: "pilih", lama: 800 },
  { kolom: "judul", cara: "ketik", lama: 2100 },
  { kolom: "pembimbing1Nama", cara: "cari", lama: 2800 },
];
const JEDA = 350;

export const LAMA_MENGISI = LANGKAH.reduce((n, l) => n + l.lama + JEDA, 0);

export type Adegan = {
  /** Bagian yang sudah terisi, 0 sampai 1. */
  terisi: Partial<Record<Kolom, number>>;
  aktif?: Kolom;
  /** Kemajuan mencari dosen, 0 sampai 1; kosong bila sedang tidak mencari. */
  mencari?: number;
};

/** Keadaan formulir dan lembar pada satu saat di animasi. */
export function adeganPada(waktu: number): Adegan {
  const adegan: Adegan = { terisi: {} };
  let mulai = 0;
  for (const { kolom, cara, lama } of LANGKAH) {
    const p = Math.min(Math.max((waktu - mulai) / lama, 0), 1);
    const isi = cara === "ketik" ? p : p >= (cara === "pilih" ? 0.6 : 0.85) ? 1 : 0;
    adegan.terisi[kolom] = isi;
    if (kolom === "pembimbing1Nama") adegan.terisi.pembimbing1Nip = isi;
    if (waktu >= mulai && waktu < mulai + lama + JEDA) {
      adegan.aktif = kolom;
      if (cara === "cari" && !isi) adegan.mencari = p;
    }
    mulai += lama + JEDA;
  }
  return adegan;
}

export const potong = (teks: string, bagian = 0) =>
  teks.slice(0, Math.round(teks.length * bagian));

/** Lembar yang baru terisi sebagian: teks isian dipotong, bagian tetapnya utuh. */
export function lembarSebagian(halaman: Halaman, terisi: Adegan["terisi"]): Halaman {
  const area = halaman.filter((e) => e.k === "area");
  const areaDi = (x: number, y: number) =>
    area.find((a) => x >= a.x && x <= a.x + a.lebar && y >= a.y && y <= a.y + a.tinggi);

  const jumlahHuruf = new Map<object, number>();
  for (const e of halaman) {
    const a = e.k === "teks" && areaDi(e.x, e.y);
    if (a) jumlahHuruf.set(a, (jumlahHuruf.get(a) ?? 0) + e.teks.length);
  }
  const sisa = new Map(
    area.map((a) => [a, Math.round((jumlahHuruf.get(a) ?? 0) * (terisi[a.kolom] ?? 0))]),
  );

  return halaman.flatMap((e): Halaman => {
    if (e.k === "garis") {
      // Garis bawah nama dosen baru muncul bersama namanya.
      const a = areaDi(e.x1, e.y1);
      return a && (terisi[a.kolom] ?? 0) < 1 ? [] : [e];
    }
    const a = e.k === "teks" && areaDi(e.x, e.y);
    if (!a) return [e];
    const n = sisa.get(a) ?? 0;
    sisa.set(a, Math.max(n - e.teks.length, 0));
    const awalan = e.teks.startsWith("NIP. ") ? 5 : 0;
    return [{ ...e, teks: e.teks.slice(0, Math.max(n, awalan)) }];
  });
}
