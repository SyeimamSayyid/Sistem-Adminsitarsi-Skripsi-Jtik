import Image from "next/image";
import logoJtik from "@/gambar/logo-jtik-navy.png";
import logoUnm from "@/gambar/logo-unm-navy.png";
import logoUnmPutih from "@/gambar/logo-unm-putih.png";

/** Logo UNM dan logo JTIK berdampingan, dipisah garis seperti di logo JTIK aslinya. */
export function LogoGabungan({ className = "" }: { className?: string }) {
  return (
    <div
      className={`masuk-logo mx-auto flex w-fit items-center gap-4 rounded-2xl bg-white px-5 py-4 dark:bg-lapis sm:gap-7 sm:px-8 sm:py-5 ${className}`}
    >
      <Image
        src={logoUnm}
        alt="Logo Universitas Negeri Makassar"
        loading="eager"
        sizes="8rem"
        className="h-auto w-[34%] min-w-0 dark:brightness-0 dark:invert"
      />
      <span aria-hidden className="w-0.75 shrink-0 self-stretch rounded-full bg-oranye" />
      <Image
        src={logoJtik}
        alt="Logo JTIK, Jurusan Teknik Informatika dan Komputer"
        loading="eager"
        sizes="17rem"
        className="h-auto min-w-0 flex-1 dark:brightness-0 dark:invert"
      />
    </div>
  );
}

export function LogoUnmPutih({ className = "" }: { className?: string }) {
  return <Image src={logoUnmPutih} alt="" loading="eager" sizes="3rem" className={className} />;
}

/** Satu gigi roda berbentuk trapesium melengkung, tepat di arah jam 12. */
function jalurGigi(lebarSudut: number, dalam: number, luar: number) {
  const titik = (r: number, derajat: number) => {
    const a = ((derajat - 90) * Math.PI) / 180;
    return `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
  };
  const bawah = lebarSudut / 2;
  const atas = bawah * 0.74;
  return (
    `M${titik(dalam, -bawah)} L${titik(luar, -atas)} ` +
    `A${luar} ${luar} 0 0 1 ${titik(luar, atas)} L${titik(dalam, bawah)} ` +
    `A${dalam} ${dalam} 0 0 0 ${titik(dalam, -bawah)}Z`
  );
}

/** Roda gigi besar di latar kepala halaman; `putaran` memajukannya satu gigi. */
export function RodaLatar({
  jumlah = 26,
  tinggiGigi = 11,
  lubang = 0,
  putaran = 0,
  className = "",
}: {
  jumlah?: number;
  tinggiGigi?: number;
  /** Jari-jari lubang di tengah; 0 berarti roda penuh. */
  lubang?: number;
  putaran?: number;
  className?: string;
}) {
  const langkah = 360 / jumlah;
  const badan = 97 - tinggiGigi;
  const gigi = jalurGigi(langkah * 0.62, badan - 0.5, 97);
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <g className="roda" style={{ transform: `rotate(${putaran * langkah}deg)` }}>
        <circle
          cx="100"
          cy="100"
          r={(badan + lubang) / 2}
          fill={lubang ? "none" : "currentColor"}
          stroke="currentColor"
          strokeWidth={badan - lubang}
        />
        {Array.from({ length: jumlah }, (_, i) => (
          <path
            key={i}
            d={gigi}
            fill="currentColor"
            transform={`rotate(${i * langkah} 100 100)`}
          />
        ))}
      </g>
    </svg>
  );
}
