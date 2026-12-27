import { memo } from "react";
import type { Galat, Kolom } from "@/lib/data";
import { KERTAS, type Halaman } from "@/lib/tata-letak";

/** Menggambar halaman yang sama persis dengan isi PDF, ditambah sorotan isian. */
export const Pratinjau = memo(function Pratinjau({
  halaman,
  keterangan,
  aktif,
  galat,
  peraga = false,
  onPilih,
}: {
  halaman: Halaman;
  /** Dikosongkan untuk gambar hiasan. */
  keterangan?: string;
  aktif?: Kolom;
  galat?: Galat;
  /** Sorotan isian tetap tampil walaupun lembarnya hanya peragaan. */
  peraga?: boolean;
  onPilih?: (kolom: Kolom) => void;
}) {
  return (
    <svg
      viewBox={`0 0 ${KERTAS.lebar} ${KERTAS.tinggi}`}
      role={keterangan ? "img" : undefined}
      aria-label={keterangan}
      aria-hidden={keterangan ? undefined : true}
      className="lembar block h-auto w-full bg-white"
    >
      {(onPilih || peraga) &&
        halaman.map((e, i) =>
          e.k === "area" ? (
            <rect
              key={i}
              className="area"
              x={e.x}
              y={e.y}
              width={e.lebar}
              height={e.tinggi}
              rx={2}
              data-aktif={aktif === e.kolom}
              data-salah={!!galat?.[e.kolom]}
              onClick={onPilih && (() => onPilih(e.kolom))}
            />
          ) : null,
        )}
      {halaman.map((e, i) => {
        if (e.k === "teks") {
          return (
            <text key={i} x={e.x} y={e.y} fontSize={e.ukuran} fontWeight={e.tebal ? 700 : 400}>
              {e.teks}
            </text>
          );
        }
        if (e.k === "garis") {
          return (
            <line
              key={i}
              x1={e.x1}
              y1={e.y1}
              x2={e.x2}
              y2={e.y2}
              stroke="#000"
              strokeWidth={e.lebar}
            />
          );
        }
        if (e.k === "logo") {
          return (
            <image key={i} href="/logo-unm.jpg" x={e.x} y={e.y} width={e.sisi} height={e.sisi} />
          );
        }
        return null;
      })}
    </svg>
  );
});
