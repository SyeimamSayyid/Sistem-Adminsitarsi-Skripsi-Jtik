import { formatTanggal, rapikan, type DataBerkas, type Kolom } from "./data";
import { bungkus, kanvas, type Halaman, type Kanvas, type Ukur } from "./kanvas";
import { INSTRUMEN, type LembarValidasi, type PeranValidator } from "./lembar";
import { PRODI } from "./pejabat";

/**
 * Lembar validasi instrumen, mengikuti dua templat Word di `public/templat`.
 * Bunyi petunjuk, tabel, dan kesimpulannya sama persis dengan templat itu;
 * kalau salah satunya diubah, ubah juga yang lain.
 */

type Potongan = { t: string; tebal?: boolean };

type Baris = { judul: string } | { no: number; isi: string };

const KIRI = 72;
const LEBAR = 451.3;
/** Tinggi satu baris dan letak garis dasarnya pada Times New Roman, dikali ukuran huruf. */
const TINGGI = 1.149;
const DASAR = 0.891;
const GARIS = 0.5;
const TITIK_TANGGAL = "................................";

const kolomTabel = (awal: number, lebar: number[]) =>
  lebar.reduce((x, w) => [...x, x[x.length - 1] + w / 20], [awal]);

type Segmen = Potongan & { lebar: number };
type Kata = { isi: Segmen[]; lebar: number };

const lebarHuruf = (p: Potongan, ukuran: number, ukur: Ukur) =>
  p.t === "\u221a" ? ukuran * 0.55 : ukur(p.t, ukuran, !!p.tebal);

/** Memecah teks menjadi kata; tanda baca di samping tanda akar tetap menempel. */
function susunKata(potongan: Potongan[], ukuran: number, batas: number, ukur: Ukur): Kata[] {
  const kata: Kata[] = [];
  let kini: Kata | undefined;
  const tambah = (p: Potongan) => {
    const lebar = lebarHuruf(p, ukuran, ukur);
    // Kata yang lebih lebar dari kolomnya dipotong per huruf.
    if (lebar > batas && p.t.length > 1) {
      for (const t of bungkus(p.t, batas, ukuran, !!p.tebal, ukur)) {
        const potong = { ...p, t };
        kini = { isi: [{ ...potong, lebar: lebarHuruf(potong, ukuran, ukur) }], lebar: lebarHuruf(potong, ukuran, ukur) };
        kata.push(kini);
      }
      return;
    }
    if (!kini) kata.push((kini = { isi: [], lebar: 0 }));
    kini.isi.push({ ...p, lebar });
    kini.lebar += lebar;
  };
  for (const p of potongan) {
    for (const t of p.t.split(/( |\u221a)/)) {
      if (t === " ") kini = undefined;
      else if (t) tambah({ ...p, t });
    }
  }
  return kata;
}

function susunBaris(potongan: Potongan[], ukuran: number, batas: number, ukur: Ukur): Kata[][] {
  const spasi = ukur(" ", ukuran, false);
  const baris: Kata[][] = [];
  let lebar = 0;
  for (const kata of susunKata(potongan, ukuran, batas, ukur)) {
    const akhir = baris[baris.length - 1];
    if (akhir && lebar + spasi + kata.lebar <= batas + 0.01) {
      akhir.push(kata);
      lebar += spasi + kata.lebar;
    } else {
      baris.push([kata]);
      lebar = kata.lebar;
    }
  }
  return baris;
}

const lebarBaris = (baris: Kata[], spasi: number) =>
  baris.reduce((n, k) => n + k.lebar, 0) + Math.max(baris.length - 1, 0) * spasi;

function gambarBaris(k: Kanvas, baris: Kata[], x: number, y: number, ukuran: number, spasi: number) {
  for (const kata of baris) {
    for (const s of kata.isi) {
      if (s.t === "\u221a") {
        // Fon lembar tidak punya tanda akar, jadi digambar dengan garis.
        const [a, b, c, d] = [0.04, 0.14, 0.27, 0.52].map((n) => x + n * ukuran);
        k.garis(a, y - ukuran * 0.33, b, y - ukuran * 0.4, 0.5);
        k.garis(b, y - ukuran * 0.4, c, y + ukuran * 0.04, 0.9);
        k.garis(c, y + ukuran * 0.04, d, y - ukuran * 0.86, 0.5);
      } else {
        k.teks(x, y, s.t, ukuran, s.tebal);
      }
      x += s.lebar;
    }
    x += spasi;
  }
}

