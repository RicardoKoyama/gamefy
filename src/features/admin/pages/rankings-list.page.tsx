import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchRankings, deleteRanking } from "../api/admin-rankings.api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Pencil, Trash2, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

function statusOf(r: { startDate: string; endDate: string }) {
  const now = new Date();
  const s = new Date(r.startDate);
  const e = new Date(r.endDate);
  if (now < s) return "upcoming";
  if (now > e) return "finished";
  return "active";
}
function StatusBadge({ r }: { r: { startDate: string; endDate: string } }) {
  const st = statusOf(r);
  if (st === "active") return <Badge className="bg-emerald-500 text-emerald-950 hover:bg-emerald-500">Ativo</Badge>;
  if (st === "finished") return <Badge className="bg-zinc-700 text-zinc-50 hover:bg-zinc-700">Finalizado</Badge>;
  return <Badge variant="secondary">Agendado</Badge>;
}

function Skeleton() {
  return <div className="grid gap-3 md:grid-cols-2">{Array.from({length:4}).map((_,i)=><div key={i} className="h-36 animate-pulse rounded-xl border bg-muted/30"/>)}</div>;
}

export function AdminRankingsListPage() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-rankings"], queryFn: fetchRankings });

  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState<any>(null);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    const arr = q.data || [];
    if (!s) return arr;
    return arr.filter(r => [r.name, r.description].some(v => String(v).toLowerCase().includes(s)));
  }, [q.data, search]);

  const del = useMutation({
    mutationFn: (id: string) => deleteRanking(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["admin-rankings"] });
      const prev = qc.getQueryData<any[]>(["admin-rankings"]);
      qc.setQueryData<any[]>(["admin-rankings"], (old) => (old || []).filter(r => r.id !== id));
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(["admin-rankings"], ctx.prev); },
    onSettled: () => qc.invalidateQueries({ queryKey: ["admin-rankings"] }),
  });

  if (q.isLoading || !q.data) return <Skeleton />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-wide">Rankings</h1>
          <p className="text-sm text-muted-foreground">Gerencie os rankings da plataforma.</p>
        </div>
        <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center">
          <div className="relative md:w-80">
            <Input placeholder="Buscar por nome ou descrição…" value={search} onChange={(e)=>setSearch(e.target.value)} className="pl-9" />
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
          <Button onClick={() => (window.location.href = "/admin/rankings/novo")}>+ Novo Ranking</Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted-foreground">Nenhum ranking encontrado para “{search}”.</Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((r) => (
            <Card key={r.id} className="overflow-hidden border">
              <div className="grid grid-cols-3 gap-3 p-3 md:grid-cols-5">
                <div className="col-span-2 md:col-span-3 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-base font-semibold">{r.name}</div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {new Date(r.startDate).toLocaleDateString("pt-BR")} — {new Date(r.endDate).toLocaleDateString("pt-BR")}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        Escopo: {r.mode === "users" ? "Usuários" : "Grupos"} • Tipo: {r.kind === "financeira" ? "Financeiro" : "Quantitativo"}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-span-3 md:col-span-2 flex items-center gap-2 md:justify-end">
                  <div className="mr-auto md:mr-0"><StatusBadge r={r} /></div>
                  <Button variant="secondary" size="sm" onClick={() => (window.location.href = `/admin/rankings/${r.id}`)}>
                    <Pencil className="mr-1 h-4 w-4" /> Editar
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setToDelete(r)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <Separator />
              <div className="p-2 text-xs text-muted-foreground">ID: {r.id}</div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!toDelete} onOpenChange={(open)=>!open && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir ranking</DialogTitle>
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
