import { describe, expect, it } from "vitest";
import { DEFAULT_GLUCOSE_THRESHOLDS } from "./glucose";
import { recentGlucoseAlerts } from "./recent-alerts";

describe("recentGlucoseAlerts", () => {
  const now = new Date(2026, 11, 15, 12);
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000);

  it("lista hipo e hiper dos últimos 7 dias, mais recentes primeiro", () => {
    const alerts = recentGlucoseAlerts(
      [
        { valueMgdl: 50, measuredAt: daysAgo(2), context: "JEJUM" },
        { valueMgdl: 110, measuredAt: daysAgo(1), context: "JEJUM" },
        { valueMgdl: 300, measuredAt: daysAgo(1), context: "POS_PRANDIAL" },
        { valueMgdl: 40, measuredAt: daysAgo(9), context: "JEJUM" },
      ],
      DEFAULT_GLUCOSE_THRESHOLDS,
      now
    );
    expect(alerts.map((alert) => alert.valueMgdl)).toEqual([300, 50]);
    expect(alerts[0].label).toBe("Hiperglicemia");
  });
});
