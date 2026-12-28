import { rapikan, tanggalValid, type DataBerkas, type Galat, type Kolom } from "./data";
import { angkaNip, masihSama, namaInti, pemilikNip } from "./dosen";
import type { Lembar, PeranValidator } from "./lembar";
import type { Pejabat } from "./pejabat";

export type PeranUtama = "pembimbing1" | "pembimbing2" | "penguji1" | "penguji2";
export type Peran = PeranUtama | PeranValidator;

export const NAMA_PERAN_UTAMA: Record<PeranUtama, string> = {
  pembimbing1: "Pembimbing I",
  pembimbing2: "Pembimbing II",
  penguji1: "Penguji I",
  penguji2: "Penguji II",
};

export const NAMA_PERAN: Record<Peran, string> = {
  ...NAMA_PERAN_UTAMA,
  sistem1: "Validator I",
  sistem2: "Validator II",
  media1: "Validator I",
  media2: "Validator II",
  angket1: "Validator I",
  angket2: "Validator II",
};

const PERAN_UTAMA = Object.keys(NAMA_PERAN_UTAMA) as PeranUtama[];
/** Satu dosen hanya boleh memegang satu peran di tiap kelompok; validator sistem boleh juga memvalidasi angket. */
const KELOMPOK_PERAN: Peran[][] = [PERAN_UTAMA, ["sistem1", "sistem2"], ["media1", "media2"], ["angket1", "angket2"]];
const sekelompok = (peran: Peran) => KELOMPOK_PERAN.find((k) => k.includes(peran)) ?? [];

/** Dosen yang tercetak di lembar ini, sesuai urutan isiannya. */
export function peranTercetak(lembar: Lembar): Peran[] {
  if (lembar.jenis === "rekap") return ["penguji1", "penguji2"];
  if (lembar.jenis === "validasi") return lembar.validator;
  if (lembar.jenis === "pengesahan" && lembar.penanggap) return PERAN_UTAMA;
  return ["pembimbing1", "pembimbing2"];
}

/** Rekap saran hanya memuat nama dosen, tetapi NIP-nya tetap wajib diisi. */
export const nipTercetak = (lembar: Lembar) => lembar.jenis !== "rekap";

/** Format penilaian lembar validasi tidak memuat program studi. */
export const prodiTercetak = (lembar: Lembar) => lembar.jenis !== "validasi" || lembar.format === "lembar";

export const bertanggal = (lembar: Lembar) => lembar.jenis === "pengesahan" || lembar.jenis === "validasi";

const WAJIB_MAHASISWA: [Kolom, string][] = [
  ["nama", "Isi nama lengkap."],
  ["nim", "Isi NIM."],
  ["prodi", "Pilih program studi."],
  ["judul", "Isi judul."],
];

function daftarWajib(lembar: Lembar): [Kolom, string][] {
  const dosen = peranTercetak(lembar).flatMap((p): [Kolom, string][] => [
    [`${p}Nama`, `Isi nama ${NAMA_PERAN[p]}.`],
    [`${p}Nip`, `NIP ${NAMA_PERAN[p]} wajib diisi.`],
  ]);
  return [
    ...WAJIB_MAHASISWA.filter(([kolom]) => kolom !== "prodi" || prodiTercetak(lembar)),
    ...dosen,
  ];
}

/** Jumlah isian yang harus lengkap; tanggal, bulan, dan tahun dihitung satu. */
export function jumlahWajib(lembar: Lembar): number {
  return daftarWajib(lembar).length + (bertanggal(lembar) ? 1 : 0);
}

/** Orang yang sama walaupun gelarnya ditulis berbeda. */
function dosenSama(a: Pejabat, b: Pejabat): boolean {
  const nip = angkaNip(a.nip);
  if (nip.length > 7 && nip === angkaNip(b.nip)) return true;
  const inti = namaInti(a.nama);
  return inti !== "" && inti === namaInti(b.nama);
}

const isiPeran = (d: DataBerkas, p: Peran): Pejabat => ({
  nama: d[`${p}Nama`],
  nip: d[`${p}Nip`],
});

/** Peran lain yang sudah ditempati dosen ini di kelompok yang sama. */
export function peranLain(d: DataBerkas, dosen: Pejabat, peran: Peran): Peran | undefined {
  return sekelompok(peran).find((p) => p !== peran && dosenSama(dosen, isiPeran(d, p)));
}

/** Kesalahan yang langsung diberi tahu, tanpa menunggu tombol simpan ditekan. */
export function periksaDosen(d: DataBerkas, lembar: Lembar): Galat {
  const tercetak = peranTercetak(lembar);
  const galat: Galat = {};
  tercetak.forEach((p, i) => {
    const dosen = isiPeran(d, p);
    const ganda = sekelompok(p).find((lain) => {
      const urutan = tercetak.indexOf(lain);
      // Di antara dua isian yang tampil, cukup yang belakangan yang ditandai.
      return lain !== p && urutan < i && dosenSama(dosen, isiPeran(d, lain));
    });
    const pemilik = pemilikNip(dosen.nip);
    if (ganda) {
      const nama = NAMA_PERAN[ganda];
      const letak = ganda.startsWith("pembimbing") ? "Konsultasi" : "Rekap saran";
      galat[`${p}Nama`] = tercetak.includes(ganda)
        ? `Dosen ini sudah menjadi ${nama}. Pilih dosen lain.`
        : `Dosen ini sudah menjadi ${nama}. Pilih dosen lain, atau ubah ${nama} di lembar ${letak}.`;
    } else if (dosen.nama.trim() && pemilik && !masihSama(dosen.nama, pemilik)) {
      galat[`${p}Nama`] = `NIP yang terisi milik ${pemilik.nama} Periksa lagi nama atau NIP-nya.`;
    }
  });
  return galat;
}

/** Hanya memeriksa isian yang dipakai lembar ini. */
export function periksa(d: DataBerkas, lembar: Lembar): Galat {
  const galat = periksaDosen(d, lembar);
  for (const [kolom, pesan] of daftarWajib(lembar)) {
    // NIP yang hanya berisi tanda seperti "-" dianggap masih kosong.
    const terisi = kolom.endsWith("Nip") ? /\d/.test(d[kolom]) : rapikan(d[kolom]);
    if (!terisi) galat[kolom] = pesan;
  }
  if (d.nim.trim() && !/^\d+$/.test(d.nim.trim())) galat.nim = "NIM hanya berisi angka.";
  if (bertanggal(lembar) && !tanggalValid(d)) {
    galat.tanggal = "Tanggal tidak ada di kalender. Periksa lagi.";
  }
  return galat;
}