type OpsiParagraf = {
  x?: number;
  kanan?: number;
  /** Kelipatan jarak baris seperti di Word. */
  spasi?: number;
  sebelum?: number;
  sesudah?: number;
  rataPenuh?: boolean;
  nomor?: { x: number; teks: string; tebal?: boolean };
  /** Isian yang tercetak di paragraf ini, untuk disorot di pratinjau. */
  kolom?: Kolom;
  garisBawah?: boolean;
};

type Sel = { isi: Potongan[]; tengah?: boolean };

/** Dokumen yang mengalir dari atas ke bawah dan berganti halaman sendiri. */
function dokumen(ukur: Ukur, ukuran: number, atas: number, bawah: number) {
  const halaman = [kanvas(ukur)];
  let y = atas;
  const kini = () => halaman[halaman.length - 1];
  const spasiKata = ukur(" ", ukuran, false);
  const tinggiBaris = ukuran * TINGGI;

  /** Pindah halaman bila `tinggi` tidak muat; benar bila berpindah. */
  function sediakan(tinggi: number) {
    if (y + tinggi <= bawah || y === atas) return false;
    halaman.push(kanvas(ukur));
    y = atas;
    return true;
  }

  function paragraf(isi: Potongan[], o: OpsiParagraf = {}) {
    const x = o.x ?? KIRI;
    const lebar = (o.kanan ?? KIRI + LEBAR) - x;
    const baris = susunBaris(isi, ukuran, lebar, ukur);
    const maju = tinggiBaris * (o.spasi ?? 1);
    y += o.sebelum ?? 0;
    let areaDi: Kanvas | undefined;
    // Isian yang masih kosong tetap memakan satu baris.
    (baris.length ? baris : [[]]).forEach((b, i, semua) => {
      sediakan(tinggiBaris);
      const dasar = y + ukuran * DASAR;
      if (i === 0 && o.nomor) kini().teks(o.nomor.x, dasar, o.nomor.teks, ukuran, o.nomor.tebal);
      if (o.kolom && areaDi !== kini()) {
        areaDi = kini();
        const terlebar = Math.max(0, ...semua.map((s) => lebarBaris(s, spasiKata)));
        areaDi.area(o.kolom, x, dasar, Math.min(terlebar, lebar), ukuran, (semua.length - 1 - i) * maju);
      }
      const natural = lebarBaris(b, spasiKata);
      const penuh = o.rataPenuh && i < semua.length - 1 && b.length > 1;
      gambarBaris(kini(), b, x, dasar, ukuran, penuh ? spasiKata + (lebar - natural) / (b.length - 1) : spasiKata);
      if (o.garisBawah && natural) kini().garis(x, dasar + 1.8, x + natural, dasar + 1.8, 0.9);
      y += maju;
    });
    y += o.sesudah ?? 0;
  }

  /** Satu baris tabel; tidak pernah terpotong ke halaman berikutnya. */
  function barisTabel(kolom: number[], sel: Sel[], pad: { x: number; y: number }, kepala: () => void, minimal = 0) {
    const isi = sel.map((s, i) => ({
      ...s,
      baris: susunBaris(s.isi, ukuran, kolom[i + 1] - kolom[i] - 2 * pad.x, ukur),
    }));
    const tinggi = Math.max(minimal, Math.max(1, ...isi.map((s) => s.baris.length)) * tinggiBaris + 2 * pad.y) + GARIS;
    if (sediakan(tinggi)) kepala();
    const k = kini();
    isi.forEach((s, n) => {
      const [x1, x2] = [kolom[n], kolom[n + 1]];
      const awal = y + (tinggi - s.baris.length * tinggiBaris) / 2 + ukuran * DASAR;
      s.baris.forEach((b, i) => {
        const x = s.tengah ? (x1 + x2 - lebarBaris(b, spasiKata)) / 2 : x1 + pad.x;
        gambarBaris(k, b, x, awal + i * tinggiBaris, ukuran, spasiKata);
      });
      k.garis(x1, y, x1, y + tinggi, GARIS);
    });
    const [x1, x2] = [kolom[0], kolom[kolom.length - 1]];
    k.garis(x2, y, x2, y + tinggi, GARIS);
    k.garis(x1, y + tinggi, x2, y + tinggi, GARIS);
    y += tinggi;
  }

  /** Kepala tabel penilaian: judul kolom setinggi dua baris, dan skala 1 sampai 5 di bawah `skala`. */
  function kepalaTabel(kolom: number[], judul: string[], skala: string, padY: number) {
    const k = kini();
    const tinggi = tinggiBaris + 2 * padY + GARIS;
    const akhir = kolom.length - 1;
    const n = judul.length;
    const tulis = (dari: number, sampai: number, tengah: number, t: string) =>
      k.tengah((kolom[dari] + kolom[sampai]) / 2, tengah + ukuran * 0.33, t, ukuran, true);
    judul.forEach((t, i) => tulis(i, i + 1, y + tinggi, t));
    tulis(n, akhir, y + tinggi / 2, skala);
    for (let i = n; i < akhir; i++) tulis(i, i + 1, y + tinggi * 1.5, `${i - n + 1}`);
    k.garis(kolom[0], y, kolom[akhir], y, GARIS);
    k.garis(kolom[n], y + tinggi, kolom[akhir], y + tinggi, GARIS);
    k.garis(kolom[0], y + 2 * tinggi, kolom[akhir], y + 2 * tinggi, GARIS);
    kolom.forEach((x, i) => k.garis(x, i > n && i < akhir ? y + tinggi : y, x, y + 2 * tinggi, GARIS));
    y += 2 * tinggi;
  }

  return {
    paragraf,
    barisTabel,
    kepalaTabel,
    sediakan,
    kini,
    tinggiBaris,
    turun: (n: number) => void (y += n),
    posisi: () => y,
    selesai: (): Halaman[] => halaman.map((k) => k.isi),
  };
}

