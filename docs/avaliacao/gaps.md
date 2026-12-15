# Gaps em aberto (decidir depois)

Pendências registradas na Sprint 1 das correções do TG II (13/12/2026). Cada
item fica aqui até ser decidido com o orientador; ao decidir, mover a decisão
para a spec correspondente e apagar a linha.

| # | Gap | Situação atual | Impacto | O que precisa ser decidido |
|---|---|---|---|---|
| G1 | **Deploy na Vercel** | Sistema roda só em ambiente local. Código pronto para publicar (variáveis em `.env.example`). | Sem URL pública: RNF06 (escalabilidade) e RNF07 (disponibilidade) seguem não verificados; Lighthouse não foi medido no ambiente publicado; a proteção em repouso dos dados não criptografados por campo depende do provedor (ver G3). | Publicar ou não; se sim, qual banco (ex.: Neon via Vercel) e quem cria a conta. |
| G2 | **Nomes de refeição criptografados** ✅ | Resolvido em 14/12/2026: `meals.name` passa a ser gravado com AES-256-GCM (`src/lib/patient/meal-names.ts`), no mesmo formato `enc:v1:` das anotações e mensagens. A sugestão de nomes já usados agora é montada na aplicação, depois de decifrar (o banco não agrupa texto cifrado). Linhas antigas: `node scripts/encrypt-existing-data.mjs`. | — | Fechado. |
| G3 | **Valor da glicose criptografado** ✅ | Resolvido em 14/12/2026: `glucose_records.value_mgdl` passa a ser texto cifrado (AES-256-GCM); o cliente do banco (`src/lib/db/client.ts`) cifra ao gravar e devolve número ao ler. A data da medição continua legível porque ordena o histórico e define os períodos (7, 30 e 90 dias). Linhas antigas: `node scripts/encrypt-existing-data.mjs`. | Data/hora da medição sem criptografia. | Fechado. |
| G4 | **Next.js atualizado de 16.4.3 para 16.4.6** | Atualização já aplicada na branch `sprint-1-correcoes`. | Corrige avisos de segurança moderados conhecidos na 16.4.3 (`npm audit`); o build passou e os fluxos foram testados. | Manter (recomendado) ou voltar à versão anterior. |
| G5 | **Provedor de e-mail (SMTP)** | Sem `SMTP_HOST`, o link de redefinição de senha só aparece no terminal do servidor. | Em produção, a recuperação de senha não envia e-mail até as variáveis serem preenchidas. | Decisão de 14/12/2026: Gmail gratuito com senha de app (`smtp.gmail.com`, porta 587; limite de 500 destinatários/dia). Falta só preencher as variáveis SMTP_* no servidor. |
| G6 | **LCP das telas iniciais acima de 2 s** | Sprint 1 tirou o preload das fontes; em 14/12/2026 os diálogos, o sino, os avisos e o gráfico passaram a ser baixados depois do carregamento (JS antes do LCP: 219 → 179 KB). LCP simulado: tela inicial 2,72 → 2,46 s; médico 2,78 → 2,69 s; perfil 2,97 → 2,81 s. Ver `lighthouse-g6.md`. | RNF01 continua parcialmente atendido: o restante é o React/Next.js. CLS 0,21 na tela inicial por troca de fonte (achado). | Medir no ambiente publicado (G1); decidir sobre `display: optional` das fontes. |
| G7 | **Contas antigas sem aceite registrado** | O aceite só é pedido no cadastro; contas criadas antes ficam com `privacy_consent_at` nulo. | Afeta só contas de teste. | Decisão de 14/12/2026: aceito como está (só contas de teste). |
| G8 | **Guarda da chave de criptografia** | `DATA_ENCRYPTION_KEY` (32 bytes em base64) gerada uma vez e guardada só nas variáveis de ambiente do servidor; a aplicação recusa iniciar a criptografia sem ela. Sem rotação de chave. | Perder a chave = perder anotações, mensagens e nomes de refeição já gravados. | Decisão de 14/12/2026: chave na env do servidor. Guardar uma cópia fora do servidor (ex.: gerenciador de senhas). Rotação fica como trabalho futuro (o formato `enc:v1:` permite uma `v2`). |


## Mínimo de registros para a HbA1c (14/12/2026)

Aplicado: a HbA1c estimada só é calculada com pelo menos 10 registros de glicose nos últimos 90 dias (`HBA1C_MIN_RECORDS`). Abaixo disso, o card do paciente e o do médico explicam quantos registros faltam; o relatório em PDF sai sem a HbA1c e a lista de pacientes do médico ordena esses casos por último.
