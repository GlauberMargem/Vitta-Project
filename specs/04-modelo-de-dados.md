# Modelo de Dados (PostgreSQL)

**ORM: Prisma** (confirmado). Tipagem gerada automática, integra com TypeScript +
Next.js API Routes, migrations declarativas.

## Entidades

### `users`
Conta genérica, base para os dois perfis.

| Campo | Tipo | Observação |
|---|---|---|
| id | uuid PK | |
| name | text | |
| email | text unique | |
| password_hash | text | nullable se login só via OAuth |
| role | enum('patient','doctor') | define qual profile table consultar |
| privacy_consent_at | timestamptz | nullable — data do aceite da Política de Privacidade no cadastro (LGPD, art. 11, I); null só em conta anterior a 2026-12-13 |
| created_at | timestamptz | |

### `patient_profiles`
1:1 com `users` onde `role = 'patient'`.

| Campo | Tipo | Observação |
|---|---|---|
| user_id | uuid PK/FK → users.id | |
| birth_date | date | |
| diabetes_type | enum('tipo_1','tipo_2','gestacional','outro') | |
| hypo_threshold | integer, default 70 | RF05 — editável pelo paciente, ver seção abaixo |
| severe_hypo_threshold | integer, default 54 | RF05 — editável pelo paciente |
| hyper_fasting_threshold | integer, default 130 | RF05 — jejum/antes de dormir, editável pelo paciente |
| hyper_postprandial_threshold | integer, default 180 | RF05 — pós-prandial/outro, editável pelo paciente |

### `doctor_profiles`
1:1 com `users` onde `role = 'doctor'`.

| Campo | Tipo | Observação |
|---|---|---|
| user_id | uuid PK/FK → users.id | |
| crm | text | número do CRM |
| specialty | text | RQE / especialidade |

### `glucose_records`
Registro de glicemia — RF02/RF03/RF04/RF05/RF11.

| Campo | Tipo | Observação |
|---|---|---|
| id | uuid PK | |
| patient_id | uuid FK → patient_profiles.user_id | índice |
| value_mgdl | integer | valor em mg/dL — validado entre 10 e 600 (ver "Limites de inserção de dados" abaixo) |
| context | enum('jejum','pos_prandial','antes_de_dormir','outro') | |
| measured_at | timestamptz | índice, usado nos gráficos e na média de 90 dias |
| created_at | timestamptz | quando o registro foi salvo no sistema |
| linked_meal_id | uuid FK → meals.id, nullable, `ON DELETE SET NULL` | vínculo manual opcional com uma refeição (ver "Vínculo manual glicose-refeição" abaixo) |

## Limites de inserção de dados (2026-10-10)

Diferente dos limites de alerta de hipo/hiperglicemia (RF05, abaixo —
configuráveis por paciente, representam "o que é saudável"), estes são
limites de **sanidade de dado de entrada**: rejeitam valor claramente
digitado errado, antes mesmo de avaliar se é saudável ou não. Vêm de um
documento de referência técnica que o Glauber trouxe (arquitetura de
requisitos clínicos para apps de diabetes).

| Campo | Faixa aceita | Fonte/justificativa |
|---|---|---|
| Valor de glicose (`value_mgdl`) | 10 a 600 mg/dL | Faixa física de leitura de glicosímetros comerciais (ISO 15197) — fora disso o aparelho mostraria "LO"/"HI" em vez de um número. O Vitta não integra com glicosímetro (entrada é sempre manual), então não implementa os tokens "LO"/"HI" em si, só usa a mesma faixa numérica como teto de sanidade pra digitação manual. |
| Carboidratos da refeição (`carbs_g`) | 0 a 999 g | Não é valor clínico — o documento de referência só cobre glicemia. Teto de sanidade definido pelo time (acima disso é praticamente certo erro de digitação). |

Implementado em `src/lib/patient/limits.ts` (constantes +
`isGlucoseValueInRange`/`isMealCarbsInRange`, funções puras reaproveitadas
pela validação real em `src/lib/patient/actions.ts` e pelos testes) —
validado no servidor (fonte da verdade) e espelhado nos atributos
`min`/`max` dos `<Input type="number">` nos modais (feedback imediato no
navegador, não substitui a validação do servidor).

### Fora do escopo do Vitta (presentes no documento de referência, não aplicáveis aqui)

