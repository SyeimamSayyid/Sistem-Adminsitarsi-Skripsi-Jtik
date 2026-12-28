import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { IkonCetak, IkonPanah, IkonSimpan, IkonWa } from "@/components/ikon";
import { HakCipta } from "@/components/hak-cipta";
import { KipasBerkas } from "@/components/kipas-berkas";
import { LogoGabungan, RodaLatar } from "@/components/logo";
import { TombolMulai } from "@/components/pembuka";
import { PeragaanPengisian } from "@/components/peragaan";
import { PilihTema } from "@/components/pilih-tema";
import { PeragaanTandaTangan } from "@/components/tanda-tangan";
import { CONTOH, samarkanPejabat } from "@/lib/contoh";
import { cariLembar, TAHAP, type KodeLembar, type Lembar } from "@/lib/lembar";
import { siapkanAset } from "@/lib/pdf";
import { susunLembar } from "@/lib/tata-letak";
import { tintaUntuk } from "@/lib/tinta";

/** Angka di belakang adalah halaman yang ditampilkan, bila bukan halaman pertama. */
const YANG_MENANDATANGANI: [KodeLembar, string, number?][] = [
  ["konsultasi-proposal", "Pembimbing memberi paraf setiap bimbingan, lalu tanda tangan di bawahnya."],
  ["pengesahan-proposal", "Pembimbing I dan II, koordinator prodi, dan ketua jurusan, beserta paraf Sekjur dan stempel jurusan."],
  ["rekap-proposal", "Tiap penguji menulis saran perbaikan untuk setiap bab."],
  ["revisi-proposal", "Sama seperti pengesahan, ditambah tanda tangan Penguji I dan II."],
  ["penilaian-sistem", "Validator mencentang skala 1 sampai 5, menulis komentar, lalu tanda tangan.", 2],
];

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
  const gambar = (kode: KodeLembar, ke = 1) => {
    const lembar = cariLembar(kode)!;
    const halaman = samarkanPejabat(susunLembar(lembar, CONTOH, ukur)[ke - 1]);
    return { kode, label: lembar.label, halaman, tinta: tintaUntuk(lembar, halaman) };
  };
  return {
    // Yang paling belakang ditulis lebih dulu.
    kipas: [
      { letak: "kiri-luar", ...gambar("validasi-sistem") },
      { letak: "kanan-luar", ...gambar("rekap-proposal") },
      { letak: "kiri", ...gambar("pengesahan-proposal") },
      { letak: "kanan", ...gambar("pengesahan-skripsi") },
      { letak: "depan", ...gambar("konsultasi-hasil") },
    ],
    peragaan: gambar("konsultasi-proposal").halaman,
    ditandatangani: YANG_MENANDATANGANI.map(([kode, keterangan, ke]) => ({
      ...gambar(kode, ke),
      keterangan,
    })),
  };
}

/** Lembar validasi cukup ditampilkan sekali per jenis; sistem, media, atau angket dipilih di formulir. */
const tampilDiBeranda = (l: Lembar) => l.jenis !== "validasi" || l.instrumen === "sistem";

const PENJELASAN_TAHAP = [
  "Dari bimbingan pertama sampai Anda boleh mulai meneliti.",
  "Instrumen penelitian dinilai dulu oleh 2 dosen validator.",
  "Setelah penelitian selesai, sampai boleh ujian skripsi.",
  "Bimbingan terakhir, pengesahan, dan saran dari seminar tutup.",
];

const PERSIAPAN = [
  ["Nama, NIM, dan program studi", ""],
  ["Judul penelitian", "Persis seperti yang disetujui pembimbing."],
  ["Nama dan NIP Pembimbing I dan II", "Dosen JTIK cukup dicari di daftar, NIP-nya terisi sendiri."],
  ["Nama dan NIP Penguji I dan II", "Untuk lembar rekap saran dan pengesahan revisi."],
  ["Nama dan NIP validator", "Untuk lembar validasi, dua dosen tiap validasi."],
  ["Tanggal", "Hanya untuk lembar pengesahan dan validasi."],
  ["Hard file proposal atau skripsi", "Naskah asli sesuai pedoman penulisan skripsi, dibawa saat meminta paraf Sekjur."],
];

