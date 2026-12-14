# Avaliação heurística do Sistema Vitta: Avaliador A

Método: avaliação heurística de Nielsen (10 heurísticas, gravidade de 0 a 4), com duas passagens por versão (Barbosa e Silva, 2010). Usei o Playwright com Chromium emulando um iPhone 13 (pt-BR, America/Sao_Paulo). Toda a análise foi feita pela interface, com capturas em `/root/eval_a/shots/`. Os detalhes estão em `/root/eval_a/resultado.json`.

## Totais

| Versão | Grav. 3 | Grav. 2 | Grav. 1 | Total |
|---|---|---|---|---|
| Inicial | 6 | 14 | 3 | **23** |
| Final | 3 | 12 | 4 | **19** |

Dos 23 problemas da versão inicial, 6 foram corrigidos, 4 foram corrigidos em parte e 13 persistem. Na versão final apareceu 1 problema novo, de gravidade 1, na tela de redefinição de senha.

## Problemas mais graves

**Versão inicial (gravidade 3)**
- "Esqueci minha senha" não funciona (I1).
- No cadastro, as senhas divergentes só são acusadas no fim da etapa 2, e os dados dessa etapa são apagados (I2).
- As ações e a navegação usam só ícones, sem rótulos (I4).
- Não é possível editar nem excluir registros (I7).
- O card de HbA1c usa mensagem e cor que não correspondem ao valor, inclusive 4,2% em uma paciente com hipoglicemias (I8).
- O gráfico não tem faixa-alvo nem unidade, e a escala de 50 a 500 achata a tendência (I9).

**Versão final (gravidade 3)**
- O erro de senhas divergentes no cadastro continua (F1).
- Os ícones continuam sem rótulo (F3).
- A HbA1c de 4,2% agora aparece como "Muito bem, você está dentro da meta" (F5). Esse é o ponto clínico mais sensível que restou.

**Melhorias observadas na versão final:** recuperação de senha completa, toasts de confirmação ao registrar, fim do convite de refeição após Jejum, exclusão de registros com confirmação, gráfico com faixa-alvo e escala dinâmica, rótulos do eixo inteiros, chat na barra de navegação, contraste adequado e ajuda sobre os contextos de medição.

## Tarefas (passos a partir da tela inicial)

| Tarefa | Inicial | Final |
|---|---|---|
| T1 Jejum | 6 | 5 |
| T1 outro contexto e horário | 9 | 9 |
| T2 tendência semanal | 1 (rolagem) | 1 |
| T3 PDF | 2 | 2 |
| T4 médica | 3 | 3 |

Todas as tarefas foram concluídas nas duas versões. Na T2, a mudança foi na qualidade da leitura do gráfico, não no número de passos.

## Observações sobre o método e limitações

- As mensagens de validação nativas do navegador apareceram em inglês no Chromium headless. Registrei apenas a falta de mensagens próprias do sistema, sem atribuir o idioma ao sistema.
- Os seletores nativos de data e hora foram preenchidos por script. A contagem de passos é mínima, e em um aparelho real pode haver mais toques.
- Os dados de teste diferem entre as duas instâncias: os valores e as datas das medições dos pacientes semeados não são idênticos.
- Não avaliei: o login com Google (exige conta externa); notificações push e em tempo real (o sino só mostrou uma mensagem estática); o chat em tempo real entre dois usuários simultâneos; a troca de foto de perfil; a vinculação bem-sucedida por código; e leitores de tela ou acessibilidade além do contraste.
- Para não afetar as contas compartilhadas, não confirmei "Revogar vínculo" (só verifiquei o diálogo) e não alterei os limites de alerta das contas de teste. Os testes de limites foram feitos na conta nova "Paciente Teste Avaliador A".
- Na versão final, a senha da paciente.c.teste@vitta.test foi redefinida para **Nova@1234** no teste de recuperação de senha.
- Contas criadas: paciente.avaliadora.teste.i@vitta.test (inicial) e paciente.avaliadora.teste.f@vitta.test (final), ambas com senha Teste@123 e nome alterado para "Paciente Teste Avaliador A2". Os códigos de convite gerados nos testes foram revogados.
