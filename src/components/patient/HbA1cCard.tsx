import { formatPercent } from "@/lib/patient/format";
import {
  HBA1C_LOW_PERCENT,
  HBA1C_MIN_RECORDS,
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
  recordCount,
}: {
  hba1c: number | null;
  patientName?: string;
  /** Registros de glicose dos últimos 90 dias; explica por que não há estimativa. */
  recordCount?: number;
}) {
  if (hba1c === null) {
    if (recordCount === undefined) return null;
    const missing = Math.max(0, HBA1C_MIN_RECORDS - recordCount);
    return (
      <section className="rounded-lg bg-card p-5 shadow-sm">
        <p className="text-sm text-muted-foreground">
          {patientName
            ? `Hemoglobina glicada estimada de ${patientName}: ainda sem dados suficientes`
            : "Sua hemoglobina glicada estimada aparece aqui"}{" "}
          — são necessários pelo menos {HBA1C_MIN_RECORDS} registros de glicose
          nos últimos 90 dias ({recordCount} até agora
          {missing > 0 ? `, faltam ${missing}` : ""}).
        </p>
      </section>
    );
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
            {formatPercent(hba1c)}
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
            {formatPercent(hba1c)}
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
