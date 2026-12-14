# Avaliação heurística – Sistema Vitta – Avaliador B

## Totais

| Versão | Gravidade 1 | Gravidade 2 | Gravidade 3 | Gravidade 4 | Total |
|---|---|---|---|---|---|
| Inicial (:3012) | 5 | 15 | 8 | 0 | **28** |
| Final (:3022) | 5 | 17 | 4 | 0 | **26** |

Persistência dos 28 problemas da versão inicial:
- 3 corrigidos (B-I1, B-I4, B-I23)
- 7 corrigidos em parte (B-I5, I7, I9, I10, I17, I19, I24)
- 18 persistem

A versão final tem 1 problema novo (B-F26), que aparece na tela de redefinição de senha, criada nessa versão. Três problemas de gravidade 3 da inicial caíram para gravidade 2 na final, porque foram corrigidos em parte:
- B-I5 (gráfico) → B-F3
- B-I10 (registros sem edição/exclusão) → B-F8
- B-I23 (contraste) foi corrigido

## Mais graves

### Versão inicial (gravidade 3)
- "Esqueci minha senha" não funcionava.
- Ações principais e barra de navegação só com ícones.
- Gráfico com escala fixa de 50 a 500 e sem faixa-alvo, o que achata a tendência.
- Mensagem da HbA1c fixa e em verde até para a paciente com hipoglicemias.
- Nenhum alerta ou notificação de hipo/hiperglicemia.
- Registros sem edição nem exclusão.
- Cadastro que apaga o formulário inteiro depois do erro de senha divergente.
- Contraste baixo nos textos secundários e nos botões.

### Versão final (gravidade 3)
- Ícones sem rótulo (B-F1).
- A paciente com HbA1c de 4,2% e hipoglicemias recebe "Muito bem, você está dentro da meta" (B-F5).
- Nenhum alerta ao registrar 52 mg/dL (hipoglicemia grave) ou 245 mg/dL. Aparece só "Glicose registrada" e o convite para registrar refeição (B-F6).
- O cadastro ainda apaga todos os dados depois do erro de senha divergente (B-F11).

## Tarefas (passos iguais nas duas versões)

| Tarefa | Passos | Observação |
|---|---|---|
| T1 Jejum com outro horário | 7 | Com "Agora", seriam 5. |
| T1 Depois de comer | 6 | Inclui fechar o diálogo de refeição. |
| T2 Tendência da semana | 1 | Rolar a tela. |
| T3 Relatório em PDF | 2 | |
| T4 Médica abre o histórico de paciente fora da faixa | 2 | |

O que mudou na final está no feedback e na leitura, não na quantidade de passos:
- toast de sucesso ao registrar glicose;
- gráfico com escala adaptada e faixa-alvo;
- ajuda no campo Contexto.

## Método e observações

- **Ferramenta e dispositivo:** Playwright (Chromium) com emulação de iPhone 13, pt-BR, fuso de São Paulo.
- **Passagens:** duas por versão, uma geral e uma tela a tela. As capturas estão em `/root/eval_b/shots/` (prefixos `i_` e `f_`) e foram todas inspecionadas visualmente.
- **Contraste:** medido pelas cores computadas.
- **Contas usadas:**
  - as 4 contas de teste;
  - uma conta de paciente nova por versão (`pac.b10604@vitta.test` na inicial e `pac.b21923@vitta.test` na final, senha Teste@123), vinculada à médica por código de convite.
- **Senha alterada:** na versão FINAL, a senha da paciente.c.teste@vitta.test foi redefinida pelo fluxo de recuperação para **Teste@456**.
- **Dados criados durante o teste:** medições (98, 245, 100 e 52 mg/dL; a de 52 foi excluída na final), a refeição "Pão com ovo Teste" na inicial, mensagens de chat "Teste do avaliador B", a anotação clínica "Anotação Teste do avaliador B" e códigos de convite.

### Desconsiderado
As mensagens de validação nativas do navegador apareceram em inglês, e os campos de data no formato mm/dd/yyyy. Isso é efeito do Chromium headless, não do sistema. Em um celular configurado em pt-BR esses textos apareceriam em português.

### Não avaliado
- Login com Google (exigiria conta real).
- Envio de foto de perfil (seletor de arquivo nativo).
- Revogar código de convite e confirmar a revogação do vínculo (só abri o diálogo e cancelei).
- Alteração de senha dentro do perfil (para não mudar senhas das contas de teste).
- Comportamento em telas maiores ou desktop.
- Leitor de tela.
- Qualquer coisa que dependa de e-mail real.
