import type { Pejabat } from "./pejabat";

/** Halaman resmi untuk mencari dosen yang belum ada di daftar. */
export const TAUTAN_DATA_DOSEN = "https://ft.unm.ac.id/profil/dosen/";

/**
 * Daftar dosen JTIK, urut abjad menurut nama tanpa gelar depan.
 * Nama tercetak di lembar persis seperti tertulis di sini, jadi sertakan gelarnya.
 */
export const DAFTAR_DOSEN: Pejabat[] = [
  { nama: "Abd Salam At Taqwa, S.Pd., M.Kom.", nip: "199810242025061007" },
  { nama: "Abd. Rahman Patta, S.Kom., M.T., Ph.D.", nip: "198212152015041001" },
  { nama: "Dr. Ir. Abdul Muis Mappalotteng, S.Pd., M.Pd., M.T., IPM.", nip: "196910181994031001" },
  { nama: "Dr. Eng. Abdul Wahid, S.Kom., M.Kom.", nip: "197908202009121002" },
  { nama: "Ainun Nida Rifqi, S.Psi., M.Psi.T.", nip: "199310212025062007" },
  { nama: "Alifya NFH, S.Pd., M.Pd.", nip: "199204012018032001" },
  { nama: "Dr. Anas Arfandi, S.Pd., M.Pd.", nip: "198009202005011002" },
  { nama: "Andi Akram Nur Risal, S.Pd., M.Kom.", nip: "199209072019031014" },
  { nama: "Andi Baso Kaswar, S.Pd., M.Kom.", nip: "199302152019031012" },
  { nama: "Asmaul Husnah Nasrullah, M.Kom.", nip: "198610112023211020" },
  { nama: "Aulyah Zakilah Ifani, M.Kom.", nip: "199712222025062010" },
  { nama: "Ayu Hasnining, M.Kom.", nip: "199404102024062002" },
  { nama: "Ayu Lestari, S.Pd., M.Pd.", nip: "199805312025062013" },
  { nama: "Ayu Tri Wardani, S.Pd., M.Pd.", nip: "199210312023212024" },
  { nama: "Baso Ilyas, M.Pd.", nip: "199110102025061007" },
  { nama: "Dewi Fatmarani Surianto, S.Kom., M.Kom.", nip: "199409242022032025" },
  { nama: "Dwi Rezky Anandari Sulaiman, S.Psi., M.Si.", nip: "199106292019032015" },
  { nama: "Dyah Darma Andayani, S.T., M.Tel.Eng.", nip: "197511152000032002" },
  { nama: "Dyah Vitalocca, S.T., M.Pd.", nip: "198404122014042001" },
  { nama: "Fadhlirrahman Baso, S.Pd., M.Pd.", nip: "199401222022031013" },
  { nama: "Dr. Fathahillah, S.Pd., M.Eng.", nip: "198603262015041001" },
  { nama: "Fhatiah Adiba, S.Pd., M.Cs.", nip: "199207282019032024" },
  { nama: "Figur Muhammad, S.Kom., M.Kom.", nip: "199708072025061007" },
  { nama: "Dr. Haekal Febriansyah Ramadhan, S.T., M.Pd., M.T.", nip: "199702072024061002" },
  { nama: "Irwansyah Suwahyu, S.Pd.I., M.Pd.", nip: "199208092019031011" },
  { nama: "Dr. Iwan Suhardi, S.T., M.T.", nip: "197002071997021001" },
  { nama: "Dr. Eng. Jumadi Mabe Parenreng, S.ST., M.Kom.", nip: "197811032010121002" },
  { nama: "Kurnia Prima Putra, S.Kom., M.T.", nip: "199011182022031009" },
  { nama: "Kurnia Wahyu Prima, S.Pd., M.Pd.T.", nip: "199610012024061002" },
  { nama: "M. Miftach Fakhri, S.Kom., M.Pd.", nip: "199010012022031007" },
  { nama: "M. Syahid Nur Wahid, S.Pd., M.Pd.", nip: "199310052022031005" },
  { nama: "Marwan Ramdhany Edy, S.Pd., M.Kom.", nip: "199203062022031002" },
  { nama: "Muh. Akbar, S.Pd., M.Pd.", nip: "199209262023211012" },
  { nama: "Muh. Asyam Samjas, S.Pd., M.Pd.", nip: "199902042025061009" },
  { nama: "Muh. Ihsan Zulfikar, S.Pd., M.Pd.", nip: "199601242024061001" },
  { nama: "Muhammad Ayat Hidayat, S.T., M.T.", nip: "199108202019031008" },
  { nama: "Muhammad Fadhlullah KH.TQ, S.Si., M.C.S.(AI).", nip: "199709182025061003" },
  { nama: "Muhammad Fajar B, S.Pd., M.Cs.", nip: "199409202022031010" },
  { nama: "Dr. Muliadi, S.Pd., M.T.", nip: "197411162001121001" },
  { nama: "Mushaf, S.Kom., M.Kom.", nip: "199408112024061001" },
  { nama: "Dr. Ir. Mustari Lamada, S.Pd., M.T.", nip: "197505052005011001" },
  { nama: "Ninik Rahayu Ashadi, S.Pd., M.Pd.", nip: "199107282019032014" },
  { nama: "Nur Azizah Eka Budiarti, M.Kom.", nip: "199707312024062001" },
  { nama: "Nurmayanti, M.Pd.", nip: "199412112025062003" },
  { nama: "Nurul Mukhlisah Abdal, S.Si., M.Si.", nip: "199011202019032023" },
  { nama: "Ir. Rahmaniar, S.Kom., M.Kom.", nip: "199512292025062008" },
  { nama: "Prof. Dr. Ir. Ridwan Daud Mahande, S.Pd., M.Pd., IPM.", nip: "198408042019031005" },
  { nama: "Dr. Sanatang, S.Pd., M.T.", nip: "197507202010122001" },
  { nama: "Dr. Satria Gunawan Zain, S.Pd., M.T.", nip: "198008092010121002" },
  { nama: "Shabrina Syntha Dewi, S.Pd., M.Pd.", nip: "199310052019032026" },
  { nama: "Suhartono, S.Kom., M.Kom.", nip: "197611032010121001" },
  { nama: "Prof. Dr. H. Syahrul, M.Pd.", nip: "196210051987021001" },
  { nama: "Veronika Asri Tandirerung, S.Pd., M.Pd.", nip: "198901152015042001" },
  { nama: "Wahyu Hidayat M, S.Pd., M.Pd.", nip: "199205152022031007" },
  { nama: "Wirawan Setialaksana, S.Pd., M.Sc.", nip: "199002062019031014" },
  { nama: "Zainuddin, S.Pd., M.Pd.", nip: "199512302024061003" },
];

