# Lighthouse — Sprint 1 (fontes sem preload)

Medição de 13/12/2026, feita para responder à observação da banca sobre a piora
do LCP na versão revisada (RNF01: carregamento em menos de 2 s).

**Ambiente:** Lighthouse 12.8.2, linha de comando, Chromium headless, perfil
móvel padrão (limitação simulada de rede e CPU), 5 execuções por página,
mediana. Versão de produção (`next build` + `next start`) em ambiente local,
Next.js 16.4.6, banco com os dados de demonstração (usuários de teste).
As fontes foram servidas a partir de arquivos locais com os mesmos pesos
usados em produção, porque o ambiente de medição não acessava o Google Fonts.
Por isso os números absolutos não são comparáveis um a um com as tabelas da
monografia; a comparação válida é antes x depois, no mesmo ambiente.

**Mudança:** `preload: false` nas fontes Poppins e Quicksand
(`src/app/layout.tsx`).

**Causa identificada:** em todas as páginas o elemento de LCP era texto, e
quase todo o tempo do LCP estava na fase "render delay". As 7 fontes
(~80 KB) eram pré-carregadas com prioridade alta e disputavam a rede com o
HTML e o JavaScript.

| Página | LCP antes | LCP depois | FCP antes | FCP depois | Desempenho antes | Desempenho depois | CLS máx. depois |
|---|---|---|---|---|---|---|---|
| Login | 2,88 s | 2,03 s | 0,77 s | 1,07 s | 95 | 98 | 0,005 |
| Tela inicial do paciente | 3,03 s | 2,94 s | 0,77 s | 1,22 s | 87 | 90 | 0,056 |
| Relatórios | 2,44 s | 1,73 s | 0,79 s | 0,92 s | 97 | 99 | 0,002 |
| Perfil do paciente | 3,20 s | 2,90 s | 0,79 s | 1,37 s | 93 | 94 | 0,003 |
| Painel do médico | 2,87 s | 2,48 s | 0,78 s | 1,22 s | 87 | 91 | 0,056 |
| Paciente visto pelo médico | 2,42 s | 1,87 s | 0,80 s | 0,80 s | 97 | 100 | 0,000 |

**Leitura:** o LCP caiu em todas as páginas. Ficaram abaixo de 2 s: Relatórios
e Paciente visto pelo médico; o Login ficou no limite. As telas iniciais do
paciente e do médico continuam acima de 2 s: nelas o restante do LCP vem do
download e da execução do JavaScript da página na rede simulada. Em troca, o
FCP subiu um pouco (o texto passa a ser desenhado depois do CSS) e o CLS
chegou a 0,056, ainda na faixa considerada boa (abaixo de 0,1).

Próximo passo sugerido: medir de novo no ambiente publicado (Vercel), com CDN
e compressão, e, se as telas iniciais continuarem acima de 2 s, reduzir o
JavaScript carregado antes do primeiro desenho.
