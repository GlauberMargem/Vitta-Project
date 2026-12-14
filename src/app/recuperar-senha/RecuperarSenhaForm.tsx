"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset } from "@/lib/auth/password-reset-actions";

export function RecuperarSenhaForm() {
  const [state, formAction, isPending] = useActionState(
    requestPasswordReset,
    undefined
  );

  if (state && "sent" in state) {
    return (
      <p className="rounded-lg bg-muted px-3 py-3 text-sm text-foreground" role="status">
        Se houver uma conta com esse email, você vai receber em instantes um
        link para criar uma nova senha. O link vale por 1 hora. Confira também
        a caixa de spam.
      </p>
    );
  }

  return (
    <form action={formAction} className="flex w-full flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="Digite seu email"
          autoComplete="email"
          required
        />
      </div>
      {state && "error" in state ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" disabled={isPending} className="w-full rounded-lg">
        {isPending ? "Enviando..." : "Enviar link"}
      </Button>
    </form>
  );
}
