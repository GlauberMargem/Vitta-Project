"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function MealLinkPrompt({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Que tal registrar sua refeição?</DialogTitle>
          <DialogDescription>
            Você comeu alguma coisa nas últimas 2 horas? Vamos registrar isso
            também!
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="rounded-lg"
            onClick={() => onOpenChange(false)}
          >
            Agora não
          </Button>
          <Button type="button" className="rounded-lg" onClick={onConfirm}>
            Sim, registrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