O documento trazido cobre uma arquitetura bem mais ampla que a deste
projeto — registrado aqui pra não se perder a razão de cada coisa ter
ficado de fora:
- **Monitorização contínua (CGM)** e métricas de Tempo na Meta/TBR/TAR/CV — o Vitta é só registro manual pontual (SMBG), nunca recebe fluxo contínuo de um sensor.
- **Integração Bluetooth com glicosímetro** e os tokens de hardware "LO"/"HI" — toda entrada no Vitta é digitação manual do paciente, não há leitura de aparelho.
- **"Regra dos 15 minutos" com reteste agendado em background** — exigiria um worker nativo em segundo plano (app mobile), o Vitta é uma aplicação web sem esse tipo de agendamento.
- **Alerta de emergência via SMS/GPS pra contatos cadastrados** — fora do escopo de dados sensíveis definido nas specs (ver `CLAUDE.md`, "Segurança e privacidade"); exigiria consentimento e modelagem de contatos de emergência nunca discutidos.
- **Metas diferenciadas por perfil fisiológico** (criança, idoso frágil, TTGO) — hoje os limites de alerta (RF05) são uniformes e configuráveis manualmente por qualquer paciente, independente do `diabetes_type`; o documento sugere defaults automáticos por perfil, o que é uma mudança de regra de negócio, não decidida ainda.
- **Operação offline-first com resolução de conflito** — o Vitta já depende de conexão (Server Actions síncronas com o Postgres), mudar isso é uma reformulação de arquitetura, não uma melhoria pontual.

## Limites clínicos de hipo/hiperglicemia (RF05)

