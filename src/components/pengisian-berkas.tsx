"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BULAN, JUDUL_MAKS, type Kolom } from "@/lib/data";
import { cariLembar, PENJELASAN_VALIDASI, type KodeLembar, type Lembar } from "@/lib/lembar";
import { buatPdf, muatAset, type Aset } from "@/lib/pdf";
import { JURUSAN, KETUA_JURUSAN, PRODI, type KodeProdi } from "@/lib/pejabat";
import { kosongkanData, ubahData, useDataBerkas } from "@/lib/penyimpanan";
import {
  bertanggal,
  jumlahWajib,
  NAMA_PERAN,
  nipTercetak,
  peranTercetak,
  periksa,
  periksaDosen,
  prodiTercetak,
} from "@/lib/periksa";
import { susunLembar, susunPerDosen } from "@/lib/tata-letak";
import { buatWord } from "@/lib/word";
import { PanduanWa, TombolAksi, useAksiBerkas } from "./aksi-berkas";
import { HakCipta } from "./hak-cipta";
import { Bagian, Baris, gayaIsian } from "./isian";
import { IsianDosen, TautanDataDosen } from "./isian-dosen";
import { LogoGabungan, LogoUnmPutih, RodaLatar } from "./logo";
import { PenjelasanLembar } from "./penjelasan-lembar";
import { PilihLembar } from "./pilih-lembar";
import { PilihTema } from "./pilih-tema";
import { TumpukanKertas } from "./tumpukan-kertas";

/** Bulan dan tahun tercetak di baris yang sama dengan tanggal. */
const keKolom = (id: string) => (id === "bulan" || id === "tahun" ? "tanggal" : id) as Kolom;

/** Dosen yang dipilih dari daftar tidak punya kolom NIP sendiri, jadi diwakili kolom namanya. */
const elemenKolom = (id: string) =>
  document.getElementById(id) ?? document.getElementById(id.replace("Nip", "Nama"));

function menujuKolom(id: string) {
  const elemen = elemenKolom(id);
  const tanpaGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  elemen?.focus({ preventScroll: true });
  elemen?.scrollIntoView({ block: "center", behavior: tanpaGerak ? "auto" : "smooth" });
}

