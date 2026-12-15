import { decryptField } from "@/lib/crypto/field-encryption";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db/client";
import {
  withPlainLinkedMeal,
  withPlainMealName,
} from "@/lib/patient/meal-names";
import { AppMain } from "@/components/AppMain";
import { GlicemiaChartCard } from "@/components/patient/GlicemiaChartCardLazy";
import { HbA1cCard } from "@/components/patient/HbA1cCard";
import { HistoricoList } from "@/components/patient/HistoricoList";
import { RelatorioPdfButton } from "@/components/patient/RelatorioPdfButton";
import { NovaAnotacaoForm } from "@/components/doctor/NovaAnotacaoForm";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { buildHistory, buildReportHistories } from "@/lib/patient/history";
import { formatDateTime } from "@/lib/patient/format";
import {
  buildDailyGlucoseSeries,
  buildMonthlyGlucoseSeries,
  buildQuarterlyGlucoseSeries,
  buildWeeklyGlucoseSeries,
  estimateHbA1c,
  toGlucoseThresholds,
} from "@/lib/patient/glucose";

const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
// Maior período do relatório: 3 meses (90 dias), com um dia de folga.
const REPORT_WINDOW_MS = 91 * 24 * 60 * 60 * 1000;

export default async function PatientDetailPage({
  params,
}: {
  params: Promise<{ patientId: string }>;
}) {
  const session = await auth();
  if (!session || session.user.role !== "DOCTOR") {
    return null;
  }

  const { patientId } = await params;
  const doctorId = session.user.id;

  // Regra de acesso (specs/04-modelo-de-dados.md): médico só lê dados de
  // paciente com vínculo `ACTIVE` — nunca por patientId direto.
  const link = await db.patientDoctorLink.findFirst({
    where: { doctorId, patientId, status: "ACTIVE" },
    include: { patient: { include: { user: { select: { name: true } } } } },
  });

  if (!link || !link.patient) {
    notFound();
  }

  const patientName = link.patient.user.name;
  // Contadas antes de o chat abrir (que marca como lidas): aviso no topo
  // com atalho para o chat, em vez de abrir a tela já rolada.
  const unreadMessages = await db.message.count({
    where: {
      linkId: link.id,
      senderId: { not: doctorId },
      createdAt: { gt: link.doctorReadAt ?? new Date(0) },
    },
  });
  const ninetyDaysAgo = new Date(Date.now() - NINETY_DAYS_MS);
  const reportWindowStart = new Date(Date.now() - REPORT_WINDOW_MS);

  const [
    glucoseRecords,
    meals,
    glucoseRecords90d,
    glucoseRecordsReport,
    mealsReport,
    clinicalNotes,
  ] = await Promise.all([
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
    db.glucoseRecord.findMany({
      where: { patientId, measuredAt: { gte: ninetyDaysAgo } },
      select: { valueMgdl: true, measuredAt: true },
      orderBy: { measuredAt: "asc" },
    }),
    db.glucoseRecord.findMany({
      where: { patientId, measuredAt: { gte: reportWindowStart } },
      orderBy: { measuredAt: "desc" },
      include: { linkedMeal: { select: { name: true } } },
    }),
    db.meal.findMany({
      where: { patientId, eatenAt: { gte: reportWindowStart } },
      orderBy: { eatenAt: "desc" },
    }),
    db.clinicalNote.findMany({
      where: { linkId: link.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const thresholds = toGlucoseThresholds(link.patient);
  const history = buildHistory(
    glucoseRecords.map(withPlainLinkedMeal),
    meals.map(withPlainMealName),
    thresholds
  );
  const reportHistories = buildReportHistories(
    glucoseRecordsReport.map(withPlainLinkedMeal),
    mealsReport.map(withPlainMealName),
    thresholds
  );
  const dailySeries = buildDailyGlucoseSeries(glucoseRecords90d);
  const weeklySeries = buildWeeklyGlucoseSeries(glucoseRecords90d);
  const monthlySeries = buildMonthlyGlucoseSeries(glucoseRecords90d);
  const quarterlySeries = buildQuarterlyGlucoseSeries(glucoseRecords90d);
  const hba1c = estimateHbA1c(glucoseRecords90d);

  return (
    <AppMain>
      <div>
        <Link
          href="/dashboard"
          className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground"
        >
          <ArrowLeft className="size-4" />
          Pacientes vinculados
        </Link>
        <h1 className="text-xl font-semibold text-foreground">
          {patientName}
        </h1>
        <p className="text-sm text-muted-foreground">
          Histórico somente leitura. Você não pode criar ou alterar
          registros deste paciente.
        </p>
        {unreadMessages > 0 ? (
          <Link
            href="#chat"
            className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground"
          >
            <span className="flex items-center gap-2">
              <MessageCircle className="size-4" aria-hidden />
              {unreadMessages === 1
                ? "1 mensagem nova"
                : `${unreadMessages} mensagens novas`}
            </span>
            <span>Abrir chat</span>
          </Link>
        ) : null}
      </div>

      <HbA1cCard
        hba1c={hba1c}
        patientName={patientName}
        recordCount={glucoseRecords90d.length}
      />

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
        <HistoricoList history={history} />
        <Link
          href={`/dashboard/pacientes/${patientId}/historico`}
          className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg border border-input text-sm font-medium text-foreground"
        >
          Ver histórico completo
        </Link>
      </section>

      <RelatorioPdfButton
        patientName={patientName}
        hba1c={hba1c}
        histories={reportHistories}
      />

      <div id="chat" className="scroll-mt-4">
        <ChatPanel linkId={link.id} otherPersonLabel={patientName} />
      </div>

      <section className="rounded-lg bg-card p-5 shadow-sm">
        <h2 className="mb-3 font-heading text-base font-semibold text-foreground">
          Anotações clínicas
        </h2>
        <p className="mb-3 text-xs text-muted-foreground">
          Visíveis só para você. O paciente não tem acesso a essas notas.
        </p>
        <NovaAnotacaoForm linkId={link.id} />
        {clinicalNotes.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
            {clinicalNotes.map((clinicalNote) => (
              <li key={clinicalNote.id} className="text-sm">
                <p className="whitespace-pre-wrap text-foreground">
                  {decryptField(clinicalNote.note)}
                </p>
                <time
                  className="text-xs text-muted-foreground"
                  dateTime={clinicalNote.createdAt.toISOString()}
                >
                  {formatDateTime(clinicalNote.createdAt)}
                </time>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </AppMain>
  );
}