type Dokumen = ReturnType<typeof dokumen>;

/** Menjaga `gambar` tetap di satu halaman: diukur dulu di kertas bayangan yang tidak ada habisnya. */
function utuh(d: Dokumen, bayangan: () => Dokumen, gambar: (d: Dokumen) => void) {
  const b = bayangan();
  const awal = b.posisi();
  gambar(b);
  d.sediakan(b.posisi() - awal);
  gambar(d);
}

/** Kepala lembar: logo di kiri, judul di kanan. */
function kop(
  d: Dokumen,
  ukur: Ukur,
  o: { x: number; lebarLogo: number; tinggi: number; sisi: number; judul: string[] },
) {
  const k = d.kini();
  const [x1, x2, x3] = [o.x, o.x + o.lebarLogo, o.x + LEBAR];
  const y = d.posisi();
  k.isi.push({ k: "logo", x: (x1 + x2 - o.sisi) / 2, y: y + (o.tinggi - o.sisi) / 2, sisi: o.sisi });
  for (const x of [x1, x2, x3]) k.garis(x, y, x, y + o.tinggi, GARIS);
  for (const yy of [y, y + o.tinggi]) k.garis(x1, yy, x3, yy, GARIS);
  const baris = o.judul.flatMap((t) => bungkus(t, x3 - x2 - 12, 12, true, ukur));
  const tinggi = 12 * TINGGI;
  const awal = y + (o.tinggi - baris.length * tinggi) / 2 + 12 * DASAR;
  baris.forEach((t, i) => k.tengah((x2 + x3) / 2, awal + i * tinggi, t, 12, true));
  d.turun(o.tinggi);
}

/** Di templat validasi, NIP ditulis tanpa spasi. */
const nipRapat = (nip: string) => {
  const angka = nip.replace(/[\s.]/g, "");
  return /^\d{18}$/.test(angka) ? angka : rapikan(nip);
};

/** Isian untuk PDF maupun templat Word, supaya keduanya selalu sama. */
export function isianValidasi(lembar: LembarValidasi, d: DataBerkas) {
  return {
    judul: rapikan(d.judul),
    nama: rapikan(d.nama),
    nim: rapikan(d.nim),
    prodi: d.prodi ? PRODI[d.prodi].nama : "",
    tanggal: formatTanggal(d),
    instrumen: INSTRUMEN[lembar.instrumen].cetak,
    validator: (p: PeranValidator) => ({ nama: rapikan(d[`${p}Nama`]), nip: nipRapat(d[`${p}Nip`]) }),
  };
}

type Isian = ReturnType<typeof isianValidasi>;

export function susunValidasi(lembar: LembarValidasi, data: DataBerkas, peran: PeranValidator, ukur: Ukur): Halaman[] {
  const susun = lembar.format === "lembar" ? susunLembarValidasi : susunPenilaian;
  return susun(isianValidasi(lembar, data), peran, ukur);
}

