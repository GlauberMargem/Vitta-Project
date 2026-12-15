"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  formatPeriodRange,
  glucoseAlertLabel,
  type ReportPeriod,
} from "@/lib/patient/glucose";
import { groupHistoryByDay, type HistoryItem } from "@/lib/patient/history";
import {
  formatDayLabel,
  formatPercent,
  formatTime,
} from "@/lib/patient/format";

const PRIMARY_RGB: [number, number, number] = [105, 147, 197];
const PRIMARY_TINT_RGB: [number, number, number] = [224, 234, 245];
const ALERT_TINT_RGB: [number, number, number] = [255, 231, 225];
const FOREGROUND_RGB: [number, number, number] = [45, 45, 45];
const MUTED_RGB: [number, number, number] = [120, 120, 120];

// Mesmos períodos do gráfico (janelas móveis até hoje). `file` vai no nome
// do arquivo baixado.
const PERIOD_OPTIONS: { value: ReportPeriod; label: string; file: string }[] = [
  { value: "daily", label: "Hoje", file: "hoje" },
  { value: "weekly", label: "7 dias", file: "7-dias" },
  { value: "monthly", label: "30 dias", file: "30-dias" },
  { value: "quarterly", label: "3 meses", file: "3-meses" },
];

export function RelatorioPdfButton({
  patientName,
  hba1c,
  histories,
}: {
  patientName: string;
  hba1c: number | null;
  histories: Record<ReportPeriod, HistoryItem[]>;
}) {
  const [period, setPeriod] = useState<ReportPeriod>("weekly");
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  // Datas calculadas só no navegador (fuso do usuário), pra não divergir
  // do HTML gerado no servidor.
  const [rangeText, setRangeText] = useState("");
  useEffect(() => {
    setRangeText(formatPeriodRange(period));
  }, [period]);

  async function handleDownload() {
    setIsGenerating(true);
    setStatus(null);
    try {
      const [{ jsPDF }, { autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginX = 14;
      const option = PERIOD_OPTIONS.find((item) => item.value === period)!;
      const periodLabel = `${option.label} (${formatPeriodRange(period)})`;

      doc.setFillColor(...PRIMARY_RGB);
      doc.rect(0, 0, pageWidth, 28, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("Vitta", marginX, 14);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("Relatório glicêmico", marginX, 21);

      const rightColX = pageWidth / 2 + 10;
      let infoY = 38;
      doc.setTextColor(...FOREGROUND_RGB);
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text("Paciente", marginX, infoY);
      doc.text("Período", rightColX, infoY);
      doc.setFont("helvetica", "normal");
      doc.text(patientName, marginX, infoY + 5);
      doc.text(periodLabel, rightColX, infoY + 5);

      infoY += 14;
      doc.setFont("helvetica", "bold");
      doc.text("Gerado em", marginX, infoY);
      doc.setFont("helvetica", "normal");
      doc.text(new Date().toLocaleString("pt-BR"), marginX, infoY + 5);

      if (hba1c !== null) {
        doc.setFont("helvetica", "bold");
        doc.text("HbA1c estimada (90 dias)", rightColX, infoY);
        doc.setFont("helvetica", "normal");
        doc.text(formatPercent(hba1c), rightColX, infoY + 5);
      }

      doc.setDrawColor(230, 230, 230);
      doc.line(marginX, infoY + 11, pageWidth - marginX, infoY + 11);

      let cursorY = infoY + 20;
      const dayGroups = groupHistoryByDay(histories[period]);

      if (dayGroups.length === 0) {
        doc.setFontSize(10);
        doc.setTextColor(...MUTED_RGB);
        doc.text("Nenhum registro no período.", marginX, cursorY);
      }

      for (const group of dayGroups) {
        if (cursorY + 30 > pageHeight - 16) {
          doc.addPage();
          cursorY = 20;
        }

        doc.setFillColor(...PRIMARY_TINT_RGB);
        doc.rect(marginX, cursorY, pageWidth - marginX * 2, 8, "F");
        doc.setTextColor(...FOREGROUND_RGB);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text(formatDayLabel(group.date), marginX + 2, cursorY + 5.5);

        const rows = group.items.map((item) => [
          formatTime(item.date),
          item.kind === "glucose" ? "Glicose" : "Refeição",
          `${item.label}, ${item.detail}`,
          item.alert ? glucoseAlertLabel(item.alert) : "",
        ]);

        autoTable(doc, {
          startY: cursorY + 10,
          margin: { left: marginX, right: marginX, top: 16 },
          head: [["Hora", "Tipo", "Detalhe", "Alerta"]],
          body: rows,
          styles: { fontSize: 9 },
          headStyles: { fillColor: PRIMARY_RGB, textColor: 255 },
          didParseCell: (data) => {
            if (data.section === "body" && data.row.cells[3]?.raw) {
              data.cell.styles.fillColor = ALERT_TINT_RGB;
            }
          },
        });

        cursorY =
          (doc as unknown as { lastAutoTable: { finalY: number } })
            .lastAutoTable.finalY + 10;
      }

      const today = new Date();
      const stamp = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-");
      const fileName = `relatorio-vitta-${option.file}-${stamp}.pdf`;
      doc.save(fileName);
      setStatus(`Relatório baixado: ${fileName}`);
    } catch {
      setStatus("Não foi possível gerar o relatório. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <section className="rounded-lg bg-card p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Relatório em PDF
        </h2>
        <div className="flex gap-1">
          {PERIOD_OPTIONS.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant="outline"
              className={cn(
                "h-7 rounded-lg px-3 text-xs",
                option.value === period
                  ? "bg-primary text-primary-foreground hover:bg-primary"
                  : undefined
              )}
              aria-pressed={option.value === period}
              onClick={() => {
                setPeriod(option.value);
                setStatus(null);
              }}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>
      <Button
        type="button"
        onClick={handleDownload}
        disabled={isGenerating}
        className="w-full rounded-lg"
      >
        {isGenerating ? "Gerando..." : "Baixar relatório"}
      </Button>
      <p className="mt-2 text-xs text-muted-foreground">
        {rangeText ? `Período: ${rangeText}` : "\u00a0"}
      </p>
      <p role="status" aria-live="polite" className="mt-1 text-sm text-foreground">
        {status}
      </p>
    </section>
  );
}
