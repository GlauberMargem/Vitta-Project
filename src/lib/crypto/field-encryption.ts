import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/** Criptografia em nível de aplicação dos campos de texto livre com dado de
 * saúde (anotação clínica e mensagem do chat) — RNF03. AES-256-GCM: o GCM
 * também autentica o conteúdo, então um valor adulterado no banco é
 * recusado na leitura em vez de virar texto corrompido.
 *
 * Formato gravado: "enc:v1:" + base64(iv[12] | tag[16] | texto cifrado).
 * O prefixo permite conviver com linhas antigas em texto puro até a
 * migração (scripts/encrypt-existing-data.mjs). Ver specs/05-arquitetura.md,
 * "Criptografia de dados sensíveis". */

const PREFIX = "enc:v1:";
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

export function parseKey(raw: string | undefined): Buffer {
  if (!raw) {
    throw new Error(
      "DATA_ENCRYPTION_KEY não configurada. Gere com: node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\""
    );
  }
  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) {
    throw new Error("DATA_ENCRYPTION_KEY precisa ter 32 bytes (base64).");
  }
  return key;
}

function key(): Buffer {
  return parseKey(process.env.DATA_ENCRYPTION_KEY);
}

export function isEncrypted(value: string): boolean {
  return value.startsWith(PREFIX);
}

export function encryptField(plain: string, k: Buffer = key()): string {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv("aes-256-gcm", k, iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return PREFIX + Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function decryptField(stored: string, k?: Buffer): string {
  if (!isEncrypted(stored)) return stored;
  const data = Buffer.from(stored.slice(PREFIX.length), "base64");
  const iv = data.subarray(0, IV_LENGTH);
  const tag = data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const encrypted = data.subarray(IV_LENGTH + TAG_LENGTH);
  const decipher = createDecipheriv("aes-256-gcm", k ?? key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}
