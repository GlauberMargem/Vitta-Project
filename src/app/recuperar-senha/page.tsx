import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { RecuperarSenhaForm } from "./RecuperarSenhaForm";

export const metadata: Metadata = { title: "Recuperar senha - Vitta" };

export default function RecuperarSenhaPage() {
  return (
    <AuthCard>
      <h1 className="mb-2 text-lg font-semibold text-foreground">
        Recuperar senha
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Informe o email da sua conta. Enviaremos um link para você criar uma
        nova senha.
      </p>
      <RecuperarSenhaForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-foreground hover:underline">
          Voltar para o login
        </Link>
      </p>
    </AuthCard>
  );
}
