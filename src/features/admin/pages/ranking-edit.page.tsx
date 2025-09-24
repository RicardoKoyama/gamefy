import { useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { useMutation, useQuery } from "@tanstack/react-query";
import { fetchRankingById, updateRanking } from "../api/admin-rankings.api";
import { RankingCreateForm } from "../components/RankingCreateForm";
import { Button } from "@/components/ui/button";

export function AdminRankingEditPage() {
  const { id = "" } = useParams();
  const q = useQuery({ queryKey: ["admin-ranking", id], queryFn: () => fetchRankingById(id), enabled: !!id });
  const m = useMutation({ mutationFn: (payload: any) => updateRanking(id, payload), onSuccess: ()=> (window.location.href = "/admin/rankings") });

  if (q.isLoading || !q.data) {
    return (
      <div className="space-y-4">
        <div className="h-20 animate-pulse rounded-xl border bg-muted/30" />
        <div className="h-[520px] animate-pulse rounded-xl border bg-muted/30" />
      </div>
    );
  }
  if (!q.data) return <div className="rounded-xl border bg-card p-6">Ranking não encontrado.</div>;

  const initial = {
    name: q.data.name,
    description: q.data.description,
    startDate: q.data.startDate,
    endDate: q.data.endDate,
    mode: q.data.mode,
    participants: q.data.participants,
    campaigns: q.data.campaigns,
    kind: q.data.kind,
  };

  return (
    <div className="space-y-4">
      <Card className="flex items-center justify-between p-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-wide">Editar ranking</h1>
          <p className="mt-1 text-sm text-muted-foreground">ID: {id}</p>
        </div>
        <Button variant="secondary" onClick={() => (window.location.href = "/admin/rankings")}>
          Voltar
        </Button>
      </Card>

      <RankingCreateForm
        initialData={initial}
        submitLabel="Salvar alterações"
        onSubmitPayload={(payload) => m.mutate(payload)}
      />
    </div>
  );
}
