"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authenticate } from "@/lib/auth/actions";

export function LoginForm() {
  const [errorMessage, formAction, isPending] = useActionState(
    authenticate,
    undefined
  );
  // Controlado: o React limpa campos não controlados depois da ação, e o
  // e-mail sumia a cada senha errada (rodada 3 da avaliação).
  const [email, setEmail] = useState("");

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
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Senha</Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="Digite sua senha"
          autoComplete="current-password"
          required
        />
        <Link
          href="/recuperar-senha"
          className="self-end text-xs text-muted-foreground underline-offset-2 hover:underline"
        >
          Esqueci minha senha
        </Link>
      </div>

      {errorMessage ? (
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending} className="w-full rounded-lg">
        {isPending ? "Entrando..." : "Entrar"}
      </Button>
    </form>
  );
}
