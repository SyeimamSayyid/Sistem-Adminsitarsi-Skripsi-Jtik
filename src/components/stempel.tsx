import { useId } from "react";

/** Stempel contoh, sengaja bertuliskan CONTOH dan tidak meniru stempel jurusan yang asli. */
export function Stempel({
  x,
  y,
  durasi,
  tunda,
}: {
  /** Titik tengah capnya di lembar. */
  x: number;
  y: number;
  durasi: string;
  tunda: string;
}) {
  const lingkar = useId();
  const waktu = { animationDuration: durasi, animationDelay: tunda };
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <g transform="rotate(-10)">
        <g className="cap" style={waktu}>
          <path id={lingkar} d="M0 24.6A24.6 24.6 0 1 1 .01 24.6" fill="none" stroke="none" />
          <circle r="33" strokeWidth="2" />
          <circle r="30.6" strokeWidth="0.7" />
          <circle r="21.5" strokeWidth="0.9" />
          <text fontSize="5.7" textLength="148" lengthAdjust="spacing">
            <textPath href={`#${lingkar}`} startOffset="2">
              JURUSAN TEKNIK INFORMATIKA DAN KOMPUTER ★
            </textPath>
          </text>
          <text y="-1.5" fontSize="7" textAnchor="middle">
            STEMPEL
          </text>
          <text y="7.5" fontSize="8.2" textAnchor="middle">
            CONTOH
          </text>
        </g>
      </g>
      {/* Gagang stempel yang turun, menekan kertas, lalu terangkat lagi. */}
      <g className="gagang" style={waktu}>
        <path d="M-6 -52C-4 -40 -10 -32 -19 -24H19C10 -32 4 -40 6 -52Z" fill="#b8651f" />
        <circle cy="-60" r="13" fill="#d27a2c" />
        <rect x="-33" y="-25" width="66" height="15" rx="3" fill="#12255a" />
        <rect x="-30" y="-10" width="60" height="6" rx="1" fill="#6a2fa0" />
      </g>
    </g>
  );
}
