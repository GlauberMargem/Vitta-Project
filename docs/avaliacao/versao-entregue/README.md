# Avaliação da versão entregue (rodadas de verificação após a seção 4.7 do TCC)

Mesmo protocolo da pasta `sprint2`: agentes de IA (Claude, Anthropic) em sessões isoladas, só pela interface
(Playwright, iPhone 13), cada um com banco próprio de dados de teste, heurísticas de Nielsen e escala 0–4.
Em cada rodada: um verificador, que recebe a lista de problemas da rodada anterior e confere cada item,
e um avaliador independente, que inspeciona sem ver lista nenhuma.

| Rodada | Versão (commit) | Verificador | Avaliador independente | Gravidade alta consolidada* |
|---|---|---|---|---|
| v3/a3 | a5ac747 | 0 graves (35 itens anteriores: 6 corrigidos) | 3 graves | 3 (semana do calendário, histórico só com 10 itens, sem aviso de mensagem nova ao médico) |
| v4/a4 | bff0e86 | 0 graves | 2 graves | 2 (faixa verde do gráfico até 180, cartões do médico iguais para hipo e hiper) |
| v5/a5 | cfadf21 | 0 graves (25 de grau 2, 29 de grau 1; 4 novos, nenhum grave) | 0 graves (15 de grau 2, 6 de grau 1) | **0** |

*Média das notas dos avaliadores que apontaram o problema, arredondada (mesma regra de `sprint2/consolida.py`).

Os problemas de gravidade 1 e 2 restantes estão em `v5/verificacao.json` e `a5/resultado.json`.
Depois da rodada v5, o commit f9050a8 ajustou dois textos apontados nela (limite pós-prandial "a partir de 180"
e item ativo da barra no histórico completo).
