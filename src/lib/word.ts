import type { DataBerkas } from "./data";
import type { LembarValidasi } from "./lembar";
import { isianValidasi } from "./validasi";

export const JENIS_WORD = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const NAMA_TEMPLAT = { lembar: "lembar-validasi", penilaian: "penilaian-validasi" };

const amankan = (teks: string) =>
  teks.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!);

/**
 * Mengisi templat Word di `public/templat`. Tiap tempat isian ditulis `{{NAMA}}` di dalamnya,
 * dan isi lainnya dibiarkan supaya bisa disesuaikan mahasiswa di Word.
 */
export async function buatWord(lembar: LembarValidasi, data: DataBerkas): Promise<Blob> {
  const [{ strFromU8, strToU8, unzipSync, zipSync }, jawaban] = await Promise.all([
    import("fflate"),
    fetch(`/templat/${NAMA_TEMPLAT[lembar.format]}.docx`),
  ]);
  if (!jawaban.ok) throw new Error("Templat Word gagal dimuat.");
  const berkas = unzipSync(new Uint8Array(await jawaban.arrayBuffer()));
  const i = isianValidasi(lembar, data);
  const [satu, dua] = lembar.validator.map(i.validator);
  const isi: Record<string, string> = {
    JUDUL: i.judul,
    NAMA: i.nama,
    NIM: i.nim,
    PRODI: i.prodi,
    TANGGAL: i.tanggal,
    INSTRUMEN: i.instrumen.toUpperCase(),
    INSTRUMEN_KECIL: i.instrumen.toLowerCase(),
    VALIDATOR_1: satu.nama,
    NIP_1: satu.nip,
    VALIDATOR_2: dua.nama,
    NIP_2: dua.nip,
  };
  const dokumen = "word/document.xml";
  berkas[dokumen] = strToU8(
    strFromU8(berkas[dokumen]).replace(/\{\{(\w+)\}\}/g, (_, kunci: string) => amankan(isi[kunci] ?? "")),
  );
  return new Blob([new Uint8Array(zipSync(berkas))], { type: JENIS_WORD });
}
