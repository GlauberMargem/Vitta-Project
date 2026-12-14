import { describe, expect, it } from "vitest";
import {
  buildWeeklyGlucoseSeries,
  getPeriodRange,
  glucoseAlertGuidance,
  hba1cStatus,
} from "./glucose";

describe("glucoseAlertGuidance (Sprint 5, U27)", () => {
  it("orienta a regra dos 15 na hipoglicemia", () => {
    expect(glucoseAlertGuidance("HIPOGLICEMIA")?.description).toContain("15 g");
  });
  it("menciona urgência na hipoglicemia grave", () => {
    expect(glucoseAlertGuidance("HIPOGLICEMIA_GRAVE")?.description).toContain(
      "192"
    );
  });
  it("tem mensagem para hiperglicemia", () => {
    expect(glucoseAlertGuidance("HIPERGLICEMIA")?.title).toMatch(/hiper/i);
  });
  it("não mostra nada quando o valor está na faixa", () => {
    expect(glucoseAlertGuidance(null)).toBeNull();
  });
});

describe("hba1cStatus (Sprint 5, U9)", () => {
  it("valor baixo não é tratado como meta atingida", () => {
    expect(hba1cStatus(4.2)).toBe("LOW");
  });
  it("na meta", () => {
    expect(hba1cStatus(6.1)).toBe("ON_TARGET");
    expect(hba1cStatus(7)).toBe("ON_TARGET");
  });
  it("acima da meta", () => {
    expect(hba1cStatus(8.3)).toBe("ABOVE_TARGET");
  });
});

describe("séries agregadas com min/max (Sprint 5, N1)", () => {
  it("a média do dia não esconde a hipoglicemia", () => {
    const ref = new Date(2026, 11, 9, 12);
    const { start } = getPeriodRange("weekly", ref);
    const day = (h: number) =>
      new Date(start.getTime() + 2 * 86_400_000 + h * 3_600_000);
    const series = buildWeeklyGlucoseSeries(
      [
        { valueMgdl: 45, measuredAt: day(7) },
        { valueMgdl: 230, measuredAt: day(13) },
      ],
      ref
    );
    expect(series[2]).toMatchObject({ value: 138, min: 45, max: 230 });
    expect(series[0]).toMatchObject({ value: null, min: null, max: null });
  });
});
