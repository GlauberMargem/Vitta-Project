"use client";

import {
  Area,
  ComposedChart,
  CartesianGrid,
  Line,
  ReferenceArea,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { GlucoseThresholds, GlucosePoint } from "@/lib/patient/glucose";

const chartConfig = {
  value: {
    label: "Glicemia (mg/dL)",
    color: "var(--chart-1)",
  },
  // Roxo (e não vermelho): o vermelho fica só para a linha do limite de
  // hipoglicemia, que é um limite e não uma medição (rodada 3).
  min: { label: "Menor valor", color: "#6A1B9A" },
  max: { label: "Maior valor", color: "#E65100" },
} satisfies ChartConfig;

const Y_AXIS_MIN = 40;
const Y_STEP = 40;

/** Marcas do eixo Y em múltiplos de 40 (antes saíam 40, 85, 130, 175...). */
function yTicks(data: GlucosePoint[], upperLimit: number) {
  const values = data.flatMap((point) =>
    [point.value, point.min, point.max].filter(
      (value): value is number => typeof value === "number"
    )
  );
  const low = Math.min(Y_AXIS_MIN, ...values);
  const high = Math.max(upperLimit + 20, ...values.map((value) => value + 10));
  const start = Math.floor(low / Y_STEP) * Y_STEP;
  const end = Math.ceil(high / Y_STEP) * Y_STEP;
  const ticks: number[] = [];
  for (let tick = start; tick <= end; tick += Y_STEP) ticks.push(tick);
  return ticks;
}

export function GlicemiaChart({
  data,
  thresholds,
}: {
  data: GlucosePoint[];
  thresholds: GlucoseThresholds;
}) {
  // Sprint 5 (N1): períodos agregados trazem min/max — sem isso a média
  // diária/semanal escondia hipoglicemias (ex.: 45 e 230 viram 138).
  const hasRange = data.some((point) => point.min != null);
  const ticks = yTicks(data, thresholds.hyperPostprandial);
  return (
    <div className="flex flex-col gap-1">
      <ChartContainer config={chartConfig} className="aspect-auto h-48 w-full">
        <ComposedChart
          data={data}
          margin={{ left: 0, right: 20, top: 8, bottom: 0 }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            interval={data.length <= 8 ? 0 : "preserveStartEnd"}
            fontSize={11}
          />
          <YAxis
            domain={[ticks[0], ticks[ticks.length - 1]]}
            ticks={ticks}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={40}
          />
          {/* Faixas de referência com os limites configuráveis do RF05.
            Rodada 3: a faixa verde ia até o limite pós-prandial (180) e
            escondia hiperglicemias em jejum (acima de 130). Agora o verde
            vai até o limite de jejum e a faixa amarela, até o pós-prandial. */}
          <ReferenceArea
            y1={thresholds.hypo}
            y2={thresholds.hyperFasting}
            fill="#4CAF50"
            fillOpacity={0.12}
            stroke="none"
          />
          <ReferenceArea
            y1={thresholds.hyperFasting}
            y2={thresholds.hyperPostprandial}
            fill="#F9A825"
            fillOpacity={0.12}
            stroke="none"
          />
          <ChartTooltip content={<ChartTooltipContent hideLabel={false} />} />
          <Area
            dataKey="value"
            type="monotone"
            fill="var(--color-value)"
            fillOpacity={0.25}
            stroke="var(--color-value)"
            connectNulls={false}
            dot={{ r: 3, fillOpacity: 1 }}
          />
          <ReferenceLine
            y={thresholds.hypo}
            stroke="#C62828"
            strokeWidth={1.5}
            ifOverflow="extendDomain"
          />
          {hasRange ? (
            <>
              <Line
                dataKey="min"
                type="monotone"
                stroke="var(--color-min)"
                strokeDasharray="5 3"
                dot={{ r: 2.5, strokeDasharray: "0" }}
                connectNulls={false}
              />
              <Line
                dataKey="max"
                type="monotone"
                stroke="var(--color-max)"
                strokeDasharray="5 3"
                dot={{ r: 2.5, strokeDasharray: "0" }}
                connectNulls={false}
              />
            </>
          ) : null}
        </ComposedChart>
      </ChartContainer>
      <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
        {hasRange ? (
          <>
            <LegendItem swatch={<Swatch line color="var(--chart-1)" />}>
              Média de cada {data.length > 30 ? "semana" : "dia"}
            </LegendItem>
            <LegendItem swatch={<Swatch line dashed color="#6A1B9A" />}>
              Menor valor
            </LegendItem>
            <LegendItem swatch={<Swatch line dashed color="#E65100" />}>
              Maior valor
            </LegendItem>
          </>
        ) : (
          <LegendItem swatch={<Swatch line color="var(--chart-1)" />}>
            Cada medição do dia
          </LegendItem>
        )}
        <LegendItem swatch={<Swatch line color="#C62828" />}>
          Limite de hipoglicemia ({thresholds.hypo} mg/dL)
        </LegendItem>
        <LegendItem swatch={<Swatch color="rgba(76, 175, 80, 0.35)" />}>
          Meta em jejum: {thresholds.hypo} a {thresholds.hyperFasting} mg/dL
        </LegendItem>
        <LegendItem swatch={<Swatch color="rgba(249, 168, 37, 0.35)" />}>
          Aceitável só depois de comer: abaixo de {thresholds.hyperPostprandial} mg/dL
        </LegendItem>
      </ul>
    </div>
  );
}

function LegendItem({
  swatch,
  children,
}: {
  swatch: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-2">
      {swatch}
      <span>{children}</span>
    </li>
  );
}

function Swatch({
  color,
  line = false,
  dashed = false,
}: {
  color: string;
  line?: boolean;
  dashed?: boolean;
}) {
  return line ? (
    <span
      aria-hidden
      className="inline-block w-5 shrink-0 border-t-2"
      style={{ borderColor: color, borderStyle: dashed ? "dashed" : "solid" }}
    />
  ) : (
    <span
      aria-hidden
      className="inline-block size-3 shrink-0 rounded-sm"
      style={{ backgroundColor: color }}
    />
  );
}
