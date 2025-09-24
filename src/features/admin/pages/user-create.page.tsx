import { Card } from "@/components/ui/card";
import { UserForm } from "../components/UserForm";
import { useMutation } from "@tanstack/react-query";
import { createUser } from "../api/admin-users.api";

export function AdminUserCreatePage() {
  const m = useMutation({
    mutationFn: createUser,
    onSuccess: () => (window.location.href = "/admin/usuarios"),
  });

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <h1 className="text-2xl font-extrabold tracking-wide">Novo usuário</h1>
        <p className="mt-1 text-sm text-muted-foreground">Informe os dados do usuário. Senha é obrigatória na criação.</p>
      </Card>

      <UserForm
        submitLabel="Criar usuário"
        mode="create"
        onSubmitPayload={(payload) => m.mutate(payload as any)}
      />
    </div>
  );
}
