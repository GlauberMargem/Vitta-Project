"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { db } from "@/lib/db/client";
import { sendMail } from "@/lib/email/send";
import {
  createResetToken,
  hashResetToken,
  resetTokenExpiry,
  resetTokenState,
  validateNewPassword,
} from "@/lib/auth/password-reset";

/** Intervalo mínimo entre dois pedidos para a mesma conta (evita usar o
 * formulário para encher a caixa de entrada de alguém). */
const RESEND_INTERVAL_MS = 2 * 60 * 1000;

export type RequestResetState = { sent: true } | { error: string } | undefined;

async function appOrigin(): Promise<string> {
  if (process.env.AUTH_URL) return process.env.AUTH_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

/** Sempre responde a mesma coisa, exista ou não a conta, para não revelar
 * quais e-mails estão cadastrados. */
export async function requestPasswordReset(
  _previousState: RequestResetState,
  formData: FormData
): Promise<RequestResetState> {
  const email = formData.get("email");
  if (typeof email !== "string" || !email.trim()) {
    return { error: "Informe o email da sua conta." };
  }

  const user = await db.user.findUnique({
    where: { email: email.trim() },
    select: { id: true, name: true, email: true, passwordHash: true },
  });

  // Conta criada só pelo Google não tem senha para redefinir.
  if (user?.passwordHash) {
    const recent = await db.passwordResetToken.findFirst({
      where: {
        userId: user.id,
        createdAt: { gt: new Date(Date.now() - RESEND_INTERVAL_MS) },
      },
      select: { id: true },
    });

    if (!recent) {
      const { token, tokenHash } = createResetToken();
      await db.$transaction([
        db.passwordResetToken.updateMany({
          where: { userId: user.id, usedAt: null },
          data: { usedAt: new Date() },
        }),
        db.passwordResetToken.create({
          data: { userId: user.id, tokenHash, expiresAt: resetTokenExpiry() },
        }),
      ]);

      const link = `${await appOrigin()}/redefinir-senha?token=${token}`;
      await sendMail({
        to: user.email,
        subject: "Vitta - redefinição de senha",
        text: `Olá, ${user.name}.\n\nRecebemos um pedido para redefinir a senha da sua conta no Vitta. Para criar uma nova senha, acesse o link abaixo (válido por 1 hora e por um único uso):\n\n${link}\n\nSe você não fez esse pedido, ignore este e-mail. Sua senha atual continua valendo.`,
        html: `<p>Olá, ${escapeHtml(user.name)}.</p><p>Recebemos um pedido para redefinir a senha da sua conta no Vitta. Para criar uma nova senha, acesse o link abaixo (válido por 1 hora e por um único uso):</p><p><a href="${link}">Redefinir minha senha</a></p><p>Se você não fez esse pedido, ignore este e-mail. Sua senha atual continua valendo.</p>`,
      });
    }
  }

  return { sent: true };
}

export type ResetPasswordState = { done: true } | { error: string } | undefined;

export async function resetPassword(
  _previousState: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  const token = formData.get("token");
  if (typeof token !== "string" || !token) {
    return { error: "Link inválido. Peça um novo link de redefinição." };
  }

  const validationError = validateNewPassword(
    formData.get("password"),
    formData.get("confirmPassword")
  );
  if (validationError) return { error: validationError };

  const record = await db.passwordResetToken.findUnique({
    where: { tokenHash: hashResetToken(token) },
  });
  const state = resetTokenState(record);
  if (state !== "valid" || !record) {
    return {
      error:
        state === "expired"
          ? "Este link expirou. Peça um novo link de redefinição."
          : "Este link não é mais válido. Peça um novo link de redefinição.",
    };
  }

  const passwordHash = await bcrypt.hash(formData.get("password") as string, 10);

  // Marca o token como usado na mesma transação da troca: se dois envios
  // chegarem juntos, só o primeiro encontra o token ainda livre.
  const updated = await db.$transaction(async (tx) => {
    const claimed = await tx.passwordResetToken.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count === 0) return false;
    await tx.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    });
    return true;
  });

  if (!updated) {
    return { error: "Este link não é mais válido. Peça um novo link de redefinição." };
  }
  return { done: true };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
