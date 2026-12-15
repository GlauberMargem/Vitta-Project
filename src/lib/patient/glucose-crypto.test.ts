import { randomBytes } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { isEncrypted } from "@/lib/crypto/field-encryption";
import { decryptGlucoseValue, encryptGlucoseValue } from "./glucose-crypto";

beforeAll(() => {
  process.env.DATA_ENCRYPTION_KEY ??= randomBytes(32).toString("base64");
});

describe("valor da glicose criptografado (G3)", () => {
  it("grava cifrado e devolve o número original", () => {
    const stored = encryptGlucoseValue(154);
    expect(isEncrypted(stored)).toBe(true);
    expect(stored).not.toContain("154");
    expect(decryptGlucoseValue(stored)).toBe(154);
  });

  it("gera textos diferentes para o mesmo valor (IV aleatório)", () => {
    expect(encryptGlucoseValue(100)).not.toBe(encryptGlucoseValue(100));
  });

  it("aceita linhas antigas em texto puro", () => {
    expect(decryptGlucoseValue("87")).toBe(87);
  });

  it("recusa conteúdo que não é número", () => {
    expect(() => decryptGlucoseValue("abc")).toThrow();
  });
});
