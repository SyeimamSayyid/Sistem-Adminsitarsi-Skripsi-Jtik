import type { Kolom } from "./data";

/**
 * Menyusun isi lembar menjadi daftar elemen berkoordinat (satuan pt, y dari atas).
 * Pratinjau (SVG) dan PDF sama-sama menggambar daftar ini, jadi hasilnya selalu sama.
 * Angka posisi diukur dari template Word JTIK.
 */
export type Elemen =
  | { k: "teks"; x: number; y: number; teks: string; ukuran: number; tebal: boolean }
  | { k: "garis"; x1: number; y1: number; x2: number; y2: number; lebar: number }
  | { k: "logo"; x: number; y: number; sisi: number }
  /** Letak sebuah isian di kertas, untuk disorot di pratinjau. Tidak ikut tercetak. */
  | { k: "area"; kolom: Kolom; x: number; y: number; lebar: number; tinggi: number };

export type Halaman = Elemen[];
export type Ukur = (teks: string, ukuran: number, tebal: boolean) => number;

/** Kertas A4 dalam pt. */
export const KERTAS = { lebar: 595.28, tinggi: 841.89 };

/** Kumpulan alat gambar untuk satu halaman. */
export function kanvas(ukur: Ukur) {
  const isi: Halaman = [];
  const teks = (x: number, y: number, t: string, ukuran = 12, tebal = false) => {
    if (t) isi.push({ k: "teks", x, y, teks: t, ukuran, tebal });
  };
  const tengah = (cx: number, y: number, t: string, ukuran = 12, tebal = false) =>
    teks(cx - ukur(t, ukuran, tebal) / 2, y, t, ukuran, tebal);
  const garis = (x1: number, y1: number, x2: number, y2: number, lebar: number) =>
    isi.push({ k: "garis", x1, y1, x2, y2, lebar });
  /** `y` adalah garis dasar baris pertama; isian kosong tetap mendapat area selebar 90 pt. */
  const area = (kolom: Kolom, x: number, y: number, lebar: number, ukuran = 12, tambahan = 0) =>
    isi.push({
      k: "area",
      kolom,
      x: x - 3,
      y: y - ukuran * 0.95,
      lebar: Math.max(lebar, 90) + 6,
      tinggi: ukuran * 1.3 + tambahan,
    });
  return { isi, teks, tengah, garis, area };
}

export type Kanvas = ReturnType<typeof kanvas>;

/** Memecah teks per kata; kata yang lebih lebar dari kolom dipotong per huruf. */
export function bungkus(t: string, lebar: number, ukuran: number, tebal: boolean, ukur: Ukur) {
  const baris: string[] = [];
  let kini = "";
  for (let kata of t.split(" ").filter(Boolean)) {
    const coba = kini ? `${kini} ${kata}` : kata;
    if (ukur(coba, ukuran, tebal) <= lebar) {
      kini = coba;
      continue;
    }
    if (kini) baris.push(kini);
    while (ukur(kata, ukuran, tebal) > lebar && kata.length > 1) {
      let n = kata.length - 1;
      while (n > 1 && ukur(kata.slice(0, n), ukuran, tebal) > lebar) n--;
      baris.push(kata.slice(0, n));
      kata = kata.slice(n);
    }
    kini = kata;
  }
  if (kini) baris.push(kini);
  return baris;
}

/** Mengecilkan ukuran huruf seperlunya agar teks muat di satu baris. */
export function ukuranMuat(t: string, lebar: number, ukuran: number, tebal: boolean, ukur: Ukur) {
  const w = ukur(t, ukuran, tebal);
  return w > lebar ? (ukuran * lebar) / w : ukuran;
}