const HASIL = [
  { ikon: <IkonSimpan />, judul: "Simpan PDF", isi: "Tersimpan di HP atau laptop Anda." },
  { ikon: <IkonWa />, judul: "Kirim ke WA", isi: "Teruskan ke pembimbing atau teman lewat WhatsApp." },
  { ikon: <IkonCetak />, judul: "Cetak", isi: "Langsung ke printer, ukuran A4, skala 100%." },
];

export default async function Beranda() {
  const { kipas, peragaan, ditandatangani } = await contohLembar();
  return (
    <>
      <header className="relative isolate overflow-hidden bg-kepala px-4 pt-18 text-center lg:pt-10">
        <PilihTema />
        <LogoGabungan className="w-full max-w-80 sm:max-w-lg" />
        <h1 className="huruf-lebar masuk mx-auto mt-7 max-w-4xl text-balance text-[2rem] leading-[1.08] font-extrabold tracking-tight sm:text-6xl">
          Selamat datang di Berkas Skripsi JTIK UNM
        </h1>
        <p className="masuk mx-auto mt-5 max-w-xl text-balance text-lg font-medium">
          Isi data Anda sekali, lalu buat semua lembar konsultasi, pengesahan, rekap saran, dan
          validasi, dari proposal sampai ujian skripsi.
        </p>
        <div className="masuk mt-7">
          <TombolMulai />
        </div>

        <KipasBerkas lembar={kipas}>
          <div className="absolute top-11 left-1/2 -z-1 w-176 -translate-x-1/2 sm:top-24 sm:w-[125rem]">
            <RodaLatar jumlah={56} tinggiGigi={5} className="roda-naik w-full text-roda" />
          </div>
        </KipasBerkas>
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

        <div className="mt-16 sm:mt-24">
          <PeragaanTandaTangan lembar={ditandatangani}>
            <h2 className="huruf-lebar text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
              Setelah dicetak, minta tanda tangan, paraf, dan stempel
            </h2>
            <p className="mt-3 text-pretty text-lg text-redup">
              Semuanya dibubuhkan langsung di kertas, bukan dibuat oleh sistem ini.
            </p>
          </PeragaanTandaTangan>
          <p className="mt-8 rounded-xl bg-oranye-muda p-4 text-pretty sm:p-5">
            <strong>Minta paraf Sekjur (sekretaris jurusan)?</strong> Silahkan bawa hard file
            proposal atau skripsi Anda (naskah asli sesuai pedoman penulisan skripsi).
          </p>
        </div>

        <h2 className="huruf-lebar mt-16 max-w-2xl text-balance text-3xl font-extrabold tracking-tight sm:mt-24 sm:text-4xl">
          Tiga belas lembar, mengikuti tahap skripsi Anda
        </h2>
        <ol className="mt-8 grid gap-10 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4">
          {TAHAP.map((t, i) => (
            <li key={t.nama} className="border-t-4 border-oranye pt-4">
              <h3 className="text-xl font-bold">
                {i + 1}. {t.nama}
              </h3>
              <p className="mt-1 text-redup lg:min-h-18">{PENJELASAN_TAHAP[i]}</p>
              <ul className="mt-4 grid gap-2">
                {t.lembar.filter(tampilDiBeranda).map((l) => (
                  <li key={l.kode}>
                    <Link
                      href={`/isi/${l.kode}`}
                      className="group flex items-center gap-3 rounded-xl bg-kartu px-4 py-3.5 transition-colors hover:bg-oranye hover:text-navy focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-oranye-tua"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{l.label}</span>
                        <span className="block text-sm text-redup transition-colors group-hover:text-navy">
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

        <div className="mt-16 grid gap-10 rounded-2xl bg-navy p-6 text-white sm:mt-20 sm:p-10 md:grid-cols-2 md:gap-14">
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
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-oranye text-navy">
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
