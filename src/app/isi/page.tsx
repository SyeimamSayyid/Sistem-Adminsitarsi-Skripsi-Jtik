import { redirect } from "next/navigation";
import { SEMUA_LEMBAR } from "@/lib/lembar";

export default function Halaman() {
  redirect(`/isi/${SEMUA_LEMBAR[0].kode}`);
}
