import type { GlucoseContext } from "@/generated/prisma/client";

/** Limites de hipo/hiperglicemia (RF05) — fontes em specs/04-modelo-de-dados.md
 * (diretrizes SBD). Usados como valor padrão em `PatientProfile`; o paciente
 * pode ajustar em `/userConfig` (backlog pós-homologação, ver 09-sprints.md). */
export type GlucoseThresholds = {
  hypo: number;
  severeHypo: number;
  hyperFasting: number;
  hyperPostprandial: number;
};

export const DEFAULT_GLUCOSE_THRESHOLDS: GlucoseThresholds = {
  hypo: 70,
  severeHypo: 54,
  hyperFasting: 130,
  hyperPostprandial: 180,
};

/** Converte as 4 colunas de `PatientProfile` pro formato usado pelas funções
 * de alerta — evita repetir esse mapeamento em cada página que lê o perfil. */
export function toGlucoseThresholds(profile: {
  hypoThreshold: number;
  severeHypoThreshold: number;
  hyperFastingThreshold: number;
  hyperPostprandialThreshold: number;
}): GlucoseThresholds {
  return {
    hypo: profile.hypoThreshold,
    severeHypo: profile.severeHypoThreshold,
    hyperFasting: profile.hyperFastingThreshold,
    hyperPostprandial: profile.hyperPostprandialThreshold,
  };
}

export function isHypoglycemia(
  valueMgdl: number,
  thresholds: GlucoseThresholds
): boolean {
  return valueMgdl < thresholds.hypo;
}

export function isSevereHypoglycemia(
  valueMgdl: number,
  thresholds: GlucoseThresholds
): boolean {
  return valueMgdl < thresholds.severeHypo;
}

export function isHyperglycemia(
  valueMgdl: number,
  context: GlucoseContext,
  thresholds: GlucoseThresholds
): boolean {
  switch (context) {
    case "JEJUM":
    case "ANTES_DE_DORMIR":
      return valueMgdl > thresholds.hyperFasting;
    case "POS_PRANDIAL":
    case "OUTRO":
      return valueMgdl >= thresholds.hyperPostprandial;
  }
}

export type GlucoseAlert =
  "HIPOGLICEMIA_GRAVE" | "HIPOGLICEMIA" | "HIPERGLICEMIA" | null;

export function glucoseAlert(
  valueMgdl: number,
  context: GlucoseContext,
  thresholds: GlucoseThresholds
): GlucoseAlert {
  if (isSevereHypoglycemia(valueMgdl, thresholds)) return "HIPOGLICEMIA_GRAVE";
  if (isHypoglycemia(valueMgdl, thresholds)) return "HIPOGLICEMIA";
  if (isHyperglycemia(valueMgdl, context, thresholds)) return "HIPERGLICEMIA";
  return null;
}

/** Prioriza o alerta mais grave entre vários registros (RF07 — risco do paciente no painel do médico). */
export function mostSevereAlert(alerts: GlucoseAlert[]): GlucoseAlert {
  if (alerts.includes("HIPOGLICEMIA_GRAVE")) return "HIPOGLICEMIA_GRAVE";
  if (alerts.includes("HIPOGLICEMIA")) return "HIPOGLICEMIA";
  if (alerts.includes("HIPERGLICEMIA")) return "HIPERGLICEMIA";
  return null;
}

export function glucoseAlertLabel(alert: GlucoseAlert): string {
  switch (alert) {
    case "HIPOGLICEMIA_GRAVE":
      return "Hipoglicemia grave";
    case "HIPOGLICEMIA":
      return "Hipoglicemia";
    case "HIPERGLICEMIA":
      return "Hiperglicemia";
    default:
      return "";
  }
}

/** Sprint 5 (U27): mensagem exibida logo após registrar um valor fora dos
 * limites. Hipoglicemia segue a "regra dos 15" (15 g de carboidrato de
 * absorção rápida e nova medição em 15 min), orientação das diretrizes da
 * SBD/ADA; o texto remete sempre à orientação do médico do paciente. */
export function glucoseAlertGuidance(
  alert: GlucoseAlert
): { title: string; description: string } | null {
  switch (alert) {
    case "HIPOGLICEMIA_GRAVE":
      return {
        title: "Atenção: hipoglicemia grave",
        description:
          "Consuma agora 15 g de carboidrato de absorção rápida (ex.: meio copo de suco ou refrigerante comum) e meça de novo em 15 minutos. Se houver confusão, desmaio ou a glicose não subir, procure atendimento de urgência (SAMU 192).",
      };
    case "HIPOGLICEMIA":
      return {
        title: "Glicose abaixo do limite (hipoglicemia)",
        description:
          "Consuma 15 g de carboidrato de absorção rápida (ex.: meio copo de suco) e meça de novo em 15 minutos. Siga a orientação do seu médico.",
      };
    case "HIPERGLICEMIA":
      return {
        title: "Glicose acima do limite (hiperglicemia)",
        description:
          "Siga o plano combinado com seu médico, beba água e meça de novo mais tarde. Se os valores continuarem altos, fale com seu médico pelo Chat.",
      };
    default:
      return null;
  }
}