/** Aspek dan indikatornya diisi mahasiswa, jadi tabelnya hanya bernomor. */
const JUMLAH_BARIS = 13;

function susunLembarValidasi(i: Isian, peran: PeranValidator, ukur: Ukur): Halaman[] {
  const validator = i.validator(peran);
  const d = dokumen(ukur, 11, 72, 769.9);
  const X = { judul: 93.25, butir: 114.5, tabel: 66.6 };
  const bab = (huruf: string, t: string, o: OpsiParagraf = {}) =>
    d.paragraf([{ t, tebal: true }], { x: X.judul, nomor: { x: KIRI, teks: huruf, tebal: true }, ...o });
  const butir = (nomor: string, t: string, o: OpsiParagraf = {}) =>
    d.paragraf([{ t }], { x: X.butir, nomor: { x: X.judul, teks: nomor }, rataPenuh: true, ...o });

  kop(d, ukur, { x: X.tabel, lebarLogo: 112.5, tinggi: 66, sisi: 63, judul: ["LEMBAR VALIDASI", `INSTRUMEN ${i.instrumen.toUpperCase()}`] });
  d.turun(d.tinggiBaris + 6);
  const identitas: [string, string, Kolom][] = [
    ["Judul", i.judul, "judul"],
    ["Nama", i.nama, "nama"],
    ["NIM", i.nim, "nim"],
    ["Prodi", i.prodi, "prodi"],
  ];
  for (const [label, nilai, kolom] of identitas) {
    d.kini().teks(137, d.posisi() + 11 * DASAR, ":", 11);
    d.paragraf([{ t: nilai }], { x: 152, kanan: 512.5, nomor: { x: KIRI, teks: label }, kolom });
  }
  d.turun(d.tinggiBaris + 4);

  // Isinya ditulis mahasiswa sendiri.
  bab("A.", "Tujuan");
  d.turun(3 * d.tinggiBaris + 8);

  bab("B.", "Petunjuk Pengisian");
  butir("1.", "Berilah tanda cek (√) pada pilihan 1, 2, 3, 4, dan 5 sesuai dengan pendapat Bapak/Ibu/Saudara(i) terhadap setiap indikator.");
  d.paragraf([{ t: "Keterangan:" }], { x: X.butir });
  ["Sangat Tidak Relevan", "Tidak Relevan", "Cukup Relevan", "Relevan", "Sangat Relevan"]
    .map((t, n) => [`${n + 1}`, t])
    .reverse()
    .forEach(([n, t]) => d.paragraf([{ t }], { x: 140, nomor: { x: X.butir, teks: n } }));
  butir("2.", "Jika Bapak/Ibu/Saudara(i) memberikan komentar atau saran, silakan mengisi isian pada bagian D (Komentar atau Saran Ahli).");
  butir("3.", "Berilah tanda centang (√) pada salah satu pilihan mengenai hasil validasi Bapak/Ibu/Saudara(i) pada bagian E (Kesimpulan Validasi).", { sesudah: 8 });

  const kolom = kolomTabel(X.tabel, [620, 2100, 3706, 520, 520, 520, 520, 520]);
  const pad = { x: 5.4, y: 0 };
  const kepala = () => d.kepalaTabel(kolom, ["NO.", "Aspek validasi", "Indikator"], "JAWABAN", pad.y);
  // Judul tabel tidak ditinggal sendirian di kaki halaman.
  d.sediakan(6 * d.tinggiBaris + 8);
  bab("C.", "Penilaian", { sesudah: 4 });
  kepala();
  for (let no = 1; no <= JUMLAH_BARIS; no++) {
    const kosong = Array.from({ length: 7 }, (): Sel => ({ isi: [] }));
    d.barisTabel(kolom, [{ isi: [{ t: `${no}` }], tengah: true }, ...kosong], pad, kepala, 24);
  }
  d.turun(d.tinggiBaris + 6);

  const bayangan = () => dokumen(ukur, 11, 0, Infinity);
  const titik = [{ t: ".".repeat(148) }];
  d.sediakan(4 * d.tinggiBaris);
  bab("D.", "Komentar / Saran Ahli");
  for (let n = 0; n < 4; n++) d.paragraf(titik, { x: X.judul, sebelum: 8 });
  d.turun(d.tinggiBaris + 4);

  utuh(d, bayangan, (d) => {
    d.paragraf([{ t: "Kesimpulan Validasi", tebal: true }], { x: X.judul, nomor: { x: KIRI, teks: "E.", tebal: true } });
    d.paragraf([{ t: `Instrumen ${i.instrumen.toLowerCase()} dinyatakan:` }], { x: X.judul });
    for (const t of ["Layak digunakan tanpa revisi", "Layak digunakan dengan revisi", "Tidak layak digunakan"]) {
      const [x, y, sisi] = [X.judul + 1, d.posisi() + 3.4, 7.4];
      const k = d.kini();
      for (const n of [0, sisi]) {
        k.garis(x, y + n, x + sisi, y + n, 0.6);
        k.garis(x + n, y, x + n, y + sisi, 0.6);
      }
      d.turun(1);
      d.paragraf([{ t }], { x: X.judul + 12, sesudah: 1 });
    }
    const x = 313;
    d.paragraf([{ t: `Makassar, ${i.tanggal || TITIK_TANGGAL}` }], { x, sebelum: 12, kolom: "tanggal" });
    d.paragraf([{ t: "Ahli Validator" }], { x });
    d.turun(3 * d.tinggiBaris);
    d.paragraf([{ t: validator.nama, tebal: true }], { x, kolom: `${peran}Nama` });
    d.paragraf([{ t: `NIP. ${validator.nip}` }], { x, kolom: `${peran}Nip` });
  });
  return d.selesai();
}

