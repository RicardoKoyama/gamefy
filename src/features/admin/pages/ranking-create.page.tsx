import { Card } from "@/components/ui/card";
import { RankingCreateForm } from "../components/RankingCreateForm";
import { useMutation } from "@tanstack/react-query";
import { createRanking } from "../api/admin-rankings.api";

export function AdminRankingCreatePage() {
  const m = useMutation({
    mutationFn: createRanking,
    onSuccess: () => (window.location.href = "/admin/rankings"),
  });

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <h1 className="text-2xl font-extrabold tracking-wide">Novo ranking</h1>
        <p className="mt-1 text-sm text-muted-foreground">Defina escopo, período, participantes e campanhas métricas.</p>
      </Card>
      <RankingCreateForm
        submitLabel="Criar ranking"
        onSubmitPayload={(payload) => m.mutate(payload)}
      />
    </div>
  );
}
