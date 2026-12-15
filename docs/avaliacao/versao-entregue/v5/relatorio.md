# Verificação da rodada 5: Sistema Vitta (http://localhost:3031)

Avaliação feita só pela interface, com Playwright, Chromium e iPhone 13 (pt-BR, America/Sao_Paulo). Usei as contas da médica e das pacientes A, B e C e criei uma conta "Paciente Teste Novo". Capturas em `shots/`, detalhes em `verificacao.json`.

## Situação dos 69 itens das duas listas (verificador e avaliador, com repetidos)
- **Corrigidos (15):** U3, U28, R2, R3, R6, A3-4, A3-9, A3-10, A3-14, A4-1, A4-2, A4-3, A4-13, A4-17, A4-22.
  - As faixas do gráfico agora são "Meta em jejum 70–130" (verde) e "Aceitável só depois de comer até 180" (âmbar). Têm legenda e seguem os limites do Perfil.
  - O menor valor agora é roxo, separado da linha de hipoglicemia, e "Seg 14" voltou ao eixo X.
  - Hipo (vermelho) e hiper (âmbar) têm cores diferentes.
  - Os cards da médica mostram a última medição, a data e a contagem por tipo.
  - O código de convite inválido permanece no campo e a mensagem orienta o que fazer.
  - A refeição tem "Agora/Outro horário".
  - A tela do paciente sempre abre no topo, com "Abrir chat".
- **Parciais (12):** U10, U16, U21, U27, U32, N4, R7, A3-11, A3-12, A4-7, A4-12, A4-14.
- **Persistem (42):** entre eles U8/A4-5/A3-6 (sem edição/desfazer), U24 (anotações), R8 (sem lembrete 22 min depois de uma hipo de 50 mg/dL), U20/A4-15 (PDF sem resumo/gráfico), U13/A4-10/A3-8 (abas do Perfil), U29 (alvos pequenos), A4-9 (alerta de hiper com contraste 3,08:1), A4-8 (sugestão de refeição não preenche os carboidratos), A4-18 (sem primeiros passos), A3-5 (sem busca/ordenação para a médica), U6 (salvar sem confirmação) e R5/A3-16 (erros de limite sem apontar o campo certo).

**O que resta (54 itens, com repetidos):** 0 de gravidade 4, 0 de gravidade 3, 25 de gravidade 2 e 29 de gravidade 1. Os dois itens de gravidade 3 da rodada 4 (A4-1 e A4-12) baixaram: A4-1 foi corrigido e A4-12 ficou parcial, com gravidade 2.

## Problemas novos (4)
- **R9 (H4, grav. 2):** um valor de 180 mg/dL "Depois de comer" é marcado como hiperglicemia (alerta, histórico e sino). Mas o Perfil diz "acima de 180" e a legenda diz "até 180". Em jejum, 130 não é marcado, então a regra muda conforme o contexto.
- **R10 (H4, grav. 1):** a mesma série do gráfico tem três nomes: "Média de cada dia" na legenda, "Glicemia (mg/dL)" no tooltip e "Cada medição do dia" na conta vazia. Em 3 meses os pontos são semanais, mas a legenda continua dizendo "de cada dia".
- **R11 (H1, grav. 1):** no Histórico completo nenhum item da barra inferior fica ativo.
- **R12 (H4, grav. 1):** os "últimos 7 dias" do sino incluem 08/12, e os do gráfico começam em 09/12.

## Tarefas (passos a partir da tela inicial do perfil)
| Tarefa | Passos |
|---|---|
| T1 com Jejum (horário "Agora") | 5 |
| T1 com outro contexto e outro horário | 7 |
| T2 (tendência da semana: rolar e tocar num ponto) | 2 (não há resumo em texto) |
| T3 (PDF) | 3 (2 com o período padrão) |
| T4 (médica: o card vermelho da paciente B e o histórico) | 2 (3 pelo "Ver histórico completo") |

Todas as tarefas foram concluídas.

## Quick Diagnostic e nota
- **Passa:** ação principal clara; funciona sem hover.
- **Parcial:** identificação da página; navegação; status do sistema; mensagens de erro; desfazer; rótulos.
- **Falha:** busca; momentos de "huh?" (R9, U32).

**Nota: 6/10.** Não resta problema grave nem catástrofe, e as tarefas centrais são concluídas. Ainda há muitos problemas de gravidade 2 sem correção (edição/desfazer, lembrete de remedição, PDF sem resumo, busca para a médica, abas do Perfil, alvos de toque, contraste) e uma incoerência nova no limite de 180.

## Limitações
- Os balões de validação nativos e o seletor de data/hora apareceram em inglês e em formato dos EUA (mm/dd, AM). Isso vem do idioma do Chromium headless; num celular configurado em pt-BR eles devem aparecer em português. Não contei isso como problema.
- A lista de sugestões de refeição (datalist nativo) não aparece nas capturas. O preenchimento foi testado digitando o nome exato.
- Os horários dos dados de teste (jejum às 23:59, "antes de dormir" às 07:59) parecem gerados pelo seed e não foram avaliados como problema de interface.
- Lembretes depois da hipoglicemia foram observados por 22 minutos com a tela aberta e em uma nova visita. Não testei notificações push nem por e-mail.
- Dados criados: conta "Paciente Teste Novo" (teste.novo19802@vitta.test), vinculada à médica pelo código 7295HPN4 e ainda vinculada (abri o diálogo de desvincular e não confirmei, então ela aparece como 4º card no painel da médica); registros nessa conta; 50 mg/dL na paciente B; uma mensagem de B; uma anotação da médica para B. A senha da paciente C foi redefinida para o mesmo valor, Teste@123.
