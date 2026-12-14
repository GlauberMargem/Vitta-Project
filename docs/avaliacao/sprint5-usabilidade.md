# Sprint 5 de correções da banca — usabilidade (problemas graves)

Ciclo de correções pós-banca: Sprint 1 (segurança/LGPD/desempenho, no código),
Sprint 2 (avaliação heurística por 3 agentes de IA + verificador, ver
`sprint2/`), Sprints 3 e 4 (texto do TCC), **Sprint 5 (este)**: corrigir no
código os 5 problemas de gravidade 3 que persistiam na versão final avaliada
(Sprint 2).

| ID | Heurística | Problema (Sprint 2) | Correção | Arquivos |
|---|---|---|---|---|
| U27 | H1 | Registrar 35 ou 245 mg/dL só mostrava "Glicose registrada" | Server action devolve o alerta calculado com os limites do paciente; aviso persistente com orientação (regra dos 15 na hipo, SAMU 192 na hipo grave, procurar o médico na hiper). Não convida a registrar refeição nesse momento | `lib/patient/actions.ts`, `lib/patient/glucose.ts` (`glucoseAlertGuidance`), `NovaGlicoseDialog.tsx` |
| U9 | H2 | HbA1c de 4,2% aparecia em verde com "Muito bem, você está dentro da meta" | `hba1cStatus`: abaixo de 5% → cor âmbar e "Valor mais baixo que o esperado. Pode indicar hipoglicemias frequentes"; visão do médico ganha a mesma ressalva | `glucose.ts`, `HbA1cCard.tsx` |
| N1 | H1/H2 | Gráficos de semana/mês/3 meses mostravam só a média e escondiam hipoglicemias | Séries agregadas trazem `min`/`max`; gráfico desenha menor (vermelho) e maior (laranja) valor, linha do limite de hipo e legenda em texto (paciente e médico) | `glucose.ts` (`summarizeBucket`), `GlicemiaChart.tsx` |
| U2 | H5 | Senhas diferentes só davam erro no fim da etapa 2, e o erro do servidor apagava o formulário inteiro | Conferência das senhas na etapa 1; form usa `onSubmit` + `startTransition` (sem o reset automático do React 19) | `cadastro/CadastroForm.tsx` |
| U5 | H6 | "+", talheres e ícones da barra inferior sem texto visível | Botões "Nova glicose"/"Nova refeição" com texto; navbar com rótulo sob cada ícone; espaçador no layout pra navbar não cobrir o fim da página | `Navbar.tsx`, `NovaGlicoseDialog.tsx`, `NovaRefeicaoDialog.tsx`, `(app)/layout.tsx` |
| U3 (parcial, grav. 2) | H9 | Valor da glicose sumia após erro de validação | Campo controlado | `NovaGlicoseDialog.tsx` |

## Verificação

- `tsc` sem erros; Vitest 59/59 (8 testes novos em `glucose-sprint5.test.ts`).
- Build de produção ok; conferência automatizada (Playwright, 390×844, seed de
  teste) em 13/12/2026: rótulos da navbar e dos botões visíveis; HbA1c 4,2% da
  paciente B com a mensagem de valor baixo; registro de 45 mg/dL mostra o aviso
  de hipoglicemia grave com orientação; valor mantido após erro de contexto;
  senhas divergentes barradas na etapa 1; gráfico mensal com linhas de
  mínimo/máximo nas visões do paciente e do médico.
- **Não houve nova rodada dos avaliadores.** A nota heurística registrada no TCC
  (5/10 na versão final) continua valendo para a versão avaliada; uma
  reavaliação pelos mesmos agentes é opcional e mediria o efeito deste sprint.

## Ficou para depois (gravidade ≤ 2)

U6 (toast ao salvar o perfil), N4 (título por página), N3 (mínimo de registros
antes de mostrar HbA1c — constante `HBA1C_MIN_RECORDS` já criada, não aplicada),
U31 e o restante de U3 (código de convite apagado após erro).
