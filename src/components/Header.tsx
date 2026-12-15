import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db/client";
import { initials } from "@/lib/utils";
import { countDaysWithGlucoseRecord, motivationalMessage } from "@/lib/patient/motivation";
import { detectGlucoseTrend } from "@/lib/patient/trend";
import { toGlucoseThresholds } from "@/lib/patient/glucose";
import { recentGlucoseAlerts } from "@/lib/patient/recent-alerts";
import { NotificationBellLazy } from "@/components/NotificationBellLazy";
import wordmark from "@/assets/images/tittle.svg";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export async function Header() {
  const session = await auth();

  const avatarUrl = session
    ? (
        await db.user.findUnique({
          where: { id: session.user.id },
          select: { avatarUrl: true },
        })
      )?.avatarUrl ?? null
    : null;

  const notifications =
    session?.user.role === "PATIENT"
      ? await (async () => {
          const [records30d, thresholdsRow] = await Promise.all([
            db.glucoseRecord.findMany({
              where: {
                patientId: session.user.id,
                measuredAt: { gte: new Date(Date.now() - THIRTY_DAYS_MS) },
              },
              select: { valueMgdl: true, measuredAt: true, context: true },
            }),
            db.patientProfile.findUnique({
              where: { userId: session.user.id },
              select: {
                hypoThreshold: true,
                severeHypoThreshold: true,
                hyperFastingThreshold: true,
                hyperPostprandialThreshold: true,
              },
            }),
          ]);
          return {
            motivationMessage: motivationalMessage(
              countDaysWithGlucoseRecord(records30d)
            ),
            trend: detectGlucoseTrend(records30d),
            recentAlerts: thresholdsRow
              ? recentGlucoseAlerts(records30d, toGlucoseThresholds(thresholdsRow))
              : [],
          };
        })()
      : null;

  return (
    <header className="flex h-14 w-full shrink-0 items-center justify-between border-b border-border bg-card px-4">
      <Link href="/dashboard" className="flex items-center">
        <Image
          src={wordmark}
          alt="Vitta"
          priority
          className="h-6 w-auto object-contain"
        />
      </Link>

      {session ? (
        <div className="flex items-center gap-2">
          {notifications ? (
            <NotificationBellLazy
              motivationMessage={notifications.motivationMessage}
              trend={notifications.trend}
              recentAlerts={notifications.recentAlerts}
            />
          ) : null}
          <Link
            href="/userConfig"
            aria-label={`Perfil de ${session.user.name}`}
            className="relative flex size-11 items-center justify-center overflow-hidden rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-80"
          >
            {avatarUrl ? (
              <Image src={avatarUrl} alt="" fill sizes="44px" className="object-cover" />
            ) : (
              <span aria-hidden>{initials(session.user.name)}</span>
            )}
          </Link>
        </div>
      ) : null}
    </header>
  );
}
