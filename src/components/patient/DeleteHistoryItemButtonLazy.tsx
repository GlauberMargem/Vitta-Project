"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeferredModule } from "@/lib/ui/use-after-load";

function TrashButton({ onClick }: { onClick?: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Excluir registro"
      className="text-muted-foreground hover:text-destructive"
      onClick={onClick}
    >
      <Trash2 className="size-4" />
    </Button>
  );
}

const loadDelete = () =>
  import("./DeleteHistoryItemButton").then(
    (mod) => mod.DeleteHistoryItemButton
  );

/** G6 (LCP): o botão de excluir é desenhado na hora; o diálogo de
 * confirmação só é baixado depois do carregamento ou no primeiro clique. */
export function DeleteHistoryItemButtonLazy(props: {
  kind: "glucose" | "meal";
  id: string;
}) {
  const [DeleteHistoryItemButton, load] = useDeferredModule(loadDelete);
  const [openOnLoad, setOpenOnLoad] = useState(false);
  if (!DeleteHistoryItemButton) {
    return (
      <TrashButton
        onClick={() => {
          setOpenOnLoad(true);
          load();
        }}
      />
    );
  }
  return <DeleteHistoryItemButton {...props} defaultOpen={openOnLoad} />;
}
