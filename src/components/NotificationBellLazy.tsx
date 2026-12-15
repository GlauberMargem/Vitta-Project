"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { useDeferredModule } from "@/lib/ui/use-after-load";
import type { TrendAlert } from "@/lib/patient/trend";
import type { RecentAlert } from "@/lib/patient/recent-alerts";

function BellButton({
  hasTrend,
  onClick,
}: {
  hasTrend: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label="Notificações"
      onClick={onClick}
      className="relative flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted"
    >
      <Bell className="size-5" />
      {hasTrend ? (
        <span
          aria-hidden
          className="absolute right-2 top-2 size-2 rounded-full bg-destructive"
        />
      ) : null}
    </button>
  );
}

const loadBell = () =>
  import("./NotificationBell").then((mod) => mod.NotificationBell);

/** G6 (LCP): o sino é desenhado na hora com o mesmo visual, e o diálogo de
 * notificações (Radix Dialog) só é baixado depois do carregamento da página
 * ou no primeiro clique. */
export function NotificationBellLazy(props: {
  motivationMessage: string;
  trend: TrendAlert;
  recentAlerts: RecentAlert[];
}) {
  const [NotificationBell, load] = useDeferredModule(loadBell);
  const [openOnLoad, setOpenOnLoad] = useState(false);

  if (!NotificationBell) {
    return (
      <BellButton
        hasTrend={Boolean(props.trend) || props.recentAlerts.length > 0}
        onClick={() => {
          setOpenOnLoad(true);
          load();
        }}
      />
    );
  }
  return <NotificationBell {...props} defaultOpen={openOnLoad} />;
}
