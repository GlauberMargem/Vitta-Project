import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db/client";
import {
  uniqueMealNames,
  withPlainLinkedMeal,
  withPlainMealName,
} from "@/lib/patient/meal-names";
import { AppMain } from "@/components/AppMain";
import { GreetingHeader } from "@/components/GreetingHeader";
import { AcoesRapidas } from "@/components/patient/AcoesRapidas";
import { GlicemiaChartCard } from "@/components/patient/GlicemiaChartCardLazy";
import { HbA1cCard } from "@/components/patient/HbA1cCard";
import { HistoricoList } from "@/components/patient/HistoricoList";
import { GerarConviteCard } from "@/components/doctor/GerarConviteCard";
import { PendingInviteCodes } from "@/components/doctor/PendingInviteCodes";
import { buildHistory } from "@/lib/patient/history";
import {
  buildDailyGlucoseSeries,
  buildMonthlyGlucoseSeries,
  buildQuarterlyGlucoseSeries,
  buildWeeklyGlucoseSeries,
  DEFAULT_GLUCOSE_THRESHOLDS,
  estimateHbA1c,
  glucoseAlert,
  hba1cColor,
  hba1cStatus,
  mostSevereAlert,
  toGlucoseThresholds,
} from "@/lib/patient/glucose";
import { cn } from "@/lib/utils";
import { formatDateTime, formatPercent } from "@/lib/patient/format";

