import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decryptField, encryptField, isEncrypted, parseKey } from "./field-encryption";

const key = randomBytes(32);

describe("encryptField / decryptField", () => {
  it("cifra e decifra mantendo o texto original, inclusive acentos", () => {
    const plain = "Episódios de hipoglicemia em jejum. Reavaliar dose.";
    const stored = encryptField(plain, key);
    expect(isEncrypted(stored)).toBe(true);
    expect(stored).not.toContain("hipoglicemia");
    expect(decryptField(stored, key)).toBe(plain);
  });

  it("gera valores diferentes para o mesmo texto (IV aleatório)", () => {
    expect(encryptField("igual", key)).not.toBe(encryptField("igual", key));
  });

  it("devolve texto antigo sem prefixo como está (linhas anteriores à migração)", () => {
    expect(decryptField("texto antigo", key)).toBe("texto antigo");
  });

  it("recusa valor adulterado (autenticação do GCM)", () => {
    const stored = encryptField("dado clínico", key);
    const raw = Buffer.from(stored.slice("enc:v1:".length), "base64");
    raw[raw.length - 1] ^= 0xff;
    const tampered = "enc:v1:" + raw.toString("base64");
    expect(() => decryptField(tampered, key)).toThrow();
  });

  it("recusa decifrar com outra chave", () => {
    const stored = encryptField("dado clínico", key);
    expect(() => decryptField(stored, randomBytes(32))).toThrow();
  });
});

describe("parseKey", () => {
  it("exige a chave configurada", () => {
    expect(() => parseKey(undefined)).toThrow(/DATA_ENCRYPTION_KEY/);
  });

  it("exige 32 bytes", () => {
    expect(() => parseKey(randomBytes(16).toString("base64"))).toThrow(/32 bytes/);
    expect(parseKey(key.toString("base64")).equals(key)).toBe(true);
  });
});
