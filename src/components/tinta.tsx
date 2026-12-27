import type { Goresan } from "@/lib/tinta";
import { KERTAS } from "@/lib/tata-letak";
import { Penanda } from "./penanda";
import { Stempel } from "./stempel";

/** Tulisan tangan, stempel, dan penunjuk di atas lembar contoh. Induknya harus berposisi relatif dan seukuran lembar. */
export function Tinta({
  goresan,
  tunda = 0,
  laju = 1,
  keadaan = "tulis",
}: {
  goresan: Goresan[];
  tunda?: number;
  /** 1 berarti kecepatan biasa; di bawah 1 lebih lambat. */
  laju?: number;
  keadaan?: "tunggu" | "tulis" | "selesai";
}) {
  return (
    <svg
      viewBox={`0 0 ${KERTAS.lebar} ${KERTAS.tinggi}`}
      aria-hidden
      data-keadaan={keadaan}
      className="tinta absolute inset-0 size-full"
    >
      {goresan.map((g, i) => {
        const durasi = `${g.lama / laju}ms`;
        const jeda = `${tunda + g.mulai / laju}ms`;
        const letak = { x: g.x, y: g.y, durasi, tunda: jeda };
        if (g.label) return <Penanda key={i} {...letak} label={g.label} />;
        if (!g.d) return <Stempel key={i} {...letak} />;
        return (
          <path
            key={i}
            d={g.d}
            pathLength={1}
            transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) scale(${g.skala})`}
            strokeWidth={(g.lama < 100 ? 1 : 1.9) / g.skala}
            style={{ animationDuration: durasi, animationDelay: jeda }}
          />
        );
      })}
    </svg>
  );
}
