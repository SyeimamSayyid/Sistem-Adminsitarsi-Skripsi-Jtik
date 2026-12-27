/**
 * Data pejabat yang tercetak di lembar pengesahan.
 * Jika ada pergantian ketua jurusan atau koordinator prodi, cukup ubah berkas ini.
 */
export type Pejabat = { nama: string; nip: string };

export const JURUSAN = "Teknik Informatika dan Komputer";

export const KETUA_JURUSAN: Pejabat = {
  nama: "Dr. Ir. Abdul Muis Mappalotteng, S.Pd., M.Pd., M.T., IPM.",
  nip: "196910181994031001",
};

export type KodeProdi = "ptik" | "tekom";

export const PRODI: Record<
  KodeProdi,
  { nama: string; namaTandaTangan: string; koordinator: Pejabat }
> = {
  ptik: {
    nama: "Pendidikan Teknik Informatika dan Komputer",
    namaTandaTangan: "Pend. Teknik Informatika dan Komputer",
    koordinator: { nama: "Dr. Fathahillah, S.Pd., M.Eng.", nip: "198603262015041001" },
  },
  tekom: {
    nama: "Teknik Komputer",
    namaTandaTangan: "Teknik Komputer",
    koordinator: { nama: "Abd. Rahman Patta, S.Kom., M.T., Ph.D.", nip: "198212152015041001" },
  },
};
