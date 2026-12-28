import { CONTOH, PEJABAT_CONTOH } from "./contoh";
import type { Lembar } from "./lembar";
import type { Halaman } from "./tata-letak";

/** Satu tarikan pena, cap stempel, atau lingkaran penunjuk di atas lembar contoh; waktunya dalam milidetik. */
export type Goresan = {
  /** Kosong berarti cap stempel atau lingkaran penunjuk, dengan x dan y sebagai titik tengahnya. */
  d: string;
  x: number;
  y: number;
  skala: number;
  mulai: number;
  lama: number;
  /** Pemilik tanda tangan, paraf, atau stempel ini, untuk daftar di panduan. */
  oleh?: string;
  /** Hanya untuk lingkaran penunjuk: tulisan di bawahnya. */
  label?: string;
};

/** Tanda tangan karangan, digambar dalam kotak kira-kira 100 x 45. Tiap string satu tarikan pena. */
const TANDA_TANGAN = [
  [
    "M4 34C10 8 18 4 20 14C22 28 12 44 10 36C8 26 30 16 36 22C40 28 30 34 34 34C42 34 44 18 48 20C52 22 44 36 52 32C60 28 58 16 64 20C68 24 62 34 70 30C78 26 84 20 98 12",
    "M16 42C40 38 66 38 90 34",
  ],
  [
    "M6 26C14 8 26 4 26 18C26 34 8 42 12 28C18 14 40 6 42 20C43 34 28 40 34 26C42 10 58 10 58 22C58 34 48 36 54 26C62 14 76 18 70 30C82 32 90 22 98 24",
  ],
  [
    "M8 40L22 6L30 38C34 24 40 16 44 24C48 34 40 42 48 36C58 28 56 16 62 20C68 26 60 40 70 34C82 26 80 12 96 8",
    "M14 26C24 22 32 22 40 20",
  ],
  [
    "M10 14C4 30 12 42 22 30C32 16 30 2 24 8C18 18 30 40 40 32C48 26 46 18 50 20C54 24 50 34 58 30C64 26 64 18 68 20C72 24 68 32 78 28C86 24 90 26 98 30",
    "M30 44C50 40 70 40 92 38",
  ],
  [
    "M6 36C16 30 20 6 26 6C32 8 20 40 26 40C34 38 36 14 42 14C48 16 40 38 48 36C56 32 56 22 62 22C66 24 62 36 70 32C78 28 86 20 98 22",
  ],
  [
    "M12 8C8 20 8 36 14 38C22 38 28 22 26 12C34 8 40 14 34 26C30 36 44 36 48 24C52 14 58 20 54 30C60 36 72 22 76 18C78 28 88 28 98 16",
    "M6 44C34 38 62 40 84 34",
  ],
];

/** Paraf karangan dalam kotak kira-kira 30 x 20. */
const PARAF = [
  "M3 16C6 3 12 1 13 8C14 17 6 21 8 14C12 5 20 5 20 12C20 19 26 14 31 6",
  "M4 5C3 16 10 21 14 10C16 2 19 13 16 20C14 14 24 8 30 10",
];

/** Tanda centang di kolom skala, dari garis dasar nomor barisnya. */
const CENTANG = "M0 -5L4 1L13 -13";

/** Baris tulisan tangan: rangkaian kata berupa gelombang kecil, selalu sama untuk benih yang sama. */
function tulisan(lebar: number, benih: number): { d: string; x: number }[] {
  let n = benih;
  const acak = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const kata: { d: string; x: number }[] = [];
  const f = (a: number) => a.toFixed(1);
  let x = 0;
  while (x < lebar - 10) {
    const awal = x;
    const akhir = Math.min(x + 16 + acak() * 26, lebar);
    let d = "M0 0";
    while (x < akhir) {
      const w = 5.5 + acak() * 2.5;
      // Sebagian besar huruf pendek, sesekali ada yang menjulang seperti "l" atau "t".
      const t = acak() > 0.82 ? 9 : 3.6 + acak() * 1.4;
      d += `c${f(w * 0.1)} ${f(-t)} ${f(w * 0.6)} ${f(-t)} ${f(w * 0.5)} ${f(-t * 0.3)}s${f(w * 0.2)} ${f(t * 0.4)} ${f(w * 0.5)} ${f(t * 0.3)}`;
      x += w;
    }
    kata.push({ d, x: awal });
    x += 8;
  }
  return kata;
}

