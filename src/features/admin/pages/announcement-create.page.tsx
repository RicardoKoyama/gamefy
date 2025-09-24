import { Card } from "@/components/ui/card";
import { AnnouncementForm } from "../components/AnnouncementForm";
import { useMutation } from "@tanstack/react-query";
import { createAnnouncement } from "../api/admin-announcements.api";

export function AdminAnnouncementCreatePage() {
  const m = useMutation({
    mutationFn: createAnnouncement,
    onSuccess: () => (window.location.href = "/admin/comunicados"),
  });

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <h1 className="text-2xl font-extrabold tracking-wide">Novo comunicado</h1>
        <p className="mt-1 text-sm text-muted-foreground">Publique atualizações e avisos para os usuários.</p>
      </Card>

      <AnnouncementForm
        submitLabel="Publicar comunicado"
        onSubmitPayload={(payload) => m.mutate(payload)}
      />
    </div>
  );
}
