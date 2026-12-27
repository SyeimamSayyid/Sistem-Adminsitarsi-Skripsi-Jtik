import Link from "next/link";
import { PilihTema } from "@/components/pilih-tema";

export default function TidakDitemukan() {
  return (
    <main className="relative grid min-h-dvh place-content-center gap-4 bg-kepala px-6 text-center">
      <PilihTema />
      <h1 className="huruf-lebar text-4xl font-extrabold">Halaman tidak ditemukan</h1>
      <p className="font-medium">Alamatnya mungkin salah ketik. Kembali ke beranda untuk memilih lembar.</p>
      <Link
        href="/"
        className="mx-auto rounded-lg bg-utama px-6 py-3 font-bold text-atas-utama hover:bg-utama-tua focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        Ke beranda
      </Link>
    </main>
  );
}
