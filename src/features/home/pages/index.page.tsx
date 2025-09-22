import { useQuery } from "@tanstack/react-query";
import { fetchRanking, fetchSpecialLogs } from "../api/home.api";
import { LogCard } from "../components/LogCard";
import { Separator } from "@/components/ui/separator";
import { RightRankingPanel } from "@/features/home/components/RightRankingPanel";

export function HomeIndexPage() {
  const logsQ = useQuery({ queryKey: ["special-logs"], queryFn: fetchSpecialLogs });
  const rankingQ = useQuery({ queryKey: ["ranking"], queryFn: fetchRanking });

  return (
    // grid interna do conteúdo: 2 colunas (Logs | Right) já no SM; proporções mudam no LG
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
      {/* Logs */}
      <section className="sm:col-span-12 lg:col-span-8 min-w-0">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Feed</h3>
          </div>
          <Separator className="my-4" />
          <div className="space-y-4">
            {logsQ.data
              ? logsQ.data.logs.map((l) => (
                  <LogCard key={l.log + l.createdAt} item={l} />
                ))
              : Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-28 animate-pulse rounded-lg bg-muted/40" />
                ))}
          </div>
        </div>
      </section>

      {/* RightRankingBar */}
      <aside className="sm:col-span-12 lg:col-span-4">
        {rankingQ.data ? (
          <RightRankingPanel data={rankingQ.data} />
        ) : (
          <div className="rounded-xl border bg-card p-4">Carregando ranking…</div>
        )}
      </aside>
    </div>
  );
}
