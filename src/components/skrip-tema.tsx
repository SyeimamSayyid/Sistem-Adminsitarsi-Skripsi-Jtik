"use client";

import { SKRIP_TEMA } from "@/lib/tema";

/** Hanya dijalankan dari HTML awal; di browser tipenya diganti supaya React tidak memperingatkan. */
export function SkripTema() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SKRIP_TEMA }}
    />
  );
}
