-- Marca quando cada lado abriu o chat pela última vez (indicador de mensagens novas no painel do médico).
ALTER TABLE "patient_doctor_links" ADD COLUMN "doctor_read_at" TIMESTAMP(3);
ALTER TABLE "patient_doctor_links" ADD COLUMN "patient_read_at" TIMESTAMP(3);
