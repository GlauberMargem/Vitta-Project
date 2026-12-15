# Avaliação heurística do Sistema Vitta: avaliador A5

**Método:** fiz duas passagens (Barbosa e Silva, 2010) usando as 10 heurísticas de Nielsen. O ambiente foi o Playwright com Chromium emulando um iPhone 13 (pt-BR, America/Sao_Paulo). Avaliei só pela interface. As capturas estão em `/root/eval_a5/shots/` e o resultado detalhado em `/root/eval_a5/resultado.json`.

**Telas cobertas:**
- **Públicas:** login (incluindo o botão Google), cadastro em 2 etapas, recuperação e redefinição de senha, política de privacidade.
- **Paciente:** Início (HbA1c, gráfico de 4 períodos, histórico recente), Nova glicose, Nova refeição, exclusão de registro, Histórico completo, Relatórios/PDF, Notificações, Perfil (dados pessoais, dados clínicos, limites de alerta, alterar senha), vínculo com médico (código inválido e válido, desvincular), Chat (com e sem vínculo).
- **Médica:** painel, tela de cada paciente, histórico, PDF, chat, anotações clínicas, gerar, copiar e revogar convites, dados profissionais, sair.

## Problemas por gravidade

| Gravidade | Qtde |
|---|---|
| 4 catástrofe | 0 |
| 3 grave | 0 |
| 2 pequeno | 15 |
| 1 cosmético | 6 |
| **Total** | **21** |

Não encontrei nenhum problema que impeça as tarefas principais: todas as tarefas (T1 a T4) foram concluídas. Ações destrutivas pedem confirmação (excluir registro, desvincular, revogar código). O aviso de hipoglicemia grave traz conduta clara.

## Problemas mais relevantes (gravidade 2)

- **A5-1 (H1): "Salvar" sem retorno.** Salvar no Perfil (dados pessoais, dados clínicos, limites de alerta) não dá nenhuma confirmação.
- **A5-2 (H3): registros não são editáveis.** Só dá para excluir e registrar de novo.
- **A5-3 (H5): alvos de toque e textos pequenos para idosos.** O X de fechar tem 16 px, a ajuda 20 px e a lixeira 32 px; o gráfico usa textos de 11 a 12 px.
- **A5-4 (H6): a orientação de hipo e hiper fica só num aviso temporário.** Depois de fechado, não pode ser consultada de novo.
- **A5-5 (H2): carboidratos em gramas são obrigatórios.** O nome da refeição é opcional, o que inverte o que o paciente consegue informar.
- **A5-6 (H8): o gráfico é complexo para o público.** São 6 itens de legenda, sem resumo da tendência e sem destaque para os pontos fora da faixa. Isso pesa na T2.
- **A5-7 (H6): os limites de alerta ficam escondidos.** Estão numa "segunda página" do Perfil pouco descobrível.
- **A5-12 (H8): o PDF é só uma lista.** São 7 páginas, sem resumo estatístico nem gráfico.
- **A5-13 e A5-14 (H6/H7): na visão do médico falta contexto clínico e a página é longa.**
  - A tela do paciente não mostra tipo de diabetes, idade nem limites personalizados.
  - Tudo fica numa página longa, sem abas.
  - Não há lista de conversas.
- **A5-15 (H3): anotações clínicas não podem ser editadas nem excluídas.**
- **Outros problemas de gravidade 2:**
  - Cadastro sem requisitos de senha informados antes e com e-mail duplicado detectado só na etapa 2.
  - Falha do login com Google numa página de erro técnica em inglês.
  - Falta de "mostrar senha".
  - Ausência de uma seção de ajuda.

## Tarefas (passos a partir da tela inicial)

| Tarefa | Passos | Concluída |
|---|---|---|
| T1 – glicose em jejum, outro horário | 7 | sim |
| T1 – glicose depois de comer, agora | 5 | sim |
| T2 – tendência da semana | 1 (rolar; +1 para tocar num ponto) | sim, mas a interpretação depende do gráfico |
| T3 – relatório em PDF | 3 (2 com o período padrão) | sim |
| T4 – médica: paciente fora da faixa e seu histórico | 3 | sim |

## O que não consegui avaliar ou limitações

- **Senha da paciente.c:** foi trocada no teste de recuperação. **A nova senha é `OutraSenha@A5`.** O link de redefinição é de uso único (confirmado).
- **Segundo pedido de recuperação:** fiz um segundo pedido para a mesma conta. A tela confirmou o envio, mas nenhum link novo apareceu no log. Não deu para saber se é um limite de frequência intencional; se for, a tela não avisa o usuário.
- **Elementos nativos do navegador:** os balões de validação e o formato de data/hora (mm/dd, AM/PM) apareceram em inglês. Isso provavelmente vem do Chromium do ambiente e não do sistema; considerei apenas a inconsistência entre balões nativos e mensagens próprias (A5-9).
- **Não avaliados:**
  - Login com Google de verdade (o ambiente não está configurado).
  - Envio real de e-mail.
  - Upload de foto de perfil.
  - Chat em tempo real entre duas sessões abertas.
  - Desempenho com muitos pacientes.
  - Uso com leitor de tela.
  - Uso em desktop.
- **Dados de teste criados:**
  - Conta "Paciente Teste A5" (`pac.teste.a5@vitta.test`, senha Teste@123), vinculada à médica.
  - Na paciente A: as refeições "Refeição" (45 g) e "Lanche Teste A5" (30 g) e a glicose de 98 mg/dL em jejum (14/12 07:10).
  - Uma anotação e uma mensagem da médica para a paciente A, e uma mensagem da paciente B.
  - O código de convite EFARXPPY, pendente.
  - Os registros de 250 e 48 mg/dL foram excluídos, e os limites da paciente A foram restaurados ao padrão.
