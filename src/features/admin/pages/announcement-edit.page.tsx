import { useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AnnouncementForm } from "../components/AnnouncementForm";
import { useMutation, useQuery } from "@tanstack/react-query";
import { fetchAnnouncementById, updateAnnouncement } from "../api/admin-announcements.api";

export function AdminAnnouncementEditPage() {
  const { id = "" } = useParams();
  const q = useQuery({ queryKey: ["admin-announcement", id], queryFn: () => fetchAnnouncementById(id), enabled: !!id });
  const m = useMutation({ mutationFn: (payload: any) => updateAnnouncement(id, payload), onSuccess: ()=> (window.location.href = "/admin/comunicados") });

  if (q.isLoading || !q.data) {
    return (
      <div className="space-y-4">
        <div className="h-20 animate-pulse rounded-xl border bg-muted/30" />
        <div className="h-[520px] animate-pulse rounded-xl border bg-muted/30" />
      </div>
    );
  }
  if (!q.data) return <div className="rounded-xl border bg-card p-6">Comunicado não encontrado.</div>;

  const initial = {
    user: q.data.user,
    title: q.data.title,
    content: q.data.content,
    images: q.data.images,
  };

  return (
    <div className="space-y-4">
      <Card className="flex items-center justify-between p-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-wide">Editar comunicado</h1>
          <p className="mt-1 text-sm text-muted-foreground">ID: {id}</p>
        </div>
        <Button variant="secondary" onClick={() => (window.location.href = "/admin/comunicados")}>
          Voltar
        </Button>
      </Card>

      <AnnouncementForm
        initialData={initial}
        submitLabel="Salvar alterações"
        onSubmitPayload={(payload) => m.mutate(payload)}
      />
    </div>
  );
}
