export type KodeLembar =
  | "konsultasi-proposal"
  | "pengesahan-proposal"
  | "rekap-proposal"
  | "revisi-proposal"
  | "konsultasi-hasil"
  | "pengesahan-hasil"
  | "rekap-hasil"
  | "revisi-hasil"
  | "konsultasi-skripsi"
  | "pengesahan-skripsi"
  | "rekap-tutup"
  | `validasi-${Instrumen}`
  | `penilaian-${Instrumen}`;

/** Yang divalidasi. */
export type Instrumen = "sistem" | "media" | "angket";

/** Validator tiap instrumen bisa berbeda, jadi disimpan terpisah. */
export type PeranValidator = `${Instrumen}${1 | 2}`;

/** `cetak` adalah sebutannya di judul lembar. */
export const INSTRUMEN: Record<Instrumen, { nama: string; cetak: string; sebelum: string }> = {
  sistem: { nama: "Sistem", cetak: "Uji Sistem", sebelum: "sebelum dipakai untuk menguji sistem" },
  media: { nama: "Media", cetak: "Media", sebelum: "sebelum media dipakai dalam penelitian" },
  angket: { nama: "Angket", cetak: "Angket Penelitian", sebelum: "sebelum disebar ke responden" },
};

type Dasar = {
  kode: KodeLembar;
  label: string;
  namaBerkas: string;
  /** Penjelasan singkat untuk halaman pengenalan. */
  kegunaan: string;
  /** Penjelasan di formulir saat lembar ini dipilih: gunanya, lalu waktunya. */
  guna: string;
  kapan: string;
};

export type LembarKonsultasi = Dasar & { jenis: "konsultasi"; judulLembar: string };

export type LembarPengesahan = Dasar & {
  jenis: "pengesahan";
  judulLembar: string[];
  /** Kalimat pernyataan; bagian kedua dicetak tebal seperti di template. */
  pernyataan: [biasa: string, tebal: string];
  penanggap: boolean;
  /** Jarak dari pernyataan ke baris tanggal, mengikuti template masing-masing. */
  jarakTanggal: number;
};

export type LembarRekap = Dasar & {
  jenis: "rekap";
  judulLembar: string;
  /** Isi kolom "BAB/Bagian Skripsi", satu baris tabel untuk tiap bagian. */
  bagian: string[];
};

/**
 * Lembar yang diisi validator: `lembar` adalah lembar validasinya, `penilaian` menilai lembar validasi itu.
 * Isinya ada di `validasi.ts` dan templat Word-nya di `public/templat`.
 */
export type LembarValidasi = Dasar & {
  jenis: "validasi";
  format: "lembar" | "penilaian";
  instrumen: Instrumen;
  validator: PeranValidator[];
};

export type Lembar = LembarKonsultasi | LembarPengesahan | LembarRekap | LembarValidasi;

export const PENJELASAN_VALIDASI =
  "Validasi sistem, angket, atau media merupakan salah satu langkah wajib dalam skripsi. " +
  "Tiap validasi membutuhkan 2 dosen validator. Contohnya, kalau Anda memvalidasi sistem dan angket, " +
  "siapkan 2 validator untuk sistem dan 2 validator untuk angket.";

function lembarValidasi(instrumen: Instrumen): LembarValidasi[] {
  const { cetak, sebelum } = INSTRUMEN[instrumen];
  const validator: PeranValidator[] = [`${instrumen}1`, `${instrumen}2`];
  const sebutan = cetak.toLowerCase();
  return [
    {
      kode: `validasi-${instrumen}`,
      jenis: "validasi",
      format: "lembar",
      instrumen,
      label: "Lembar validasi",
      namaBerkas: `Lembar Validasi Instrumen ${cetak}`,
      kegunaan: "Untuk sistem, media, atau angket, satu rangkap per validator",
      guna: `Tempat dosen validator menilai instrumen ${sebutan} Anda, satu rangkap untuk tiap validator.`,
      kapan: `Setelah instrumen selesai disusun, ${sebelum}.`,
      validator,
    },
    {
      kode: `penilaian-${instrumen}`,
      jenis: "validasi",
      format: "penilaian",
      instrumen,
      label: "Penilaian lembar validasi",
      namaBerkas: `Penilaian Lembar Validasi ${cetak}`,
      kegunaan: "Menilai lembar validasinya, satu rangkap per validator",
      guna: `Penilaian dosen validator atas lembar validasi ${sebutan} Anda: petunjuk, materi, dan bahasanya.`,
      kapan: `Bersama lembar validasi ${sebutan}, ${sebelum}.`,
      validator,
    },
  ];
}

