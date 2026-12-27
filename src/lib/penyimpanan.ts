import { useSyncExternalStore } from "react";
import { DATA_KOSONG, type DataBerkas } from "./data";

/**
 * Isian disimpan di browser pengguna sendiri supaya data yang sama
 * tidak perlu diketik ulang untuk lembar berikutnya. Tidak ada yang dikirim ke server.
 */
const KUNCI = "berkas-skripsi-jtik";
const pendengar = new Set<() => void>();
let kini: DataBerkas | undefined;

function hariIni(): Pick<DataBerkas, "tanggal" | "bulan" | "tahun"> {
  const t = new Date();
  return {
    tanggal: String(t.getDate()),
    bulan: String(t.getMonth() + 1),
    tahun: String(t.getFullYear()),
  };
}

function baca(): DataBerkas {
  if (kini) return kini;
  const isi: DataBerkas = { ...DATA_KOSONG };
  try {
    const simpanan = JSON.parse(localStorage.getItem(KUNCI) ?? "{}");
    for (const k of Object.keys(isi) as (keyof DataBerkas)[]) {
      if (typeof simpanan?.[k] === "string") Object.assign(isi, { [k]: simpanan[k] });
    }
    if (!["ptik", "tekom"].includes(isi.prodi)) isi.prodi = "";
  } catch {
    // Penyimpanan diblokir atau rusak: mulai dari formulir kosong.
  }
  kini = { ...isi, ...hariIni() };
  return kini;
}

function simpan(baru: DataBerkas) {
  kini = baru;
  try {
    // Tanggal tidak disimpan: setiap kunjungan dimulai dari tanggal hari itu.
    localStorage.setItem(
      KUNCI,
      JSON.stringify({ ...baru, tanggal: "", bulan: "", tahun: "" }),
    );
  } catch {
    // Tetap bisa dipakai tanpa penyimpanan.
  }
  pendengar.forEach((f) => f());
}

export const ubahData = (sebagian: Partial<DataBerkas>) => simpan({ ...baca(), ...sebagian });

export function kosongkanData() {
  simpan({ ...DATA_KOSONG, ...hariIni() });
  try {
    localStorage.removeItem(KUNCI);
  } catch {}
}

export function useDataBerkas(): DataBerkas {
  return useSyncExternalStore(
    (f) => {
      pendengar.add(f);
      return () => pendengar.delete(f);
    },
    baca,
    () => DATA_KOSONG,
  );
}
