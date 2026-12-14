# Gaps em aberto (decidir depois)

Pendências registradas na Sprint 1 das correções do TG II (13/12/2026). Cada
item fica aqui até ser decidido com o orientador; ao decidir, mover a decisão
para a spec correspondente e apagar a linha.

| # | Gap | Situação atual | Impacto | O que precisa ser decidido |
|---|---|---|---|---|
| G1 | **Deploy na Vercel** | Sistema roda só em ambiente local. Código pronto para publicar (variáveis em `.env.example`). | Sem URL pública: RNF06 (escalabilidade) e RNF07 (disponibilidade) seguem não verificados; Lighthouse não foi medido no ambiente publicado; a proteção em repouso dos dados não criptografados por campo depende do provedor (ver G3). | Publicar ou não; se sim, qual banco (ex.: Neon via Vercel) e quem cria a conta. |
| G2 | **Nomes de refeição sem criptografia** | `meals.name` fica em texto puro. | O nome é usado na sugestão de refeições já cadastradas (`distinct` no banco), que não funciona com texto cifrado com IV aleatório. | Aceitar e justificar no texto do RNF03, ou criptografar e mover a sugestão para a aplicação. |
| G3 | **Glicose, carboidratos e datas sem criptografia por campo** | Só `clinical_notes.note` e `messages.body` são criptografados (AES-256-GCM). | Gráficos, HbA1c, alertas e filtros por período dependem desses valores no banco. Proteção atual: controle de acesso por vínculo; em produção, criptografia em repouso do provedor (depende de G1). | Aceitar e justificar no texto do RNF03. |
| G4 | **Next.js atualizado de 16.4.3 para 16.4.6** | Atualização já aplicada na branch `sprint-1-correcoes`. | Corrige avisos de segurança moderados conhecidos na 16.4.3 (`npm audit`); o build passou e os fluxos foram testados. | Manter (recomendado) ou voltar à versão anterior. |
| G5 | **Provedor de e-mail (SMTP) não definido** | Sem `SMTP_HOST`, o link de redefinição de senha só aparece no terminal do servidor. | Em produção, a recuperação de senha não envia e-mail até haver SMTP. | Qual serviço usar (ex.: Gmail com senha de app, Brevo, Resend) e com qual remetente. |
| G6 | **LCP das telas iniciais acima de 2 s** | Após tirar o preload das fontes, o LCP caiu em todas as páginas, mas a tela inicial do paciente (2,94 s), o perfil (2,90 s) e o painel do médico (2,48 s) seguem acima de 2 s. Ver `lighthouse-sprint1.md`. | RNF01 continua parcialmente atendido. | Medir no ambiente publicado (G1) antes de mexer mais; se continuar acima, reduzir o JavaScript carregado antes do primeiro desenho. |
| G7 | **Contas antigas sem aceite registrado** | O aceite só é pedido no cadastro; contas criadas antes ficam com `privacy_consent_at` nulo. | Afeta só contas de teste hoje. | Pedir o aceite no próximo login de quem não tem, ou deixar como está. |
| G8 | **Guarda e troca da chave de criptografia** | `DATA_ENCRYPTION_KEY` fica só no `.env`/variáveis do servidor. Não há rotação de chave. | Perder a chave = perder anotações e mensagens já gravadas. | Onde guardar a cópia de segurança da chave e se vale implementar rotação (formato `enc:v1:` já permite uma `v2`). |