export const TAHAP: { nama: string; lembar: Lembar[] }[] = [
  {
    nama: "Proposal penelitian",
    lembar: [
      {
        kode: "konsultasi-proposal",
        jenis: "konsultasi",
        label: "Konsultasi",
        namaBerkas: "Lembar Konsultasi Proposal Penelitian",
        kegunaan: "Catatan bimbingan proposal, satu halaman per pembimbing",
        guna: "Mencatat setiap bimbingan proposal Anda dengan Pembimbing I dan Pembimbing II, satu halaman untuk tiap pembimbing.",
        kapan: "Sejak bimbingan proposal pertama sampai proposal disetujui.",
        judulLembar: "LEMBAR KONSULTASI PROPOSAL PENELITIAN",
      },
      {
        kode: "pengesahan-proposal",
        jenis: "pengesahan",
        label: "Pengesahan",
        namaBerkas: "Lembar Pengesahan Proposal Penelitian",
        kegunaan: "Syarat seminar proposal penelitian",
        guna: "Menyatakan proposal Anda sudah diperiksa pembimbing dan memenuhi syarat untuk seminar proposal penelitian.",
        kapan: "Setelah bimbingan proposal selesai, sebelum seminar proposal.",
        judulLembar: ["LEMBAR PENGESAHAN", "PROPOSAL PENELITIAN"],
        pernyataan: [
          "Setelah proposal penelitian yang disusun oleh mahasiswa tersebut kami periksa, maka dinyatakan memenuhi syarat untuk melaksanakan",
          "seminar proposal penelitian.",
        ],
        penanggap: false,
        jarakTanggal: 41.6,
      },
      {
        kode: "rekap-proposal",
        jenis: "rekap",
        label: "Rekap saran",
        namaBerkas: "Lembar Rekap Saran Seminar Proposal",
        kegunaan: "Saran perbaikan dari seminar proposal, satu halaman per penguji",
        guna: "Tempat penguji menuliskan saran perbaikan untuk BAB I sampai BAB III, lampiran, dan daftar pustaka, satu halaman untuk tiap penguji.",
        kapan: "Saat seminar proposal, lalu menjadi pegangan Anda selama revisi.",
        judulLembar: "LEMBAR REKAP SARAN/PERBAIKAN SEMINAR PROPOSAL",
        bagian: ["BAB I", "BAB II", "BAB III", "Lampiran/Daftar Pustaka"],
      },
      {
        kode: "revisi-proposal",
        jenis: "pengesahan",
        label: "Pengesahan revisi",
        namaBerkas: "Lembar Pengesahan Revisi Proposal Penelitian",
        kegunaan: "Syarat mulai melaksanakan penelitian",
        guna: "Menyatakan revisi proposal Anda sudah diperiksa dan Anda memenuhi syarat untuk melaksanakan penelitian.",
        kapan: "Setelah seminar proposal, saat semua saran penguji sudah diperbaiki.",
        judulLembar: ["LEMBAR PENGESAHAN", "REVISI PROPOSAL PENELITIAN"],
        pernyataan: [
          "Setelah revisi proposal penelitian yang disusun oleh mahasiswa tersebut kami periksa, maka dinyatakan memenuhi syarat untuk melaksanakan",
          "penelitian.",
        ],
        penanggap: true,
        jarakTanggal: 25.2,
      },
    ],
  },
  {
    nama: "Validasi",
    lembar: (Object.keys(INSTRUMEN) as Instrumen[]).flatMap(lembarValidasi),
  },
  {
    nama: "Hasil penelitian",
    lembar: [
      {
        kode: "konsultasi-hasil",
        jenis: "konsultasi",
        label: "Konsultasi",
        namaBerkas: "Lembar Konsultasi Hasil Penelitian",
        kegunaan: "Catatan bimbingan hasil, satu halaman per pembimbing",
        guna: "Mencatat setiap bimbingan hasil penelitian Anda dengan Pembimbing I dan Pembimbing II, satu halaman untuk tiap pembimbing.",
        kapan: "Selama menyusun hasil penelitian sampai disetujui untuk diseminarkan.",
        judulLembar: "LEMBAR KONSULTASI HASIL PENELITIAN",
      },
      {
        kode: "pengesahan-hasil",
        jenis: "pengesahan",
        label: "Pengesahan",
        namaBerkas: "Lembar Pengesahan Hasil Penelitian",
        kegunaan: "Syarat seminar hasil penelitian",
        guna: "Menyatakan hasil penelitian Anda sudah diperiksa pembimbing dan memenuhi syarat untuk seminar hasil penelitian.",
        kapan: "Setelah bimbingan hasil selesai, sebelum seminar hasil.",
        judulLembar: ["LEMBAR PENGESAHAN", "HASIL PENELITIAN"],
        pernyataan: [
          "Setelah hasil penelitian yang disusun oleh mahasiswa tersebut kami periksa, maka dinyatakan memenuhi syarat untuk melaksanakan",
          "seminar hasil penelitian.",
        ],
        penanggap: false,
        jarakTanggal: 41.6,
      },
      {
        kode: "rekap-hasil",
        jenis: "rekap",
        label: "Rekap saran",
        namaBerkas: "Lembar Rekap Saran Seminar Hasil",
        kegunaan: "Saran perbaikan dari seminar hasil, satu halaman per penguji",
        guna: "Tempat penguji menuliskan saran perbaikan untuk BAB IV, BAB V, daftar pustaka, dan lampiran, satu halaman untuk tiap penguji.",
        kapan: "Saat seminar hasil, lalu menjadi pegangan Anda selama revisi.",
        judulLembar: "LEMBAR REKAP SARAN/PERBAIKAN SEMINAR HASIL",
        bagian: ["BAB IV", "BAB V", "Daftar Pustaka/Lampiran"],
      },
      {
        kode: "revisi-hasil",
        jenis: "pengesahan",
        label: "Pengesahan revisi",
        namaBerkas: "Lembar Pengesahan Revisi Hasil Penelitian",
        kegunaan: "Syarat melaksanakan ujian skripsi",
        guna: "Menyatakan revisi hasil penelitian Anda sudah diperiksa dan Anda memenuhi syarat untuk melaksanakan ujian skripsi.",
        kapan: "Setelah seminar hasil, saat semua saran penguji sudah diperbaiki.",
        judulLembar: ["LEMBAR PENGESAHAN", "REVISI HASIL PENELITIAN"],
        pernyataan: [
          "Setelah revisi hasil penelitian yang disusun oleh mahasiswa tersebut kami periksa, maka dinyatakan memenuhi syarat untuk melaksanakan",
          "Ujian Skripsi.",
        ],
        penanggap: true,
        jarakTanggal: 25.2,
      },
    ],
  },
  {
    nama: "Skripsi",
    lembar: [
      {
        kode: "konsultasi-skripsi",
        jenis: "konsultasi",
        label: "Konsultasi",
        namaBerkas: "Lembar Konsultasi Skripsi",
        kegunaan: "Catatan bimbingan skripsi, satu halaman per pembimbing",
        guna: "Mencatat setiap bimbingan skripsi Anda dengan Pembimbing I dan Pembimbing II, satu halaman untuk tiap pembimbing.",
        kapan: "Selama merampungkan skripsi menjelang ujian.",
        judulLembar: "LEMBAR KONSULTASI SKRIPSI",
      },
      {
        kode: "pengesahan-skripsi",
        jenis: "pengesahan",
        label: "Pengesahan",
        namaBerkas: "Lembar Pengesahan Skripsi",
        kegunaan: "Syarat melaksanakan ujian skripsi",
        guna: "Menyatakan skripsi Anda sudah diperiksa pembimbing dan memenuhi syarat untuk melaksanakan ujian skripsi.",
        kapan: "Setelah bimbingan skripsi selesai, sebelum ujian skripsi.",
        judulLembar: ["LEMBAR PENGESAHAN SKRIPSI"],
        pernyataan: [
          "Setelah skripsi yang disusun oleh mahasiswa tersebut kami periksa, maka dinyatakan memenuhi syarat untuk melaksanakan",
          "Ujian Skripsi.",
        ],
        penanggap: false,
        jarakTanggal: 25.2,
      },
      {
        kode: "rekap-tutup",
        jenis: "rekap",
        label: "Rekap saran",
        namaBerkas: "Lembar Rekap Saran Seminar Tutup",
        kegunaan: "Saran perbaikan dari seminar tutup, satu halaman per penguji",
        guna: "Tempat penguji menuliskan saran perbaikan dari sampul sampai BAB V, daftar pustaka, dan lampiran, satu halaman untuk tiap penguji.",
        kapan: "Saat seminar tutup, lalu menjadi pegangan Anda selama perbaikan terakhir.",
        judulLembar: "LEMBAR REKAP SARAN/PERBAIKAN SEMINAR TUTUP",
        bagian: ["Sampul", "BAB I", "BAB II", "BAB III", "BAB IV", "BAB V", "Daftar Pustaka/Lampiran"],
      },
    ],
  },
];

