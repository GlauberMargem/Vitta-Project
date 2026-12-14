import Link from "next/link";

/** Aceite obrigatório da Política de Privacidade no cadastro (LGPD, art. 11,
 * I: consentimento específico e destacado para dado de saúde). Validado de
 * novo no servidor — ver `hasPrivacyConsent` em src/lib/auth/actions.ts. */
export function PrivacyConsentField({ required = true }: { required?: boolean }) {
  return (
    <label className="flex items-start gap-3 rounded-lg border border-border p-3 text-sm text-foreground">
      <input
        type="checkbox"
        name="privacyConsent"
        required={required}
        className="mt-0.5 size-5 shrink-0 accent-primary"
      />
      <span>
        Li e concordo com a{" "}
        <Link
          href="/privacidade"
          target="_blank"
          className="font-medium underline underline-offset-2"
        >
          Política de Privacidade
        </Link>{" "}
        e autorizo o tratamento dos meus dados de saúde para as finalidades
        descritas nela.
      </span>
    </label>
  );
}
