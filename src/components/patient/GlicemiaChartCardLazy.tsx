"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import dynamic from "next/dynamic";

// Recharts é pesado pro carregamento inicial (achado no levantamento de
// performance de 30/10/2026) — carrega só no cliente, sob demanda.
// `ssr: false` só é permitido dentro de um Client Component, por isso esse
// wrapper separado em vez de chamar dynamic() direto nas páginas (Server
// Components).
const GlicemiaChartCardDynamic = dynamic(
  () =>
    import("./GlicemiaChartCard").then((mod) => mod.GlicemiaChartCard),
  { ssr: false, loading: () => <ChartPlaceholder /> }
);

function ChartPlaceholder() {
  // Mesma altura do cartão real no celular (356 px), para não deslocar o
  // histórico quando o gráfico carrega (CLS).
  return <div className="h-[356px] animate-pulse rounded-lg bg-card shadow-sm" />;
}

/** G6 (LCP): o gráfico fica abaixo da dobra no celular. O código do Recharts
 * (~107 KB) só é baixado quando o cartão chega perto da área visível, para
 * não disputar rede e processador com o primeiro desenho da tela. */
export function GlicemiaChartCard(
  props: ComponentProps<typeof GlicemiaChartCardDynamic>
) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={ref}>
      {visible ? <GlicemiaChartCardDynamic {...props} /> : <ChartPlaceholder />}
    </div>
  );
}