/** Tanda tangan, paraf, stempel, dan tulisan tangan yang biasa ada di lembar ini setelah dicetak. */
export function tintaUntuk(lembar: Lembar, halaman: Halaman): Goresan[] {
  const goresan: Goresan[] = [];
  let waktu = 0;
  const gores = (
    d: string,
    x: number,
    y: number,
    skala: number,
    lama: number,
    jeda = 0,
    oleh?: string,
    label?: string,
  ) => {
    goresan.push({ d, x, y, skala, mulai: waktu, lama, oleh, label });
    waktu += lama + jeda;
  };
  const teks = halaman.filter((e) => e.k === "teks");
  const tulis = (x: number, y: number, lebar: number, benih: number) => {
    for (const k of tulisan(lebar, benih)) gores(k.d, x + k.x, y, 1, 80);
  };
  /** `y` adalah garis dasar nama; tanda tangan berada di ruang kosong di atasnya. */
  const bubuhkan = (oleh: string, x: number, y: number, i: number, skala = 0.95) => {
    const tarikan = TANDA_TANGAN[i % TANDA_TANGAN.length];
    tarikan.forEach((d, j) =>
      gores(d, x + 8, y - 12 - 45 * skala, skala, j ? 200 : 700, j ? 120 : 60, oleh),
    );
  };
  const tandaTangan = (oleh: string, nama: string, i: number, skala?: number) => {
    const n = teks.findLast((e) => e.tebal && e.teks === nama);
    if (n) bubuhkan(oleh, n.x, n.y, i, skala);
  };

  if (lembar.jenis === "konsultasi") {
    const kepala = teks.find((e) => e.teks === "Paraf");
    for (let i = 0; kepala && i < 3; i++) {
      const y = kepala.y + 40 + i * 46;
      tulis(98, y, 74, 11 + i);
      tulis(192, y, 255, 31 + i);
      tulis(192, y + 16, [150, 210, 120][i], 71 + i);
      gores(PARAF[0], 494, y - 12, 1.25, 420, 120);
    }
    tandaTangan("Pembimbing I", CONTOH.pembimbing1Nama, 0, 0.75);
    return goresan;
  }

  if (lembar.jenis === "rekap") {
    lembar.bagian.forEach((_, i) => {
      const nomor = teks.find((e) => e.teks === `${i + 1}.`);
      if (!nomor) return;
      tulis(326, nomor.y - 14, 190, 17 + i);
      tulis(326, nomor.y + 6, 196, 43 + i);
      tulis(326, nomor.y + 26, [120, 80, 150][i % 3], 89 + i);
    });
    return goresan;
  }

  if (lembar.jenis === "validasi") {
    /** Tujuan, aspek, dan indikator di lembar validasi ditulis sendiri; di penilaiannya sudah tercetak. */
    const isiSendiri = lembar.format === "lembar";
    const tujuan = isiSendiri && teks.find((e) => e.tebal && e.teks === "Tujuan");
    if (tujuan) {
      tulis(tujuan.x, tujuan.y + 16, 400, 23);
      tulis(tujuan.x, tujuan.y + 32, 230, 57);
    }
    /** Letak centang di kolom skala 3, 4, dan 5. */
    const [tiga, empat, lima] = isiSendiri ? [446, 472, 498] : [439, 470, 501];
    // Nomor baris tabel penilaian adalah satu-satunya angka di kolom paling kiri.
    const nomor = teks.filter((e) => e.x < 97 && /^\d+$/.test(e.teks));
    nomor.forEach(({ y }, i) => {
      if (isiSendiri) {
        tulis(104, y, [82, 60, 74][i % 3], 19 + i);
        tulis(209, y, [160, 130, 168][i % 3], 47 + i);
      }
      gores(CENTANG, [lima, empat, lima, tiga][i % 4], y, 1, 160, isiSendiri ? 0 : 120);
    });
    // Komentar ditulis di dua baris titik-titik pertama.
    const titik = teks.filter((e) => e.x < 97 && /^\.{40,}$/.test(e.teks));
    titik.slice(0, 2).forEach((e, i) => tulis(e.x + 2, e.y - 2, [400, 240][i], 29 + i));
    const layak = teks.find((e) => e.teks === "Layak digunakan di lapangan");
    if (layak) gores(CENTANG, layak.x - 31, layak.y + 2, 1.2, 220, 200);
    const kota = teks.find((e) => e.teks === "Makassar,");
    if (kota) tulis(kota.x + 54, kota.y - 2, 90, 61);
    // Nama validator tercetak satu baris di atas NIP-nya.
    const nip = teks.findLast((e) => e.teks === "NIP.");
    if (nip) bubuhkan("Validator", nip.x, nip.y - 14, 2);
    return goresan;
  }

  if (lembar.jenis !== "pengesahan") return goresan;

  tandaTangan("Pembimbing I", CONTOH.pembimbing1Nama, 0);
  tandaTangan("Pembimbing II", CONTOH.pembimbing2Nama, 1);
  if (lembar.penanggap) {
    tandaTangan("Penguji I", CONTOH.penguji1Nama, 2);
    tandaTangan("Penguji II", CONTOH.penguji2Nama, 3);
  }
  tandaTangan("Koordinator prodi", PEJABAT_CONTOH.koordinator, 4);
  // Tempat paraf Sekjur tidak tertulis di lembar, jadi di animasi ditunjuk dengan lingkaran.
  const jabatan = teks.find((e) => e.teks === "Ketua Jurusan");
  if (jabatan) {
    gores(PARAF[1], jabatan.x + 178, jabatan.y - 8, 1.5, 450, 100, "Sekjur (paraf)");
    gores("", jabatan.x + 203, jabatan.y + 9, 1, 600, 400, undefined, "Paraf Sekjur");
  }
  tandaTangan("Ketua jurusan", PEJABAT_CONTOH.ketua, 5);
  // Stempel mengenai sisi kiri tanda tangan ketua jurusan, seperti kebiasaan surat resmi.
  const ketua = teks.find((e) => e.teks === PEJABAT_CONTOH.ketua);
  if (ketua) gores("", ketua.x + 6, ketua.y - 27, 1, 1500, 0, "Stempel jurusan");
  return goresan;
}