const sederhana = (teks: string) =>
  teks
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export const angkaNip = (nip: string) => nip.replace(/\D/g, "");

const GELAR_DEPAN = new Set(["prof", "dr", "drs", "dra", "ir", "h", "hj", "eng"]);

/** Nama tanpa gelar depan dan belakang, untuk mengenali orang yang sama. */
export const namaInti = (nama: string) =>
  sederhana(nama.split(",")[0])
    .split(" ")
    .filter((k) => !GELAR_DEPAN.has(k))
    .join(" ");

export function pemilikNip(nip: string): Pejabat | undefined {
  return DAFTAR_DOSEN.find((d) => d.nip === angkaNip(nip));
}

/** Mencari dari potongan nama dengan urutan bebas, atau dari awal NIP. */
export function saringDosen(kueri: string): Pejabat[] {
  const kata = sederhana(kueri).split(" ").filter(Boolean);
  const nip = angkaNip(kueri);
  return DAFTAR_DOSEN.filter((d) => {
    const nama = sederhana(d.nama);
    return kata.every((k) => nama.includes(k)) || (nip.length > 3 && d.nip.startsWith(nip));
  });
}

/** Apakah nama yang diketik masih merujuk ke dosen ini, misalnya hanya gelarnya berubah. */
export function masihSama(nama: string, dosen: Pejabat): boolean {
  const ketikan = namaInti(nama).split(" ");
  return namaInti(dosen.nama)
    .split(" ")
    .some((k) => k.length > 3 && ketikan.includes(k));
}

/** Dosen di daftar yang menjadi asal isian ini, termasuk bila tulisannya sudah diperbaiki. */
export function dosenAsal(nama: string, nip: string): Pejabat | undefined {
  const pemilik = pemilikNip(nip);
  return pemilik && masihSama(nama, pemilik) ? pemilik : undefined;
}