const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const RISK_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export default async function DashboardPage() {
  const session = await auth();
  if (!session) {
    return null;
  }

  if (session.user.role === "DOCTOR") {
    return (
      <DoctorDashboard
        doctorId={session.user.id}
        name={session.user.name ?? "Médico"}
      />
    );
  }

  if (session.user.role !== "PATIENT") {
    return (
      <AppMain className="gap-4">
        <p className="text-sm text-muted-foreground">
          Perfil não reconhecido.
        </p>
      </AppMain>
    );
  }

  const patientId = session.user.id;
  const ninetyDaysAgo = new Date(Date.now() - NINETY_DAYS_MS);
  const thirtyDaysAgo = new Date(Date.now() - THIRTY_DAYS_MS);

  const [glucoseRecords, meals, mealNameRows, glucoseRecords90d, thresholdsRow] =
    await Promise.all([
      db.glucoseRecord.findMany({
        where: { patientId },
        orderBy: { measuredAt: "desc" },
        take: 10,
        include: { linkedMeal: { select: { name: true } } },
      }),
      db.meal.findMany({
        where: { patientId },
        orderBy: { eatenAt: "desc" },
        take: 10,
      }),
      db.meal.findMany({
        where: { patientId, name: { not: null } },
        orderBy: { eatenAt: "desc" },
        select: { name: true },
        take: 200,
      }),
      db.glucoseRecord.findMany({
        where: { patientId, measuredAt: { gte: ninetyDaysAgo } },
        select: { valueMgdl: true, measuredAt: true },
        orderBy: { measuredAt: "asc" },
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

  const thresholds = toGlucoseThresholds(thresholdsRow);
  const plainGlucoseRecords = glucoseRecords.map(withPlainLinkedMeal);
  const plainMeals = meals.map(withPlainMealName);
  const history = buildHistory(plainGlucoseRecords, plainMeals, thresholds);

  const mealNameSuggestions = uniqueMealNames(mealNameRows);

  const dailySeries = buildDailyGlucoseSeries(glucoseRecords90d);
  const weeklySeries = buildWeeklyGlucoseSeries(glucoseRecords90d);
  const monthlySeries = buildMonthlyGlucoseSeries(glucoseRecords90d);
  const quarterlySeries = buildQuarterlyGlucoseSeries(glucoseRecords90d);
  const hba1c = estimateHbA1c(glucoseRecords90d);

  return (
    <AppMain>
      <GreetingHeader name={session.user.name ?? "Paciente"} />

      <HbA1cCard hba1c={hba1c} recordCount={glucoseRecords90d.length} />

      <section className="rounded-lg bg-card p-5 shadow-sm">
        <h2 className="mb-3 font-heading text-base font-semibold text-foreground">
          Ações
        </h2>
        <AcoesRapidas
          recentMeals={plainMeals}
          recentGlucoseRecords={plainGlucoseRecords}
          mealNameSuggestions={mealNameSuggestions}
        />
      </section>

      <GlicemiaChartCard
        daily={dailySeries}
        weekly={weeklySeries}
        monthly={monthlySeries}
        quarterly={quarterlySeries}
        thresholds={thresholds}
      />

      <section className="rounded-lg bg-card p-5 shadow-sm">
        <h2 className="mb-3 font-heading text-base font-semibold text-foreground">
          Histórico recente
        </h2>
        <HistoricoList history={history} editable />
        <Link
          href="/historico"
          className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg border border-input text-sm font-medium text-foreground"
        >
          Ver histórico completo
        </Link>
      </section>
    </AppMain>
  );
}

async function DoctorDashboard({
  doctorId,
  name,
}: {
  doctorId: string;
  name: string;
}) {
  const [pendingCodes, activeLinks] = await Promise.all([
    db.patientDoctorLink.findMany({
      where: { doctorId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
    }),
    db.patientDoctorLink.findMany({
      where: { doctorId, status: "ACTIVE" },
      include: { patient: { include: { user: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const patientIds = activeLinks
    .map((link) => link.patientId)
    .filter((id): id is string => Boolean(id));

  const riskWindowStart = new Date(Date.now() - RISK_WINDOW_MS);
  const ninetyDaysAgo = new Date(Date.now() - NINETY_DAYS_MS);
  const [glucoseRecords90d, thresholdRows] = await Promise.all([
    patientIds.length
      ? db.glucoseRecord.findMany({
          where: {
            patientId: { in: patientIds },
            measuredAt: { gte: ninetyDaysAgo },
          },
          select: {
            patientId: true,
            valueMgdl: true,
            context: true,
            measuredAt: true,
          },
        })
      : Promise.resolve([]),
    patientIds.length
      ? db.patientProfile.findMany({
          where: { userId: { in: patientIds } },
          select: {
            userId: true,
            hypoThreshold: true,
            severeHypoThreshold: true,
            hyperFastingThreshold: true,
            hyperPostprandialThreshold: true,
          },
        })
      : Promise.resolve([]),
  ]);

  const thresholdsByPatient = new Map(
    thresholdRows.map((row) => [row.userId, toGlucoseThresholds(row)])
  );

  const alertsByPatient = new Map<string, ReturnType<typeof glucoseAlert>[]>();
  const hba1cRecordsByPatient = new Map<string, { valueMgdl: number }[]>();
  const lastRecordByPatient = new Map<
    string,
    { valueMgdl: number; measuredAt: Date }
  >();
  for (const record of glucoseRecords90d) {
    const last = lastRecordByPatient.get(record.patientId);
    if (!last || record.measuredAt > last.measuredAt) {
      lastRecordByPatient.set(record.patientId, record);
    }
    const hba1cRecords = hba1cRecordsByPatient.get(record.patientId) ?? [];
    hba1cRecords.push(record);
    hba1cRecordsByPatient.set(record.patientId, hba1cRecords);

    if (record.measuredAt < riskWindowStart) continue;
    const thresholds =
      thresholdsByPatient.get(record.patientId) ?? DEFAULT_GLUCOSE_THRESHOLDS;
    const alert = glucoseAlert(record.valueMgdl, record.context, thresholds);
    if (!alert) continue;
    const list = alertsByPatient.get(record.patientId) ?? [];
    list.push(alert);
    alertsByPatient.set(record.patientId, list);
  }

  const hba1cByPatient = new Map(
    [...hba1cRecordsByPatient.entries()].map(([patientId, records]) => [
      patientId,
      estimateHbA1c(records),
    ])
  );

  // Mensagens do paciente que o médico ainda não viu (enviadas depois da
  // última abertura do chat). Rodada 3 da avaliação.
  const unreadRows = activeLinks.length
    ? await db.message.groupBy({
        by: ["linkId"],
        where: {
          OR: activeLinks.map((link) => ({
            linkId: link.id,
            senderId: { not: doctorId },
            createdAt: { gt: link.doctorReadAt ?? new Date(0) },
          })),
        },
        _count: { _all: true },
      })
    : [];
  const unreadByLink = new Map(
    unreadRows.map((row) => [row.linkId, row._count._all])
  );
  const totalUnread = [...unreadByLink.values()].reduce((a, b) => a + b, 0);

  // Ordem: mensagens novas, depois o risco mais grave dos últimos 7 dias
  // (hipoglicemia grave, hipoglicemia, hiperglicemia) e, por fim, a HbA1c
  // mais alta. Rodada 3 da avaliação (ordenação por risco).
  const riskRank = (patientId: string | null) => {
    if (!patientId) return 0;
    const risk = mostSevereAlert(alertsByPatient.get(patientId) ?? []);
    return risk === "HIPOGLICEMIA_GRAVE"
      ? 3
      : risk === "HIPOGLICEMIA"
        ? 2
        : risk === "HIPERGLICEMIA"
          ? 1
          : 0;
  };
  const sortedLinks = [...activeLinks].sort((a, b) => {
    const unreadA = unreadByLink.get(a.id) ?? 0;
    const unreadB = unreadByLink.get(b.id) ?? 0;
    if ((unreadA > 0) !== (unreadB > 0)) return unreadA > 0 ? -1 : 1;
    const rankDiff = riskRank(b.patientId) - riskRank(a.patientId);
    if (rankDiff !== 0) return rankDiff;
    const hba1cA = a.patientId ? (hba1cByPatient.get(a.patientId) ?? null) : null;
    const hba1cB = b.patientId ? (hba1cByPatient.get(b.patientId) ?? null) : null;
    if (hba1cA === null && hba1cB === null) return 0;
    if (hba1cA === null) return 1;
    if (hba1cB === null) return -1;
    return hba1cB - hba1cA;
  });

  return (
    <AppMain>
      <GreetingHeader name={name} />


      <section className="rounded-lg bg-card p-5 shadow-sm">
        <h2 className="mb-3 font-heading text-base font-semibold text-foreground">
          Pacientes vinculados
        </h2>
        {totalUnread > 0 ? (
          <p
            role="status"
            className="mb-3 flex items-center gap-2 rounded-lg bg-primary/15 px-3 py-2 text-sm font-medium text-foreground"
          >
            <MessageCircle className="size-4 shrink-0" aria-hidden />
            {totalUnread === 1
              ? "1 mensagem nova de paciente."
              : `${totalUnread} mensagens novas de pacientes.`}
          </p>
        ) : null}
        {sortedLinks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhum paciente vinculado ainda.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {sortedLinks.map((link) => {
              if (!link.patientId) return null;
              const alerts = alertsByPatient.get(link.patientId) ?? [];
              const risk = mostSevereAlert(alerts);
              const hypoCount = alerts.filter(
                (alert) =>
                  alert === "HIPOGLICEMIA" || alert === "HIPOGLICEMIA_GRAVE"
              ).length;
              const severeCount = alerts.filter(
                (alert) => alert === "HIPOGLICEMIA_GRAVE"
              ).length;
              const hyperCount = alerts.filter(
                (alert) => alert === "HIPERGLICEMIA"
              ).length;
              const hba1c = hba1cByPatient.get(link.patientId) ?? null;
              const unread = unreadByLink.get(link.id) ?? 0;
              const last = lastRecordByPatient.get(link.patientId);
              const isHypo = risk === "HIPOGLICEMIA" || risk === "HIPOGLICEMIA_GRAVE";
              return (
                <li key={link.id}>
                  <Link
                    href={`/dashboard/pacientes/${link.patientId}`}
                    className={cn(
                      "flex flex-col gap-1 rounded-lg border-l-4 px-3 py-2 text-sm transition-colors hover:bg-muted",
                      isHypo
                        ? "border-[#C62828] bg-[#FDECEA]"
                        : risk === "HIPERGLICEMIA"
                          ? "border-[#B26A00] bg-[#FFF4E0]"
                          : "border-transparent bg-muted/40"
                    )}
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-medium text-foreground">
                        {link.patient?.user.name ?? "Paciente"}
                      </span>
                      {hba1c !== null ? (
                        <span
                          className="shrink-0 text-xs font-semibold"
                          style={{
                            // Abaixo de 5%: laranja, não verde (pode indicar
                            // hipoglicemias frequentes), como no HbA1cCard.
                            color:
                              hba1cStatus(hba1c) === "LOW"
                                ? "#B45309"
                                : hba1cColor(hba1c),
                          }}
                        >
                          HbA1c {formatPercent(hba1c)}
                        </span>
                      ) : null}
                    </span>
                    {unread > 0 ? (
                      <span className="inline-flex w-fit items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                        <MessageCircle className="size-3" aria-hidden />
                        {unread === 1
                          ? "1 mensagem nova"
                          : `${unread} mensagens novas`}
                      </span>
                    ) : null}
                    <span className="text-xs text-muted-foreground">
                      {last
                        ? `Última medição: ${last.valueMgdl} mg/dL em ${formatDateTime(last.measuredAt)}`
                        : "Nenhuma medição nos últimos 90 dias"}
                    </span>
                    {risk ? (
                      <span
                        className={cn(
                          "text-xs font-semibold",
                          isHypo ? "text-[#B71C1C]" : "text-[#8A4B00]"
                        )}
                      >
                        Últimos 7 dias:{" "}
                        {[
                          hypoCount
                            ? `${hypoCount} ${hypoCount === 1 ? "hipoglicemia" : "hipoglicemias"}${severeCount ? ` (${severeCount} ${severeCount === 1 ? "grave" : "graves"})` : ""}`
                            : null,
                          hyperCount
                            ? `${hyperCount} ${hyperCount === 1 ? "hiperglicemia" : "hiperglicemias"}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Últimos 7 dias: sem alertas
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <GerarConviteCard />

      <PendingInviteCodes
        codes={pendingCodes.map((link) => ({
          id: link.id,
          code: link.inviteCode,
        }))}
      />
    </AppMain>
  );
}
