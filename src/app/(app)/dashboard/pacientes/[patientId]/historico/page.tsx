import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db/client";
import { AppMain } from "@/components/AppMain";
import {
  HistoricoCompleto,
  parseHistoryFilter,
} from "@/components/patient/HistoricoCompleto";

export default async function PatientHistoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ patientId: string }>;
  searchParams: Promise<{ periodo?: string }>;
}) {
  const session = await auth();
  if (!session || session.user.role !== "DOCTOR") {
    return null;
  }
  const { patientId } = await params;
  const { periodo } = await searchParams;

  // Mesma regra da tela do paciente: só com vínculo ACTIVE.
  const link = await db.patientDoctorLink.findFirst({
    where: { doctorId: session.user.id, patientId, status: "ACTIVE" },
    include: { patient: { include: { user: { select: { name: true } } } } },
  });
  if (!link || !link.patient) {
    notFound();
  }

  const basePath = `/dashboard/pacientes/${patientId}/historico`;
  return (
    <AppMain>
      <div>
        <Link
          href={`/dashboard/pacientes/${patientId}`}
          className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground"
        >
          <ArrowLeft className="size-4" />
          {link.patient.user.name}
        </Link>
        <h1 className="text-xl font-semibold text-foreground">
          Histórico completo
        </h1>
        <p className="text-sm text-muted-foreground">
          {link.patient.user.name}: medições e refeições, por dia. Somente
          leitura.
        </p>
      </div>
      <HistoricoCompleto
        patientId={patientId}
        filter={parseHistoryFilter(periodo)}
        basePath={basePath}
        editable={false}
      />
    </AppMain>
  );
}
