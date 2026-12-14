import { createHash, randomBytes } from "node:crypto";

/** Validade do link de redefinição de senha. */
export const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

export const MIN_PASSWORD_LENGTH = 8;

/** Gera o token que vai no link do e-mail (256 bits, base64url) e o hash
 * que é gravado no banco — o token em si nunca é salvo. */
export function createResetToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashResetToken(token) };
}

export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function resetTokenExpiry(now: Date = new Date()): Date {
  return new Date(now.getTime() + PASSWORD_RESET_TTL_MS);
}

export type ResetTokenState = "valid" | "expired" | "used" | "invalid";

export function resetTokenState(
  record: { expiresAt: Date; usedAt: Date | null } | null,
  now: Date = new Date()
): ResetTokenState {
  if (!record) return "invalid";
  if (record.usedAt) return "used";
  if (record.expiresAt.getTime() <= now.getTime()) return "expired";
  return "valid";
}

/** Mesmo critério do cadastro (registerUser) e da troca de senha no perfil. */
export function validateNewPassword(
  password: unknown,
  confirmPassword: unknown
): string | undefined {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return `A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }
  if (password !== confirmPassword) {
    return "As senhas não coincidem.";
  }
  return undefined;
}
