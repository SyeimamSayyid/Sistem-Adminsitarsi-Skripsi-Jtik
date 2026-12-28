"use client";

import { useEffect, useRef, useState } from "react";
import { IkonCetak, IkonSimpan, IkonWa } from "./ikon";

/** Di HP, PDF bisa langsung diteruskan ke WhatsApp lewat menu berbagi bawaan. */
function bisaBagikanBerkas() {
  if (!window.matchMedia("(pointer: coarse)").matches) return false;
  const contoh = new File([""], "contoh.pdf", { type: "application/pdf" });
  return navigator.canShare?.({ files: [contoh] }) ?? false;
}

function simpanKePerangkat(pdf: Blob, namaBerkas: string) {
  const url = URL.createObjectURL(pdf);
  const a = document.createElement("a");
  a.href = url;
  a.download = namaBerkas;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

const gagalDibuat = (jenis: string) =>
  `${jenis} gagal dibuat. Muat ulang halaman ini, lalu coba lagi. Isian Anda tetap tersimpan.`;

/**
 * Tiga cara memakai PDF: disimpan, dikirim ke WhatsApp, atau dicetak.
 * `siapkanPdf` mengembalikan undefined bila isian belum lengkap.
 */
export function useAksiBerkas(
  siapkanPdf: () => Promise<Blob | undefined>,
  namaBerkas: string,
  lengkap: boolean,
) {
  const [gagal, setGagal] = useState("");
  /** Jenis berkas yang baru disimpan. */
  const [tersimpan, setTersimpan] = useState<"PDF" | "Word">();
  const [panduanWa, setPanduanWa] = useState(false);

  useEffect(() => {
    if (!tersimpan) return;
    const jeda = setTimeout(() => setTersimpan(undefined), 6000);
    return () => clearTimeout(jeda);
  }, [tersimpan]);

  async function buat(siapkan = siapkanPdf, jenis = "PDF") {
    setGagal("");
    setTersimpan(undefined);
    try {
      return await siapkan();
    } catch {
      setGagal(gagalDibuat(jenis));
      return undefined;
    }
  }

  async function simpan() {
    const pdf = await buat();
    if (!pdf) return;
    simpanKePerangkat(pdf, namaBerkas);
    setTersimpan("PDF");
  }

  async function simpanWord(siapkanWord: () => Promise<Blob | undefined>) {
    const word = await buat(siapkanWord, "Berkas Word");
    if (!word) return;
    simpanKePerangkat(word, namaBerkas.replace(/\.pdf$/, ".docx"));
    setTersimpan("Word");
  }

  async function kirimWa() {
    const pdf = await buat();
    if (!pdf) return;
    if (bisaBagikanBerkas()) {
      try {
        await navigator.share({
          files: [new File([pdf], namaBerkas, { type: "application/pdf" })],
        });
        return;
      } catch (e) {
        // Menu berbagi ditutup oleh pengguna: bukan kegagalan.
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    // WhatsApp Web tidak menerima lampiran dari situs lain, jadi PDF disimpan dulu.
    simpanKePerangkat(pdf, namaBerkas);
    setPanduanWa(true);
  }

  async function cetak() {
    // Tab dibuka lebih dulu, sebelum await, supaya tidak dianggap pop-up.
    const tab = lengkap ? window.open("", "_blank") : null;
    const pdf = await buat();
    if (!pdf) return tab?.close();
    if (!tab) {
      setGagal("Tab baru diblokir browser. Izinkan pop-up untuk situs ini, atau pakai Simpan PDF.");
      return;
    }
    tab.location.href = URL.createObjectURL(pdf);
  }

  return {
    simpan,
    simpanWord,
    kirimWa,
    cetak,
    gagal,
    setGagal,
    tersimpan,
    panduanWa,
    tutupPanduanWa: () => setPanduanWa(false),
  };
}

const gayaTombol =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 " +
  "text-sm font-bold transition-[background-color,transform] not-disabled:active:scale-[0.97] sm:text-base " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-oranye";

/** Di HP ikon di atas teks, supaya ketiga tombol muat sampai layar 320 px. */
const gayaBerjajar = `${gayaTombol} max-sm:flex-1 max-sm:flex-col max-sm:gap-1 max-sm:px-1 max-sm:py-2 max-sm:leading-none`;

const gayaTerkunci = "disabled:cursor-not-allowed disabled:bg-garis disabled:text-redup";

const gayaKedua = "border-2 border-tinta bg-kartu hover:bg-oranye-muda disabled:border-garis";

/** Semua tombol terkunci sampai semua isian lengkap dan benar. */
export function TombolAksi({
  aksi,
  terkunci,
  idAlasan,
  siapkanWord,
}: {
  aksi: ReturnType<typeof useAksiBerkas>;
  terkunci: boolean;
  /** Elemen yang menjelaskan isian apa yang masih kurang. */
  idAlasan: string;
  /** Hanya untuk lembar yang isinya masih perlu disesuaikan mahasiswa. */
  siapkanWord?: () => Promise<Blob | undefined>;
}) {
  const kunci = { disabled: terkunci, "aria-describedby": terkunci ? idAlasan : undefined };
  return (
    <div className="mx-auto flex max-w-lg flex-wrap gap-2">
      <button
        type="submit"
        form="formulir"
        {...kunci}
        className={`${gayaBerjajar} ${gayaTerkunci} flex-1 bg-utama text-atas-utama hover:bg-utama-tua`}
      >
        <IkonSimpan />
        Simpan PDF
      </button>
      <button
        type="button"
        onClick={aksi.kirimWa}
        {...kunci}
        className={`${gayaBerjajar} ${gayaTerkunci} flex-1 bg-wa text-white hover:bg-wa-tua`}
      >
        <IkonWa />
        Kirim ke WA
      </button>
      <button
        type="button"
        onClick={aksi.cetak}
        {...kunci}
        className={`${gayaBerjajar} ${gayaTerkunci} ${gayaKedua}`}
      >
        <IkonCetak />
        Cetak
      </button>
      {siapkanWord && (
        <button
          type="button"
          onClick={() => aksi.simpanWord(siapkanWord)}
          {...kunci}
          className={`${gayaTombol} ${gayaTerkunci} ${gayaKedua} w-full`}
        >
          <IkonSimpan />
          Simpan Word (bisa diedit)
        </button>
      )}
    </div>
  );
}

/** Dipakai bila perangkat tidak bisa meneruskan berkas langsung, misalnya di laptop. */
export function PanduanWa({
  buka,
  namaBerkas,
  namaLembar,
  onTutup,
}: {
  buka: boolean;
  namaBerkas: string;
  namaLembar: string;
  onTutup: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (buka) dialog.current?.showModal();
    else dialog.current?.close();
  }, [buka]);

  return (
    <dialog
      ref={dialog}
      onClose={onTutup}
      onClick={(e) => e.target === e.currentTarget && onTutup()}
      aria-labelledby="judul-wa"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl bg-kartu p-0 text-tinta backdrop:bg-black/50"
    >
      <div className="p-6">
        <h2 id="judul-wa" className="huruf-lebar text-xl font-bold">
          PDF tersimpan, tinggal dilampirkan
        </h2>
        <ol className="mt-4 grid list-decimal gap-2.5 pl-5">
          <li>Buka WhatsApp, lalu pilih chat tujuan.</li>
          <li>Tekan tombol lampiran, lalu pilih Dokumen.</li>
          <li>
            Pilih <strong className="break-words">{namaBerkas}</strong> di folder Unduhan
            (Download).
          </li>
        </ol>
        <div className="mt-6 flex flex-wrap gap-2">
          {/* Teks hanya berisi nama lembar; nama dan NIM tidak ikut masuk ke tautan. */}
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${namaLembar} (PDF terlampir)`)}`}
            target="_blank"
            rel="noreferrer"
            className={`${gayaTombol} flex-1 bg-wa text-white hover:bg-wa-tua`}
          >
            <IkonWa />
            Buka WhatsApp
          </a>
          <button
            type="button"
            onClick={onTutup}
            className={`${gayaTombol} border-2 border-tinta bg-kartu hover:bg-oranye-muda`}
          >
            Tutup
          </button>
        </div>
      </div>
    </dialog>
  );
}
