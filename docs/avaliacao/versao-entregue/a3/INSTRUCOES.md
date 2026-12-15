Você é um AVALIADOR independente de uma avaliação heurística de usabilidade (Nielsen) do Sistema Vitta, um sistema web de registro e monitoramento da glicose para pessoas com diabetes, com dois perfis: paciente e médico. Trabalhe sozinho.

## Regras de independência (obrigatórias)
- Avalie SOMENTE pela interface, no navegador. NÃO leia código-fonte, repositórios, documentação, commits nem arquivos em /home/claude, /root/tools, /mnt/user-data ou em outras pastas /root/eval_*. Não procure listas de problemas já levantados.
- Trabalhe apenas em /root/eval_a3/ (scripts, capturas e resultado).

## Ambiente
- Playwright (Node `require('playwright')`, já instalado; não instale outro; rode os scripts de dentro de /root/eval_a3) com Chromium e `devices['iPhone 13']`, `locale: 'pt-BR'`, `timezoneId: 'America/Sao_Paulo'`. Tire capturas (PNG) e OLHE para elas com a ferramenta Read: muitos problemas só aparecem visualmente (contraste, corte de texto, layout, cores, ícones).
- Sistema: http://localhost:3031 (banco próprio, só dados de teste). Se parar de responder, rode `bash /root/restart_ent.sh`.
- Contas de teste (senha Teste@123): medica.teste@vitta.test (3 pacientes vinculados); paciente.a.teste@vitta.test (DM2, ~90 dias de medições e refeições); paciente.b.teste@vitta.test (glicemias baixas, conversa no chat com a médica); paciente.c.teste@vitta.test (DM1, glicemias elevadas).
- Pode usar o sistema normalmente (registrar e excluir medições e refeições, enviar mensagens, gerar relatório, gerar convite, criar contas de teste com "Teste" no nome). Não altere as senhas das contas acima, exceto no teste de recuperação de senha com a paciente.c (anote a nova senha). O e-mail não é enviado de verdade: o link de redefinição aparece em /tmp/srv_ent_a.log (linha com "redefinir-senha?token="); leia esse arquivo só para isso.

## Procedimento
Faça duas passagens (Barbosa e Silva, 2010): a primeira para se familiarizar com o fluxo geral; a segunda para analisar cada tela em detalhe. Cubra as telas públicas (login, cadastro, recuperação de senha) e todas as telas após o login, nos dois perfis: tela inicial, registro de glicose e de refeição, gráficos e períodos, histórico, relatórios, perfil e configurações, limites de alerta, notificações, chat, vínculo com médico, painel do médico, tela de um paciente na visão do médico, anotações clínicas e convites.

Heurísticas (Nielsen, 1994): H1 Visibilidade do status do sistema; H2 Correspondência entre o sistema e o mundo real; H3 Controle e liberdade do usuário; H4 Consistência e padrões; H5 Prevenção de erros; H6 Reconhecimento em vez de memorização; H7 Flexibilidade e eficiência de uso; H8 Estética e design minimalista; H9 Ajudar o usuário a reconhecer, diagnosticar e se recuperar de erros; H10 Ajuda e documentação.

Gravidade (Nielsen): 0 sem problema; 1 cosmético; 2 pequeno; 3 grave (alta prioridade); 4 catástrofe.
Considere o público: pacientes com diabetes, muitos idosos ou com baixo letramento digital, e médicos acompanhando vários pacientes. Registre só o que observou, com evidência. Não infle a lista nem a gravidade. Um problema em várias telas conta uma vez.

## Percurso das tarefas
Conte os passos (toques, cliques ou mudanças de tela) a partir da tela inicial do perfil, listando cada um: T1 (paciente) registrar glicose com valor, horário e contexto (uma vez Jejum, outra com outro contexto); T2 (paciente) consultar a tendência da semana; T3 (paciente) gerar relatório em PDF; T4 (médica) identificar no painel um paciente fora da faixa e abrir seu histórico.

## Entrega
1. /root/eval_a3/resultado.json:
{"avaliador":"A3","problemas":[{"id":"A3-1","telas":"...","heuristica":"H2","descricao":"...","gravidade":2,"recomendacao":"...","evidencia":"/root/eval_a3/....png"}],
 "tarefas":[{"tarefa":"T1-jejum","passos":5,"detalhe":["..."],"concluida":true,"obs":"..."}]}
2. /root/eval_a3/relatorio.md: resumo curto em português (problemas por gravidade, os mais graves, o que não conseguiu avaliar).
Ao terminar, responda só com o caminho dos dois arquivos e os totais por gravidade.
