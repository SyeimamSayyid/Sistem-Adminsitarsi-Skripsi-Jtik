"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  adeganPada,
  CONTOH,
  KATA_CARI,
  LAMA_MENGISI,
  lembarSebagian,
  potong,
  type Adegan,
} from "@/lib/contoh";
import { formatNip } from "@/lib/data";
import { PRODI } from "@/lib/pejabat";
import type { Halaman } from "@/lib/tata-letak";
import { IkonSimpan } from "./ikon";
import { Pratinjau } from "./pratinjau";

const DETAK = 50;
/** Lama hasil akhirnya dibiarkan terlihat sebelum animasi diulang. */
const TAHAN = 3500;
const KURANGI_GERAK = "(prefers-reduced-motion: reduce)";

function useKurangiGerak() {
  return useSyncExternalStore(
    (f) => {
      const kueri = window.matchMedia(KURANGI_GERAK);
      kueri.addEventListener("change", f);
      return () => kueri.removeEventListener("change", f);
    },
    () => window.matchMedia(KURANGI_GERAK).matches,
    () => true,
  );
}

/** Waktu animasi dalam milidetik. Sebelum pernah berjalan, lembarnya tampil sudah terisi. */
function useWaktu({ jalan, awal, laju, ulang }: { jalan: boolean; awal: number; laju: number; ulang: boolean }) {
  const [waktu, setWaktu] = useState<number>();
  const habis = !ulang && waktu !== undefined && waktu >= LAMA_MENGISI;
  useEffect(() => {
    if (!jalan || habis) return;
    const detak = setInterval(() => {
      setWaktu((w) => {
        const kini = (w ?? awal) + DETAK * laju;
        return ulang && kini > LAMA_MENGISI + TAHAN ? 0 : kini;
      });
    }, DETAK);
    return () => clearInterval(detak);
  }, [jalan, habis, awal, laju, ulang]);
  return waktu ?? LAMA_MENGISI;
}

/** Lembar paling depan di kepala beranda, terisi sekali saat halaman dibuka. */
export function KertasMengisi({ halaman }: { halaman: Halaman }) {
  const jalan = !useKurangiGerak();
  // Mulai setelah kertasnya selesai naik.
  const waktu = useWaktu({ jalan, awal: -2000, laju: 1.7, ulang: false });
  const { terisi, aktif } = adeganPada(waktu);
  return <Pratinjau halaman={lembarSebagian(halaman, terisi)} aktif={aktif} peraga />;
}

/** Tiruan formulir yang mengisi sendiri, berdampingan dengan lembar yang ikut terisi. */
export function PeragaanPengisian({ halaman, children }: { halaman: Halaman; children: ReactNode }) {
  const panggung = useRef<HTMLDivElement>(null);
  const [terlihat, setTerlihat] = useState(false);
  const [pilihan, setPilihan] = useState<boolean>();
  const kurangiGerak = useKurangiGerak();
  const jalan = pilihan ?? !kurangiGerak;
  const waktu = useWaktu({ jalan: jalan && terlihat, awal: 0, laju: 1, ulang: true });
  const adegan = adeganPada(waktu);

  useEffect(() => {
    if (!panggung.current) return;
    const pengamat = new IntersectionObserver(([e]) => setTerlihat(e.isIntersecting), {
      threshold: 0.3,
    });
    pengamat.observe(panggung.current);
    return () => pengamat.disconnect();
  }, []);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <div className="max-w-2xl">{children}</div>
        <button
          type="button"
          onClick={() => setPilihan(!jalan)}
          className="cursor-pointer rounded-md py-2 font-semibold text-tautan underline underline-offset-4 hover:text-tinta focus-visible:outline-3 focus-visible:outline-oranye"
        >
          {jalan ? "Jeda animasi" : "Putar animasi"}
        </button>
      </div>
      <div
        ref={panggung}
        aria-hidden
        className="mt-7 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-10"
      >
        <FormulirTiruan adegan={adegan} selesai={waktu >= LAMA_MENGISI} />
        {/* Di HP cukup bagian atas lembar, supaya formulir dan lembarnya terlihat bersamaan. */}
        <div className="aspect-[595/330] overflow-hidden bg-white shadow-[0_1px_2px_rgb(0_0_0/0.18),0_14px_30px_-12px_rgb(0_0_0/0.35)] sm:aspect-[595/400] lg:aspect-auto">
          <Pratinjau halaman={lembarSebagian(halaman, adegan.terisi)} aktif={adegan.aktif} peraga />
        </div>
      </div>
    </section>
  );
}

