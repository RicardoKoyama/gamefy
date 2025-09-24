import { useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserForm } from "../components/UserForm";
import { useMutation, useQuery } from "@tanstack/react-query";
import { fetchUserById, updateUser } from "../api/admin-users.api";

export function AdminUserEditPage() {
  const { id = "" } = useParams();
  const q = useQuery({ queryKey: ["admin-user", id], queryFn: () => fetchUserById(id), enabled: !!id });
  const m = useMutation({ mutationFn: (payload: any) => updateUser(id, payload), onSuccess: ()=> (window.location.href = "/admin/usuarios") });

  if (q.isLoading || !q.data) {
    return (
      <div className="space-y-4">
        <div className="h-20 animate-pulse rounded-xl border bg-muted/30" />
        <div className="h-[420px] animate-pulse rounded-xl border bg-muted/30" />
      </div>
    );
  }
  if (!q.data) return <div className="rounded-xl border bg-card p-6">Usuário não encontrado.</div>;

  const initial = {
    name: q.data.name,
    email: q.data.email,
    nickName: q.data.nickName,
    active: q.data.active,
    createdBy: q.data.createdBy,
    phone: q.data.phone,
    cpf: q.data.cpf,
  };
  return (
    <div className="space-y-4">
      <Card className="flex items-center justify-between p-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-wide">Editar usuário</h1>
          <p className="mt-1 text-sm text-muted-foreground">ID: {id}</p>
        </div>
        <Button variant="secondary" onClick={() => (window.location.href = "/admin/usuarios")}>
          Voltar
        </Button>
      </Card>

      <UserForm
        initialData={initial}
        submitLabel="Salvar alterações"
        mode="edit"
        onSubmitPayload={(payload) => m.mutate(payload as any)}
      />
    </div>
  );
}
