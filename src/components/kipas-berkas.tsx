"use client";

import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { adeganPada, LAMA_MENGISI, LAMA_MENGETIK, lembarSebagian } from "@/lib/contoh";
import { useKurangiGerak } from "@/lib/gerak";
import type { Halaman } from "@/lib/tata-letak";
import type { Goresan } from "@/lib/tinta";
import { Pratinjau } from "./pratinjau";
import { Tinta } from "./tinta";

type Versi = "bersih" | "mengetik" | "terisi";

/** Ketiga versi berganti sendiri dengan urutan ini, masing-masing tampil selama LAMA_VERSI. */
const VERSI: { kode: Versi; label: string }[] = [
  { kode: "bersih", label: "Bersih" },
  { kode: "mengetik", label: "Sedang diisi" },
  { kode: "terisi", label: "Telah diisi" },
];
const LAMA_VERSI = 30_000;
/** Pengunjung baru langsung melihat lembarnya diketik, bukan setengah menit lembar kosong. */
const PEMBUKA: Versi = "mengetik";
const DETAK = 50;

/** Mengetik diperlambat menjadi 20 detik, memilih dosen 4 detik, sisanya hasil akhirnya dibiarkan terlihat. */
function waktuMengisi(berlalu: number) {
  const mengetik = 20_000;
  if (berlalu < mengetik) return (berlalu / mengetik) * LAMA_MENGETIK;
  const memilih = Math.min((berlalu - mengetik) / 4000, 1);
  return LAMA_MENGETIK + memilih * (LAMA_MENGISI - LAMA_MENGETIK);
}

export type LembarKipas = { letak: string; halaman: Halaman; tinta: Goresan[] };

/** Kipas lembar di kepala beranda: versi bersih, sedang diisi, dan telah diisi berganti otomatis. */
export function KipasBerkas({ lembar, children }: { lembar: LembarKipas[]; children: ReactNode }) {
  const panggung = useRef<HTMLDivElement>(null);
  const kurangiGerak = useKurangiGerak();
  const [terlihat, setTerlihat] = useState(false);
  // Sebelum halaman aktif di browser, lembarnya tampil lengkap.
  const [kini, setKini] = useState<{ versi: Versi; sejak: number }>();
  const [waktu, setWaktu] = useState(0);
  const versi = kini?.versi ?? "terisi";

  useEffect(() => {
    if (!panggung.current) return;
    const pengamat = new IntersectionObserver(([e]) => setTerlihat(e.isIntersecting));
    pengamat.observe(panggung.current);
    return () => pengamat.disconnect();
  }, []);

  useEffect(() => {
    const jeda = setTimeout(
      () => {
        const i = VERSI.findIndex((v) => v.kode === kini?.versi);
        setWaktu(0);
        setKini({
          versi: kini ? VERSI[(i + 1) % VERSI.length].kode : PEMBUKA,
          sejak: performance.now(),
        });
      },
      kini ? LAMA_VERSI : 0,
    );
    return () => clearTimeout(jeda);
  }, [kini]);

  useEffect(() => {
    if (kini?.versi !== "mengetik" || !terlihat || kurangiGerak) return;
    const detak = setInterval(() => {
      const w = waktuMengisi(performance.now() - kini.sejak);
      setWaktu(w);
      if (w >= LAMA_MENGISI) clearInterval(detak);
    }, DETAK);
    return () => clearInterval(detak);
  }, [kini, terlihat, kurangiGerak]);

  const waktuTampil = {
    bersih: -1,
    // Saat gerakan dikurangi, versi ini tampil diam di pertengahan judul.
    mengetik: kurangiGerak ? LAMA_MENGETIK * 0.7 : waktu,
    terisi: LAMA_MENGISI,
  }[versi];
  const tinta = versi !== "terisi" ? "tunggu" : kurangiGerak || !kini ? "selesai" : "tulis";

  return (
    <div ref={panggung} aria-hidden className="relative mt-7">
      {children}
      <ol className="masuk mx-auto flex w-fit gap-4 text-sm sm:gap-6">
        {VERSI.map((v) => {
          const tampil = kini?.versi === v.kode;
          return (
            <li key={v.kode} className={`transition-opacity duration-300 ${tampil ? "" : "opacity-85"}`}>
              <span className={tampil ? "font-bold" : "font-medium"}>{v.label}</span>
              <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-tinta/25">
                {tampil && (
                  <span
                    className="sisa-waktu block h-full origin-left bg-tinta"
                    style={{ animationDuration: `${LAMA_VERSI}ms` }}
                  />
                )}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="kipas mx-auto mt-6 h-70 max-w-3xl pt-9 sm:h-82 sm:pt-0">
        {lembar.map((l) => (
          <div key={l.letak} data-letak={l.letak} className="kipas-kertas bg-white">
            {/* Lembar bersih muncul perlahan, seperti mengambil kertas baru. */}
            <div key={versi === "bersih" ? "baru" : "isi"} className={versi === "bersih" ? "kertas-baru" : ""}>
              <Kertas halaman={l.halaman} waktu={waktuTampil} />
            </div>
            <Tinta goresan={l.tinta} tunda={300} keadaan={tinta} />
          </div>
        ))}
      </div>
    </div>
  );
}

const Kertas = memo(function Kertas({ halaman, waktu }: { halaman: Halaman; waktu: number }) {
  const { terisi, aktif } = useMemo(() => adeganPada(waktu), [waktu]);
  return <Pratinjau halaman={lembarSebagian(halaman, terisi)} aktif={aktif} peraga />;
});
