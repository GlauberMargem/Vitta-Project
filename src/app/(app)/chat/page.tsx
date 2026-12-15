import Link from "next/link";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db/client";
import { AppMain } from "@/components/AppMain";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { doctorLabel } from "@/lib/doctor/name";

export default async function ChatPage() {
  const session = await auth();
  if (!session || session.user.role !== "PATIENT") {
    return null;
  }

  const link = await db.patientDoctorLink.findFirst({
    where: { patientId: session.user.id, status: "ACTIVE" },
    include: { doctor: { include: { user: { select: { name: true } } } } },
  });

  if (!link) {
    return (
      <AppMain>
        <p className="text-sm text-muted-foreground">
          Você precisa estar vinculado a um médico pra usar o chat. Peça o
          código de convite ao seu médico e informe-o na{" "}
          <Link href="/userConfig" className="font-medium text-foreground underline">
            tela de Perfil
          </Link>
          .
        </p>
      </AppMain>
    );
  }

  return (
    <AppMain>
      <ChatPanel
        linkId={link.id}
        otherPersonLabel={doctorLabel(link.doctor.user.name)}
      />
    </AppMain>
  );
}
