/** Lingkaran penunjuk beserta tulisannya. Hanya keterangan di animasi, tidak tercetak di lembar. */
export function Penanda({
  x,
  y,
  label,
  durasi,
  tunda,
}: {
  /** Titik tengah lingkarannya di lembar. */
  x: number;
  y: number;
  label: string;
  durasi: string;
  tunda: string;
}) {
  return (
    <g className="penanda" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <ellipse
        rx="31"
        ry="22"
        pathLength={1}
        style={{ animationDuration: durasi, animationDelay: tunda }}
      />
      <g className="penanda-label" style={{ animationDelay: `calc(${tunda} + ${durasi})` }}>
        <rect x="-56" y="19" width="112" height="23" rx="11.5" />
        <text y="35.6" fontSize="15" textAnchor="middle">
          {label}
        </text>
      </g>
    </g>
  );
}
