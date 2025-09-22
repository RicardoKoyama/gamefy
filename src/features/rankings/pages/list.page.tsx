import { useQuery } from "@tanstack/react-query";
import { fetchRankings } from "../api/rankings.api";
import { RankingCard } from "../components/RankingCard";

export function RankingsListPage() {
  const q = useQuery({ queryKey: ["rankings"], queryFn: fetchRankings });

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-4">
        <h1 className="text-2xl font-extrabold tracking-wide">
          <span className="bg-primary/15 px-2 py-1 rounded-md">RANKINGS</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Acompanhe a disputa em tempo real. Pódio dinâmico e colocações atualizadas.
        </p>
      </div>

      {q.isLoading ? (
        <div className="grid grid-cols-1 gap-6 2xl:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-[560px] animate-pulse rounded-xl border bg-muted/40" />
          ))}
        </div>
      ) : !q.data || q.data.rankings.length === 0 ? (
        <div className="rounded-xl border bg-card p-10 text-center">
          <div className="text-lg font-semibold">Nenhum ranking ativo no momento</div>
          <p className="text-sm text-muted-foreground">Volte mais tarde ou confira as campanhas.</p>
        </div>
      ) : (
        // **sempre 1 por linha**; vira 2 colunas só em telas 2XL
        <div className="grid grid-cols-1 gap-6 2xl:grid-cols-2">
          {q.data.rankings.map((r) => (
            <RankingCard key={r.ranking} item={r} />
          ))}
        </div>
      )}
    </div>
  );
}
