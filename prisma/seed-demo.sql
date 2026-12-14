-- =====================================================================
-- VITTA — DADOS DE DEMONSTRAÇÃO (SOMENTE USUÁRIOS DE TESTE)
-- ---------------------------------------------------------------------
-- Todos os usuários abaixo são FICTÍCIOS e foram criados apenas para
-- demonstração/gravação de vídeo. Não representam pessoas, pacientes ou
-- profissionais reais. Os valores de glicose são gerados aleatoriamente.
--
-- Senha de TODAS as contas de teste: Teste@123
--
--   MÉDICA DE TESTE   medica.teste@vitta.test       (CRM fictício TESTE-0000)
--   PACIENTE TESTE A  paciente.a.teste@vitta.test   (DM2, 90 dias de registros)
--   PACIENTE TESTE B  paciente.b.teste@vitta.test   (DM2, em hipoglicemia)
--   PACIENTE TESTE C  paciente.c.teste@vitta.test   (DM1, glicemia elevada)
--
-- ATENÇÃO: o comando abaixo APAGA todos os usuários do banco antes de
-- inserir os dados de teste. Use apenas em um banco local de demonstração.
-- =====================================================================

BEGIN;

TRUNCATE users CASCADE;

-- Usuários de teste (hash bcrypt de "Teste@123")
INSERT INTO users (id, name, email, password_hash, role, privacy_consent_at) VALUES
 ('11111111-1111-1111-1111-111111111111', 'Dra. Teste (Médica de Teste)', 'medica.teste@vitta.test',     '$2b$10$5EL8Q989pvw4L1Jw/10MOek/NkVlW/2ZTICt3s4E648A5tfaANydO', 'DOCTOR', now()),
 ('22222222-2222-2222-2222-222222222222', 'Paciente de Teste A',          'paciente.a.teste@vitta.test', '$2b$10$5EL8Q989pvw4L1Jw/10MOek/NkVlW/2ZTICt3s4E648A5tfaANydO', 'PATIENT', now()),
 ('33333333-3333-3333-3333-333333333333', 'Paciente de Teste B',          'paciente.b.teste@vitta.test', '$2b$10$5EL8Q989pvw4L1Jw/10MOek/NkVlW/2ZTICt3s4E648A5tfaANydO', 'PATIENT', now()),
 ('44444444-4444-4444-4444-444444444444', 'Paciente de Teste C',          'paciente.c.teste@vitta.test', '$2b$10$5EL8Q989pvw4L1Jw/10MOek/NkVlW/2ZTICt3s4E648A5tfaANydO', 'PATIENT', now());

INSERT INTO doctor_profiles (user_id, crm, specialty) VALUES
 ('11111111-1111-1111-1111-111111111111', 'TESTE-0000', 'Endocrinologia (perfil de teste)');

INSERT INTO patient_profiles (user_id, birth_date, diabetes_type) VALUES
 ('22222222-2222-2222-2222-222222222222', '1980-05-10', 'TIPO_2'),
 ('33333333-3333-3333-3333-333333333333', '1975-02-01', 'TIPO_2'),
 ('44444444-4444-4444-4444-444444444444', '1990-09-20', 'TIPO_1');

-- Vínculos ativos médica de teste <-> pacientes de teste
INSERT INTO patient_doctor_links (id, patient_id, doctor_id, invite_code, status) VALUES
 ('aaaaaaaa-0000-0000-0000-00000000000a', '22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'TESTEA', 'ACTIVE'),
 ('aaaaaaaa-0000-0000-0000-00000000000b', '33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'TESTEB', 'ACTIVE'),
 ('aaaaaaaa-0000-0000-0000-00000000000c', '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'TESTEC', 'ACTIVE');

-- Convite pendente (para mostrar a tela de convite da médica)
INSERT INTO patient_doctor_links (id, patient_id, doctor_id, invite_code, status) VALUES
 ('aaaaaaaa-0000-0000-0000-00000000000d', NULL, '11111111-1111-1111-1111-111111111111', 'TESTED', 'PENDING');

-- Glicemias (valores aleatórios, apenas para teste)
INSERT INTO glucose_records (id, patient_id, value_mgdl, context, measured_at)
SELECT gen_random_uuid(), p, v, c, ts FROM (
  -- Paciente A: 3 medições/dia por 90 dias, faixa 95–165 mg/dL
  SELECT '22222222-2222-2222-2222-222222222222'::uuid AS p,
         (95 + random() * 70)::int AS v,
         (ARRAY['JEJUM','POS_PRANDIAL','ANTES_DE_DORMIR'])[1 + (g % 3)]::glucose_context AS c,
         now() - (g * interval '8 hours') AS ts
  FROM generate_series(1, 270) g
  UNION ALL
  -- Paciente B: hipoglicemia (60–90 mg/dL), 2/dia por 10 dias
  SELECT '33333333-3333-3333-3333-333333333333', (60 + random() * 30)::int, 'JEJUM',
         now() - (g * interval '12 hours')
  FROM generate_series(1, 20) g
  UNION ALL
  -- Paciente C: glicemia elevada (110–150 mg/dL), 2/dia por 10 dias
  SELECT '44444444-4444-4444-4444-444444444444', (110 + random() * 40)::int, 'JEJUM',
         now() - (g * interval '12 hours')
  FROM generate_series(1, 20) g
) s;

-- Refeições de teste da Paciente A (últimos 7 dias, almoço e jantar)
INSERT INTO meals (id, patient_id, name, carbs_g, eaten_at)
SELECT gen_random_uuid(), '22222222-2222-2222-2222-222222222222',
       (ARRAY['Almoço (teste): arroz, feijão e frango','Jantar (teste): sopa de legumes'])[1 + (d % 2)],
       (ARRAY[65, 35])[1 + (d % 2)],
       date_trunc('day', now()) - ((d / 2) * interval '1 day') + (ARRAY[interval '12 hours', interval '19 hours'])[1 + (d % 2)]
FROM generate_series(2, 15) d;

-- Anotações clínicas de teste
INSERT INTO clinical_notes (id, link_id, doctor_id, note, created_at) VALUES
 (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-00000000000a', '11111111-1111-1111-1111-111111111111',
  '[TESTE] Glicemias dentro da meta na maior parte do período. Manter conduta.', now() - interval '5 days'),
 (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-00000000000b', '11111111-1111-1111-1111-111111111111',
  '[TESTE] Episódios recorrentes de hipoglicemia em jejum. Reavaliar dose na próxima consulta.', now() - interval '1 day');

-- Mensagens de chat de teste
INSERT INTO messages (id, link_id, sender_id, body, created_at) VALUES
 (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-00000000000b', '33333333-3333-3333-3333-333333333333',
  'Olá, doutora. Minha glicose ficou baixa de novo hoje de manhã. (mensagem de teste)', now() - interval '20 hours'),
 (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-00000000000b', '11111111-1111-1111-1111-111111111111',
  'Vi seus registros. Faça um lanche antes de dormir e continue registrando. (mensagem de teste)', now() - interval '19 hours'),
 (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-00000000000a', '22222222-2222-2222-2222-222222222222',
  'Bom dia! Registrei as medições da semana. (mensagem de teste)', now() - interval '2 days');

COMMIT;
