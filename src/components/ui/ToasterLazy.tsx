"use client";

import { useDeferredModule } from "@/lib/ui/use-after-load";

const loadToaster = () => import("./sonner").then((mod) => mod.Toaster);

/** G6 (LCP): a área de avisos (Sonner) só é montada depois do carregamento
 * da página; nenhum aviso é disparado antes de o usuário interagir. */
export function ToasterLazy(props: { position?: "top-center" }) {
  const [Toaster] = useDeferredModule(loadToaster);
  return Toaster ? <Toaster {...props} /> : null;
}
