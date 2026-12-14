import { describe, expect, it } from "vitest";
import {
  PASSWORD_RESET_TTL_MS,
  createResetToken,
  hashResetToken,
  resetTokenExpiry,
  resetTokenState,
  validateNewPassword,
} from "./password-reset";

describe("createResetToken", () => {
  it("gera tokens diferentes a cada chamada, com hash que bate com o token", () => {
    const a = createResetToken();
    const b = createResetToken();
    expect(a.token).not.toBe(b.token);
    expect(a.tokenHash).toBe(hashResetToken(a.token));
    expect(a.tokenHash).not.toContain(a.token);
  });

  it("gera token de 256 bits em base64url (43 caracteres, seguro em URL)", () => {
    const { token } = createResetToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });
});

describe("resetTokenExpiry", () => {
  it("expira 1 hora depois da criação", () => {
    const now = new Date("2026-12-13T12:00:00Z");
    expect(resetTokenExpiry(now).getTime() - now.getTime()).toBe(
      PASSWORD_RESET_TTL_MS
    );
    expect(PASSWORD_RESET_TTL_MS).toBe(60 * 60 * 1000);
  });
});

describe("resetTokenState", () => {
  const now = new Date("2026-12-13T12:00:00Z");

  it("token inexistente é inválido", () => {
    expect(resetTokenState(null, now)).toBe("invalid");
  });

  it("token dentro do prazo e não usado é válido", () => {
    expect(
      resetTokenState({ expiresAt: new Date("2026-12-13T12:30:00Z"), usedAt: null }, now)
    ).toBe("valid");
  });

  it("token vencido é recusado", () => {
    expect(
      resetTokenState({ expiresAt: new Date("2026-12-13T11:59:59Z"), usedAt: null }, now)
    ).toBe("expired");
  });

  it("token já usado é recusado, mesmo dentro do prazo", () => {
    expect(
      resetTokenState(
        { expiresAt: new Date("2026-12-13T12:30:00Z"), usedAt: new Date("2026-12-13T11:50:00Z") },
        now
      )
    ).toBe("used");
  });
});

describe("validateNewPassword", () => {
  it("exige pelo menos 8 caracteres", () => {
    expect(validateNewPassword("1234567", "1234567")).toMatch(/8 caracteres/);
  });

  it("exige confirmação igual", () => {
    expect(validateNewPassword("12345678", "12345679")).toMatch(/não coincidem/);
  });

  it("aceita senha válida e confirmada", () => {
    expect(validateNewPassword("Teste@123", "Teste@123")).toBeUndefined();
  });
});
