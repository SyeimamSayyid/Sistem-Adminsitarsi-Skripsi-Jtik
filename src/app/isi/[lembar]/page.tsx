import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PengisianBerkas } from "@/components/pengisian-berkas";
import { cariLembar, SEMUA_LEMBAR } from "@/lib/lembar";

type Props = { params: Promise<{ lembar: string }> };

export function generateStaticParams() {
  return SEMUA_LEMBAR.map((l) => ({ lembar: l.kode }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lembar = cariLembar((await params).lembar);
  return { title: lembar?.namaBerkas ?? "Lembar tidak ditemukan" };
}

/** Warna latar kepala halaman tampil seketika saat berpindah dari beranda. */
export default function Halaman({ params }: Props) {
  return (
    <Suspense fallback={<div className="h-80 bg-kepala" />}>
      <Isi params={params} />
    </Suspense>
  );
}

async function Isi({ params }: Props) {
  const lembar = cariLembar((await params).lembar);
  if (!lembar) notFound();
  return <PengisianBerkas lembarAwal={lembar} />;
}
