"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** G6 (LCP): adia o download de componentes que não aparecem no primeiro
 * desenho (diálogos, sino de notificações, avisos) para depois do evento
 * `load` e de um momento ocioso do navegador, para que o JavaScript deles não
 * dispute rede e processador com o conteúdo inicial. `load()` antecipa o
 * download quando o usuário clica antes disso. O componente só troca o
 * marcador pelo real quando o módulo já chegou, então nenhum clique se perde
 * no meio da troca. */
export function useDeferredModule<T>(
  loader: () => Promise<T>
): [T | null, () => void] {
  const [mod, setMod] = useState<T | null>(null);
  const started = useRef(false);
  const loaderRef = useRef(loader);

  const load = useCallback(() => {
    if (started.current) return;
    started.current = true;
    loaderRef.current().then((m) => setMod(() => m), () => {
      started.current = false;
    });
  }, []);

  useEffect(() => {
    if (started.current) return;
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(load, { timeout: 2000 });
      } else {
        timeoutId = setTimeout(load, 200);
      }
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, [load]);

  return [mod, load];
}
