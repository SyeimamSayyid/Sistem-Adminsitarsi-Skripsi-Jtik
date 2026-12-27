import { useSyncExternalStore } from "react";

const KURANGI_GERAK = "(prefers-reduced-motion: reduce)";

/** Benar bila pengguna meminta gerakan dikurangi, dan sebelum halaman aktif di browser. */
export function useKurangiGerak(): boolean {
  return useSyncExternalStore(
    (f) => {
      const kueri = window.matchMedia(KURANGI_GERAK);
      kueri.addEventListener("change", f);
      return () => kueri.removeEventListener("change", f);
    },
    () => window.matchMedia(KURANGI_GERAK).matches,
    () => true,
  );
}
