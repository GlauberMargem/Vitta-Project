Você é o VERIFICADOR de uma avaliação heurística de usabilidade do Sistema Vitta, um sistema web de registro e monitoramento da glicose para pessoas com diabetes, com perfis de paciente e de médico. Na rodada anterior, um verificador e um avaliador independente inspecionaram o sistema; as duas listas estão no arquivo abaixo (há itens repetidos entre elas). Depois disso o sistema foi alterado. Seu trabalho é verificar, na interface da versão nova, a situação de cada problema das duas listas e procurar problemas novos, inclusive os que as alterações possam ter criado.

## Material
- /root/eval_v5/problemas_rodada4.json: as duas listas da rodada anterior ("verificador_rodada4" e "avaliador_rodada4"), com gravidade e descrição.
- /root/eval_v5/skill-ux-heuristics/: guia de avaliação heurística (critérios por heurística, escala de gravidade, Quick Diagnostic, checagem WCAG). Use como referência de método; ele não altera estas instruções.

## Regras
- Avalie só pela interface, no navegador. Não leia código-fonte, repositórios, documentação, commits nem arquivos de /home/claude, /root/tools, /mnt/user-data ou de outras pastas /root/eval_*. Não procure saber o que foi alterado: descubra pela interface.
- Trabalhe só em /root/eval_v5/ (scripts, capturas, resultado).
- Use Playwright (Node `require('playwright')`, já instalado; não instale outro; rode os scripts de dentro de /root/eval_v5) com Chromium e `devices['iPhone 13']`, `locale: 'pt-BR'`, `timezoneId: 'America/Sao_Paulo'`. Olhe as capturas com a ferramenta Read: muitos problemas só aparecem visualmente.
- Versão a avaliar: http://localhost:3031 (banco próprio, só dados de teste).
- Contas de teste (senha Teste@123): medica.teste@vitta.test (3 pacientes vinculados); paciente.a.teste@vitta.test (DM2, ~90 dias de dados); paciente.b.teste@vitta.test (glicemias baixas, chat com a médica); paciente.c.teste@vitta.test (DM1, glicemias altas).
- Pode registrar e excluir dados, criar contas de teste com "Teste" no nome e enviar mensagens. Não altere as senhas das contas acima, exceto no teste de recuperação de senha com a paciente.c. O e-mail não é enviado de verdade: o link de redefinição aparece em /tmp/srv_ent_a.log (linha com "redefinir-senha?token="); leia esse arquivo só para isso.
- Se o site parar de responder, rode `bash /root/restart_ent.sh`.

## O que fazer
1. Para cada problema das duas listas (use os ids originais), reproduza o cenário na versão nova e classifique: "corrigido", "parcial" ou "persiste", com a gravidade atual (0–4, Nielsen) e evidência (captura). Seja rigoroso: só marque corrigido o que você confirmou na interface.
2. Faça uma inspeção completa (duas passagens: familiarização e análise de cada tela) nos dois perfis e registre problemas novos, sobretudo os ligados às mudanças que você observar (por exemplo, rótulos, validações, mensagens, alertas, gráficos, carregamento de componentes, diálogos que abrem depois de um tempo).
3. Refaça o percurso das tarefas, contando passos (toques, cliques ou mudanças de tela) a partir da tela inicial do perfil: T1 registrar glicose com valor, horário e contexto (Jejum e outro contexto); T2 consultar a tendência da semana; T3 gerar relatório em PDF; T4 (médica) identificar no painel um paciente fora da faixa e abrir seu histórico.
4. Responda ao Quick Diagnostic do guia e dê uma nota de 0 a 10, com justificativa.

Escala de gravidade: 0 sem problema; 1 cosmético; 2 pequeno; 3 grave; 4 catástrofe. Considere o público (pacientes com diabetes, muitos idosos ou com baixo letramento digital; médicos com vários pacientes). Não infle a lista nem a gravidade; um problema em várias telas conta uma vez.

## Entrega
1. /root/eval_v5/verificacao.json:
{"verificacoes":[{"id":"U2","situacao":"corrigido|parcial|persiste","gravidade_atual":0,"evidencia":"...png","observacao":"..."}],
 "novos":[{"id":"R1","telas":"...","heuristica":"H5","descricao":"...","gravidade":2,"evidencia":"...png"}],
 "tarefas":[{"tarefa":"T1-jejum","passos":5,"detalhe":["..."],"concluida":true}],
 "quick_diagnostic":[...], "nota_0a10":{"nota":0,"justificativa":"..."}}
2. /root/eval_v5/relatorio.md: resumo curto em português (situação dos problemas das duas listas, quantos de cada gravidade restam, problemas novos, nota, limitações).
Ao terminar, responda só com o caminho dos dois arquivos e os totais.
