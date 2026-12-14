# Avaliação heurística do Sistema Vitta: Avaliador C

## Totais por gravidade

| Versão | Total | Grav. 1 | Grav. 2 | Grav. 3 | Grav. 4 |
|---|---|---|---|---|---|
| Inicial (localhost:3013) | 28 | 5 | 17 | 6 | 0 |
| Final (localhost:3023) | 27 | 7 | 16 | 4 | 0 |

Dos 28 problemas da versão inicial, 3 foram corrigidos, 7 foram corrigidos em parte e 18 persistem. A versão final tem ainda 2 problemas novos, observados só nela: o eixo de tempo distorcido no gráfico "Dia" e o link "← Perfil" no chat aberto pela barra de navegação.

## Problemas mais graves

**Versão inicial (gravidade 3)**
- "Esqueci minha senha" não funciona, então não há como recuperar a senha (C-I1).
- Os formulários apagam os dados digitados quando o servidor devolve um erro: cadastro, Nova Glicose e código de vínculo (C-I3).
- As ações principais e a barra de navegação têm só ícones, sem rótulo (C-I5).
- A mensagem e a cor da HbA1c são fixas: 4,2% com hipoglicemias aparece em verde, como se estivesse tudo bem (C-I8).
- Não é possível editar ou excluir registros nem anotações. Um valor errado contamina o histórico, a HbA1c e o painel do médico (C-I12).
- Registrar uma hipoglicemia grave (35 mg/dL) não gera alerta nem orientação (C-I15).

**Versão final (gravidade 3)**
- Os formulários continuam apagando os dados após um erro (C-F2).
- Os botões continuam só com ícones (C-F4).
- A HbA1c de 4,2% agora recebe "Muito bem, você está dentro da meta" (C-F6).
- A hipoglicemia grave continua sem alerta (C-F12).

**Corrigido na final:**
- A recuperação de senha funciona, inclusive a tela de redefinição.
- O contraste passou de ~3,2:1 para ~5,3:1.
- O diálogo sobre refeição não aparece mais depois de uma glicemia em Jejum.

**Corrigido em parte:**
- Os registros agora podem ser excluídos, com confirmação, mas não editados; as anotações do médico continuam sem edição nem exclusão.
- O gráfico ganhou faixa-alvo e escala adaptada.
- Há o toast "Glicose registrada", mas salvar o perfil continua sem confirmação.
- Os contextos da glicose têm ajuda.
- O chat entrou na barra de navegação do paciente.
- A HbA1c não aparece mais em verde no painel do médico.

## Tarefas (passos a partir da tela inicial)

| Tarefa | Inicial | Final |
|---|---|---|
| T1 Jejum | 6 | 5 |
| T1 outro contexto | 8 | 8 |
| T2 tendência semanal | 1 | 1 |
| T3 PDF | 2 | 2 |
| T4 médica | 3 | 3 |

Todas as tarefas foram concluídas nas duas versões. Na T1 Jejum, a final economiza um passo porque não mostra mais o diálogo de refeição. O detalhamento de cada passo está no resultado.json.

## Método
- Avaliei só pela interface, com Playwright e Chromium emulando um iPhone 13 (pt-BR, America/Sao_Paulo).
- Fiz duas passagens por versão (familiarização e análise tela a tela) e olhei cada captura.
- Usei as 4 contas de teste e criei uma conta "Paciente Teste C" em cada versão: teste.c.i1@vitta.test e teste.c.f1@vitta.test, senha Teste@123. Cada uma foi vinculada à médica por código de convite.
- Medi o contraste a partir dos pixels das capturas.
- As evidências estão em /root/eval_c/shots/.

## Limitações e observações
- O Chromium headless mostra as mensagens de validação nativas e os campos de data em inglês (formato mm/dd/yyyy). Num celular em português isso seria diferente, então não contei como problema do sistema.
- Não testei login com Google, upload de foto de perfil, Política de Privacidade nem "Dados profissionais" do médico em detalhe. Também não testei recebimento real de e-mail nem o uso com leitor de tela.
- Efeitos colaterais dos testes:
  - **Versão inicial:** ficaram no histórico da paciente A as medições 95 mg/dL (Jejum) e 35 mg/dL (marcada como hipoglicemia grave), além da refeição "Lanche Teste C", porque a versão inicial não permite excluir registros. Por causa delas, o painel da médica mostra a paciente A com "Hipoglicemia grave". Ficaram também uma anotação clínica "[TESTE C]" na paciente A, uma mensagem de teste no chat da paciente B e o código de convite UYT385XT, já utilizado.
  - **Versão final:** excluí as medições e a refeição de teste. Ficaram duas anotações "[TESTE C]" na paciente A, que não podem ser excluídas.
  - **Nome da paciente B:** alterei o nome e restaurei logo depois nas duas versões, para testar o feedback ao salvar.
- **Senha da paciente C na versão final:** foi alterada no teste de recuperação. A nova senha é **Teste@456**.
- Os horários das medições pré-carregadas parecem incoerentes com o contexto (ex.: "Jejum" às 22:05, "Almoço" às 09:00). Como as medições que eu registrei aparecem no horário correto, atribuí isso aos dados de teste e não contei como problema.
