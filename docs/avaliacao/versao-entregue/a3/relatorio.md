# Avaliação heurística do Sistema Vitta: avaliador A3

Avaliação feita só pela interface, em Chromium emulando iPhone 13 (pt-BR, America/Sao_Paulo), em 15/12/2026 por volta de 00h (terça-feira). Foram feitas duas passagens, nos perfis paciente (contas A, B, C e uma conta nova "Paciente Teste A3") e médica. As capturas estão em `/root/eval_a3/shots/`.

## Problemas por gravidade (21 no total)
| Gravidade | Qtde |
|---|---|
| 4 (catástrofe) | 0 |
| 3 (grave) | 3 |
| 2 (pequeno) | 15 |
| 1 (cosmético) | 3 |

## Mais graves (3)
- **A3-1 (H2):** "Semana" é a semana do calendário, não os últimos 7 dias. Na terça, o gráfico da paciente A (90 dias de dados) mostrou um só ponto, e o PDF semanal trouxe só 2 dias. "Mês", ao contrário, traz os últimos 30 dias. Nenhuma tela mostra as datas do período, o que prejudica a tarefa T2 (tendência da semana).
- **A3-2 (H7):** o histórico mostra só os 10 últimos registros, numa caixa com rolagem interna. Não há histórico completo nem filtro, nem para o paciente nem para o médico.
- **A3-3 (H1):** o médico não é avisado de mensagens novas dos pacientes. Não há indicador no painel, aba Chat nem notificações.

## Outros destaques (gravidade 2)
- **Painel do médico:** o cartão mostra só um tipo de alerta (a paciente A teve hipo e hiper e aparece só "Hipoglicemia"). Todos os cartões são rosa, a lista fica abaixo da área de convite e não há busca nem ordenação.
- **Edição e exclusão:** registros e anotações não podem ser editados, e o diálogo de exclusão não diz qual registro será apagado.
- **Perfil:** "Revogar vínculo" é um botão verde, apesar de ser ação destrutiva. As abas Dados pessoais/clínicos ficam abaixo do conteúdo e a aba ativa parece desabilitada.
- **Formulários:** o login e o código de convite apagam o que foi digitado após um erro.
- **Nova refeição:** não tem a opção "Agora", e carboidratos (g) é obrigatório sem nenhuma ajuda.
- **Notificações:** sem contador e sem os alertas de hipo/hiper.
- **Relatório PDF:** sem retorno na tela ao baixar, sem as datas do período, sem resumo nem gráfico, e sem a opção de 3 meses.
- **Gráfico:** tocar nos pontos não mostra valores e a legenda está incompleta.
- **Outros:** o médico não vê tipo de diabetes nem limites do paciente; os requisitos dos campos só aparecem em balões nativos; o convite não tem botão de copiar/compartilhar nem validade; datas e legendas têm 12 px.

## Pontos positivos observados
- Avisos de hipo e hiperglicemia logo após o registro, com orientação clara.
- Confirmação antes de excluir, desvincular ou revogar código.
- Ajuda "?" no contexto da medição e nos limites de alerta.
- Validação coerente dos limites de alerta.
- Recuperação de senha com mensagem neutra, link de uso único e aviso de link inválido.
- Código de convite aceito mesmo em minúsculas.

## Tarefas (passos a partir da tela inicial)
- **T1 Jejum com outro horário:** 7 passos, concluída. Com o horário "Agora", são 5.
- **T1 Depois de comer:** 5 passos, concluída (+2 para vincular a uma refeição).
- **T2 Tendência da semana:** 1 passo (rolar até o gráfico). A tela foi alcançada, mas a tendência ficou ilegível por causa da semana do calendário; foi preciso usar "Mês" (+1).
- **T3 Relatório em PDF:** 2 passos, concluída, mas sem retorno na tela.
- **T4 Médica:** 3 passos (rolar até a lista, tocar o Paciente C, rolar até o histórico), concluída. O histórico mostra só os 10 últimos registros.

## O que não foi possível avaliar
- **Mensagens de validação nativas:** o Chromium headless mostra os balões de validação e os seletores de data/hora em inglês e no formato americano. Eles não foram contados como problema, porque num navegador em português podem aparecer traduzidos. Só foi contado o fato de a validação depender desses balões.
- **Login com Google:** não testado.
- **Envio real de e-mail:** não testado; o link de redefinição foi lido do log.
- **Upload de foto de perfil:** não testado.
- **Leitores de tela e teclado:** não testados.
- **Desktop e telas largas:** não testados.
- **Tempo real do chat:** não foi verificado se a mensagem chega sem recarregar a página.
- **Sugestões de refeições anteriores:** o campo de busca não mostrou lista no ambiente de teste.

## Alterações feitas nos dados de teste
- **Paciente A:** glicoses 98 (Jejum, 14/12 07:30), 185 (Depois de comer) e 55 (Outro), e refeições "Café da manhã Teste A3: pão" e "Refeição" (20 g).
- **Paciente B:** uma mensagem no chat e uma anotação clínica da médica.
- **Conta nova:** pac.a3.teste@vitta.test (senha Teste@123), vinculada e depois desvinculada.
- **Convites:** dois códigos gerados (um usado, um revogado).
- **Paciente C:** senha redefinida para **Teste@456**.
