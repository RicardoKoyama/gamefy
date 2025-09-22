import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchCampaignById, updateCampaign } from "../api/admin-campaigns.api";
import { CampaignCreateForm } from "../components/CampaignCreateForm";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function AdminCampaignEditPage() {
  const { id = "" } = useParams();
  const q = useQuery({
    queryKey: ["admin-campaign", id],
    queryFn: () => fetchCampaignById(id),
    enabled: !!id,
  });

  const m = useMutation({
    mutationFn: (payload: any) => updateCampaign(id, { ...payload, id }),
    onSuccess: () => (window.location.href = "/admin/campanhas"),
  });

  if (q.isLoading || !q.data) {
    return (
      <div className="space-y-4">
        <div className="h-20 animate-pulse rounded-xl border bg-muted/30" />
        <div className="h-[520px] animate-pulse rounded-xl border bg-muted/30" />
      </div>
    );
  }
  if (!q.data) return <div className="rounded-xl border bg-card p-6">Campanha não encontrada.</div>;

  const initial = {
    name: q.data.name,
    description: q.data.description,
    imageUrl: q.data.imageUrl || "",
    type: q.data.type,
    startDate: q.data.startDate,
    endDate: q.data.endDate,
    recurrent: q.data.recurrent,
    autoApprover: q.data.autoApprover,
    groupsPermission: q.data.groupsPermission,
    usersPermission: q.data.usersPermission,
    showTotal: q.data.showTotal,
    showButton: q.data.showButton,
    usersGoals: q.data.usersGoals,
    groupsGoals: q.data.groupsGoals,
    usersParticipants: q.data.usersParticipants ?? [],
    groupsParticipants: q.data.groupsParticipants ?? [],
  };

  return (
    <div className="space-y-4">
      <Card className="flex items-center justify-between p-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-wide">Editar campanha</h1>
          <p className="mt-1 text-sm text-muted-foreground">ID: {id}</p>
        </div>
        <Button variant="secondary" onClick={() => (window.location.href = "/admin/campanhas")}>
          Voltar
        </Button>
      </Card>

      <CampaignCreateForm
        initialData={initial}
        onSubmitPayload={(payload) => m.mutate(payload)}
        submitLabel="Salvar alterações"
      />
    </div>
  );
}
