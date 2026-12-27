import { setelahDicetak, syaratParafSekjur, type Lembar } from "@/lib/lembar";
import type { Ukur } from "@/lib/tata-letak";
import { PanduanTandaTangan } from "./panduan-tanda-tangan";

/** Penjelasan singkat lembar yang sedang dipilih, tampil sebelum mahasiswa mulai mengisi. */
export function PenjelasanLembar({ lembar, ukur }: { lembar: Lembar; ukur?: Ukur }) {
  const paraf = syaratParafSekjur(lembar);
  const rincian = [
    ["Kapan dipakai", lembar.kapan],
    ["Setelah dicetak", setelahDicetak(lembar)],
    ...(paraf ? [["Paraf Sekjur", paraf]] : []),
  ];
  return (
    <div aria-live="polite">
      <section key={lembar.kode} className="masuk rounded-xl bg-oranye-muda p-4 sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-bold leading-snug">{lembar.namaBerkas}</h2>
          {lembar.jenis === "pengesahan" && <PanduanTandaTangan lembar={lembar} ukur={ukur} />}
        </div>
        <p className="mt-1 text-pretty">{lembar.guna}</p>
        <dl className="mt-3 grid gap-x-4 gap-y-0.5 text-sm sm:grid-cols-[7.5rem_1fr] sm:gap-y-2">
          {rincian.map(([judul, isi]) => (
            <div key={judul} className="contents">
              <dt className="font-semibold max-sm:not-first:mt-2">{judul}</dt>
              <dd className="text-pretty text-redup max-sm:mb-2">{isi}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
