import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { db } from "@/lib/db/client";
import { hashResetToken, resetTokenState } from "@/lib/auth/password-reset";
import { RedefinirSenhaForm } from "./RedefinirSenhaForm";

export const metadata: Metadata = { title: "Redefinir senha - Vitta" };

export default async function RedefinirSenhaPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const record = token
    ? await db.passwordResetToken.findUnique({
        where: { tokenHash: hashResetToken(token) },
        select: { expiresAt: true, usedAt: true },
      })
    : null;
  const state = resetTokenState(record);

  return (
    <AuthCard>
      <h1 className="mb-2 text-lg font-semibold text-foreground">
        Criar nova senha
      </h1>
      {state === "valid" && token ? (
        <RedefinirSenhaForm token={token} />
      ) : (
        <div className="flex flex-col gap-4">
          <p className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive" role="alert">
            {state === "expired"
              ? "Este link expirou. Os links de redefinição valem por 1 hora."
              : "Este link não é válido ou já foi usado."}
          </p>
          <Link
            href="/recuperar-senha"
            className="text-center text-sm font-medium text-foreground hover:underline"
          >
            Pedir um novo link
          </Link>
        </div>
      )}
    </AuthCard>
  );
}