function FormulirTiruan({ adegan, selesai }: { adegan: Adegan; selesai: boolean }) {
  const { terisi, aktif, mencari } = adegan;
  const dosen = terisi.pembimbing1Nama ? CONTOH.pembimbing1Nama : "";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-2xl bg-white p-4 shadow-[0_18px_40px_-24px_rgb(11_24_57/0.5)] sm:gap-5 sm:p-7">
      <div className="grid grid-cols-[8fr_7fr] gap-3 sm:grid-cols-[3fr_2fr] sm:gap-4">
        <KolomTiruan label="Nama lengkap" aktif={aktif === "nama"} mengetik>
          {potong(CONTOH.nama, terisi.nama)}
        </KolomTiruan>
        <KolomTiruan label="NIM" aktif={aktif === "nim"} mengetik>
          <span className="tabular-nums">{potong(CONTOH.nim, terisi.nim)}</span>
        </KolomTiruan>
      </div>
      <KolomTiruan label="Program studi" aktif={aktif === "prodi"} pilihan>
        {terisi.prodi ? PRODI.ptik.nama : "Pilih program studi"}
      </KolomTiruan>
      <KolomTiruan label="Judul" aktif={aktif === "judul"} mengetik tinggi>
        {potong(CONTOH.judul, terisi.judul)}
      </KolomTiruan>
      <div className="relative min-w-0">
        <KolomTiruan
          label="Pembimbing I"
          aktif={aktif === "pembimbing1Nama"}
          mengetik={mencari !== undefined}
          pilihan
        >
          {dosen || (mencari === undefined ? "" : potong(KATA_CARI, mencari / 0.4))}
        </KolomTiruan>
        <p className="mt-1.5 min-h-5 text-sm text-redup">
          {dosen && `NIP ${formatNip(CONTOH.pembimbing1Nip)} terisi sendiri`}
        </p>
        {mencari !== undefined && mencari > 0.4 && (
          <div className="absolute inset-x-0 top-full z-1 -mt-5 rounded-lg border border-garis bg-white p-1.5 shadow-[0_18px_36px_-14px_rgb(11_24_57/0.5)]">
            {[
              [CONTOH.pembimbing1Nama, CONTOH.pembimbing1Nip],
              [CONTOH.pembimbing2Nama, CONTOH.pembimbing2Nip],
            ].map(([nama, nip], i) => (
              <div
                key={nip}
                className={`rounded-md px-3 py-1.5 ${i === 0 && mencari > 0.6 ? "bg-oranye-muda" : ""}`}
              >
                <p className="truncate font-semibold">{nama}</p>
                <p className="text-sm tabular-nums text-redup">NIP {formatNip(nip)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <div
        className={`flex min-h-12 items-center justify-center gap-2 rounded-lg font-bold transition-colors duration-500 ${selesai ? "bg-tinta text-white" : "bg-latar text-redup"}`}
      >
        <IkonSimpan /> Simpan PDF
      </div>
    </div>
  );
}

function KolomTiruan({
  label,
  aktif,
  mengetik = false,
  pilihan = false,
  tinggi = false,
  children,
}: {
  label: string;
  aktif: boolean;
  mengetik?: boolean;
  pilihan?: boolean;
  tinggi?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5">
      <p className="text-sm font-semibold">{label}</p>
      <div
        className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 transition-[border-color,box-shadow] duration-200 sm:px-3.5 ${tinggi ? "min-h-23 sm:min-h-19" : "min-h-11.5"} ${aktif ? "border-tinta ring-4 ring-oranye/40" : "border-garis"}`}
      >
        <p className={`min-w-0 flex-1 ${tinggi ? "" : "truncate"}`}>
          {children}
          {aktif && mengetik && <span className="kursor" />}
        </p>
        {pilihan && (
          <svg viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </div>
  );
}
