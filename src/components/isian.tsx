import type { ReactNode } from "react";

export const gayaIsian =
  "w-full scroll-my-24 rounded-lg border border-garis bg-white px-3.5 py-2.5 text-base text-tinta outline-none " +
  "transition-[border-color,box-shadow] duration-200 hover:border-redup " +
  "focus-visible:border-tinta focus-visible:ring-4 focus-visible:ring-oranye/40 " +
  "aria-invalid:border-galat";

export function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <fieldset className="masuk min-w-0">
      <legend className="huruf-lebar float-left mb-4 w-full text-xl font-bold">{judul}</legend>
      <div className="clear-both grid gap-4">{children}</div>
    </fieldset>
  );
}

export function Baris({
  id,
  label,
  labelTersembunyi = false,
  galat,
  catatan,
  children,
}: {
  id: string;
  label: string;
  labelTersembunyi?: boolean;
  galat?: string;
  catatan?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className={labelTersembunyi ? "sr-only" : "text-sm font-semibold text-tinta"}>
        {label}
      </label>
      {children}
      {(galat || catatan) && (
        <p id={`${id}-pesan`} className={`text-sm ${galat ? "text-galat" : "text-redup"}`}>
          {galat ?? catatan}
        </p>
      )}
    </div>
  );
}