export const SEMUA_LEMBAR = TAHAP.flatMap((t) => t.lembar);

export function cariLembar(kode: string | undefined): Lembar | undefined {
  return SEMUA_LEMBAR.find((l) => l.kode === kode);
}

/** Yang perlu dilakukan mahasiswa dengan lembar yang sudah dicetak. */
export function setelahDicetak(lembar: Lembar): string {
  if (lembar.jenis === "konsultasi") {
    return "Bawa setiap kali bimbingan. Tanggal, keterangan, dan paraf ditulis tangan.";
  }
  if (lembar.jenis === "rekap") {
    return "Berikan satu halaman ke tiap penguji. Kolom saran ditulis tangan.";
  }
  if (lembar.jenis === "validasi") {
    return "Berikan satu rangkap ke tiap validator bersama instrumennya. Skala 1 sampai 5, komentar, dan kesimpulan diisi validator, lalu ditandatangani.";
  }
  const penguji = lembar.penanggap ? "Penguji I dan II, " : "";
  return `Minta tanda tangan Pembimbing I dan II, ${penguji}koordinator prodi, dan ketua jurusan, beserta stempel jurusan dan paraf Sekjur (sekretaris jurusan).`;
}

/** Yang harus dibawa saat meminta paraf Sekjur; hanya untuk lembar pengesahan. */
export function syaratParafSekjur(lembar: Lembar): string | undefined {
  if (lembar.jenis !== "pengesahan") return undefined;
  const berkas = lembar.kode.endsWith("proposal") ? "proposal" : "skripsi";
  return `Saat meminta paraf Sekjur, silahkan bawa hard file ${berkas} Anda (naskah asli sesuai pedoman penulisan skripsi).`;
}
