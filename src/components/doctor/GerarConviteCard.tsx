"use client";

import { useActionState, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  generateInviteCode,
  type GenerateInviteCodeState,
} from "@/lib/doctor/actions";

const initialState: GenerateInviteCodeState = { code: null, error: null };

export function GerarConviteCard() {
  const [state, formAction, isPending] = useActionState(
    generateInviteCode,
    initialState
  );
  const [copied, setCopied] = useState<string | null>(null);

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
    } catch {
      setCopied(null);
    }
  }

  return (
    <section className="rounded-lg bg-card p-5 shadow-sm">
      <h2 className="mb-3 font-heading text-base font-semibold text-foreground">
        Vincular paciente
      </h2>
      <p className="mb-3 text-sm text-muted-foreground">
        Gere um código e compartilhe com o paciente. Ele usa esse código pra
        se vincular a você.
      </p>
      <form action={formAction}>
        <Button type="submit" disabled={isPending} className="rounded-lg">
          {isPending ? "Gerando..." : "Gerar código de convite"}
        </Button>
      </form>
      {state.error ? (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.code ? (
        <div className="mt-3 flex flex-col gap-2">
          <p className="rounded-lg bg-muted px-4 py-3 text-center font-mono text-lg tracking-widest text-foreground">
            {state.code}
          </p>
          <Button
            type="button"
            variant="outline"
            className="rounded-lg"
            onClick={() => copyCode(state.code!)}
          >
            {copied === state.code ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <Copy className="size-4" aria-hidden />
            )}
            {copied === state.code ? "Código copiado" : "Copiar código"}
          </Button>
          <p className="text-xs text-muted-foreground">
            O código vale até ser usado pelo paciente ou revogado por você.
          </p>
        </div>
      ) : null}
    </section>
  );
}
