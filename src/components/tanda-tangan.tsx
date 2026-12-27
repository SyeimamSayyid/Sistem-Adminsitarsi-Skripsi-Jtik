"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useKurangiGerak } from "@/lib/gerak";
import type { Halaman } from "@/lib/tata-letak";
import type { Goresan } from "@/lib/tinta";
import { Pratinjau } from "./pratinjau";
import { Tinta } from "./tinta";

export type LembarContoh = {
  kode: string;
  label: string;
  keterangan: string;
  halaman: Halaman;
  tinta: Goresan[];
};

/** Lembar yang sudah dicetak, lalu diparaf dan ditandatangani saat bagian ini terlihat. */
export function PeragaanTandaTangan({
  lembar,
  children,
}: {
  lembar: LembarContoh[];
  children: ReactNode;
}) {
  const daftar = useRef<HTMLUListElement>(null);
  const [terlihat, setTerlihat] = useState(false);
  const [putaran, setPutaran] = useState(0);
  const kurangiGerak = useKurangiGerak();
  const keadaan = kurangiGerak ? "selesai" : terlihat ? "tulis" : "tunggu";

  useEffect(() => {
    if (!daftar.current) return;
    const pengamat = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setTerlihat(true);
        pengamat.disconnect();
      },
      { threshold: 0.35 },
    );
    pengamat.observe(daftar.current);
    return () => pengamat.disconnect();
  }, []);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <div className="max-w-2xl">{children}</div>
        {!kurangiGerak && (
          <button
            type="button"
            onClick={() => setPutaran((n) => n + 1)}
            className="cursor-pointer rounded-md py-2 font-semibold text-tautan underline underline-offset-4 hover:text-tinta focus-visible:outline-3 focus-visible:outline-oranye"
          >
            Ulangi animasi
          </button>
        )}
      </div>
      <ul ref={daftar} className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
        {lembar.map((l, i) => (
          <li key={l.kode} className="min-w-0">
            <div className="relative bg-white shadow-[0_1px_2px_rgb(0_0_0/0.18),0_14px_30px_-12px_rgb(0_0_0/0.35)]">
              <Pratinjau halaman={l.halaman} />
              <Tinta key={putaran} goresan={l.tinta} tunda={i * 500} keadaan={keadaan} />
            </div>
            <h3 className="mt-4 text-lg font-bold leading-snug">{l.label}</h3>
            <p className="mt-1 text-pretty text-sm text-redup sm:text-base">{l.keterangan}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
