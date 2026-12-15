import Link from "next/link";
import { db } from "@/lib/db/client";
import {
  withPlainLinkedMeal,
  withPlainMealName,
} from "@/lib/patient/meal-names";
import { buildHistory, groupHistoryByDay } from "@/lib/patient/history";
import { formatDayLabel } from "@/lib/patient/format";
import {
  getPeriodRange,
  toGlucoseThresholds,
  type ReportPeriod,
} from "@/lib/patient/glucose";
import { cn } from "@/lib/utils";
import { HistoricoList } from "./HistoricoList";

// Rodada 3 da avaliação: a tela inicial só mostra os 10 registros mais
// recentes. Esta lista mostra todos, por período e agrupados por dia, para
// o paciente (com exclusão) e para o médico (somente leitura).
export const HISTORY_FILTERS = [
  { value: "7", label: "7 dias", period: "weekly" },
  { value: "30", label: "30 dias", period: "monthly" },
  { value: "90", label: "3 meses", period: "quarterly" },
  { value: "tudo", label: "Tudo", period: null },
] as const satisfies readonly {
  value: string;
  label: string;
  period: ReportPeriod | null;
}[];

export type HistoryFilter = (typeof HISTORY_FILTERS)[number]["value"];

export function parseHistoryFilter(value: unknown): HistoryFilter {
  return HISTORY_FILTERS.some((item) => item.value === value)
    ? (value as HistoryFilter)
    : "30";
}

export async function HistoricoCompleto({
  patientId,
  filter,
  basePath,
  editable,
}: {
  patientId: string;
  filter: HistoryFilter;
  basePath: string;
  editable: boolean;
}) {
  const selected = HISTORY_FILTERS.find((item) => item.value === filter)!;
  const range = selected.period ? getPeriodRange(selected.period) : null;

  const [glucoseRecords, meals, thresholdsRow] = await Promise.all([
    db.glucoseRecord.findMany({
      where: {
        patientId,
        ...(range ? { measuredAt: { gte: range.start, lt: range.end } } : {}),
      },
      orderBy: { measuredAt: "desc" },
      include: { linkedMeal: { select: { name: true } } },
    }),
    db.meal.findMany({
      where: {
        patientId,
        ...(range ? { eatenAt: { gte: range.start, lt: range.end } } : {}),
      },
      orderBy: { eatenAt: "desc" },
    }),
    db.patientProfile.findUniqueOrThrow({
      where: { userId: patientId },
      select: {
        hypoThreshold: true,
        severeHypoThreshold: true,
        hyperFastingThreshold: true,
        hyperPostprandialThreshold: true,
      },
    }),
  ]);

  const history = buildHistory(
    glucoseRecords.map(withPlainLinkedMeal),
    meals.map(withPlainMealName),
    toGlucoseThresholds(thresholdsRow),
    Infinity
  );
  const groups = groupHistoryByDay(history);

  return (
    <>
      <nav aria-label="Período do histórico" className="flex flex-wrap gap-2">
        {HISTORY_FILTERS.map((item) => (
          <Link
            key={item.value}
            href={`${basePath}?periodo=${item.value}`}
            aria-current={item.value === filter ? "page" : undefined}
            className={cn(
              "inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium",
              item.value === filter
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-card text-foreground"
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <p className="text-sm text-muted-foreground">
        {history.length === 0
          ? "Nenhum registro neste período."
          : `${history.length} ${history.length === 1 ? "registro" : "registros"} neste período.`}
      </p>

      {groups.map((group) => (
        <section
          key={group.date.toISOString()}
          className="rounded-lg bg-card p-5 shadow-sm"
        >
          <h2 className="mb-3 font-heading text-base font-semibold text-foreground">
            {formatDayLabel(group.date)}
          </h2>
          <HistoricoList
            history={group.items}
            editable={editable}
            scroll={false}
          />
        </section>
      ))}
    </>
  );
}
