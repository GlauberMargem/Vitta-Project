import { randomBytes } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { isEncrypted } from "@/lib/crypto/field-encryption";
import {
  decryptMealName,
  encryptMealName,
  uniqueMealNames,
  withPlainLinkedMeal,
} from "./meal-names";

beforeAll(() => {
  process.env.DATA_ENCRYPTION_KEY ??= randomBytes(32).toString("base64");
});

describe("nome da refeição criptografado (G2)", () => {
  it("grava cifrado e lê de volta o texto original", () => {
    const stored = encryptMealName("Almoço");
    expect(stored).not.toBeNull();
    expect(isEncrypted(stored!)).toBe(true);
    expect(stored).not.toContain("Almoço");
    expect(decryptMealName(stored)).toBe("Almoço");
  });

  it("mantém null e aceita linhas antigas em texto puro", () => {
    expect(encryptMealName(null)).toBeNull();
    expect(decryptMealName(null)).toBeNull();
    expect(decryptMealName("Jantar")).toBe("Jantar");
  });

  it("sugestões: nomes distintos depois de decifrar, sem diferenciar maiúsculas", () => {
    const rows = ["Almoço", "almoço", "Café", "Almoço"].map((n) => ({
      name: encryptMealName(n),
    }));
    expect(uniqueMealNames(rows)).toEqual(["Almoço", "Café"]);
  });

  it("decifra a refeição vinculada a um registro de glicose", () => {
    const record = { id: "1", linkedMeal: { name: encryptMealName("Lanche") } };
    expect(withPlainLinkedMeal(record).linkedMeal?.name).toBe("Lanche");
    expect(withPlainLinkedMeal({ id: "2", linkedMeal: null }).linkedMeal).toBeNull();
  });
});
