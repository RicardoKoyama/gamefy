import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchGroups, deleteGroup, type GroupPayload } from "../api/admin-groups.api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Search, Users as UsersIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

function Skeleton() {
  return <div className="grid gap-3 md:grid-cols-2">{Array.from({length:4}).map((_,i)=><div key={i} className="h-36 animate-pulse rounded-xl border bg-muted/30"/>)}</div>;
}

export function AdminGroupsListPage() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-groups"], queryFn: fetchGroups });

  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState<GroupPayload | null>(null);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    const arr = q.data || [];
    if (!s) return arr;
    return arr.filter(g => [g.name, g.description].some(v => String(v).toLowerCase().includes(s)));
  }, [q.data, search]);

  const del = useMutation({
    mutationFn: (id: string) => deleteGroup(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["admin-groups"] });
      const prev = qc.getQueryData<GroupPayload[]>(["admin-groups"]);
      qc.setQueryData<GroupPayload[]>(["admin-groups"], (old) => (old || []).filter(g => g.id !== id));
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(["admin-groups"], ctx.prev); },
    onSettled: () => qc.invalidateQueries({ queryKey: ["admin-groups"] }),
  });

  if (q.isLoading || !q.data) return <Skeleton />;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-wide">Grupos</h1>
          <p className="text-sm text-muted-foreground">Crie, edite e exclua grupos de usuários.</p>
        </div>
        <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center">
          <div className="relative md:w-80">
            <Input placeholder="Buscar por nome ou descrição…" value={search} onChange={(e)=>setSearch(e.target.value)} className="pl-9" />
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
          <Button onClick={() => (window.location.href = "/admin/grupos/novo")}>+ Novo Grupo</Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted-foreground">Nenhum grupo encontrado para “{search}”.</Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((g) => (
            <Card key={g.id} className="overflow-hidden border">
              <div className="grid grid-cols-3 gap-3 p-3 md:grid-cols-5">
                <div className="col-span-2 md:col-span-3 min-w-0">
                  <div className="truncate text-base font-semibold">{g.name}</div>
                  <div className="mt-1 line-clamp-2 text-sm text-muted-foreground">{g.description}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {g.createdAt ? new Date(g.createdAt).toLocaleString("pt-BR") : "—"}
                  </div>
                </div>
                <div className="col-span-3 md:col-span-2 flex items-center gap-2 md:justify-end">
                  <Badge variant="secondary" className="gap-1">
                    <UsersIcon className="h-3.5 w-3.5" /> {g.users.length}
                  </Badge>
                  <Button variant="secondary" size="sm" onClick={() => (window.location.href = `/admin/grupos/${g.id}`)}>
                    <Pencil className="mr-1 h-4 w-4" /> Editar
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setToDelete(g)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {/* opcional: lista compacta de membros */}
              {g.users.length > 0 && (
                <>
                  <Separator />
                  <div className="p-2 text-xs text-muted-foreground truncate">
                    Membros: {g.users.join(", ")}
                  </div>
                </>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Dialog excluir */}
      <Dialog open={!!toDelete} onOpenChange={(open)=>!open && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir grupo</DialogTitle>
            <DialogDescription>
              Deseja realmente excluir <span className="font-medium text-foreground">{toDelete?.name}</span>? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={()=>setToDelete(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={()=>{
              if (toDelete) del.mutate(toDelete.id);
              setToDelete(null);
            }}>Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
