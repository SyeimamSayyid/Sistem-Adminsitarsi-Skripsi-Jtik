"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { KUNCI_TEMA, WARNA_KEPALA, type Tema } from "@/lib/tema";

const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach((f) => f());

const baca = (): Tema => (document.documentElement.dataset.tema as Tema | undefined) ?? "perangkat";

function pasang(tema: string | null) {
  if (tema === "terang" || tema === "gelap") document.documentElement.dataset.tema = tema;
  else delete document.documentElement.dataset.tema;
  kabari();
}

function ubahTema(tema: Tema) {
  pasang(tema);
  try {
    if (tema === "perangkat") localStorage.removeItem(KUNCI_TEMA);
    else localStorage.setItem(KUNCI_TEMA, tema);
  } catch {
    // Penyimpanan diblokir: temanya tetap berubah sampai halaman ditutup.
  }
}

/** Tab lain yang sedang terbuka ikut berganti tema. */
function saatDisimpan(e: StorageEvent) {
  if (e.key === KUNCI_TEMA || e.key === null) pasang(e.key && e.newValue);
}

function dengarkan(ulang: () => void) {
  if (!pendengar.size) window.addEventListener("storage", saatDisimpan);
  pendengar.add(ulang);
  return () => {
    pendengar.delete(ulang);
    if (!pendengar.size) window.removeEventListener("storage", saatDisimpan);
  };
}

const garis = {
  viewBox: "0 0 24 24",
  "aria-hidden": true,
  className: "size-5 shrink-0",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const TEMA: { kode: Tema; label: string; ikon: ReactNode }[] = [
  {
    kode: "perangkat",
    label: "Ikuti perangkat",
    ikon: (
      <svg {...garis}>
        <path d="M4 5h16v11H4zM9 20h6M12 16v4" />
      </svg>
    ),
  },
  {
    kode: "terang",
    label: "Terang",
    ikon: (
      <svg {...garis}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
      </svg>
    ),
  },
  {
    kode: "gelap",
    label: "Gelap",
    ikon: (
      <svg {...garis}>
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
    ),
  },
];

/** Pilihan tema; diletakkan di pojok kanan atas induknya yang berposisi relatif. */
export function PilihTema() {
  const tema = useSyncExternalStore(dengarkan, baca, () => "perangkat" as const);

  // Bilah alamat browser di HP mengikuti tema yang dipilih sendiri.
  useEffect(() => {
    if (tema === "perangkat") return;
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = WARNA_KEPALA[tema];
    document.head.prepend(meta);
    return () => meta.remove();
  }, [tema]);

  return (
    <fieldset className="absolute top-3 right-3 z-1 sm:top-4 sm:right-5">
      <legend className="sr-only">Tema tampilan</legend>
      <div className="flex rounded-full bg-lapis p-1 text-sm font-semibold">
        {TEMA.map((t) => (
          <label
            key={t.kode}
            title={t.label}
            className="group flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-full transition-colors hover:bg-lapis has-checked:bg-kartu has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-tinta lg:has-checked:px-3"
          >
            <input
              type="radio"
              name="tema"
              className="sr-only"
              checked={tema === t.kode}
              onChange={() => ubahTema(t.kode)}
            />
            {t.ikon}
            <span className="sr-only lg:group-has-checked:not-sr-only">{t.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
