import { formatNip, formatTanggal, rapikan, type DataBerkas, type Kolom } from "./data";
import type { Lembar, LembarKonsultasi, LembarPengesahan, LembarRekap } from "./lembar";
import { JURUSAN, KETUA_JURUSAN, PRODI } from "./pejabat";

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

/** Hapus baris yang memakainya di gambarPengesahan bila tulisan ini tidak perlu tercetak. */
export const PARAF_SEKJUR = "Paraf Sekjur";

const BATAS_KANAN = 572.2;
const BATAS_BAWAH = 812;

export function susunLembar(lembar: Lembar, data: DataBerkas, ukur: Ukur): Halaman[] {
  const d = { ...data };
  for (const kolom of Object.keys(d) as (keyof DataBerkas)[]) {
    if (kolom !== "prodi") d[kolom] = rapikan(d[kolom]);
  }
  if (lembar.jenis === "konsultasi") {
    return [
      halamanKonsultasi(lembar, d, "Pembimbing I", ["pembimbing1Nama", "pembimbing1Nip"], ukur),
      halamanKonsultasi(lembar, d, "Pembimbing II", ["pembimbing2Nama", "pembimbing2Nip"], ukur),
    ];
  }
  if (lembar.jenis === "rekap") {
    return [
      halamanRekap(lembar, d, "Penguji 1", "penguji1Nama", ukur),
      halamanRekap(lembar, d, "Penguji 2", "penguji2Nama", ukur),
    ];
  }
  return [halamanPengesahan(lembar, d, ukur)];
}

