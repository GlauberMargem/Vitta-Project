# Sistema Vitta: verificação da 3ª rodada (versão em http://localhost:3032)

Avaliação feita só pela interface: Playwright com Chromium, iPhone 13, pt-BR, America/Sao_Paulo. Usei as contas paciente A, B e C, a médica e uma conta nova ("Paciente Teste Novo V3"). As capturas estão em `cap/` e os detalhes em `verificacao.json`.

## Situação dos 35 problemas anteriores
- **Corrigidos (6):** U2, U5, U9, N1, N2, N3.
  - U2: as senhas divergentes agora são detectadas na etapa 1, sem perda de dados.
  - U5: os botões e a barra de navegação têm texto.
  - U9: a HbA1c baixa da paciente B aparece em laranja, com aviso de possíveis hipoglicemias.
  - N1: os gráficos mostram as linhas de menor e de maior valor e o limite de 70.
  - N2: um ponto isolado agora é desenhado.
  - N3: a HbA1c só aparece com pelo menos 10 registros.
- **Parciais (6):** U3, U10, U21, U26, U27, N5.
  - U3: o valor da glicose é mantido, mas o código de vínculo ainda é apagado.
  - U10: faltam a legenda da faixa verde e a unidade no eixo.
  - U21: os cards mostram o evento dos últimos 7 dias, mas não a última glicemia, nem busca, nem ordenação por risco.
  - U26: a visão padrão "Semana" fica vazia sem mensagem.
  - U27: há alerta com orientação ao registrar hipo ou hiper, mas as notificações continuam só motivacionais e a médica não é avisada.
  - N5: o logotipo e o aria-current foram resolvidos; faltam o rótulo do chat e o nome do SVG.
- **Persistem (23):** U4, U6, U8, U12, U13, U14, U15, U16, U17, U18, U19, U20, U22, U23, U24, U25, U28, U29, U30, U31, U32, U33, N4.

**Gravidades atuais dos 35:**

| Gravidade | Quantidade |
|---|---|
| 4 | 0 |
| 3 | 0 |
| 2 | 15 |
| 1 | 14 |
| 0 (corrigidos) | 6 |

Dos cinco problemas graves anteriores, U2, U5, U9 e N1 foram corrigidos, e U27 caiu para 2.

## Problemas novos (5)
- **R1 (H2, 2):** "Semana" é a semana-calendário (Seg–Dom). No início da semana o gráfico padrão e o PDF mostram só 1–2 dias, e as hipoglicemias recentes da paciente B somem da visão padrão da médica.
- **R2 (H4, 2):** a faixa verde fixa de 70–180 não segue os limites do paciente. Um 150 mg/dL em jejum fica dentro da faixa verde, mas o histórico o rotula "Hiperglicemia".
- **R3 (H4, 1):** a linha do "menor valor" e a do limite de hipoglicemia têm a mesma cor e o mesmo estilo (vermelho tracejado). Com um único valor, só aparece o marcador laranja.
- **R4 (H1, 1):** o alerta de hipoglicemia usa o ícone de erro junto com "Glicose registrada", o que deixa ambíguo se o registro foi salvo. Ele cobre o cabeçalho, e o X tem o nome acessível "Close toast".
- **R5 (H9, 1):** a validação dos limites de alerta aponta o campo errado e não destaca nenhum campo.

## Tarefas (passos a partir da tela inicial)

| Tarefa | Passos | Detalhe |
|---|---|---|
| T1, Jejum | 5 | Usa "Agora" |
| T1, outro contexto e outro horário | 8 | Inclui fechar o diálogo de refeição |
| T2, tendência da semana | 1 | Rolar até o gráfico; só dá a tendência real a partir de quarta, por causa do R1 |
| T3, relatório em PDF | 2 | Sem nenhum retorno na tela |
| T4, médica | 3 | Rolar, tocar no card "Hipoglicemia grave", rolar até o histórico |

Todas as tarefas foram concluídas.

## Nota: 7/10
Não resta nenhum problema de gravidade 3 ou 4. Ainda há muitos problemas de gravidade 2, e no Quick Diagnostic falham busca e desfazer/editar; status, título da página e o critério "huh?" ficam parciais.

## Limitações
- Navegador headless: os balões nativos e o formato mm/dd/yyyy vêm do Chromium em inglês e não foram atribuídos ao sistema.
- A avaliação foi feita às 00:00–00:15 de uma terça-feira, o que torna o R1 especialmente visível.
- Não testei leitor de tela real, login com Google, foto de perfil nem desvincular de fato.
- Os horários dos dados de teste pré-carregados (por exemplo, Jejum às 23:59) parecem artificiais e não foram tratados como problema.
- Dados criados durante o teste:
  - os registros de teste da paciente A foram excluídos;
  - ficaram a conta "Paciente Teste Novo V3" (vinculada à médica, com 4 glicoses) e uma mensagem da paciente B no chat;
  - a senha da paciente C foi redefinida para o mesmo valor, Teste@123;
  - ficou pendente um código de convite que gerei no painel da médica.
