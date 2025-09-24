import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchUsers, softDeleteUser, restoreUser, type UserPayload } from "../api/admin-users.api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Pencil, Trash2, Search, RotateCcw } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

function Skeleton() {
  return <div className="grid gap-3 md:grid-cols-2">{Array.from({length:6}).map((_,i)=><div key={i} className="h-36 animate-pulse rounded-xl border bg-muted/30"/>)}</div>;
}

export function AdminUsersListPage() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-users"], queryFn: fetchUsers });

  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState<UserPayload | null>(null);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    const arr = q.data || [];
    if (!s) return arr;
    return arr.filter(u => [u.name, u.email, u.nickName].some(v => String(v).toLowerCase().includes(s)));
  }, [q.data, search]);

  const softDel = useMutation({
    mutationFn: (id: string) => softDeleteUser(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["admin-users"] });
      const prev = qc.getQueryData<UserPayload[]>(["admin-users"]);
      qc.setQueryData<UserPayload[]>(["admin-users"], (old) =>
        (old || []).map(u => u.id === id ? { ...u, active: false, deletedAt: new Date().toISOString() } : u)
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(["admin-users"], ctx.prev); },
    onSettled: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  const restore = useMutation({
    mutationFn: (id: string) => restoreUser(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["admin-users"] });
      const prev = qc.getQueryData<UserPayload[]>(["admin-users"]);
      qc.setQueryData<UserPayload[]>(["admin-users"], (old) =>
        (old || []).map(u => u.id === id ? { ...u, active: true, deletedAt: null } : u)
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(["admin-users"], ctx.prev); },
    onSettled: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  if (q.isLoading || !q.data) return <Skeleton />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-wide">Usuários</h1>
          <p className="text-sm text-muted-foreground">Gerencie os usuários da plataforma.</p>
        </div>
        <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center">
          <div className="relative md:w-96">
            <Input placeholder="Buscar por nome, e-mail ou apelido…" value={search} onChange={(e)=>setSearch(e.target.value)} className="pl-9" />
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
          <Button onClick={() => (window.location.href = "/admin/usuarios/novo")}>+ Novo Usuário</Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted-foreground">Nenhum usuário encontrado.</Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((u) => (
            <Card key={u.id} className="overflow-hidden border">
              <div className="grid grid-cols-3 gap-3 p-3 md:grid-cols-5">
                <div className="col-span-2 md:col-span-3 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <div className="truncate text-base font-semibold">{u.name}</div>
                      <div className="text-sm text-muted-foreground truncate">{u.email}</div>
                      <div className="text-xs text-muted-foreground">Apelido: {u.nickName}</div>
                      <div className="mt-1 text-[11px] text-muted-foreground">
                        Criado em {new Date(u.createdAt).toLocaleString("pt-BR")} • Por {u.createdBy}
                        {u.deletedAt ? ` • Excluído em ${new Date(u.deletedAt).toLocaleString("pt-BR")}` : ""}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-span-3 md:col-span-2 flex items-center gap-2 md:justify-end">
                  <Badge className={u.active ? "bg-emerald-500 text-emerald-950 hover:bg-emerald-500" : "bg-zinc-700 text-white hover:bg-zinc-700"}>
                    {u.active ? "Ativo" : "Inativo"}
                  </Badge>
                  <Button variant="secondary" size="sm" onClick={() => (window.location.href = `/admin/usuarios/${u.id}`)}>
                    <Pencil className="mr-1 h-4 w-4" /> Editar
                  </Button>
                  {u.active ? (
                    <Button variant="ghost" size="sm" onClick={() => setToDelete(u)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => restore.mutate(u.id)}>
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
              <Separator />
              <div className="p-2 text-xs text-muted-foreground">ID: {u.id} • Atualizado em {new Date(u.updatedAt).toLocaleString("pt-BR")}</div>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog excluir (soft delete) */}
      <Dialog open={!!toDelete} onOpenChange={(open)=>!open && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir usuário</DialogTitle>
            <DialogDescription>
              Isso irá desativar <span className="font-medium text-foreground">{toDelete?.name}</span> (soft delete).
              Ele ficará inativo e poderá ser restaurado depois.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={()=>setToDelete(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={()=>{
              if (toDelete) softDel.mutate(toDelete.id);
              setToDelete(null);
            }}>Desativar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
