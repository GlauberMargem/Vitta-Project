# Avaliação heurística do Sistema Vitta (avaliador A4)

Avaliei o sistema só pela interface, num iPhone 13 simulado (Playwright/Chromium, pt-BR, America/Sao_Paulo), em duas passagens. Cobri as telas públicas (login, cadastro em 2 etapas, recuperação e redefinição de senha), o paciente (início, glicose, refeição, gráficos, histórico, relatórios/PDF, perfil, dados clínicos e limites de alerta, notificações, chat, vínculo por código) e o médico (painel, tela do paciente, histórico, chat, anotações clínicas, convites e revogação, perfil profissional). As capturas estão em `/root/eval_a4/shots/` e o resultado detalhado em `resultado.json`.

## Problemas por gravidade (22 no total)

| Gravidade | Quantidade |
|---|---|
| 4 (catástrofe) | 0 |
| 3 (grave) | 2 |
| 2 (pequeno) | 15 |
| 1 (cosmético) | 5 |

## Os mais graves

- **A4-1 (H4, grav. 3):** a faixa verde do gráfico (cerca de 70 a 180 mg/dL) mostra como normais glicemias de jejum que a lista logo abaixo marca como "Hiperglicemia" (ex.: 139 a 150 mg/dL da paciente C). Além disso, o gráfico não desenha a linha de hiperglicemia, então gráfico e lista dizem coisas contrárias sobre o mesmo valor.
- **A4-12 (H1, grav. 3):** o painel do médico pinta todos os pacientes com o mesmo rosa, seja hipo ou hiperglicemia. Os cartões não mostram a última medição, a data nem quantos episódios houve, e não há busca nem filtro. A lista é ordenada por mensagens não lidas, então a paciente com hipoglicemias foi para o fim depois que a médica leu o chat.
- Entre os problemas de gravidade 2:
  - não dá para editar registros nem anotações, só excluir (A4-5);
  - o aviso de hiperglicemia tem contraste de 3,08:1 em 13 px (A4-9);
  - as abas do perfil ficam abaixo do formulário e a aba ativa parece desativada (A4-10);
  - o PDF não tem resumo nem gráfico (A4-15);
  - a refeição não usa "Agora" como horário padrão e não preenche os carboidratos de uma refeição já registrada (A4-7, A4-8);
  - não há ajuda nem primeiros passos para a conta nova (A4-17).

## Pontos positivos

- Há confirmação antes de excluir, desvincular e revogar.
- A dica de ajuda explica cada contexto da glicose.
- Os limites de alerta são validados.
- O aviso de hiperglicemia traz orientação e permanece até ser fechado.
- A recuperação de senha não revela se a conta existe e avisa quando o link já foi usado.
- O código de convite aceita letras minúsculas e espaços.

## Tarefas (passos a partir da tela inicial)

| Tarefa | Passos | Concluída |
|---|---|---|
| T1, jejum com outro horário | 7 | sim |
| T1, depois de comer com "Agora" | 5 | sim |
| T2, tendência da semana | 1 (rolar; tocar nos pontos é opcional) | sim |
| T3, PDF | 2 | sim |
| T4, médica | 4 | sim |

## O que não consegui avaliar

- **Mensagens de validação nativas e seletores de data/hora.** No Chromium sem interface eles aparecem em inglês e no formato mm/dd/aaaa, por limitação do ambiente; por isso não registrei como problema.
- **Lista de sugestões de refeições.** Ela não é desenhada nas capturas; confirmei que as opções existem lendo a página.
- **Escolha da foto de perfil.** O seletor de arquivo do sistema não foi exercitado.
- **Login com Google.** É um serviço externo.
- **Envio real de e-mail.** O link de redefinição foi lido do log do servidor.
- **Telas em desktop e leitores de tela.** Testei só o perfil iPhone 13.
- **Escala com muitos pacientes.** O painel do médico tinha 3 a 4 pacientes.

## Dados de teste alterados

- **Paciente A:** glicoses de 98 (jejum, 14/12 07:00) e 182 (depois de comer, 15/12 00:24) e a refeição "Café (teste) pão".
- **Paciente B:** uma mensagem no chat.
- **Médica:**
  - mensagem no chat da paciente B e anotação clínica na paciente C;
  - código 7USS47ZC gerado e usado pela conta nova "Paciente Teste D" (paciente.d.teste@vitta.test, senha Teste@123), criada no teste de cadastro.
- **Paciente C:** uma glicose de 250 registrada e depois excluída.
- **Nova senha da paciente.c:** Nova@1234 (teste de recuperação de senha).
