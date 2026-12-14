# Sprint 2 – Avaliação heurística por agentes de IA

Inspeção replicada em 13/12/2026 por três agentes de IA (Claude, Anthropic), em sessões isoladas, com as mesmas
instruções (`avaliador_*/instrucoes.md`): 10 heurísticas de Nielsen, escala de gravidade 0–4, tarefas T1–T4.
Sem acesso ao código, à documentação nem aos resultados do autor. Interação só pela interface, via Playwright,
em emulação de iPhone 13.

- Versão inicial: commit `a0d0e29` (estado ao fim do desenvolvimento + correção de compilação).
- Versão final: branch `sprint-1-correcoes` (commit `ff59333`).
- Cada avaliador usou cópia própria das duas versões, com banco de dados separado (dados de demonstração, só usuários de teste).

Arquivos:
- `avaliador_{a,b,c}/resultado.json`: problemas, gravidade e passos por tarefa, nas duas versões.
- `avaliador_{a,b,c}/relatorio.md`: resumo de cada avaliador.
- `consolida.py` + `consolidado.json`: agrupamento dos problemas iguais (33 únicos) e gravidade consolidada
  (média das notas dos avaliadores que encontraram o problema, arredondada).

Resultado consolidado: 30 problemas na versão inicial (8 graves) e 29 na final (5 graves).
