# Lighthouse — G6 (carregamento adiado de componentes)

Medição de 14/12/2026, mesmo ambiente de `lighthouse-sprint1.md` (Lighthouse
12.8.2, perfil móvel padrão com limitação simulada, 5 execuções, mediana,
`next build` + `next start` local, fontes servidas de arquivos locais).

**Mudança:** diálogos de nova glicose/refeição, confirmação de exclusão do
histórico, sino de notificações e área de avisos (Sonner) passam a ser
baixados depois do evento `load` (ou no primeiro clique), com botões
idênticos desenhados no primeiro carregamento (`src/lib/ui/use-after-load.ts`).
O gráfico (Recharts) só é baixado quando chega perto da área visível, com
marcador da mesma altura do cartão (356 px).

| Página | LCP antes | LCP depois | JS antes do LCP (antes → depois) | TBT antes → depois |
|---|---|---|---|---|
| Tela inicial do paciente | 2,72 s | 2,46 s | 219 → 179 KB | 275 → 298 ms |
| Painel do médico | 2,78 s | 2,69 s | 219 → 179 KB | 114 → 85 ms |
| Perfil do paciente | 2,97 s | 2,81 s | 216 → 206 KB | 123 → 63 ms |
| Login | 2,11 s | 2,49 s* | 168 → 157 KB | 101 → 58 ms |

\* Login não teve mudança de código além do aviso adiado; a diferença está
dentro da variação entre rodadas da simulação (entre 1,9 e 2,5 s em rodadas
seguidas sem alteração).

**Leitura:** o JavaScript carregado antes do primeiro desenho caiu até 18%,
mas o LCP simulado continua acima de 2 s: o restante é o próprio React/Next.js
(cerca de 120 KB comprimidos), que não pode ser adiado. O tempo real
observado no navegador sem limitação ficou abaixo de 0,3 s em todas as páginas.

**Achado adicional:** a tela inicial do paciente tem CLS de 0,21 neste
ambiente (já existia antes). A causa é a troca da fonte de reserva pela
Poppins/Quicksand: a fonte de reserva gerada pelo Next.js usa `local(Arial)`,
que não existe neste ambiente (nem em celulares Android). Sem fontes da web o
CLS cai para 0; com `display: optional` + `preload`, o CLS fica em 0, mas o
LCP piorou para ~3,0 s. Mantida a configuração atual; decidir no deploy (G1).

Próximo passo: medir de novo no ambiente publicado (CDN, Brotli, HTTP/2).
