-- G3: o valor da glicose passa a ser gravado cifrado (texto).
-- Linhas antigas ficam em texto puro ("120") até rodar
-- `node scripts/encrypt-existing-data.mjs`; a leitura aceita os dois formatos.
ALTER TABLE "glucose_records" ALTER COLUMN "value_mgdl" TYPE TEXT USING "value_mgdl"::text;
