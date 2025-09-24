import { Card } from "@/components/ui/card";
import { GroupForm } from "../components/GroupForm";
import { useMutation } from "@tanstack/react-query";
import { createGroup } from "../api/admin-groups.api";

export function AdminGroupCreatePage() {
  const m = useMutation({
    mutationFn: createGroup,
    onSuccess: () => (window.location.href = "/admin/grupos"),
  });

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <h1 className="text-2xl font-extrabold tracking-wide">Novo grupo</h1>
        <p className="mt-1 text-sm text-muted-foreground">Defina o nome, a descrição e adicione os usuários.</p>
      </Card>

      <GroupForm
        submitLabel="Criar grupo"
        onSubmitPayload={(payload) => m.mutate(payload)}
      />
    </div>
  );
}
