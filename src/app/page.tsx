import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { IkonCetak, IkonPanah, IkonSimpan, IkonWa } from "@/components/ikon";
import { HakCipta } from "@/components/hak-cipta";
import { LogoGabungan, RodaLatar } from "@/components/logo";
import { TombolMulai } from "@/components/pembuka";
import { KertasMengisi, PeragaanPengisian } from "@/components/peragaan";
import { Pratinjau } from "@/components/pratinjau";
import { CONTOH } from "@/lib/contoh";
import { cariLembar, TAHAP, type KodeLembar } from "@/lib/lembar";
import { siapkanAset } from "@/lib/pdf";
import { susunLembar } from "@/lib/tata-letak";

/** Contoh lembar digambar saat build, dari tata letak yang sama dengan PDF-nya. */
async function contohLembar() {
  "use cache";
  cacheLife("max");
  const berkas = (nama: string) =>
    new Uint8Array(readFileSync(join(process.cwd(), "public", nama)));
  const { ukur } = siapkanAset(
    berkas("fonts/Tinos-Regular.ttf"),
    berkas("fonts/Tinos-Bold.ttf"),
    berkas("logo-unm.jpg"),
  );
  const gambar = (kode: KodeLembar) => susunLembar(cariLembar(kode)!, CONTOH, ukur)[0];
  return {
    // Yang paling belakang ditulis lebih dulu.
    belakang: [
      { letak: "kanan-luar", halaman: gambar("rekap-proposal") },
      { letak: "kiri", halaman: gambar("pengesahan-proposal") },
      { letak: "kanan", halaman: gambar("pengesahan-skripsi") },
    ],
    depan: gambar("konsultasi-hasil"),
    peragaan: gambar("konsultasi-proposal"),
  };
}

const PENJELASAN_TAHAP = [
  "Dari bimbingan pertama sampai Anda boleh mulai meneliti.",
  "Setelah penelitian selesai, sampai boleh ujian skripsi.",
  "Bimbingan terakhir, pengesahan, dan saran dari seminar tutup.",
];

const PERSIAPAN = [
  ["Nama, NIM, dan program studi", ""],
  ["Judul penelitian", "Persis seperti yang disetujui pembimbing."],
  ["Nama dan NIP Pembimbing I dan II", "Dosen JTIK cukup dicari di daftar, NIP-nya terisi sendiri."],
  ["Nama dan NIP Penguji I dan II", "Untuk lembar rekap saran dan pengesahan revisi."],
  ["Tanggal pengesahan", "Hanya untuk lembar pengesahan."],
];

const HASIL = [
  { ikon: <IkonSimpan />, judul: "Simpan PDF", isi: "Tersimpan di HP atau laptop Anda." },
  { ikon: <IkonWa />, judul: "Kirim ke WA", isi: "Teruskan ke pembimbing atau teman lewat WhatsApp." },
  { ikon: <IkonCetak />, judul: "Cetak", isi: "Langsung ke printer, ukuran A4, skala 100%." },
];

export default async function Beranda() {
  const { belakang, depan, peragaan } = await contohLembar();
  return (
    <>
      <header className="relative isolate overflow-hidden bg-oranye px-4 pt-8 text-center sm:pt-10">
        <LogoGabungan className="w-full max-w-80 sm:max-w-lg" />
        <h1 className="huruf-lebar masuk mx-auto mt-7 max-w-4xl text-balance text-[2rem] leading-[1.08] font-extrabold tracking-tight sm:text-6xl">
          Selamat datang di Berkas Skripsi JTIK UNM
        </h1>
        <p className="masuk mx-auto mt-5 max-w-xl text-balance text-lg font-medium">
          Isi data Anda sekali, lalu buat semua lembar konsultasi, pengesahan, dan rekap saran,
          dari proposal sampai ujian skripsi.
        </p>
        <div className="masuk mt-7">
          <TombolMulai />
        </div>

        <div aria-hidden className="relative mt-10 sm:mt-12">
          <div className="absolute -top-3 left-1/2 -z-1 w-176 -translate-x-1/2 sm:top-10 sm:w-[125rem]">
            <RodaLatar jumlah={56} tinggiGigi={5} className="roda-naik w-full text-tinta" />
          </div>
          <div className="kipas mx-auto h-60 max-w-3xl pt-9 sm:h-72 sm:pt-0">
            {belakang.map((l) => (
              <div key={l.letak} data-letak={l.letak} className="kipas-kertas bg-white">
                <Pratinjau halaman={l.halaman} />
              </div>
            ))}
            <div data-letak="depan" className="kipas-kertas bg-white">
              <KertasMengisi halaman={depan} />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <PeragaanPengisian halaman={peragaan}>
          <h2 className="huruf-lebar text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
            Isi formulir, lembarnya langsung terisi
          </h2>
          <p className="mt-3 text-pretty text-lg text-redup">
            Ketik data Anda, lalu pilih dosen dari daftar. NIP-nya ikut terisi, dan yang tampil di
            layar sama dengan yang tercetak.
          </p>
        </PeragaanPengisian>

        <h2 className="huruf-lebar mt-16 max-w-2xl text-balance text-3xl font-extrabold tracking-tight sm:mt-24 sm:text-4xl">
          Sebelas lembar, mengikuti tahap skripsi Anda
        </h2>
        <ol className="mt-8 grid gap-10 md:grid-cols-3 md:gap-6">
          {TAHAP.map((t, i) => (
            <li key={t.nama} className="border-t-4 border-oranye pt-4">
              <h3 className="text-xl font-bold">
                {i + 1}. {t.nama}
              </h3>
              <p className="mt-1 text-redup md:min-h-12">{PENJELASAN_TAHAP[i]}</p>
              <ul className="mt-4 grid gap-2">
                {t.lembar.map((l) => (
                  <li key={l.kode}>
                    <Link
                      href={`/isi/${l.kode}`}
                      className="group flex items-center gap-3 rounded-xl bg-white px-4 py-3.5 transition-colors hover:bg-oranye focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-oranye-tua"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{l.label}</span>
                        <span className="block text-sm text-redup transition-colors group-hover:text-tinta">
                          {l.kegunaan}
                        </span>
                      </span>
                      <span className="transition-transform duration-300 group-hover:translate-x-1">
                        <IkonPanah />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-10 rounded-2xl bg-tinta p-6 text-white sm:mt-20 sm:p-10 md:grid-cols-2 md:gap-14">
          <section>
            <h2 className="huruf-lebar text-2xl font-extrabold tracking-tight">Siapkan dulu</h2>
            <ul className="mt-5 grid gap-4">
              {PERSIAPAN.map(([judul, isi]) => (
                <li key={judul}>
                  <p className="font-semibold">{judul}</p>
                  {isi && <p className="text-white/80">{isi}</p>}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="huruf-lebar text-2xl font-extrabold tracking-tight">Setelah diisi</h2>
            <ul className="mt-5 grid gap-5">
              {HASIL.map((h) => (
                <li key={h.judul} className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-oranye text-tinta">
                    {h.ikon}
                  </span>
                  <div>
                    <p className="font-semibold">{h.judul}</p>
                    <p className="text-white/80">{h.isi}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-white/25 pt-5 text-white/80">
              Isian Anda tidak dikirim ke server. Data hanya tersimpan di browser yang Anda pakai.
            </p>
          </section>
        </div>
      </main>

      <HakCipta className="pb-8" />
    </>
  );
}
