# Verificação da rodada 4 – Sistema Vitta (http://localhost:3031)

Método: inspeção só pela interface, com Playwright/Chromium em `iPhone 13`, pt-BR e America/Sao_Paulo, em 15/12/2026 entre 00:20 e 00:45. Usei as contas da médica e das pacientes A, B e C, criei uma conta nova ("Paciente Teste Novo"), vinculei-a com um código e testei a recuperação de senha da paciente C (a senha voltou a ser Teste@123). As capturas estão em `shots/`.

## Situação dos 55 problemas das duas listas
| Situação | Qtde |
|---|---|
| Corrigido | 11 (U14, U15, U19, U31, U33, R1, A3-1, A3-3, A3-7, A3-19, A3-20) |
| Parcial | 17 |
| Persiste | 27 |

Os 44 não corrigidos ficam assim por gravidade atual: **0 de gravidade 4, 0 de 3, 20 de 2 e 24 de 1**. Os três itens de gravidade 3 do avaliador (A3-1, A3-2, A3-3) caíram: A3-1 e A3-3 estão corrigidos e A3-2 ficou parcial, com gravidade 1.

Principais melhorias vistas:
- Períodos móveis ("últimos 7 dias"), com datas no relatório.
- Tela "Histórico completo" com filtros de período, para paciente e médica.
- Selos e banner de mensagens novas no painel da médica, com a lista de pacientes acima do convite.
- Notificações com os alertas de glicose.
- Tooltip ao tocar no gráfico.
- "Relatório baixado", opção de 3 meses e nome do PDF em português.
- "Copiar código" e validade do convite.
- "Desvincular" em vermelho e com o mesmo termo do diálogo.
- Senhas divergentes não apagam os campos.
- Textos em português ("Entrar", "6,2%", "Ilustrações: Storyset") e fim do "Dr(a). Dra.".

O que continua com gravidade 2:
- A barra flutuante cobre conteúdo.
- As abas do Perfil ficam no rodapé e a ativa parece desabilitada.
- Nova refeição continua sem "Agora" e sem ajuda para carboidratos.
- Registros e anotações não podem ser editados, e o diálogo de exclusão não diz qual registro será apagado.
- Os cards da médica não mostram último valor nem data, não há busca nem ordenação e o rosa é o mesmo para hipo e hiper.
- A faixa verde 70–180 contradiz os limites (150 em jejum aparece "na faixa" e rotulado "Hiperglicemia").
- A médica não vê tipo de diabetes, idade nem limites do paciente.
- Os requisitos dos campos só aparecem em balões nativos.
- Os alvos de toque são pequenos (16–32 px).
- O eixo de tempo de "Hoje" é categórico.

## Problemas novos (3)
- **R6 (H1, gravidade 1):** o eixo X do gráfico "7 dias" omite o rótulo "Seg 14", e o ponto da segunda-feira fica sem dia.
- **R7 (H2, gravidade 1):** no sino, "Continue assim!" aparece junto da hipoglicemia grave, e a ordem dos alertas do mesmo minuto não segue o registro.
- **R8 (H1, gravidade 2):** o alerta de hipoglicemia manda medir de novo em 15 minutos, mas não houve lembrete nem diálogo depois de mais de 15 minutos com a tela aberta.

Não apareceu nenhum diálogo atrasado: observei por 70 s numa conta nova, 45 s e mais 5 min na paciente A e 30 s na tela da paciente B na visão da médica. O gráfico da tela do paciente aparece em até 1 s depois de rolar; o card vazio na captura de página inteira era só artefato da captura.

## Tarefas (passos a partir da tela inicial do perfil)
| Tarefa | Passos | Resultado |
|---|---|---|
| T1 Jejum (valor, agora, contexto) | 5 | concluída |
| T1 outro contexto e outro horário | 8 | concluída |
| T2 tendência da semana | 1 (rolar) | concluída |
| T3 PDF | 2 | concluída |
| T4 médica: paciente fora da faixa e histórico | 2 (+1 para o histórico completo) | concluída |

## Quick Diagnostic e nota
- Sim: ação principal óbvia; funciona sem hover.
- Parcial: identificação da página, navegação, status do sistema, mensagens de erro, desfazer/voltar e rótulos.
- Não: busca.
- Ainda há momentos de "huh?": faixa verde × limites, mesmo rosa para hipo e hiper, ícone de erro em "Glicose registrada".

**Nota: 7/10.** Não sobrou nenhum problema de gravidade 3 ou 4 e as tarefas principais são curtas, mas ainda há cerca de 20 problemas de gravidade 2 e várias linhas do diagnóstico estão só parciais.

## Limitações
- Um único avaliador, num emulador e não num aparelho real, sem usuários reais nem leitor de tela.
- O Chromium headless mostra em inglês e no formato americano os balões nativos de validação e o seletor de data/hora. Num celular em pt-BR eles apareceriam em português, por isso não contei isso como problema.
- O contraste foi avaliado pelas cores computadas, sem ferramenta de medição.
- O teste foi feito à 00h de uma terça-feira; os dados de teste têm horários estranhos (jejum às 23:59), que não contei como problema.
- Excluí registros de teste da paciente A (150 e 60 mg/dL). Ficaram 35 e 245 mg/dL registrados nela, além de mensagens e de uma anotação "[TESTE]" para a paciente B, de uma conta nova vinculada e de códigos de convite.
