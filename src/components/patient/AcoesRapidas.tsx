"use client";

import { useState } from "react";
import { Plus, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeferredModule } from "@/lib/ui/use-after-load";

type RecentMeal = { id: string; name: string | null; eatenAt: Date };
type RecentGlucoseRecord = { id: string; valueMgdl: number; measuredAt: Date };

// G6 (LCP): os botões aparecem no primeiro desenho com o mesmo visual dos
// gatilhos reais; os diálogos (Radix Dialog/Select, formulários) só são
// baixados depois do carregamento da página ou no primeiro clique.
function GlicoseButton({ onClick }: { onClick?: () => void }) {
  return (
    <Button
      type="button"
      size="lg"
      className="h-12 rounded-lg px-4"
      onClick={onClick}
    >
      <Plus aria-hidden />
      Nova glicose
    </Button>
  );
}

function RefeicaoButton({ onClick }: { onClick?: () => void }) {
  return (
    <Button
      type="button"
      size="lg"
      variant="secondary"
      className="h-12 rounded-lg px-4"
      onClick={onClick}
    >
      <Utensils aria-hidden />
      Nova refeição
    </Button>
  );
}

const loadDialogs = () =>
  Promise.all([
    import("@/components/patient/NovaGlicoseDialog"),
    import("@/components/patient/NovaRefeicaoDialog"),
    import("@/components/patient/MealLinkPrompt"),
  ]).then(([glicose, refeicao, prompt]) => ({
    NovaGlicoseDialog: glicose.NovaGlicoseDialog,
    NovaRefeicaoDialog: refeicao.NovaRefeicaoDialog,
    MealLinkPrompt: prompt.MealLinkPrompt,
  }));

export function AcoesRapidas({
  recentMeals,
  recentGlucoseRecords,
  mealNameSuggestions,
}: {
  recentMeals: RecentMeal[];
  recentGlucoseRecords: RecentGlucoseRecord[];
  mealNameSuggestions: string[];
}) {
  const [dialogs, load] = useDeferredModule(loadDialogs);
  const [glicoseOpenOnLoad, setGlicoseOpenOnLoad] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const [refeicaoOpen, setRefeicaoOpen] = useState(false);
  const [refeicaoPreselectId, setRefeicaoPreselectId] = useState<
    string | undefined
  >(undefined);
  const [suggestedRecordId, setSuggestedRecordId] = useState<string | null>(
    null
  );

  function handleSuggestMealLink(glucoseRecordId: string) {
    setSuggestedRecordId(glucoseRecordId);
    setPromptOpen(true);
  }

  function handleConfirmMealPrompt() {
    setPromptOpen(false);
    setRefeicaoPreselectId(suggestedRecordId ?? undefined);
    setRefeicaoOpen(true);
  }

  if (!dialogs) {
    return (
      <div className="flex gap-3">
        <GlicoseButton
          onClick={() => {
            setGlicoseOpenOnLoad(true);
            load();
          }}
        />
        <RefeicaoButton
          onClick={() => {
            setRefeicaoOpen(true);
            load();
          }}
        />
      </div>
    );
  }

  const { NovaGlicoseDialog, NovaRefeicaoDialog, MealLinkPrompt } = dialogs;
  return (
    <>
      <div className="flex gap-3">
        <NovaGlicoseDialog
          recentMeals={recentMeals}
          onSuggestMealLink={handleSuggestMealLink}
          defaultOpen={glicoseOpenOnLoad}
        />
        <NovaRefeicaoDialog
          open={refeicaoOpen}
          onOpenChange={setRefeicaoOpen}
          initialLinkedGlucoseRecordId={refeicaoPreselectId}
          recentGlucoseRecords={recentGlucoseRecords}
          mealNameSuggestions={mealNameSuggestions}
        />
      </div>

      <MealLinkPrompt
        open={promptOpen}
        onOpenChange={setPromptOpen}
        onConfirm={handleConfirmMealPrompt}
      />
    </>
  );
}
