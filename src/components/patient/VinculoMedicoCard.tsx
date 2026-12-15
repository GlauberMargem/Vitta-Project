"use client";

import { doctorLabel } from "@/lib/doctor/name";
import { useActionState, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { consumeInviteCode, revokeLink } from "@/lib/patient/actions";

type ActiveLink = {
  id: string;
  doctorName: string;
};

function ConsumeCodeForm() {
  const [error, formAction, isPending] = useActionState(
    consumeInviteCode,
    null
  );
  // Controlado: o código não some depois de um erro, e o paciente pode
  // conferir o que digitou (rodada 3 da avaliação).
  const [code, setCode] = useState("");

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor="code">Código de convite</Label>
        <Input
          id="code"
          name="code"
          placeholder="Digite o código recebido do médico"
          autoCapitalize="characters"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          required
        />
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={isPending} className="rounded-lg">
        {isPending ? "Vinculando..." : "Vincular"}
      </Button>
    </form>
  );
}

function RevokeLinkForm({ link }: { link: ActiveLink }) {
  const [error, formAction, isPending] = useActionState(revokeLink, null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-foreground">
        Vinculado a{" "}
        <span className="font-semibold">{doctorLabel(link.doctorName)}</span>
      </p>

      <Button asChild variant="outline" className="rounded-lg">
        <Link href="/chat">Abrir chat</Link>
      </Button>

      <form id="revoke-link-form" action={formAction}>
        <input type="hidden" name="linkId" value={link.id} />
      </form>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            className="rounded-lg border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            {isPending ? "Desvinculando..." : "Desvincular do médico"}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Desvincular do médico?</DialogTitle>
            <DialogDescription>
              Você vai deixar de estar vinculado a {doctorLabel(link.doctorName)}.
              Pra se vincular de novo, vai precisar de um novo código de
              convite.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="rounded-lg"
              onClick={() => setConfirmOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              form="revoke-link-form"
              variant="destructive"
              className="rounded-lg"
              onClick={() => setConfirmOpen(false)}
            >
              Sim, desvincular
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function VinculoMedicoCard({
  activeLink,
}: {
  activeLink: ActiveLink | null;
}) {
  return (
    <section className="rounded-lg bg-card p-5 shadow-sm">
      <h2 className="mb-3 font-heading text-base font-semibold text-foreground">
        Vínculo com médico
      </h2>
      {activeLink ? (
        <RevokeLinkForm link={activeLink} />
      ) : (
        <ConsumeCodeForm />
      )}
    </section>
  );
}
