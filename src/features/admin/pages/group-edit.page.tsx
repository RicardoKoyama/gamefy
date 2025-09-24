import { useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GroupForm } from "../components/GroupForm";
import { useMutation, useQuery } from "@tanstack/react-query";
import { fetchGroupById, updateGroup } from "../api/admin-groups.api";

export function AdminGroupEditPage() {
  const { id = "" } = useParams();
  const q = useQuery({ queryKey: ["admin-group", id], queryFn: () => fetchGroupById(id), enabled: !!id });
  const m = useMutation({ mutationFn: (payload: any) => updateGroup(id, payload), onSuccess: ()=> (window.location.href = "/admin/grupos") });

  if (q.isLoading || !q.data) {
    return (
      <div className="space-y-4">
        <div className="h-20 animate-pulse rounded-xl border bg-muted/30" />
        <div className="h-[420px] animate-pulse rounded-xl border bg-muted/30" />
      </div>
    );
  }
  if (!q.data) return <div className="rounded-xl border bg-card p-6">Grupo não encontrado.</div>;

  const initial = {
    user: q.data.user,
    name: q.data.name,
    description: q.data.description,
    users: q.data.users,
  };

  return (
    <div className="space-y-4">
      <Card className="flex items-center justify-between p-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-wide">Editar grupo</h1>
          <p className="mt-1 text-sm text-muted-foreground">ID: {id}</p>
        </div>
        <Button variant="secondary" onClick={() => (window.location.href = "/admin/grupos")}>
          Voltar
        </Button>
      </Card>

      <GroupForm
        initialData={initial}
        submitLabel="Salvar alterações"
        onSubmitPayload={(payload) => m.mutate(payload)}
      />
    </div>
  );
}
