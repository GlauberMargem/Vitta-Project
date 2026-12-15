import type { GlucoseContext } from "@/generated/prisma/client";
import {
  glucoseAlert,
  glucoseAlertLabel,
  type GlucoseThresholds,
} from "./glucose";

export type RecentAlert = {
  measuredAt: Date;
  valueMgdl: number;
  label: string;
};

export const RECENT_ALERTS_DAYS = 7;

/** Hipo e hiperglicemias registradas nos últimos 7 dias, mais recentes
 * primeiro, para o sino de notificações (rodada 3 da avaliação: as
 * notificações só traziam a mensagem motivacional). */
export function recentGlucoseAlerts(
  records: { valueMgdl: number; measuredAt: Date; context: GlucoseContext }[],
  thresholds: GlucoseThresholds,
  now: Date = new Date()
): RecentAlert[] {
  const since = now.getTime() - RECENT_ALERTS_DAYS * 86_400_000;
  return records
    .filter((record) => record.measuredAt.getTime() >= since)
    .flatMap((record) => {
      const alert = glucoseAlert(record.valueMgdl, record.context, thresholds);
      return alert
        ? [
            {
              measuredAt: record.measuredAt,
              valueMgdl: record.valueMgdl,
              label: glucoseAlertLabel(alert),
            },
          ]
        : [];
    })
    .sort((a, b) => b.measuredAt.getTime() - a.measuredAt.getTime());
}
