// Carrega os DADOS DE DEMONSTRAÇÃO (usuários de teste) no banco local.
// Uso: node prisma/seed-demo.mjs
// Funciona no Windows, Linux e macOS sem precisar do psql.
import { readFileSync } from "node:fs";
import pg from "pg";
import { encryptExistingData } from "../scripts/encrypt-existing-data.mjs";

try { process.loadEnvFile(".env"); } catch { /* usa variáveis já definidas */ }

const raw = process.env.DATABASE_URL;
if (!raw) {
  console.error("DATABASE_URL não definida. Crie o arquivo .env (veja .env.example).");
  process.exit(1);
}
const url = new URL(raw);
url.search = ""; // remove ?schema=public, que o driver pg não aceita

const sql = readFileSync(new URL("./seed-demo.sql", import.meta.url), "utf8");
const client = new pg.Client({ connectionString: url.toString() });

await client.connect();
try {
  await client.query(sql);
  // Anotações e mensagens de teste também ficam criptografadas (RNF03).
  await encryptExistingData(client);
  const { rows } = await client.query(
    `SELECT u.name, u.email, u.role,
            (SELECT count(*) FROM glucose_records g WHERE g.patient_id = u.id)::int AS glicemias
       FROM users u ORDER BY u.role, u.email`
  );
  console.log("\nDados de demonstração carregados (TODOS são usuários de TESTE):\n");
  console.table(rows);
  console.log("Senha de todas as contas de teste: Teste@123\n");
} finally {
  await client.end();
}
