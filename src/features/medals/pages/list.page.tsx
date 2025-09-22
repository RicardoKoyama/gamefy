import { useQuery } from "@tanstack/react-query";
import { fetchMedals } from "../api/medals.api";
import { MedalCard } from "../components/MedalCard";

export function MedalsListPage() {
  const q = useQuery({ queryKey: ["medals"], queryFn: fetchMedals });

  const total = q.data?.medalhas.length ?? 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-xl border bg-card p-4">
        <h1 className="text-2xl font-extrabold tracking-wide"><span className="bg-primary/15 px-2 py-1 rounded-md">MEDALHAS</span></h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Essas são as badges que você pode conquistar
        </p>
      </div>

      {/* Grid */}
      {q.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl border bg-muted/40" />
          ))}
        </div>
      ) : total === 0 ? (
        <div className="rounded-xl border bg-card p-10 text-center">
          <div className="text-lg font-semibold">Nenhuma medalha por enquanto</div>
          <p className="text-sm text-muted-foreground">Participe de campanhas e desafios para conquistar suas primeiras badges.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {q.data!.medalhas.map((m) => (
              <MedalCard key={m.badge} item={m} />
            ))}
          </div>

          <div className="rounded-xl border bg-card p-3 text-sm text-muted-foreground">
            Exibindo <strong>{total}</strong> de <strong>{total}</strong> resultados
          </div>
        </>
      )}
    </div>
  );
}
