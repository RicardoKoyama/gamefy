import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Campaign, CampaignFilters, fetchCampaigns } from "../api/campaigns.api";
import { CampaignCard } from "../components/CampaignCard";
import { FiltersBar } from "../components/FiltersBar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Plus } from "lucide-react";
import { useAuth } from "@/lib/auth-store";

export function CampaignsListPage() {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState<CampaignFilters>({ status: "todas" });

  const q = useQuery({
    queryKey: ["campaigns", filters],
    queryFn: () => fetchCampaigns(filters),
  });

  const filtered = useMemo(() => {
    if (!q.data) return [];
    let list = q.data.campaigns.slice();

    // status
    if (filters.status === "ativas") list = list.filter((c) => c.daysLeft > 0);
    if (filters.status === "finalizadas") list = list.filter((c) => c.daysLeft <= 0);

    // type
    if (filters.type) list = list.filter((c) => c.type === filters.type);

    // search
    if (filters.search) {
      const s = filters.search.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(s));
    }

    // ordenação gamificada: ativas com menos dias primeiro, depois likes
    return list.sort((a, b) => {
      const aFinished = a.daysLeft <= 0 ? 1 : 0;
      const bFinished = b.daysLeft <= 0 ? 1 : 0;
      if (aFinished !== bFinished) return aFinished - bFinished; // ativas primeiro
      if (a.daysLeft !== b.daysLeft) return a.daysLeft - b.daysLeft; // urgentes
      return b.likes - a.likes; // populares
    });
  }, [q.data, filters]);

  function openCampaign(id: string) {
    // navegação futura para detalhes
    window.location.href = `/campanhas/${id}`;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-xl border bg-card p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold tracking-wide">
            <span className="bg-primary/15 px-2 py-1 rounded-md">CAMPANHAS</span>
          </h1>
          {isAdmin() && (
            <Button onClick={() => (window.location.href = "admin/campanhas/nova")}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar campanha
            </Button>
          )}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Explore campanhas ativas, recorrentes e finalizadas — interativas e prontas para jogar.
        </p>
      </div>

      {/* Filtros */}
      <FiltersBar onChange={setFilters} />

      {/* Grid */}
      {q.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl border bg-muted/40" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border bg-card p-10 text-center">
          <div className="text-lg font-semibold">Nada por aqui…</div>
          <p className="text-sm text-muted-foreground">
            Ajuste os filtros ou tente uma busca diferente.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c: Campaign) => (
            <CampaignCard key={c.campaign} item={c} onOpen={openCampaign} />
          ))}
        </div>
      )}

      <Separator className="opacity-0" />
    </div>
  );
}