Fonte: diretrizes oficiais da Sociedade Brasileira de Diabetes (SBD), trazidas
pelo Glauber em 2026-09-03:
- [Metas de controle glicêmico](https://diretriz.diabetes.org.br/metas-de-controle-glicemico/)
- [Manejo da hiperglicemia hospitalar em pacientes não críticos](https://diretriz.diabetes.org.br/manejo-da-hiperglicemia-hospitalar-em-pacientes-nao-criticos/)
  (usada só como referência complementar — o MVP não é ambiente hospitalar)

**Hipoglicemia** (vale para qualquer contexto de medição):
- Nível 1 — 54 a 69 mg/dl: já clinicamente relevante, mesmo sem sintomas.
- Nível 2 — < 54 mg/dl: grave, exige intervenção imediata.
- Nível 3 (alteração de estado mental, independente do valor) não é
  detectável a partir só do valor numérico — fora do escopo do alerta
  automático do MVP.
- **Regra de alerta do app**: `value_mgdl < 70` → hipoglicemia (usa o limite
  superior do Nível 1 como corte único; a UI pode diferenciar visualmente
  quando `< 54`, ver `08-design-system.md`).

**Hiperglicemia** — meta de acompanhamento ambulatorial (não hospitalar) para
a maioria dos adultos: jejum 80–130 mg/dl, pós-prandial (2h) < 180 mg/dl.
Mapeamento por `context` de `glucose_records`, decidido com o Glauber em
2026-09-03:

| `context` | Regra de alerta de hiperglicemia |
|---|---|
| `jejum` | `value_mgdl > 130` |
| `antes_de_dormir` | `value_mgdl > 130` (tratado como jejum prolongado — a diretriz não define meta própria pra esse horário) |
| `pos_prandial` | `value_mgdl >= 180` |
| `outro` | `value_mgdl >= 180` (limite mais permissivo do pós-prandial, por não saber a que refere-se a medição) |

Os valores hospitalares (>140 de alerta geral, >180 pra intervenção
farmacológica) **não** se aplicam aqui — são de outro contexto clínico
(paciente internado) e foram descartados para o MVP ambulatorial.

**Configurável por paciente (backlog pós-homologação, 2026-09-05)**: os 4
valores acima (`hypo_threshold`, `severe_hypo_threshold`,
`hyper_fasting_threshold`, `hyper_postprandial_threshold`) viraram colunas
em `patient_profiles`, com os valores da literatura como default. Decisão do
Glauber: usar a literatura como base e permitir que o paciente ajuste
(ex.: médico recomendou uma meta mais rígida ou mais permissiva pro caso
dele). Editável em `/userConfig`, com opção de restaurar o padrão. Validação
de aplicação (não é regra clínica nova): inteiros entre 50-500 mg/dL (mesmo
domínio do eixo Y do gráfico) e ordem coerente (`severe_hypo_threshold` <
`hypo_threshold` < cada limite de hiperglicemia). `glucoseAlert` deixou de
ter um limite global implícito — toda tela que calcula alerta busca os
limites do `patient_profiles` da pessoa certa.

## Estimativa de HbA1c (RF11)

Fórmula do estudo ADAG (*A1c-Derived Average Glucose*): Nathan DM, Kuenen J,
Borg R, Zheng H, Schoenfeld D, Heine RJ; A1c-Derived Average Glucose Study
Group. "Translating the A1C assay into estimated average glucose values."
*Diabetes Care*. 2008;31(8):1473-8.

```
HbA1c (%) = (glicemia média em mg/dL dos últimos 90 dias + 46,7) ÷ 28,7
```

Glicemia média = média simples de `value_mgdl` de todos os `glucose_records`
do paciente com `measured_at` nos últimos 90 dias. Sem registros no período,
não há estimativa a exibir (não mostrar card de HbA1c, não mostrar `0%`).

**Meta de referência exibida junto à estimativa**: `< 7%`, meta geral
ADA/SBD para a maioria dos adultos com diabetes — confirmado com o Glauber em
2026-09-03. Não considera ajuste por idade/comorbidade (ex.: idosos com meta
mais frouxa) — o MVP não modela isso ainda.

⚠️ É uma **estimativa** a partir de registros manuais do paciente, não um
resultado de exame laboratorial — a UI precisa deixar isso explícito (rótulo
"estimativa", não "seu HbA1c").

### `meals`
Registro de refeição — contexto para variações glicêmicas.

| Campo | Tipo | Observação |
|---|---|---|
| id | uuid PK | |
| patient_id | uuid FK → patient_profiles.user_id | |
| name | text | opcional, refeição "salva" reutilizável |
| carbs_g | integer | quantidade de carboidratos |
| eaten_at | timestamptz | |

Uma refeição pode ter várias glicoses vinculadas a ela (relação inversa de
`glucose_records.linked_meal_id`) — por exemplo, uma medição antes e outra
depois da mesma refeição.

## Vínculo manual glicose-refeição (pós-monografia, 2026-09-06)

Funcionalidade adicionada depois da monografia, fora dos RF01–RF12
originais — ver `02-requisitos-funcionais.md`. O paciente pode escolher
manualmente vincular uma glicose a uma refeição (ou vice-versa) ao cadastrar
qualquer um dos dois, via um select opcional no modal correspondente. É
sempre uma ação explícita do paciente — o sistema nunca cria o vínculo
sozinho, só sugere: depois de registrar uma glicose sem vínculo escolhido,
se não houver nenhuma refeição registrada dentro de ±2h daquele horário, o
app pergunta se o paciente quer registrar uma refeição também, já abrindo o
modal de refeição com o vínculo pré-selecionado (o paciente ainda confirma
ao salvar). Implementação: `src/lib/patient/actions.ts`
(`createGlucoseRecord`/`createMeal`), `src/components/patient/AcoesRapidas.tsx`
(coordena os dois modais e o prompt de sugestão).

### `patient_doctor_links`
Vínculo opcional paciente↔médico — RF10.

| Campo | Tipo | Observação |
|---|---|---|
| id | uuid PK | |
| patient_id | uuid FK → patient_profiles.user_id, **nullable** | nulo até o código ser consumido |
| doctor_id | uuid FK → doctor_profiles.user_id | |
| invite_code | text, unique | gerado pelo médico, consumido pelo paciente |
| status | enum('pending','active','revoked') | |
| created_at | timestamptz | |

**Desvio do modelo original** (2026-09-03, Sprint 4): `patient_id` mudou de
obrigatório para nullable. Motivo: o fluxo real (RF10, `06-fluxos-e-telas.md`)
é o médico gerar um código **sem saber ainda qual paciente vai usá-lo** — a
linha nasce com `status = 'pending'` e `patient_id = null`; quando um
paciente consome o código, a mesma linha ganha `patient_id` e vira `status =
'active'`. Um `patient_id` obrigatório desde a criação não permitiria
representar o código pendente. `invite_code` ganhou `unique` pra a busca do
paciente por código ser direta e sem ambiguidade.

Regra: um paciente só pode ter **um vínculo `active` por vez** — se já tiver
um, precisa revogar antes de consumir outro código (decisão de produto, não
está em nenhuma spec anterior — o app é descrito como "vínculo a **um**
médico", não vários simultâneos).

Regra: toda leitura de dados de paciente pelo médico (RF06/RF07/RF09) deve passar
por `WHERE status = 'active'` neste vínculo — nunca acesso direto por `patient_id`.

### `clinical_notes`
Anotação clínica do médico — RF09. Entidade separada dos dados do paciente.

| Campo | Tipo | Observação |
|---|---|---|
| id | uuid PK | |
| link_id | uuid FK → patient_doctor_links.id | garante que só existe se houver vínculo ativo |
| doctor_id | uuid FK → doctor_profiles.user_id | |
| note | text | criptografado (AES-256-GCM, prefixo `enc:v1:`) — ver 05-arquitetura.md, "Criptografia de dados sensíveis" |
| created_at | timestamptz | |

## Índices essenciais (RNF06)

- `glucose_records (patient_id, measured_at)`
- `meals (patient_id, eaten_at)`
- `patient_doctor_links (doctor_id, status)`
- `patient_doctor_links (patient_id, status)`

## Fora do MVP de dados (não criar tabela ainda)

- Notificações push (RF12 é motivacional simples, calculável on-the-fly a partir de
  `glucose_records`, não precisa de tabela própria no MVP).

### `password_reset_tokens` (2026-12-13)
Recuperação de senha por e-mail (correção do problema P2 da avaliação heurística).

| Campo | Tipo | Observação |
|---|---|---|
| id | uuid PK | |
| user_id | uuid FK → users.id | cascade |
| token_hash | text unique | SHA-256 do token; o token em si só existe no link do e-mail |
| expires_at | timestamptz | criação + 1 hora |
| used_at | timestamptz | nullable — preenchido no uso; pedido novo invalida os anteriores |
| created_at | timestamptz | |

`messages.body` também é gravado criptografado (mesmo formato de `clinical_notes.note`).
