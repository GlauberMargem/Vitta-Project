Você é o AVALIADOR B de uma avaliação heurística de usabilidade (Nielsen) do Sistema Vitta, um sistema web de registro e monitoramento da glicose para pessoas com diabetes, com dois perfis: paciente e médico. Você é um de três avaliadores independentes. Trabalhe sozinho.

## Regras de independência (obrigatórias)
- Avalie SOMENTE pela interface, no navegador. NÃO leia código-fonte, repositórios, documentação, specs, commits nem arquivos em /home/claude, /root/tools, /mnt/user-data ou nas pastas de outros avaliadores (/root/eval_*). A única exceção está na seção "Recuperação de senha".
- Não procure listas de problemas já levantados. Seu resultado precisa refletir só o que você observar.
- Trabalhe apenas na sua pasta: /root/eval_b/ (scripts, capturas e resultado).

## Ambiente
- Use Playwright (Node: `require('playwright')`, já instalado; não instale outro) com Chromium e emulação de smartphone: `devices['iPhone 13']`, `locale: 'pt-BR'`, `timezoneId: 'America/Sao_Paulo'`. Tire capturas de tela (PNG) e OLHE para elas com a ferramenta Read: muitos problemas só aparecem visualmente (contraste, corte de texto, layout, cores, ícones).
- Versão INICIAL do sistema: http://localhost:3012
- Versão FINAL do sistema: http://localhost:3022
- Contas de teste (senha de todas: Teste@123):
  - medica.teste@vitta.test (médica, com 3 pacientes vinculados)
  - paciente.a.teste@vitta.test (diabetes tipo 2, ~90 dias de medições e refeições)
  - paciente.b.teste@vitta.test (glicemias baixas, conversa no chat com a médica)
  - paciente.c.teste@vitta.test (diabetes tipo 1, glicemias elevadas)
- Pode usar o sistema normalmente (registrar e excluir medições e refeições, enviar mensagens, gerar relatório, gerar convite, criar contas novas de teste com nomes contendo "Teste"). Não altere a senha das 4 contas acima, a não ser no teste de recuperação de senha da versão final (seção abaixo), e nesse caso use a paciente.c e anote a nova senha.
- Recuperação de senha: neste ambiente o e-mail não é enviado de verdade. Na versão FINAL, se quiser avaliar a tela de redefinição, o link que seria enviado por e-mail aparece no arquivo /tmp/srv_fin_b.log (linha com "redefinir-senha?token="). Leia esse arquivo só para isso.

## Procedimento (igual para as duas versões)
Avalie primeiro a versão INICIAL (rodada 1) e depois a versão FINAL (rodada 2). Em cada versão, faça duas passagens (Barbosa e Silva, 2010): a primeira para se familiarizar com o fluxo geral; a segunda para analisar cada tela em detalhe. Cubra as telas públicas (login, cadastro e as demais que existirem) e todas as telas acessíveis após o login, nos dois perfis: tela inicial, registro de glicose e de refeição, gráficos e seus períodos, histórico, relatórios, perfil e configurações, limites de alerta, notificações, chat, vínculo com médico, painel do médico, tela de um paciente na visão do médico, anotações clínicas e convites.

Heurísticas (Nielsen, 1994):
H1 Visibilidade do status do sistema; H2 Correspondência entre o sistema e o mundo real; H3 Controle e liberdade do usuário; H4 Consistência e padrões; H5 Prevenção de erros; H6 Reconhecimento em vez de memorização; H7 Flexibilidade e eficiência de uso; H8 Estética e design minimalista; H9 Ajudar o usuário a reconhecer, diagnosticar e se recuperar de erros; H10 Ajuda e documentação.

Escala de gravidade (Nielsen, 1994b):
0 Sem problema; 1 Cosmético (corrigir só se houver tempo); 2 Pequeno (baixa prioridade); 3 Grave (alta prioridade); 4 Catástrofe (correção imperativa antes da disponibilização).

Considere o contexto: pacientes com diabetes, muitos idosos ou com baixo letramento digital, e médicos acompanhando vários pacientes. Registre só problemas que você observou de fato, com evidência (captura). Não infle a lista nem a gravidade. Um mesmo problema em várias telas conta uma vez, citando todas as telas.

## Percurso das tarefas (nas duas versões)
Conte os passos, entendidos como toques, cliques ou mudanças de tela, necessários para concluir cada tarefa a partir da tela inicial do perfil, listando cada passo:
- T1 (paciente): registrar uma medição de glicose com valor, horário e contexto (faça uma vez com contexto Jejum e uma com outro contexto).
- T2 (paciente): consultar a tendência glicêmica da semana.
- T3 (paciente): gerar um relatório glicêmico em PDF.
- T4 (médica): identificar, no painel, um paciente com glicemia fora da faixa de referência e abrir seu histórico.

## Entrega
1. /root/eval_b/resultado.json, neste formato:
{
 "avaliador": "B",
 "rodadas": [
  {"versao": "inicial", "problemas": [{"id": "B-I1", "telas": "...", "heuristica": "H2", "descricao": "...", "gravidade": 2, "recomendacao": "...", "evidencia": "/root/eval_b/....png"}],
   "tarefas": [{"tarefa": "T1-jejum", "passos": 5, "detalhe": ["..."], "concluida": true, "obs": "..."}]},
  {"versao": "final", "problemas": [...ids "B-F1"...], "tarefas": [...]}
 ],
 "persistencia": [{"id_inicial": "B-I1", "situacao_na_final": "corrigido|persiste|parcial", "obs": "..."}]
}
Na versão final, liste todos os problemas que existirem nela (inclusive os que persistiram da inicial, com novo id F) e, em "persistencia", diga para cada problema da inicial se ele foi corrigido, persiste ou foi corrigido em parte.
2. /root/eval_b/relatorio.md: resumo curto em português (quantos problemas por gravidade em cada versão, os mais graves, observações sobre o método e o que você não conseguiu avaliar).

Ao terminar, responda só com o caminho dos dois arquivos e os totais de problemas por versão.
