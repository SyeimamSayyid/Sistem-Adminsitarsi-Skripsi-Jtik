import fontkit, { type Font } from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";
import { KERTAS, type Halaman, type Ukur } from "./tata-letak";

export type Aset = {
  biasa: Uint8Array;
  tebal: Uint8Array;
  logo: Uint8Array;
  ukur: Ukur;
};

/** Ligatur dan kerning dimatikan agar lebar teks di PDF sama dengan hasil pengukuran. */
const FITUR = { liga: false, kern: false };

export function siapkanAset(biasa: Uint8Array, tebal: Uint8Array, logo: Uint8Array): Aset {
  const fBiasa = fontkit.create(biasa);
  const fTebal = fontkit.create(tebal);
  const lebar = (f: Font, teks: string) =>
    f.layout(teks, FITUR).glyphs.reduce((n, g) => n + g.advanceWidth, 0) / f.unitsPerEm;
  return {
    biasa,
    tebal,
    logo,
    ukur: (teks, ukuran, b) => lebar(b ? fTebal : fBiasa, teks) * ukuran,
  };
}

let janjiAset: Promise<Aset> | undefined;

export function muatAset(): Promise<Aset> {
  const ambil = async (url: string) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`Gagal memuat ${url}`);
    return new Uint8Array(await r.arrayBuffer());
  };
  janjiAset ??= Promise.all([
    ambil("/fonts/Tinos-Regular.ttf"),
    ambil("/fonts/Tinos-Bold.ttf"),
    ambil("/logo-unm.jpg"),
  ])
    .then(([biasa, tebal, logo]) => siapkanAset(biasa, tebal, logo))
    .catch((e) => {
      janjiAset = undefined;
      throw e;
    });
  return janjiAset;
}

export async function buatPdf(halaman: Halaman[], aset: Aset, judul: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(judul, { showInWindowTitleBar: true });
  pdf.setLanguage("id-ID");
  // Jangan aktifkan `subset`: subsetter pdf-lib menghilangkan sebagian huruf Tinos.
  // Berkas di public/fonts sudah diperkecil ke huruf Latin, jadi aman ditanam utuh.
  const biasa = await pdf.embedFont(aset.biasa, { subset: false, features: FITUR });
  const tebal = await pdf.embedFont(aset.tebal, { subset: false, features: FITUR });
  const logo = await pdf.embedJpg(aset.logo);
  const hitam = rgb(0, 0, 0);

  for (const isi of halaman) {
    const p = pdf.addPage([KERTAS.lebar, KERTAS.tinggi]);
    const y = (dariAtas: number) => KERTAS.tinggi - dariAtas;
    for (const e of isi) {
      if (e.k === "teks") {
        p.drawText(e.teks, {
          x: e.x,
          y: y(e.y),
          size: e.ukuran,
          font: e.tebal ? tebal : biasa,
          color: hitam,
        });
      } else if (e.k === "garis") {
        p.drawLine({
          start: { x: e.x1, y: y(e.y1) },
          end: { x: e.x2, y: y(e.y2) },
          thickness: e.lebar,
          color: hitam,
        });
      } else if (e.k === "logo") {
        p.drawImage(logo, { x: e.x, y: y(e.y + e.sisi), width: e.sisi, height: e.sisi });
      }
    }
  }
  return pdf.save();
}
