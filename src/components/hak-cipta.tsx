"use client";

import { useSyncExternalStore } from "react";

/** Dipakai hanya sampai halaman terbuka di browser; setelah itu tahunnya dari perangkat. */
const TAHUN_AWAL = 2026;

function dengarkan(ulang: () => void) {
  // Halaman yang dibiarkan terbuka melewati tahun baru ikut diperbarui saat dilihat lagi.
  document.addEventListener("visibilitychange", ulang);
  return () => document.removeEventListener("visibilitychange", ulang);
}

export function HakCipta({ className = "" }: { className?: string }) {
  const tahun = useSyncExternalStore(
    dengarkan,
    () => new Date().getFullYear(),
    () => TAHUN_AWAL,
  );
  return (
    <footer
      className={`border-t border-garis px-4 pt-8 text-center text-sm text-balance text-redup ${className}`}
    >
      Hak cipta milik Jurusan Teknik Informatika dan Komputer, Fakultas Teknik, Universitas Negeri
      Makassar © {tahun}
    </footer>
  );
}