/** Sprint 5 (N3): HbA1c estimada só aparece com um mínimo de registros nos
 * 90 dias — com poucas medições a média não representa o período. */
export const HBA1C_MIN_RECORDS = 10;

/** Sprint 5 (U9): mensagem do card de HbA1c. Valor muito baixo não é
 * "muito bem": pode indicar hipoglicemias frequentes. */
export const HBA1C_LOW_PERCENT = 5;

export type HbA1cStatus = "LOW" | "ON_TARGET" | "ABOVE_TARGET";

export function hba1cStatus(value: number): HbA1cStatus {
  if (value < HBA1C_LOW_PERCENT) return "LOW";
  if (value <= HBA1C_TARGET_PERCENT) return "ON_TARGET";
  return "ABOVE_TARGET";
}

/** Fórmula ADAG (Nathan et al., Diabetes Care 2008) — ver specs/04-modelo-de-dados.md */
export function estimateHbA1c(records: { valueMgdl: number }[]): number | null {
  if (records.length < HBA1C_MIN_RECORDS) return null;
  const average =
    records.reduce((sum, record) => sum + record.valueMgdl, 0) / records.length;
  return (average + 46.7) / 28.7;
}

export const HBA1C_TARGET_PERCENT = 7;

/** Valor a partir do qual a cor do card de HbA1c fica 100% laranja — decisão
 * do Glauber em 2026-09-06, usando a referência de alto risco da ADA
 * (>= 9%) com uma margem de transição até 10%. Abaixo da meta (7%), sempre
 * verde puro. */
const HBA1C_WORST_PERCENT = 10;
const HBA1C_GOOD_COLOR = { r: 0x2e, g: 0x7d, b: 0x32 }; // #2E7D32 (contraste AA sobre branco)
const HBA1C_BAD_COLOR = { r: 0xff, g: 0xd6, b: 0xa5 }; // #FFD6A5 (pêssego pastel)

/** Interpola do verde (na meta ou melhor) ao laranja pastel (HBA1C_WORST_PERCENT
 * ou pior) — degradê pedido pelo Glauber em 2026-09-06 pro card de HbA1c. */
export function hba1cColor(value: number): string {
  const ratio = Math.min(
    1,
    Math.max(
      0,
      (value - HBA1C_TARGET_PERCENT) /
        (HBA1C_WORST_PERCENT - HBA1C_TARGET_PERCENT)
    )
  );
  const r = Math.round(
    HBA1C_GOOD_COLOR.r + (HBA1C_BAD_COLOR.r - HBA1C_GOOD_COLOR.r) * ratio
  );
  const g = Math.round(
    HBA1C_GOOD_COLOR.g + (HBA1C_BAD_COLOR.g - HBA1C_GOOD_COLOR.g) * ratio
  );
  const b = Math.round(
    HBA1C_GOOD_COLOR.b + (HBA1C_BAD_COLOR.b - HBA1C_GOOD_COLOR.b) * ratio
  );
  return `rgb(${r}, ${g}, ${b})`;
}

const WEEKDAY_LABELS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const MONTHLY_WINDOW_DAYS = 30;

export type ReportPeriod = "daily" | "weekly" | "monthly";

/** Janela de datas [start, end) de cada período — usada pelos gráficos e pelo
 * relatório em PDF (RF04, RF08), pra não duplicar a definição de "semana
 * corrente"/"últimos 30 dias" em mais de um lugar. */