export function PengisianBerkas({ lembarAwal }: { lembarAwal: Lembar }) {
  const data = useDataBerkas();
  const [aset, setAset] = useState<Aset>();
  const [sudahDicek, setSudahDicek] = useState(false);
  const [aktif, setAktif] = useState<Kolom>();
  const [depan, setDepan] = useState(0);
  /** Validator yang lembarnya sedang ditampilkan. */
  const [dosen, setDosen] = useState(0);
  const [sudahDitukar, setSudahDitukar] = useState(false);
  const [kepalaLewat, setKepalaLewat] = useState(false);
  const [versiDosen, setVersiDosen] = useState(0);
  const kepala = useRef<HTMLElement>(null);

  // Alamat halaman menentukan lembar yang tampil, sehingga tiap lembar punya tautan sendiri.
  const lembar = cariLembar(usePathname().split("/").pop()) ?? lembarAwal;
  const kode = lembar.kode;

  useEffect(() => {
    document.title = lembar.namaBerkas;
  }, [lembar]);
  const pengesahan = lembar.jenis === "pengesahan";
  const validasi = lembar.jenis === "validasi";
  const semuaGalat = useMemo(() => periksa(data, lembar), [data, lembar]);
  const galat = sudahDicek ? semuaGalat : periksaDosen(data, lembar);
  const peran = peranTercetak(lembar);
  const wajib = jumlahWajib(lembar);
  const sisa = Object.keys(semuaGalat).length;
  const terisi = wajib - sisa;
  const lengkap = sisa === 0;
  const perDosen = useMemo(
    () => (aset ? susunPerDosen(lembar, data, aset.ukur) : []),
    [aset, lembar, data],
  );
  /** Halaman yang sedang ditumpuk: semua halaman, atau milik satu validator saja karena miliknya lebih dari satu. */
  const halaman = validasi ? (perDosen[dosen] ?? []) : perDosen.flat();
  const dosenTampil = validasi ? dosen : depan;
  // Isian yang memendek bisa mengurangi jumlah halaman.
  const halamanDepan = Math.min(depan, Math.max(halaman.length - 1, 0));

  useEffect(() => {
    if (!kepala.current) return;
    const pengamat = new IntersectionObserver(([e]) => setKepalaLewat(!e.isIntersecting));
    pengamat.observe(kepala.current);
    return () => pengamat.disconnect();
  }, []);

  function pilihLembar(baru: KodeLembar) {
    window.history.replaceState(null, "", `/isi/${baru}`);
    setSudahDicek(false);
    aksi.setGagal("");
    setDepan(0);
    setDosen(0);
    setSudahDitukar(false);
  }

  function pilihDosen(i: number) {
    if (!validasi) return tukar(i);
    setDosen(i);
    setSudahDitukar(false);
  }

  function tukar(i: number) {
    if (i === depan) return;
    setDepan(i);
    setSudahDitukar(true);
  }

  function saatFokus(id: string) {
    if (!(id in data)) return;
    setAktif(keKolom(id));
    const milik = peran.findIndex((p) => id.startsWith(p));
    if (validasi) {
      const i = milik >= 0 ? milik : dosen;
      const tujuan = perDosen[i] ?? [];
      const memuat = (n: number) => tujuan[n]?.some((e) => e.k === "area" && e.kolom === keKolom(id));
      if (i !== dosen) pilihDosen(i);
      if (!memuat(depan)) tukar(Math.max(tujuan.findIndex((_, n) => memuat(n)), 0));
      return;
    }
    // Lembar dua halaman: satu halaman untuk tiap dosen.
    if (halaman.length > 1 && milik >= 0) tukar(milik);
  }

  /** Menandai semua isian yang belum benar, lalu menuju yang pertama. */
  function tunjukkanYangKurang() {
    setSudahDicek(true);
    const elemenSalah = (Object.keys(semuaGalat) as Kolom[])
      .map(elemenKolom)
      .filter((e): e is HTMLElement => e !== null)
      .sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );
    if (elemenSalah.length) menujuKolom(elemenSalah[0].id);
  }

  async function siapkanPdf(): Promise<Blob | undefined> {
    if (!lengkap) {
      tunjukkanYangKurang();
      return undefined;
    }
    const siap = aset ?? (await muatAset());
    const byte = await buatPdf(susunLembar(lembar, data, siap.ukur), siap, lembar.namaBerkas);
    return new Blob([new Uint8Array(byte)], { type: "application/pdf" });
  }

  async function siapkanWord(): Promise<Blob | undefined> {
    if (lengkap && validasi) return buatWord(lembar, data);
    tunjukkanYangKurang();
    return undefined;
  }

  const namaPdf = `${lembar.namaBerkas} - ${data.nim.trim()}.pdf`;
  const aksi = useAksiBerkas(siapkanPdf, namaPdf, lengkap);
  const { setGagal } = aksi;

  useEffect(() => {
    muatAset().then(setAset, () =>
      setGagal("Font untuk lembar gagal dimuat. Periksa koneksi, lalu muat ulang halaman ini."),
    );
  }, [setGagal]);

  function kosongkan() {
    if (!window.confirm("Hapus semua isian dari browser ini?")) return;
    kosongkanData();
    setVersiDosen((n) => n + 1);
    setSudahDicek(false);
    setGagal("");
  }

  const kelompokDosen = [
    {
      judul: "Dosen pembimbing",
      keterangan:
        "Cari dan pilih dari daftar, NIP terisi sendiri. Atau tulis manual nama dan NIP-nya.",
      isi: peran.filter((p) => p.startsWith("pembimbing")),
    },
    {
      judul: "Dosen penguji",
      keterangan: pengesahan
        ? "Di lembar cetak, penguji ditulis sebagai Penanggap I dan II sesuai template jurusan."
        : "Tercetak sebagai Tim dosen, satu halaman untuk tiap penguji.",
      isi: peran.filter((p) => p.startsWith("penguji")),
    },
    {
      judul: "Dosen validator",
      keterangan:
        "Satu rangkap untuk tiap validator. Cari dari daftar, atau tulis manual nama dan NIP-nya.",
      isi: validasi ? peran : [],
    },
  ].filter((k) => k.isi.length > 0);

  return (
    <>
      <header
        ref={kepala}
        className="relative isolate overflow-hidden bg-kepala px-4 pt-7 pb-24 text-center sm:pt-9 sm:pb-28"
      >
        <RodaLatar
          lubang={65}
          putaran={-terisi}
          className="absolute top-26 left-1/2 -z-1 size-[46rem] -translate-x-1/2 -translate-y-1/2 text-roda-kepala sm:top-30 sm:size-[60rem]"
        />
        <Link
          href="/"
          className="absolute top-3 left-4 z-1 rounded-md py-1.5 font-semibold underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-tinta sm:top-5 sm:left-6"
        >
          Beranda
        </Link>
        <PilihTema />
        <LogoGabungan className="mt-10 w-full max-w-64 sm:max-w-sm md:mt-0" />
        <h1 className="huruf-lebar masuk mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
          Berkas Skripsi JTIK
        </h1>
      </header>

      {/* Versi ringkas kepala halaman; muncul setelah logo besar tergulir keluar layar. */}
      <div
        aria-hidden
        className={`fixed inset-x-0 top-0 z-20 bg-navy text-white shadow-md transition-transform duration-300 ${kepalaLewat ? "" : "-translate-y-[110%]"}`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <LogoUnmPutih className="size-12 shrink-0" />
          <p className="min-w-0 flex-1 truncate font-bold">{lembar.namaBerkas}</p>
          <p className="shrink-0 text-sm font-semibold tabular-nums">
            {terisi} dari {wajib} terisi
          </p>
        </div>
        <div className="h-1 bg-white/20">
          <div
            className="h-full origin-left bg-oranye transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${terisi / wajib})` }}
          />
        </div>
      </div>

      <main className="relative mx-auto -mt-14 grid max-w-7xl gap-10 overflow-x-clip px-4 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <form
          id="formulir"
          noValidate
          className="grid min-w-0 content-start gap-10 rounded-2xl bg-kartu p-4 shadow-[0_18px_40px_-24px_rgb(11_24_57/0.5)] sm:p-7"
          onFocus={(e) => saatFokus((e.target as HTMLElement).id)}
          onBlur={() => setAktif(undefined)}
          onSubmit={(e) => {
            e.preventDefault();
            aksi.simpan();
          }}
        >
          <div className="grid gap-5">
            <PilihLembar kode={kode} ukur={aset?.ukur} onPilih={pilihLembar} />
            <PenjelasanLembar lembar={lembar} ukur={aset?.ukur} />
            {validasi && (
              <aside className="rounded-xl border border-garis p-4 text-sm sm:p-5">
                <h3 className="text-base font-bold">Tentang validasi</h3>
                <p className="mt-1 text-pretty">{PENJELASAN_VALIDASI}</p>
                <p className="mt-2 text-pretty">
                  {lembar.format === "lembar"
                    ? "Bagian Tujuan dan Penilaian di lembar ini sengaja dikosongkan. Pakai Simpan Word, lalu isi sendiri sesuai instrumen Anda."
                    : "Isi penilaian di lembar ini sudah tetap. Kalau ada yang perlu diubah, pakai Simpan Word."}
                </p>
              </aside>
            )}
          </div>

          <Bagian judul="Data mahasiswa">
            <div className="grid gap-4 sm:grid-cols-[3fr_2fr]">
              <Baris id="nama" label="Nama lengkap" galat={galat.nama}>
                <input
                  id="nama"
                  className={gayaIsian}
                  autoComplete="name"
                  maxLength={100}
                  value={data.nama}
                  aria-invalid={!!galat.nama}
                  aria-describedby={galat.nama ? "nama-pesan" : undefined}
                  onChange={(e) => ubahData({ nama: e.target.value })}
                />
              </Baris>
              <Baris id="nim" label="NIM" galat={galat.nim}>
                <input
                  id="nim"
                  className={`${gayaIsian} tabular-nums`}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={20}
                  value={data.nim}
                  aria-invalid={!!galat.nim}
                  aria-describedby={galat.nim ? "nim-pesan" : undefined}
                  onChange={(e) => ubahData({ nim: e.target.value })}
                />
              </Baris>
            </div>
            {prodiTercetak(lembar) && (
              <Baris
                id="prodi"
                label="Program studi"
                galat={galat.prodi}
                catatan={
                  pengesahan && data.prodi
                    ? `Koordinator prodi: ${PRODI[data.prodi].koordinator.nama}`
                    : undefined
                }
              >
                <select
                  id="prodi"
                  className={`${gayaIsian} h-11.5`}
                  value={data.prodi}
                  aria-invalid={!!galat.prodi}
                  aria-describedby={
                    galat.prodi || (pengesahan && data.prodi) ? "prodi-pesan" : undefined
                  }
                  onChange={(e) => ubahData({ prodi: e.target.value as KodeProdi | "" })}
                >
                  <option value="">Pilih program studi</option>
                  {Object.entries(PRODI).map(([k, p]) => (
                    <option key={k} value={k}>
                      {p.nama}
                    </option>
                  ))}
                </select>
              </Baris>
            )}
            <Baris id="judul" label="Judul" galat={galat.judul}>
              <textarea
                id="judul"
                className={`${gayaIsian} min-h-24 resize-y`}
                rows={3}
                maxLength={JUDUL_MAKS}
                value={data.judul}
                aria-invalid={!!galat.judul}
                aria-describedby={galat.judul ? "judul-pesan" : undefined}
                onChange={(e) => ubahData({ judul: e.target.value })}
              />
            </Baris>
            {pengesahan && (
              <p className="text-sm text-redup">
                Jurusan {JURUSAN} dan ketua jurusan ({KETUA_JURUSAN.nama}) tercetak otomatis.
              </p>
            )}
          </Bagian>

          {kelompokDosen.map(({ judul, keterangan, isi }) => (
            <Bagian key={judul} judul={judul}>
              <p className="text-sm text-redup">{keterangan}</p>
              {isi.map((p) => (
                <IsianDosen
                  key={`${p}-${versiDosen}`}
                  peran={p}
                  data={data}
                  galat={galat}
                  nipTercetak={nipTercetak(lembar)}
                  ubah={ubahData}
                />
              ))}
              <TautanDataDosen />
            </Bagian>
          ))}

          {bertanggal(lembar) && (
            <Bagian judul={validasi ? "Tanggal validasi" : "Tanggal pengesahan"}>
              {/* Tanggal dan bulan tidak boleh lebih sempit dari isinya, supaya "September" utuh. */}
              <div className="grid grid-cols-[minmax(max-content,1fr)_minmax(max-content,1.7fr)_minmax(0,1.1fr)] gap-3 max-[22rem]:grid-cols-[1fr_1.7fr] max-[22rem]:*:last:col-span-2 sm:max-w-md">
                <Baris id="tanggal" label="Tanggal">
                  <select
                    id="tanggal"
                    className={`${gayaIsian} h-11.5`}
                    value={data.tanggal}
                    aria-invalid={!!galat.tanggal}
                    aria-describedby={galat.tanggal ? "tanggal-galat" : undefined}
                    onChange={(e) => ubahData({ tanggal: e.target.value })}
                  >
                    {Array.from({ length: 31 }, (_, i) => (
                      <option key={i} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </Baris>
                <Baris id="bulan" label="Bulan">
                  <select
                    id="bulan"
                    className={`${gayaIsian} h-11.5`}
                    value={data.bulan}
                    aria-invalid={!!galat.tanggal}
                    onChange={(e) => ubahData({ bulan: e.target.value })}
                  >
                    {BULAN.map((b, i) => (
                      <option key={b} value={i + 1}>
                        {b}
                      </option>
                    ))}
                  </select>
                </Baris>
                <Baris id="tahun" label="Tahun">
                  <input
                    id="tahun"
                    className={`${gayaIsian} tabular-nums`}
                    inputMode="numeric"
                    maxLength={4}
                    value={data.tahun}
                    aria-invalid={!!galat.tanggal}
                    onChange={(e) => ubahData({ tahun: e.target.value.replace(/\D/g, "") })}
                  />
                </Baris>
              </div>
              {galat.tanggal && (
                <p id="tanggal-galat" className="text-sm text-galat">
                  {galat.tanggal}
                </p>
              )}
            </Bagian>
          )}

          <div className="border-t border-garis pt-5 text-sm text-redup">
            <p>
              Isian tersimpan di browser ini saja dan dipakai lagi untuk lembar berikutnya. Di
              komputer bersama, kosongkan isian setelah selesai.
            </p>
            <button
              type="button"
              onClick={kosongkan}
              className="mt-1 cursor-pointer rounded-md py-2 font-semibold underline underline-offset-4 hover:text-tinta focus-visible:outline-3 focus-visible:outline-oranye"
            >
              Kosongkan isian
            </button>
          </div>
        </form>

        <section
          aria-label="Pratinjau"
          className="min-w-0 max-lg:mx-auto max-lg:w-full max-lg:max-w-lg lg:sticky lg:top-20 lg:self-start"
        >
          <div className="mb-3 flex min-h-11 items-center justify-between gap-3 max-sm:flex-col max-sm:items-start">
            <h2 className="text-balance font-bold leading-tight">{lembar.namaBerkas}</h2>
            {perDosen.length > 1 && (
              <div className="flex shrink-0 rounded-lg bg-kartu p-1 text-sm font-semibold shadow-sm">
                {peran.map((p) => NAMA_PERAN[p]).map((t, i) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={dosenTampil === i}
                    onClick={() => pilihDosen(i)}
                    className="cursor-pointer rounded-md px-2.5 py-1.5 text-redup transition-colors hover:text-tinta focus-visible:outline-3 focus-visible:outline-oranye aria-pressed:bg-utama aria-pressed:text-atas-utama"
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
          {validasi && halaman.length > 1 && (
            <div role="group" aria-label="Halaman" className="mb-3 flex items-center gap-1 text-sm text-redup">
              <span className="mr-1">Halaman</span>
              {halaman.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Halaman ${i + 1}`}
                  aria-pressed={halamanDepan === i}
                  onClick={() => tukar(i)}
                  className="size-10 cursor-pointer rounded-lg font-semibold tabular-nums transition-colors hover:text-tinta focus-visible:outline-3 focus-visible:outline-oranye aria-pressed:bg-kartu aria-pressed:text-tinta aria-pressed:shadow-sm"
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}

          {/* Lebar kertas mengikuti tinggi layar supaya seluruh halaman dan tombolnya terlihat. */}
          <div
            style={{ "--sisa": validasi ? "22.5rem" : "15.5rem" } as CSSProperties}
            className="mx-auto w-full pr-2.5 lg:max-w-[max(18rem,calc((100dvh-var(--sisa))*0.707))]"
          >
            {aset ? (
              <TumpukanKertas
                key={`${kode}-${validasi ? dosen : 0}`}
                halaman={halaman}
                nama={lembar.namaBerkas}
                depan={halamanDepan}
                sudahDitukar={sudahDitukar}
                aktif={aktif}
                galat={galat}
                onTukar={tukar}
                onPilih={menujuKolom}
              />
            ) : (
              <div className="grid aspect-[595/842] place-items-center bg-white text-navy/75">
                Memuat pratinjau…
              </div>
            )}
          </div>

          <div className="fixed inset-x-0 bottom-0 z-10 border-t border-garis bg-kartu px-4 py-3 lg:static lg:mt-5 lg:border-0 lg:bg-transparent lg:p-0">
            <div role="alert" className="mb-2 text-sm font-medium text-galat empty:hidden">
              {aksi.gagal}
            </div>
            <div role="status" className="mb-2 text-sm font-medium empty:hidden">
              {aksi.tersimpan && `${aksi.tersimpan} tersimpan. Cek folder Unduhan (Download).`}
            </div>
            <TombolAksi
              aksi={aksi}
              terkunci={!lengkap}
              idAlasan="kelengkapan"
              siapkanWord={validasi ? siapkanWord : undefined}
            />
            <p id="kelengkapan" className="mt-2 text-center text-sm text-redup">
              {lengkap ? (
                <>
                  Semua isian lengkap.
                  <span className="max-lg:hidden"> Cetak di kertas A4, skala 100%.</span>
                </>
              ) : (
                <>
                  Lengkapi {sisa} isian lagi.{" "}
                  <button
                    type="button"
                    onClick={tunjukkanYangKurang}
                    className="cursor-pointer rounded py-1 font-semibold text-tautan underline underline-offset-3 hover:text-tinta focus-visible:outline-3 focus-visible:outline-oranye"
                  >
                    Tunjukkan
                  </button>
                </>
              )}
            </p>
          </div>
        </section>
      </main>

      {/* Di HP, ruang bawahnya disediakan untuk tombol simpan yang menempel di layar. */}
      <HakCipta className={`${validasi ? "pb-52" : "pb-36"} lg:pb-8`} />

      <PanduanWa
        buka={aksi.panduanWa}
        namaBerkas={namaPdf}
        namaLembar={lembar.namaBerkas}
        onTutup={aksi.tutupPanduanWa}
      />
    </>
  );
}
