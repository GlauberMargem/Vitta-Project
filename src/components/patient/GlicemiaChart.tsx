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
  min: { label: "Menor valor", color: "#C62828" },
  max: { label: "Maior valor", color: "#E65100" },
} satisfies ChartConfig;

const Y_AXIS_MIN = 40;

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
  return (
    <div className="flex flex-col gap-1">
      <ChartContainer config={chartConfig} className="aspect-auto h-48 w-full">
        <ComposedChart
          data={data}
          margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
          />
          <YAxis
            domain={[
              (dataMin: number) => Math.min(Y_AXIS_MIN, dataMin - 5),
              (dataMax: number) =>
                Math.max(thresholds.hyperPostprandial + 20, dataMax + 20),
            ]}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={40}
          />
          {/* Faixa-alvo de referência (hipo até hiperglicemia pós-prandial) —
            mesmos limites configuráveis do RF05, não um valor fixo. */}
          <ReferenceArea
            y1={thresholds.hypo}
            y2={thresholds.hyperPostprandial}
            fill="#4CAF50"
            fillOpacity={0.08}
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
            strokeDasharray="4 4"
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
      <p className="text-xs text-muted-foreground">
        {hasRange
          ? "Linha cheia: média. Tracejadas: menor (vermelho) e maior (laranja) valor do período. "
          : ""}
        Linha vermelha horizontal: limite de hipoglicemia ({thresholds.hypo}{" "}
        mg/dL).
      </p>
    </div>
  );
}