export function getPeriodRange(
  period: ReportPeriod,
  referenceDate: Date = new Date()
): { start: Date; end: Date } {
  if (period === "daily") {
    const start = new Date(referenceDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { start, end };
  }

  if (period === "weekly") {
    const start = new Date(referenceDate);
    const isoWeekday = (start.getDay() + 6) % 7; // 0 = segunda
    start.setDate(start.getDate() - isoWeekday);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return { start, end };
  }

  const start = new Date(referenceDate);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (MONTHLY_WINDOW_DAYS - 1));
  const end = new Date(referenceDate);
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

/** `min`/`max` (Sprint 5, N1): nos períodos agregados (semana, mês, 3 meses)
 * a média esconde hipoglicemias — o gráfico também mostra o menor e o maior
 * valor de cada dia/semana. No gráfico do dia (um ponto por registro) ficam
 * ausentes. */
export type GlucosePoint = {
  label: string;
  value: number | null;
  min?: number | null;
  max?: number | null;
};

function summarizeBucket(values: number[]): Omit<GlucosePoint, "label"> {
  if (values.length === 0) return { value: null, min: null, max: null };
  return {
    value: Math.round(
      values.reduce((sum, value) => sum + value, 0) / values.length
    ),
    min: Math.min(...values),
    max: Math.max(...values),
  };
}

/** Semana corrente (segunda a domingo), média diária dos registros. */
export function buildWeeklyGlucoseSeries(
  records: { valueMgdl: number; measuredAt: Date }[],
  referenceDate: Date = new Date()
): GlucosePoint[] {
  const { start } = getPeriodRange("weekly", referenceDate);

  const buckets: number[][] = Array.from({ length: 7 }, () => []);

  for (const record of records) {
    const diffDays = Math.floor(
      (record.measuredAt.getTime() - start.getTime()) / 86_400_000
    );
    if (diffDays >= 0 && diffDays < 7) {
      buckets[diffDays].push(record.valueMgdl);
    }
  }

  return buckets.map((values, index) => ({
    label: WEEKDAY_LABELS[index],
    ...summarizeBucket(values),
  }));
}

/** Dia corrente, um ponto por registro (sem média) — mostra a variação intradiária. */
export function buildDailyGlucoseSeries(
  records: { valueMgdl: number; measuredAt: Date }[],
  referenceDate: Date = new Date()
): GlucosePoint[] {
  const { start, end } = getPeriodRange("daily", referenceDate);

  return records
    .filter((record) => record.measuredAt >= start && record.measuredAt < end)
    .sort((a, b) => a.measuredAt.getTime() - b.measuredAt.getTime())
    .map((record) => ({
      label: record.measuredAt.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      value: record.valueMgdl,
    }));
}

/** Últimos 30 dias (janela corrente), média diária dos registros. */
export function buildMonthlyGlucoseSeries(
  records: { valueMgdl: number; measuredAt: Date }[],
  referenceDate: Date = new Date()
): GlucosePoint[] {
  const { start } = getPeriodRange("monthly", referenceDate);

  const buckets: number[][] = Array.from(
    { length: MONTHLY_WINDOW_DAYS },
    () => []
  );

  for (const record of records) {
    const diffDays = Math.floor(
      (record.measuredAt.getTime() - start.getTime()) / 86_400_000
    );
    if (diffDays >= 0 && diffDays < MONTHLY_WINDOW_DAYS) {
      buckets[diffDays].push(record.valueMgdl);
    }
  }

  return buckets.map((values, index) => {
    const date = new Date(start);
    date.setDate(date.getDate() + index);
    return {
      label: date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }),
      ...summarizeBucket(values),
    };
  });
}

const QUARTERLY_WINDOW_DAYS = 90;
const QUARTERLY_BUCKET_DAYS = 7;

/** Últimos 90 dias, média semanal — pedido do Glauber em 2026-10-12 pra
 * conseguir ver período maior que "mês" no gráfico. Reaproveita a mesma
 * janela de 90 dias já buscada pro HbA1c (`glucoseRecords90d`), sem query
 * nova. Bucket semanal (não diário, como o mensal) porque 90 pontos
 * diários não caberiam de forma legível num gráfico mobile. */
export function buildQuarterlyGlucoseSeries(
  records: { valueMgdl: number; measuredAt: Date }[],
  referenceDate: Date = new Date()
): GlucosePoint[] {
  const start = new Date(referenceDate);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (QUARTERLY_WINDOW_DAYS - 1));

  const bucketCount = Math.ceil(QUARTERLY_WINDOW_DAYS / QUARTERLY_BUCKET_DAYS);
  const buckets: number[][] = Array.from({ length: bucketCount }, () => []);

  for (const record of records) {
    const diffDays = Math.floor(
      (record.measuredAt.getTime() - start.getTime()) / 86_400_000
    );
    if (diffDays < 0 || diffDays >= QUARTERLY_WINDOW_DAYS) continue;
    buckets[Math.floor(diffDays / QUARTERLY_BUCKET_DAYS)].push(
      record.valueMgdl
    );
  }

  return buckets.map((values, index) => {
    const date = new Date(start);
    date.setDate(date.getDate() + index * QUARTERLY_BUCKET_DAYS);
    return {
      label: date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }),
      ...summarizeBucket(values),
    };
  });
}