const ISI_PENILAIAN: Baris[] = [
  { judul: "A. Aspek Petunjuk" },
  { no: 1, isi: "Tujuan instrumen dinyatakan dengan jelas" },
  { no: 2, isi: "Petunjuk pengisian instrumen dinyatakan dengan jelas" },
  { no: 3, isi: "Kriteria penilaian dinyatakan dengan jelas" },
  { judul: "B. Aspek Materi" },
  { no: 1, isi: "Kesesuaian dengan tujuan penilaian" },
  { no: 2, isi: "Butir instrumen dinyatakan dengan jelas" },
  { no: 3, isi: "Alternatif jawaban jelas" },
  { no: 4, isi: "Mencakup materi penelitian secara representatif" },
  { judul: "C. Aspek Bahasa" },
  { no: 1, isi: "Menggunakan bahasa Indonesia yang baik dan benar" },
  { no: 2, isi: "Menggunakan bahasa Indonesia yang sederhana dan komunikatif" },
  { no: 3, isi: "Menggunakan bahasa Indonesia yang mudah dipahami" },
  { no: 4, isi: "Kalimat tidak menimbulkan penafsiran ganda" },
];

function susunPenilaian(i: Isian, peran: PeranValidator, ukur: Ukur): Halaman[] {
  const validator = i.validator(peran);
  const d = dokumen(ukur, 12, 50, 791.9);
  const X = { judul: 90, butir: 108 };
  const bab = (d: Dokumen, huruf: string, t: string, o: OpsiParagraf) =>
    d.paragraf([{ t, tebal: true }], { x: X.judul, nomor: { x: KIRI, teks: huruf, tebal: true }, ...o });

  kop(d, ukur, {
    x: KIRI,
    lebarLogo: 88,
    tinggi: 90,
    sisi: 63,
    judul: [`LEMBAR VALIDASI INSTRUMEN ${i.instrumen.toUpperCase()}`],
  });
  d.turun(d.tinggiBaris + 6);
  const identitas: [string, string, Kolom][] = [
    ["Judul Penelitian", i.judul, "judul"],
    ["Peneliti", i.nama, "nama"],
    ["NIM", i.nim, "nim"],
    ["Validator", validator.nama, `${peran}Nama`],
  ];
  for (const [label, nilai, kolom] of identitas) {
    d.turun(1);
    d.kini().teks(179.5, d.posisi() + 12 * DASAR, ":", 12);
    d.paragraf([{ t: nilai }], { x: 193.5, kanan: 518.3, nomor: { x: 77, teks: label }, rataPenuh: true, sesudah: 4, kolom });
  }

  bab(d, "A.", "Petunjuk Pengisian Angket", { sebelum: 8, spasi: 1.25 });
  const butir = (n: number, t: string) =>
    d.paragraf([{ t }], { x: X.butir, nomor: { x: X.judul, teks: `${n}.` }, spasi: 2, rataPenuh: true });
  butir(1, "Lembar validasi ini diisi oleh validator yang menilai instrumen penelitian yang akan digunakan dalam uji coba lapangan.");
  butir(2, "Mohon kiranya bantuan Bapak/Ibu untuk memberikan validasi dengan memberi tanda centang ( √ ) pada kolom skala 1,2,3,4,5 (bagian B) sesuai dengan hasil penelitian yang Bapak/Ibu berikan, dengan skala sebagai berikut :");
  for (const t of ["5 = Sangat Sesuai", "4 = Sesuai", "3 = Cukup Sesuai", "2 = Kurang Sesuai", "1 = Tidak Sesuai"]) {
    d.paragraf([{ t }], { x: X.butir, spasi: 2 });
  }
  butir(3, "Jika ingin mengubah jawaban, maka bapak/ibu dapat memberikan = (tanda sama dengan) pada pilihan yang diganti dan memberi tanda centang ( √ ) pada kolom penggantinya.");
  butir(4, "Jika Bapak/Ibu ingin memberikan komentar ataupun saran, silahkan mengisi isian pada bagian III (Komentar atau Saran Umum).");
  butir(5, "Berilah tanda centang ( √ ) pada salah satu pilihan mengenai hasil penilaian Bapak/Ibu pada bagian IV (Kesimpulan Hasil Penilaian).");

  const kolom = kolomTabel(KIRI, [650, 5276, 620, 620, 620, 620, 620]);
  const pad = { x: 5, y: 1 };
  const kepala = () => d.kepalaTabel(kolom, ["No", "Komponen"], "Skala Penilaian", pad.y);
  d.sediakan(6 * d.tinggiBaris);
  bab(d, "C.", "Penilaian Ditinjau dari Beberapa Aspek", { sesudah: 6 });
  kepala();
  for (const b of ISI_PENILAIAN) {
    const [no, isi]: [string, Potongan] =
      "judul" in b ? ["", { t: b.judul, tebal: true }] : [`${b.no}`, { t: b.isi }];
    d.barisTabel(
      kolom,
      [
        { isi: [{ t: no }], tengah: true },
        { isi: [isi] },
        ...Array.from({ length: 5 }, (): Sel => ({ isi: [] })),
      ],
      pad,
      kepala,
    );
  }

  d.sediakan(4 * d.tinggiBaris);
  bab(d, "D.", "Komentar atau Saran Umum", { sebelum: 8, spasi: 1.25 });
  for (let n = 0; n < 5; n++) d.paragraf([{ t: ".".repeat(115) }], { x: X.judul, spasi: 1.29 });

  utuh(d, () => dokumen(ukur, 12, 0, Infinity), (d) => {
    bab(d, "E.", "Kesimpulan Hasil Penilaian", { sebelum: 7, spasi: 1.25 });
    d.paragraf([{ t: `${i.judul || TITIK_TANGGAL} dinyatakan:` }], { x: X.judul, spasi: 1.25, sesudah: 5, rataPenuh: true });
    const [x1, x2, tinggi] = [KIRI, KIRI + 38, 25.5];
    const pilihan = ["Layak digunakan di lapangan", "Layak digunakan di lapangan dengan revisi", "Tidak layak digunakan di lapangan"];
    const [k, awal] = [d.kini(), d.posisi()];
    pilihan.forEach((t, n) => {
      k.garis(x1, awal + n * tinggi, x2, awal + n * tinggi, GARIS);
      k.teks(x2 + 5, awal + (n + 0.5) * tinggi + 12 * 0.33, t, 12);
    });
    const akhir = awal + pilihan.length * tinggi;
    k.garis(x1, akhir, x2, akhir, GARIS);
    for (const x of [x1, x2]) k.garis(x, awal, x, akhir, GARIS);
    d.turun(pilihan.length * tinggi);

    const x = 317;
    d.paragraf([{ t: `Makassar, ${i.tanggal || TITIK_TANGGAL}` }], { x, sebelum: 9, spasi: 1.25, kolom: "tanggal" });
    d.paragraf([{ t: "Validator," }], { x, spasi: 1.25 });
    d.turun(4 * d.tinggiBaris);
    d.paragraf([{ t: validator.nama, tebal: true }], { x, garisBawah: true, kolom: `${peran}Nama` });
    d.paragraf([{ t: `NIP. ${validator.nip}` }], { x, kolom: `${peran}Nip` });
  });
  return d.selesai();
}
