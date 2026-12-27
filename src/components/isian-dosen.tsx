"use client";

import { useState } from "react";
import { catatanNip, formatNip, rapikan, type DataBerkas, type Galat, type Kolom } from "@/lib/data";
import { dosenAsal, masihSama, pemilikNip, TAUTAN_DATA_DOSEN } from "@/lib/dosen";
import { NAMA_PERAN, peranLain, type Peran } from "@/lib/periksa";
import { Baris, gayaIsian } from "./isian";
import { PilihDosen } from "./pilih-dosen";

type Cara = "cari" | "manual";
const CARA: [Cara, string][] = [
  ["cari", "Cari di daftar"],
  ["manual", "Tulis manual"],
];

const gayaTautan =
  "cursor-pointer rounded font-semibold text-tautan underline underline-offset-3 hover:text-tinta " +
  "focus-visible:outline-3 focus-visible:outline-oranye";

/** Satu dosen, diisi dengan memilih dari daftar atau menulis nama dan NIP sendiri. */
export function IsianDosen({
  peran,
  data,
  galat,
  nipTercetak,
  ubah,
}: {
  peran: Peran;
  data: DataBerkas;
  galat: Galat;
  nipTercetak: boolean;
  ubah: (sebagian: Partial<DataBerkas>) => void;
}) {
  const label = NAMA_PERAN[peran];
  const kolomNama: Kolom = `${peran}Nama`;
  const kolomNip: Kolom = `${peran}Nip`;
  const nama = data[kolomNama];
  const nip = data[kolomNip];
  const pemilik = pemilikNip(nip);
  const asal = dosenAsal(nama, nip);
  const [dipilih, setDipilih] = useState<Cara>();
  const [mengubah, setMengubah] = useState(false);
  const [tulisan, setTulisan] = useState({ nama: "", nip: "" });
  // Isian tersimpan yang tidak berasal dari daftar berarti dulu ditulis manual.
  const cara = dipilih ?? ((nama || nip) && !asal ? "manual" : "cari");

  const isi = (n: string, p: string) => ubah({ [kolomNama]: n, [kolomNip]: p });

  function gantiCara(baru: Cara) {
    setDipilih(baru);
    setMengubah(false);
    if (baru === "cari" && !asal) {
      // Tulisan manual disimpan dulu, siapa tahu pengguna kembali.
      setTulisan({ nama, nip });
      isi("", "");
    } else if (baru === "manual" && !nama && !nip) {
      isi(tulisan.nama, tulisan.nip);
    }
  }

  function tulisNama(baru: string) {
    setDipilih("manual");
    // Nama diganti ke orang lain: NIP lama ikut dihapus agar tidak tercetak untuk orang yang salah.
    isi(baru, pemilik && !masihSama(baru, pemilik) ? "" : nip);
  }

  function mulaiUbah() {
    // Tetap di cara "cari" selama nama sedang dihapus dan diketik ulang.
    setDipilih("cari");
    setMengubah(true);
  }

  function pakaiNamaDaftar() {
    if (pemilik) isi(pemilik.nama, pemilik.nip);
    setMengubah(false);
  }

  function selesaiUbah() {
    if (!nama.trim()) return pakaiNamaDaftar();
    ubah({ [kolomNama]: rapikan(nama) });
    setMengubah(false);
  }

  const catatanManual =
    pemilik && pemilik.nama !== rapikan(nama)
      ? `Di daftar, NIP ini milik ${pemilik.nama}`
      : (catatanNip(nip) ??
        (nip.trim()
          ? undefined
          : nipTercetak
            ? "Wajib diisi."
            : "Wajib diisi, walaupun tidak tercetak di lembar ini."));

  return (
    <div role="group" aria-labelledby={`${kolomNama}-judul`} className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 id={`${kolomNama}-judul`} className="font-bold">
          {label}
        </h3>
        <div
          role="radiogroup"
          aria-label={`Cara mengisi ${label}`}
          className="flex rounded-lg bg-latar p-1 text-sm font-semibold"
        >
          {CARA.map(([kode, teks]) => (
            <label
              key={kode}
              className="cursor-pointer rounded-md px-3 py-1.5 text-redup transition-colors hover:text-tinta has-checked:bg-utama has-checked:text-atas-utama has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-oranye"
            >
              <input
                type="radio"
                name={`${kolomNama}-cara`}
                className="sr-only"
                checked={cara === kode}
                onChange={() => gantiCara(kode)}
              />
              {teks}
            </label>
          ))}
        </div>
      </div>

      {cara === "cari" ? (
        <div className="grid gap-1.5">
          <Baris
            id={kolomNama}
            label={`Nama ${label}`}
            labelTersembunyi
            galat={galat[kolomNama] && (nama ? galat[kolomNama] : `Pilih ${label} dari daftar.`)}
            catatan={pemilik && (nama || mengubah) ? `NIP ${formatNip(nip)}` : undefined}
          >
            {mengubah && pemilik ? (
              <input
                id={kolomNama}
                className={gayaIsian}
                autoFocus
                autoComplete="off"
                spellCheck={false}
                maxLength={120}
                value={nama}
                aria-invalid={!!galat[kolomNama]}
                aria-describedby={`${kolomNama}-pesan`}
                onChange={(e) => ubah({ [kolomNama]: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  selesaiUbah();
                }}
              />
            ) : (
              <PilihDosen
                id={kolomNama}
                nilai={nama}
                nipTerpilih={nip}
                galat={galat[kolomNama]}
                terpakai={(d) => {
                  const lain = peranLain(data, d, peran);
                  return lain && `Sudah menjadi ${NAMA_PERAN[lain]}`;
                }}
                onPilih={(d) => isi(d.nama, d.nip)}
                onKosong={() => isi("", "")}
                onManual={(ketikan) => {
                  setDipilih("manual");
                  isi(ketikan, "");
                }}
              />
            )}
          </Baris>
          {mengubah && pemilik ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <button
                type="button"
                onClick={selesaiUbah}
                className="cursor-pointer rounded-lg bg-utama px-4 py-2 font-bold text-atas-utama hover:bg-utama-tua focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-oranye"
              >
                Selesai
              </button>
              <button type="button" onClick={pakaiNamaDaftar} className={gayaTautan}>
                Pakai nama di daftar
              </button>
            </div>
          ) : (
            asal && (
              <p className="text-sm text-redup">
                {asal.nama === rapikan(nama) ? (
                  "Apakah nama dosen tersebut terdapat perubahan? "
                ) : (
                  <>Di daftar tertulis {asal.nama} </>
                )}
                <button type="button" onClick={mulaiUbah} className={gayaTautan}>
                  Ubah nama
                </button>
                {asal.nama !== rapikan(nama) && (
                  <>
                    {" atau "}
                    <button type="button" onClick={pakaiNamaDaftar} className={gayaTautan}>
                      pakai nama di daftar
                    </button>
                  </>
                )}
              </p>
            )
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-[3fr_2fr]">
          <Baris id={kolomNama} label="Nama lengkap dengan gelar" galat={galat[kolomNama]}>
            <input
              id={kolomNama}
              className={gayaIsian}
              autoComplete="off"
              spellCheck={false}
              maxLength={120}
              placeholder="Dr. Nama Dosen, S.Pd., M.T."
              value={nama}
              aria-invalid={!!galat[kolomNama]}
              aria-describedby={galat[kolomNama] ? `${kolomNama}-pesan` : undefined}
              onChange={(e) => tulisNama(e.target.value)}
            />
          </Baris>
          <Baris id={kolomNip} label="NIP" galat={galat[kolomNip]} catatan={catatanManual}>
            <input
              id={kolomNip}
              className={`${gayaIsian} tabular-nums`}
              inputMode="numeric"
              autoComplete="off"
              maxLength={30}
              placeholder="18 angka"
              value={nip}
              aria-invalid={!!galat[kolomNip]}
              aria-describedby={galat[kolomNip] || catatanManual ? `${kolomNip}-pesan` : undefined}
              onChange={(e) => {
                setDipilih("manual");
                ubah({ [kolomNip]: e.target.value });
              }}
            />
          </Baris>
        </div>
      )}
    </div>
  );
}

export function TautanDataDosen() {
  return (
    <p className="rounded-lg bg-latar px-4 py-3 text-sm">
      Data dosen tidak ada? Silahkan kunjungi{" "}
      <a href={TAUTAN_DATA_DOSEN} target="_blank" rel="noreferrer" className={gayaTautan}>
        daftar dosen Fakultas Teknik UNM
      </a>
      , lalu pakai Tulis manual.
    </p>
  );
}
