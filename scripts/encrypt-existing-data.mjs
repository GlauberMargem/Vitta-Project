// Criptografa (AES-256-GCM) as anotações clínicas, mensagens do chat, nomes
// de refeição (G2) e valores de glicose (G3) que
// ainda estão em texto puro no banco — RNF03. Pode rodar mais de uma vez:
// linhas já criptografadas (prefixo "enc:v1:") são ignoradas.
// Uso: node scripts/encrypt-existing-data.mjs
// Mesmo formato de src/lib/crypto/field-encryption.ts.
import { createCipheriv, randomBytes } from "node:crypto";
import { pathToFileURL } from "node:url";
import pg from "pg";

const PREFIX = "enc:v1:";

function encrypt(plain, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64");
}

const TARGETS = [
  { table: "clinical_notes", column: "note" },
  { table: "messages", column: "body" },
  { table: "meals", column: "name" },
  { table: "glucose_records", column: "value_mgdl" },
];

export async function encryptExistingData(client) {
  const key = Buffer.from(process.env.DATA_ENCRYPTION_KEY ?? "", "base64");
  if (key.length !== 32) {
    throw new Error("DATA_ENCRYPTION_KEY ausente ou inválida (32 bytes em base64). Veja .env.example.");
  }
  const result = {};
  for (const { table, column } of TARGETS) {
    const { rows } = await client.query(
      `SELECT id, ${column} AS value FROM ${table} WHERE ${column} IS NOT NULL AND ${column} NOT LIKE 'enc:v1:%'`
    );
    for (const row of rows) {
      await client.query(`UPDATE ${table} SET ${column} = $1 WHERE id = $2`, [
        encrypt(row.value, key),
        row.id,
      ]);
    }
    result[table] = rows.length;
  }
  return result;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.loadEnvFile(".env"); } catch { /* usa variáveis já definidas */ }
  const url = new URL(process.env.DATABASE_URL);
  url.search = "";
  const client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  try {
    await client.query("BEGIN");
    const result = await encryptExistingData(client);
    await client.query("COMMIT");
    console.log("Linhas criptografadas agora:", result);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}
