"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { formatNip } from "@/lib/data";
import { angkaNip, saringDosen } from "@/lib/dosen";
import type { Pejabat } from "@/lib/pejabat";
import { gayaIsian } from "./isian";

/**
 * Daftar dosen yang bisa digulir atau dicari. Ketikan hanya dipakai untuk mencari;
 * yang tercetak di lembar selalu dosen yang benar-benar dipilih.
 */
export function PilihDosen({
  id,
  nilai,
  nipTerpilih,
  galat,
  terpakai,
  onPilih,
  onKosong,
  onManual,
}: {
  id: string;
  nilai: string;
  nipTerpilih: string;
  galat?: string;
  /** Alasan dosen tidak bisa dipilih, misalnya sudah menjadi pembimbing. */
  terpakai: (dosen: Pejabat) => string | undefined;
  onPilih: (dosen: Pejabat) => void;
  onKosong: () => void;
  onManual: (ketikan: string) => void;
}) {
  const [buka, setBuka] = useState(false);
  const [sorot, setSorot] = useState(-1);
  const [kueri, setKueri] = useState<string>();
  const isian = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const hasil = useMemo(() => saringDosen(kueri ?? ""), [kueri]);
  const belumDipilih = !buka && !!kueri?.trim();
  const pesan = belumDipilih ? "Belum ada dosen yang dipilih. Klik namanya di daftar." : undefined;

  // Daftar yang terbuka di dekat tepi bawah layar digulir sampai terlihat utuh.
  useEffect(() => {
    if (!buka) return;
    panel.current?.querySelector("[data-terpilih=true]")?.scrollIntoView({ block: "nearest" });
    panel.current?.scrollIntoView({ block: "nearest" });
  }, [buka]);

  function tutup() {
    setBuka(false);
    setSorot(-1);
  }

  function pilih(d: Pejabat) {
    if (terpakai(d)) return;
    onPilih(d);
    setKueri(undefined);
    tutup();
  }

  function sorotKe(i: number) {
    setSorot(i);
    document.getElementById(`${id}-opsi-${i}`)?.scrollIntoView({ block: "nearest" });
  }

  function saatTombol(e: KeyboardEvent) {
    if (e.key === "Escape") return tutup();
    if (!hasil.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!buka) return setBuka(true);
      const arah = e.key === "ArrowDown" ? 1 : -1;
      let i = sorot < 0 && arah < 0 ? 0 : sorot;
      // Dosen yang sudah punya peran lain dilewati.
      for (let n = 0; n < hasil.length; n++) {
        i = (i + arah + hasil.length) % hasil.length;
        if (!terpakai(hasil[i])) return sorotKe(i);
      }
    } else if (e.key === "Enter" && buka) {
      // Enter di sini memilih dosen, bukan mengirim formulir.
      e.preventDefault();
      const d = hasil[sorot] ?? (hasil.length === 1 ? hasil[0] : undefined);
      if (d) pilih(d);
    }
  }

  return (
    <div className="grid gap-1.5">
      <div className="relative">
        <input
          ref={isian}
          id={id}
          className={`${gayaIsian} pr-12`}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={buka}
          aria-controls={`${id}-daftar`}
          aria-activedescendant={buka && sorot >= 0 ? `${id}-opsi-${sorot}` : undefined}
          aria-invalid={!!galat || belumDipilih}
          aria-describedby={galat || pesan ? `${id}-pesan` : undefined}
          autoComplete="off"
          spellCheck={false}
          maxLength={120}
          placeholder="Cari nama atau gulir daftar"
          value={kueri ?? nilai}
          onChange={(e) => {
            setKueri(e.target.value || undefined);
            if (nilai) onKosong();
            setBuka(true);
            setSorot(-1);
          }}
          onFocus={() => setBuka(true)}
          onClick={(e) => {
            setBuka(true);
            // Nama yang sudah dipilih disorot, jadi mengetik langsung menggantinya.
            if (kueri === undefined) e.currentTarget.select();
          }}
          onBlur={tutup}
          onKeyDown={saatTombol}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={buka ? "Tutup daftar dosen" : "Buka daftar dosen"}
          // Fokus tetap di isian supaya daftar bisa langsung diketik atau digulir.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (buka) return tutup();
            isian.current?.focus();
            setBuka(true);
          }}
          className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center text-redup hover:text-tinta"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className={`size-5 transition-transform duration-200 ${buka ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        <div
          ref={panel}
          hidden={!buka}
          className="absolute inset-x-0 top-full z-10 mt-1.5 scroll-mb-28 overflow-hidden rounded-lg border border-garis bg-kartu shadow-[0_16px_32px_-12px_rgb(11_24_57/0.45)] lg:scroll-mb-6"
        >
          <ul
            id={`${id}-daftar`}
            role="listbox"
            aria-label="Daftar dosen"
            // Menggulir dengan bilah gulir tidak boleh menutup daftar.
            onMouseDown={(e) => e.preventDefault()}
            className="max-h-68 overflow-y-auto overscroll-contain p-1 empty:hidden"
          >
            {hasil.map((d, i) => {
              const alasan = terpakai(d);
              return (
              <li
                key={d.nip}
                id={`${id}-opsi-${i}`}
                role="option"
                aria-selected={i === sorot}
                aria-disabled={!!alasan}
                data-terpilih={d.nip === angkaNip(nipTerpilih)}
                onClick={() => pilih(d)}
                className="cursor-pointer rounded-md px-3 py-2 not-aria-disabled:hover:bg-oranye-muda aria-disabled:cursor-not-allowed aria-disabled:text-redup aria-selected:bg-oranye-muda data-[terpilih=true]:bg-utama data-[terpilih=true]:text-atas-utama"
              >
                <span className="block font-semibold leading-snug">{d.nama}</span>
                <span className="block text-sm tabular-nums opacity-75">
                  {alasan ?? `NIP ${formatNip(d.nip)}`}
                </span>
              </li>
              );
            })}
          </ul>
          {!hasil.length && (
            <div className="grid justify-items-start gap-2 p-4">
              <p className="break-words">Tidak ada dosen bernama “{kueri}” di daftar.</p>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onManual(kueri ?? "")}
                className="cursor-pointer rounded-lg bg-utama px-4 py-2 text-sm font-bold text-atas-utama hover:bg-utama-tua"
              >
                Tulis manual
              </button>
            </div>
          )}
        </div>
      </div>
      {pesan && !galat && (
        <p id={`${id}-pesan`} className="text-sm text-galat">
          {pesan}
        </p>
      )}
    </div>
  );
}