/** Kumpulan alat gambar untuk satu halaman. */
function kanvas(ukur: Ukur) {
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

type Kanvas = ReturnType<typeof kanvas>;

function kopSurat(k: Kanvas) {
  const cx = 326.8;
  k.isi.push({ k: "logo", x: 32.5, y: 23.6, sisi: 79.7 });
  k.tengah(cx, 35.4, "KEMENTERIAN PENDIDIKAN TINGGI, SAINS, DAN TEKNOLOGI", 12);
  k.tengah(334, 51.2, "UNIVERSITAS NEGERI MAKASSAR", 12);
  k.tengah(cx, 66.8, "FAKULTAS TEKNIK", 12);
  k.tengah(cx, 82.8, "JURUSAN TEKNIK INFORMATIKA DAN KOMPUTER", 12, true);
  k.tengah(cx, 97.8, "Alamat: JL. Daeng Tata Raya Parangtambung Makassar \u2013 90224", 11);
  k.tengah(
    323.2,
    111.6,
    "Telp. 0411-864935, Fax. 0411 \u2013 861507, HP. 0812-8320-0063, Email: jtik@unm.ac.id | Laman tik.ft.unm.ac.id",
    9.9,
  );
  k.garis(28.5, 115.7, BATAS_KANAN, 115.7, 0.7);
  k.garis(28.5, 117.5, BATAS_KANAN, 117.5, 1.9);
}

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
function ukuranMuat(t: string, lebar: number, ukuran: number, tebal: boolean, ukur: Ukur) {
  const w = ukur(t, ukuran, tebal);
  return w > lebar ? (ukuran * lebar) / w : ukuran;
}

/**
 * Nama panjang dipecah sebelum gelar belakang, sama seperti di template.
 * Kelebihan sampai 3% tidak dipecah; cukup dikecilkan sedikit oleh ukuranMuat.
 */
function pecahNama(nama: string, lebar: number, ukuran: number, ukur: Ukur): string[] {
  if (ukur(nama, ukuran, true) <= lebar * 1.03) return nama ? [nama] : [];
  const koma = nama.indexOf(",");
  if (koma > 0) return [nama.slice(0, koma + 1), nama.slice(koma + 1).trim()].filter(Boolean);
  return bungkus(nama, lebar, ukuran, true, ukur);
}

/** Judul panjang dikecilkan bertahap supaya tidak memakan ruang tanda tangan. */
function susunJudul(judul: string, lebar: number, ukuranAwal: number, ukur: Ukur) {
  let ukuran = ukuranAwal;
  let baris = bungkus(judul, lebar, ukuran, false, ukur);
  while (baris.length > 5 && ukuran > 10) {
    ukuran -= 0.5;
    baris = bungkus(judul, lebar, ukuran, false, ukur);
  }
  return { ukuran, baris, spasi: ukuran * 1.18 };
}

function halamanKonsultasi(
  lembar: LembarKonsultasi,
  d: DataBerkas,
  peran: string,
  [kolomNama, kolomNip]: [nama: Kolom, nip: Kolom],
  ukur: Ukur,
): Halaman {
  const k = kanvas(ukur);
  const nama = d[kolomNama];
  const nip = d[kolomNip];
  const X = { label: 58.4, titikDua: 149.4, nilai: 156.6 };
  const lebarNilai = 404;
  kopSurat(k);
  k.tengah(299, 139.6, lembar.judulLembar, 12, true);

  const baris = (y: number, label: string, nilai: string, kolom?: Kolom) => {
    k.teks(X.label, y, label);
    k.teks(X.titikDua, y, ":");
    k.teks(X.nilai, y, nilai, ukuranMuat(nilai, lebarNilai, 12, false, ukur));
    if (kolom) k.area(kolom, X.nilai, y, Math.min(ukur(nilai, 12, false), lebarNilai));
  };
  baris(168.5, "Nama", d.nama, "nama");
  baris(182.2, "NIM", d.nim, "nim");
  baris(196, "Prodi", d.prodi ? PRODI[d.prodi].nama : "", "prodi");
  baris(209.8, "Judul", "");
  const judul = susunJudul(d.judul, lebarNilai, 12, ukur);
  k.area("judul", X.nilai, 209.8, lebarNilai, 12, Math.max(judul.baris.length - 1, 0) * judul.spasi);
  judul.baris.forEach((t, i) => k.teks(X.nilai, 209.8 + i * judul.spasi, t, judul.ukuran));

  const yPembimbing = 209.8 + Math.max(judul.baris.length - 1, 0) * judul.spasi + 18.4;
  baris(yPembimbing, peran, nama, kolomNama);

  // Tabel konsultasi: tepi bawah tetap supaya blok tanda tangan tidak bergeser.
  const atas = yPembimbing + 15.6;
  const kepala = atas + 44.6;
  const bawah = 643.5;
  const kolom = [55.3, 90.7, 182.9, 466.7, 558.9];
  for (const y of [atas, kepala, bawah]) k.garis(kolom[0], y, kolom[4], y, 0.6);
  for (const x of kolom) k.garis(x, atas, x, bawah, 0.6);
  ["No", "Tanggal", "Keterangan", "Paraf"].forEach((t, i) =>
    k.tengah((kolom[i] + kolom[i + 1]) / 2, atas + 25.8, t, 11),
  );

  const xTtd = 346.1;
  const lebarTtd = BATAS_KANAN - xTtd;
  k.teks(xTtd, 694, peran, 11);
  let y = 744;
  const barisNama = pecahNama(nama, lebarTtd, 12, ukur);
  const lebarNama = Math.max(0, ...barisNama.map((t) => ukur(t, 12, true)));
  k.area(
    kolomNama,
    xTtd,
    y,
    Math.min(lebarNama, lebarTtd),
    12,
    Math.max(barisNama.length - 1, 0) * 13,
  );
  for (const t of barisNama) {
    const ukuran = ukuranMuat(t, lebarTtd, 12, true, ukur);
    k.teks(xTtd, y, t, ukuran, true);
    k.garis(xTtd, y + 1.8, xTtd + ukur(t, ukuran, true), y + 1.8, 0.9);
    y += 13;
  }
  if (!barisNama.length) y += 13;
  k.teks(xTtd, y, `NIP. ${formatNip(nip)}`, 12);
  k.area(kolomNip, xTtd, y, ukur(`NIP. ${formatNip(nip)}`, 12, false));
  return k.isi;
}

/**
 * Rekap saran seminar. Baris tabel diregangkan sampai kaki halaman supaya cukup
 * untuk tulisan tangan, karena di PDF tingginya tidak bisa bertambah seperti di Word.
 */
function halamanRekap(
  lembar: LembarRekap,
  d: DataBerkas,
  peran: string,
  kolomNama: Kolom,
  ukur: Ukur,
): Halaman {
  const k = kanvas(ukur);
  const X = { label: 72, titikDua: 144, nilai: 149.9 };
  const kolom = [72.2, 131.6, 313.3, 534.2];
  const lebarNilai = kolom[3] - X.nilai;
  const ukuran = 11;
  kopSurat(k);
  k.tengah((kolom[0] + kolom[3]) / 2, 146.5, lembar.judulLembar, ukuran, true);

  const baris = (y: number, label: string, nilai: string, kolomIsi?: Kolom) => {
    k.teks(X.label, y, label, ukuran);
    k.teks(X.titikDua, y, ":", ukuran);
    k.teks(X.nilai, y, nilai, ukuranMuat(nilai, lebarNilai, ukuran, false, ukur));
    if (kolomIsi) {
      k.area(kolomIsi, X.nilai, y, Math.min(ukur(nilai, ukuran, false), lebarNilai), ukuran);
    }
  };
  baris(187.1, "Nama", d.nama, "nama");
  baris(208.7, "NIM", d.nim, "nim");
  baris(230.4, "Program Studi", d.prodi ? PRODI[d.prodi].nama : "", "prodi");
  baris(252, "Judul Skripsi", "");
  const judul = susunJudul(d.judul, lebarNilai, ukuran, ukur);
  const tinggiJudul = Math.max(judul.baris.length - 1, 0) * judul.spasi;
  k.area("judul", X.nilai, 252, lebarNilai, ukuran, tinggiJudul);
  judul.baris.forEach((t, i) => k.teks(X.nilai, 252 + i * judul.spasi, t, judul.ukuran));
  const yDosen = 252 + tinggiJudul + 21.6;
  baris(yDosen, "Tim dosen", `${d[kolomNama]} (${peran})`.trim(), kolomNama);

  const atas = yDosen + 11.6;
  const kepala = atas + 23.5;
  const bawah = 772;
  const tinggi = (bawah - kepala) / lembar.bagian.length;
  const isiSel = (i: number, yTengah: number, t: string, tebal = false) =>
    k.tengah((kolom[i] + kolom[i + 1]) / 2, yTengah + ukuran * 0.33, t, ukuran, tebal);
  ["No", "BAB/Bagian Skripsi", "Saran/Komentar Perbaikan"].forEach((t, i) =>
    isiSel(i, (atas + kepala) / 2, t, true),
  );
  k.garis(kolom[0], atas, kolom[3], atas, 0.6);
  k.garis(kolom[0], kepala, kolom[3], kepala, 0.6);
  lembar.bagian.forEach((t, i) => {
    const y = kepala + i * tinggi;
    isiSel(0, y + tinggi / 2, `${i + 1}.`);
    isiSel(1, y + tinggi / 2, t);
    k.garis(kolom[0], y + tinggi, kolom[3], y + tinggi, 0.6);
  });
  for (const x of kolom) k.garis(x, atas, x, bawah, 0.6);
  return k.isi;
}

type Penandatangan = {
  peran: string[];
  nama: string;
  nip: string;
  kolom?: [nama: Kolom, nip?: Kolom];
};

function halamanPengesahan(lembar: LembarPengesahan, d: DataBerkas, ukur: Ukur): Halaman {
  // Dua kali jalan: yang pertama mengukur tinggi, yang kedua merapatkan ruang
  // tanda tangan hanya bila judul atau nama yang panjang membuat isi melewati kertas.
  const longgar = gambarPengesahan(lembar, d, ukur, 0);
  const lebih = longgar.bawah - BATAS_BAWAH;
  if (lebih <= 0) return longgar.isi;
  const jumlahRuang = lembar.penanggap ? 3 : 2;
  return gambarPengesahan(lembar, d, ukur, Math.min(lebih / jumlahRuang, 20)).isi;
}

function gambarPengesahan(lembar: LembarPengesahan, d: DataBerkas, ukur: Ukur, rapat: number) {
  const k = kanvas(ukur);
  const X = { label: 55.4, titikDua: 153.2, nilai: 159.8, kiri: 37, kanan: 360 };
  const tepi = { kiri: 41.2, kanan: 535 };
  const ukuran = 12.5;
  const prodi = d.prodi ? PRODI[d.prodi] : undefined;

  kopSurat(k);
  // Lembar skripsi hanya punya satu baris judul, sehingga isinya naik satu baris.
  const satuBaris = lembar.judulLembar.length === 1;
  const geser = satuBaris ? -18.6 : 0;
  lembar.judulLembar.forEach((t, i) =>
    k.tengah(satuBaris ? 299.5 : 303, 144.4 + i * 18.8, t, ukuran, true),
  );

  paragraf(k, ukur, {
    y: 199 + geser,
    spasi: 16,
    tepi,
    potongan: [
      [
        "Yang bertanda tangan di bawah ini, dengan ini menerangkan bahwa mahasiswa tersebut di\u00a0bawah\u00a0ini:",
        false,
      ],
    ],
  });

  const lebarNilai = tepi.kanan - X.nilai;
  const baris = (y: number, label: string, nilai: string, kolom?: Kolom) => {
    k.teks(X.label, y + geser, label, ukuran);
    k.teks(X.titikDua, y + geser, ":", ukuran);
    k.teks(X.nilai, y + geser, nilai, ukuranMuat(nilai, lebarNilai, ukuran, false, ukur));
    if (kolom) {
      const lebar = Math.min(ukur(nilai, ukuran, false), lebarNilai);
      k.area(kolom, X.nilai, y + geser, lebar, ukuran);
    }
  };
  baris(242.7, "Nama", d.nama, "nama");
  baris(259.8, "NIM", d.nim, "nim");
  baris(276.9, "Program Studi", prodi?.nama ?? "", "prodi");
  baris(294, "Jurusan", JURUSAN);
  baris(311.1, "Judul", "");
  const judul = susunJudul(d.judul, lebarNilai, ukuran, ukur);
  const yJudul = 311.1 + geser;
  judul.baris.forEach((t, i) => k.teks(X.nilai, yJudul + i * judul.spasi, t, judul.ukuran));
  const akhirJudul = yJudul + Math.max(judul.baris.length - 1, 0) * judul.spasi;
  k.area("judul", X.nilai, yJudul, lebarNilai, ukuran, akhirJudul - yJudul);

  let y = paragraf(k, ukur, {
    y: Math.max(358.7 + geser, akhirJudul + 27),
    spasi: 16.8,
    tepi,
    potongan: [
      [lembar.pernyataan[0], false],
      [lembar.pernyataan[1], true],
    ],
  });

  y += lembar.jarakTanggal;
  const tanggal = formatTanggal(d);
  const barisTanggal = tanggal ? `Makassar, ${tanggal}` : "Makassar,";
  k.teks(X.kanan, y, barisTanggal, ukuran);
  k.area("tanggal", X.kanan, y, ukur(barisTanggal, ukuran, false), ukuran);

  const lebarKiri = X.kanan - X.kiri - 12;
  const lebarKanan = BATAS_KANAN - X.kanan;
  /** Sepasang tanda tangan kiri dan kanan; mengembalikan y baris NIP terbawah. */
  const pasangan = (yAwal: number, ruang: number, kiri: Penandatangan, kanan: Penandatangan) => {
    const gambar = (x: number, lebar: number, p: Penandatangan) => {
      let yy = yAwal;
      p.peran.forEach((t, i) => k.teks(x, yAwal + i * 13.7, t));
      yy += (p.peran.length - 1) * 13.7 + ruang - rapat;
      const barisNama = pecahNama(p.nama, lebar, 12, ukur);
      const [kolomNama, kolomNip] = p.kolom ?? [];
      if (kolomNama) {
        const lebarNama = Math.max(0, ...barisNama.map((t) => ukur(t, 12, true)));
        const tambahan = (barisNama.length - 1) * 13.6;
        k.area(kolomNama, x, yy, Math.min(lebarNama, lebar), 12, Math.max(tambahan, 0));
      }
      for (const t of barisNama) {
        k.teks(x, yy, t, ukuranMuat(t, lebar, 12, true, ukur), true);
        yy += 13.6;
      }
      if (!barisNama.length) yy += 13.6;
      const barisNip = `NIP. ${formatNip(p.nip)}`;
      k.teks(x, yy, barisNip);
      if (kolomNip) k.area(kolomNip, x, yy, ukur(barisNip, 12, false));
      return yy;
    };
    return Math.max(gambar(X.kiri, lebarKiri, kiri), gambar(X.kanan, lebarKanan, kanan));
  };

  const tandaTangan = (peran: string, nama: Kolom, nip: Kolom): Penandatangan => ({
    peran: [peran],
    nama: d[nama],
    nip: d[nip],
    kolom: [nama, nip],
  });
  y = pasangan(
    y + 20.4,
    62,
    tandaTangan("Pembimbing I,", "pembimbing1Nama", "pembimbing1Nip"),
    tandaTangan("Pembimbing II,", "pembimbing2Nama", "pembimbing2Nip"),
  );
  if (lembar.penanggap) {
    y = pasangan(
      y + 30.6,
      62,
      tandaTangan("Penanggap I,", "penguji1Nama", "penguji1Nip"),
      tandaTangan("Penanggap II,", "penguji2Nama", "penguji2Nip"),
    );
  }

  y += 45.8;
  k.teks(258.7, y, "Mengetahui:");
  // Tidak ada di template Word: penanda tempat paraf sekretaris jurusan, di samping jabatan ketua.
  k.teks(X.kiri + ukur(JURUSAN, 12, false) + 8, y + 20.6, PARAF_SEKJUR, 9);
  y = pasangan(
    y + 20.6,
    66.2,
    { peran: ["Ketua Jurusan", JURUSAN], ...KETUA_JURUSAN },
    {
      peran: ["Koordinator Program Studi", prodi?.namaTandaTangan ?? ""],
      nama: prodi?.koordinator.nama ?? "",
      nip: prodi?.koordinator.nip ?? "",
      kolom: ["prodi"],
    },
  );
  return { isi: k.isi, bawah: y };
}

/** Paragraf rata kiri-kanan dengan baris pertama menjorok; mengembalikan y baris terakhir. */
function paragraf(
  k: Kanvas,
  ukur: Ukur,
  o: {
    y: number;
    spasi: number;
    tepi: { kiri: number; kanan: number };
    potongan: [teks: string, tebal: boolean][];
  },
): number {
  const ukuran = 12.5;
  const spasiKata = ukur(" ", ukuran, false);
  // Seperti Word, spasi boleh sedikit dirapatkan supaya satu kata lagi muat di baris itu.
  const spasiRapat = spasiKata * 0.8;
  const kata = o.potongan.flatMap(([t, tebal]) =>
    t.split(" ").map((s) => ({ t: s, tebal, w: ukur(s, ukuran, tebal) })),
  );
  const baris: { kiri: number; kata: typeof kata }[] = [{ kiri: o.tepi.kiri + 35.7, kata: [] }];
  let lebar = 0;
  for (const s of kata) {
    let akhir = baris[baris.length - 1];
    const tambah = (akhir.kata.length ? spasiRapat : 0) + s.w;
    if (akhir.kata.length && lebar + tambah > o.tepi.kanan - akhir.kiri) {
      akhir = { kiri: o.tepi.kiri, kata: [] };
      baris.push(akhir);
      lebar = 0;
    }
    lebar += (akhir.kata.length ? spasiRapat : 0) + s.w;
    akhir.kata.push(s);
  }
  baris.forEach((b, i) => {
    const total = b.kata.reduce((n, s) => n + s.w, 0);
    const terakhir = i === baris.length - 1;
    const celah = terakhir
      ? spasiKata
      : (o.tepi.kanan - b.kiri - total) / Math.max(b.kata.length - 1, 1);
    let x = b.kiri;
    for (const s of b.kata) {
      k.teks(x, o.y + i * o.spasi, s.t, ukuran, s.tebal);
      x += s.w + celah;
    }
  });
  return o.y + (baris.length - 1) * o.spasi;
}
