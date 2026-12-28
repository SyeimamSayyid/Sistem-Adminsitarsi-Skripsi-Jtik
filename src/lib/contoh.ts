import { DATA_KOSONG, formatNip, type DataBerkas, type Kolom } from "./data";
import { KETUA_JURUSAN, PRODI } from "./pejabat";
import type { Halaman } from "./tata-letak";

/**
 * NIP karangan dari satu angka yang diulang, misalnya 11111111 111111 1 111. Sengaja tidak
 * mirip NIP sungguhan (yang diawali tanggal lahir) supaya tidak dikira milik seorang dosen.
 */
const nipContoh = (angka: number) => String(angka).repeat(18);

/** Data karangan untuk gambar dan animasi. */
export const CONTOH: DataBerkas = {
  ...DATA_KOSONG,
  nama: "Nama Mahasiswa",
  nim: "230209500000",
  prodi: "ptik",
  judul: "Judul penelitian Anda tercetak di sini, rapi mengikuti format jurusan",
  pembimbing1Nama: "Nama Pembimbing I, S.Pd., M.T.",
  pembimbing1Nip: nipContoh(1),
  pembimbing2Nama: "Nama Pembimbing II, M.Kom.",
  pembimbing2Nip: nipContoh(2),
  penguji1Nama: "Nama Penguji I, S.T., M.T.",
  penguji1Nip: nipContoh(3),
  penguji2Nama: "Nama Penguji II, S.Kom., M.Pd.",
  penguji2Nip: nipContoh(4),
  sistem1Nama: "Nama Validator I, S.Kom., M.T.",
  sistem1Nip: nipContoh(7),
  sistem2Nama: "Nama Validator II, S.Pd., M.Kom.",
  sistem2Nip: nipContoh(8),
};

const NIP_KETUA = `NIP. ${formatNip(nipContoh(5))}`;
const NIP_KOORDINATOR = `NIP. ${formatNip(nipContoh(6))}`;

export const PEJABAT_CONTOH = { ketua: "Nama Ketua Jurusan", koordinator: "Nama Koordinator Prodi" };

/**
 * Lembar contoh di beranda diberi tanda tangan karangan, jadi nama dan NIP pejabat
 * yang sebenarnya diganti dulu supaya tidak tampak seperti tanda tangan mereka.
 */
export function samarkanPejabat(halaman: Halaman): Halaman {
  const { koordinator } = PRODI.ptik;
  const pengganti = new Map([
    [KETUA_JURUSAN.nama, PEJABAT_CONTOH.ketua],
    [`NIP. ${formatNip(KETUA_JURUSAN.nip)}`, NIP_KETUA],
    [koordinator.nama, PEJABAT_CONTOH.koordinator],
    [`NIP. ${formatNip(koordinator.nip)}`, NIP_KOORDINATOR],
  ]);
  return halaman.map((e) =>
    e.k === "teks" ? { ...e, teks: pengganti.get(e.teks) ?? e.teks } : e,
  );
}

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

const jumlahkan = (langkah: Langkah[]) => langkah.reduce((n, l) => n + l.lama + JEDA, 0);
export const LAMA_MENGISI = jumlahkan(LANGKAH);
/** Bagian sebelum mencari dosen. */
export const LAMA_MENGETIK = jumlahkan(LANGKAH.filter((l) => l.cara !== "cari"));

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
    if (cara === "cari") {
      // Animasi hanya mencari satu dosen; dosen lain di lembar ikut terisi bersamanya.
      for (const p of ["pembimbing1", "pembimbing2", "penguji1", "penguji2"] as const) {
        adegan.terisi[`${p}Nama`] = isi;
        adegan.terisi[`${p}Nip`] = isi;
      }
    }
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
    if (e.k !== "teks") return [e];
    // Jabatan dan NIP koordinator mengikuti program studi, walaupun bukan isian sendiri.
    if (e.teks === PRODI.ptik.namaTandaTangan) return terisi.prodi ? [e] : [];
    if (e.teks === NIP_KOORDINATOR) return [terisi.prodi ? e : { ...e, teks: "NIP. " }];
    const a = areaDi(e.x, e.y);
    if (!a) return [e];
    const n = sisa.get(a) ?? 0;
    sisa.set(a, Math.max(n - e.teks.length, 0));
    // Bagian yang memang sudah tercetak di lembar kosong tidak ikut dipotong.
    const awalan = e.teks.startsWith("NIP. ") ? 5 : 0;
    const akhiran = / \(Penguji \d\)$/.exec(e.teks)?.[0] ?? "";
    const isi = e.teks.slice(0, e.teks.length - akhiran.length);
    return [{ ...e, teks: (isi.slice(0, Math.max(n, awalan)) + akhiran).trimStart() }];
  });
}
