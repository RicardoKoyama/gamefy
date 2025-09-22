// src/features/admin/pages/campaigns-list.page.tsx
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCampaigns, deleteCampaign, type CampaignListItem } from "../api/admin-campaigns.api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

function Skeleton() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-36 animate-pulse rounded-xl border bg-muted/30" />
      ))}
    </div>
  );
}

function statusOf(c: CampaignListItem): "active" | "finished" | "upcoming" {
  const now = new Date();
  const s = new Date(c.startDate);
  const e = new Date(c.endDate);
  if (now < s) return "upcoming";
  if (now > e) return "finished";
  return "active";
}

function StatusBadge({ c }: { c: CampaignListItem }) {
  const st = statusOf(c);
  if (st === "active")
    return <Badge className="bg-emerald-500 text-emerald-950 hover:bg-emerald-500">Ativa</Badge>;
  if (st === "finished")
    return <Badge className="bg-zinc-700 text-zinc-50 hover:bg-zinc-700">Finalizada</Badge>;
  return <Badge variant="secondary">Agendada</Badge>;
}

export function AdminCampaignsListPage() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-campaigns"], queryFn: fetchCampaigns });

  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState<CampaignListItem | null>(null);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!q.data) return [];
    if (!s) return q.data;
    return q.data.filter((c) =>
      [c.name, c.type].some((v) => String(v).toLowerCase().includes(s))
    );
  }, [q.data, search]);

  const del = useMutation({
    mutationFn: (id: string) => deleteCampaign(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["admin-campaigns"] });
      const prev = qc.getQueryData<CampaignListItem[]>(["admin-campaigns"]);
      qc.setQueryData<CampaignListItem[]>(["admin-campaigns"], (old) =>
        (old || []).filter((c) => c.id !== id)
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["admin-campaigns"], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["admin-campaigns"] }),
  });

  if (q.isLoading || !q.data) return <Skeleton />;

  return (
    <div className="space-y-4">
      {/* Header + Ações */}
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-wide">Campanhas</h1>
          <p className="text-sm text-muted-foreground">Gerencie e edite campanhas existentes.</p>
        </div>
        <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center">
          <div className="relative md:w-80">
            <Input
              placeholder="Buscar por nome ou tipo…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
          <Button onClick={() => (window.location.href = "/admin/campanhas/nova")}>
            + Nova Campanha
          </Button>
        </div>
      </div>

      {/* Lista */}
      {filtered.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted-foreground">
          Nenhuma campanha encontrada para “{search}”.
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((c) => (
            <Card key={c.id} className="overflow-hidden border">
              <div className="grid grid-cols-3 gap-3 p-3 md:grid-cols-5">
                {/* Capa */}
                <div className="col-span-1">
                  <div className="aspect-[16/9] overflow-hidden rounded-md border bg-muted">
                    {c.imageUrl ? (
                      <img src={c.imageUrl} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                        Sem capa
                      </div>
                    )}
                  </div>
                </div>

                {/* Título / período (sem badge aqui!) */}
                <div className="col-span-2 md:col-span-3 min-w-0">
                  <div className="min-w-0">
                    <div className="truncate text-base font-semibold">{c.name}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground uppercase">{c.type}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {new Date(c.startDate).toLocaleDateString("pt-BR")} — {new Date(c.endDate).toLocaleDateString("pt-BR")}
                    </div>
                  </div>
                </div>

                {/* Ações + Badge (único lugar com StatusBadge) */}
                <div className="col-span-3 md:col-span-1 flex items-center gap-2 md:justify-end">
                  <div className="mr-auto md:mr-0">
                    <StatusBadge c={c} />
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => (window.location.href = `/admin/campanhas/${c.id}`)}
                  >
                    <Pencil className="mr-1 h-4 w-4" /> Editar
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setToDelete(c)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Separator />
              <div className="p-2 text-xs text-muted-foreground">ID: {c.id}</div>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog de confirmação de exclusão */}
      <Dialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir campanha</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir{" "}
              <span className="font-medium text-foreground">{toDelete?.name}</span>?
              Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setToDelete(null)}>Cancelar</Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (toDelete) del.mutate(toDelete.id);
                setToDelete(null);
              }}
            >
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
