export type Tema = "perangkat" | "terang" | "gelap";

export const KUNCI_TEMA = "tema-berkas-skripsi-jtik";

/**
 * Dijalankan di <head> sebelum halaman tampil, supaya tema pilihan pengguna tidak berkedip dulu.
 * Tanpa atribut data-tema, warnanya mengikuti tema perangkat lewat CSS.
 */
export const SKRIP_TEMA = `try{var t=localStorage.getItem("${KUNCI_TEMA}");if(t==="terang"||t==="gelap")document.documentElement.dataset.tema=t}catch(e){}`;

/** Warna bilah alamat browser di HP; sama dengan --color-kepala di globals.css. */
export const WARNA_KEPALA = { terang: "#f6871f", gelap: "#101d4d" };
