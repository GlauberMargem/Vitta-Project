import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth/config";
import { AppMain } from "@/components/AppMain";
import {
  HistoricoCompleto,
  parseHistoryFilter,
} from "@/components/patient/HistoricoCompleto";

export default async function HistoricoPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string }>;
}) {
  const session = await auth();
  if (!session || session.user.role !== "PATIENT") {
    return null;
  }
  const { periodo } = await searchParams;

  return (
    <AppMain>
      <div>
        <Link
          href="/dashboard"
          className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground"
        >
          <ArrowLeft className="size-4" />
          Início
        </Link>
        <h1 className="text-xl font-semibold text-foreground">
          Histórico completo
        </h1>
        <p className="text-sm text-muted-foreground">
          Todas as medições de glicose e refeições, por dia.
        </p>
      </div>
      <HistoricoCompleto
        patientId={session.user.id}
        filter={parseHistoryFilter(periodo)}
        basePath="/historico"
        editable
      />
    </AppMain>
  );
}
