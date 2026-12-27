"use client";

import Link from "next/link";
import { useDataBerkas } from "@/lib/penyimpanan";
import { IkonPanah } from "./ikon";

export function TombolMulai() {
  const sudahAda = useDataBerkas().nama.trim() !== "";
  return (
    <Link
      href="/isi/konsultasi-proposal"
      className="group inline-flex min-h-14 items-center gap-2.5 rounded-xl bg-utama px-7 text-lg font-bold text-atas-utama transition-[background-color,transform] hover:bg-utama-tua active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta"
    >
      {sudahAda ? "Lanjutkan isian" : "Mulai isi berkas"}
      <span className="transition-transform duration-300 group-hover:translate-x-1">
        <IkonPanah />
      </span>
    </Link>
  );
}
