import {
  HBA1C_LOW_PERCENT,
  HBA1C_TARGET_PERCENT,
  hba1cColor,
  hba1cStatus,
} from "@/lib/patient/glucose";

const LOW_COLOR = "#B45309"; // âmbar escuro (contraste AA sobre branco)

/** `patientName` presente = visão do médico sobre um paciente (texto neutro,
 * sem a mensagem motivacional que só faz sentido endereçada ao paciente). */
export function HbA1cCard({
  hba1c,
  patientName,
}: {
  hba1c: number | null;
  patientName?: string;
}) {
  if (hba1c === null) {
    return null;
  }
  const status = hba1cStatus(hba1c);
  // Sprint 5 (U9): valor abaixo de HBA1C_LOW_PERCENT não aparece em verde
  // nem como "muito bem" — pode indicar hipoglicemias frequentes.
  const valueColor = status === "LOW" ? LOW_COLOR : hba1cColor(hba1c);

  return (
    <section className="rounded-lg bg-card p-5 shadow-sm">
      {patientName ? (
        <p className="text-sm text-muted-foreground">
          Hemoglobina glicada estimada de {patientName}:{" "}
          <span className="font-semibold text-foreground">
            {hba1c.toFixed(1)}%
          </span>{" "}
          (meta de referência: até {HBA1C_TARGET_PERCENT}%)
          {status === "LOW"
            ? ` — abaixo de ${HBA1C_LOW_PERCENT}%, verificar hipoglicemias frequentes.`
            : null}
        </p>
      ) : (
        <>
          <p className="text-xl font-bold text-foreground">
            Sua <span className="text-[#2E7D32]">hemoglobina glicada</span> está
            em
          </p>
          <p className="text-4xl font-extrabold" style={{ color: valueColor }}>
            {hba1c.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {status === "LOW" ? (
              <>
                <span className="font-semibold" style={{ color: LOW_COLOR }}>
                  Valor mais baixo que o esperado.
                </span>{" "}
                Pode indicar hipoglicemias frequentes; converse com seu médico.
              </>
            ) : (
              <>
                {status === "ON_TARGET"
                  ? "Muito bem, você está dentro da meta de até"
                  : "Não desanime, nossa meta é de até"}{" "}
                <span className="font-semibold text-[#2E7D32]">
                  {HBA1C_TARGET_PERCENT}%
                </span>
                .
              </>
            )}{" "}
            Estimativa calculada a partir dos seus registros dos últimos 90
            dias, não substitui o exame laboratorial.
          </p>
        </>
      )}
    </section>
  );
}
