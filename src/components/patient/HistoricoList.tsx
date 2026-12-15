import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/patient/format";
import { glucoseAlertLabel } from "@/lib/patient/glucose";
import type { HistoryItem } from "@/lib/patient/history";
import { DeleteHistoryItemButtonLazy } from "./DeleteHistoryItemButtonLazy";

/** `editable` só pra visão do próprio paciente — o médico vê o mesmo
 * componente em modo somente leitura (sem botão de excluir), já que ele
 * nunca pode alterar dados de glicose/refeição do paciente. */
export function HistoricoList({
  history,
  editable = false,
  scroll = true,
}: {
  history: HistoryItem[];
  editable?: boolean;
  /** `false` no histórico completo, em que a própria página rola. */
  scroll?: boolean;
}) {
  if (history.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">Nenhum registro ainda.</p>
    );
  }

  return (
    <ul
      className={cn(
        "flex flex-col gap-3",
        scroll ? "max-h-80 overflow-y-auto pr-1" : undefined
      )}
    >
      {history.map((item) => (
        <li
          key={`${item.kind}-${item.id}`}
          className={cn(
            "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm",
            // Hipo em vermelho e hiper em laranja (antes, o mesmo rosa).
            item.alert === "HIPERGLICEMIA"
              ? "border-l-4 border-[#B26A00] bg-[#FFF4E0]"
              : item.alert
                ? "border-l-4 border-[#C62828] bg-[#FDECEA]"
                : undefined
          )}
        >
          <div>
            <p className="font-medium text-foreground">{item.label}</p>
            <p className="text-muted-foreground">{item.detail}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <div className="flex flex-col items-end gap-1">
              <time
                className="text-xs text-muted-foreground"
                dateTime={item.date.toISOString()}
              >
                {formatDateTime(item.date)}
              </time>
              {item.alert ? (
                <span
                  className={cn(
                    "text-xs font-semibold",
                    item.alert === "HIPERGLICEMIA"
                      ? "text-[#8A4B00]"
                      : "text-[#B71C1C]"
                  )}
                >
                  {glucoseAlertLabel(item.alert)}
                </span>
              ) : null}
            </div>
            {editable ? (
              <DeleteHistoryItemButtonLazy kind={item.kind} id={item.id} />
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
