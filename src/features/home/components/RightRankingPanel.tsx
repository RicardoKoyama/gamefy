import { RankingResponse } from "../api/home.api";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

function ProgressBar({ value }: { value: number }) {
  const v = Math.max(0, Math.min(120, value)); // permite >100% mostrar barra cheia
  return (
    <div className="h-2 w-full rounded bg-muted">
      <div
        className="h-full rounded bg-primary transition-[width] duration-500"
        style={{ width: `${Math.min(v, 100)}%` }}
      />
    </div>
  );
}

export function RightRankingPanel({ data }: { data: RankingResponse }) {
  const [top1, ...rest] = data.topUsers.sort((a, b) => b.value - a.value);
  const next = rest.slice(0, 3);

  return (
    <aside className="rounded-xl border bg-card text-card-foreground p-4">
      <div className="mb-2">
        <div className="text-xs text-muted-foreground uppercase tracking-wide">
          {data.campaign}
        </div>
        <h3 className="text-lg font-semibold">{data.name}</h3>
      </div>

      {/* Top 1 */}
      <div className="mt-3 rounded-xl border p-4 bg-background">
        <div className="flex items-center gap-4">
          <img
            src={top1?.imageUrl}
            alt={top1?.name}
            className="h-16 w-16 rounded-full border object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-semibold truncate">{top1?.name}</h4>
              <span className="text-sm font-semibold">{Math.round(top1?.value ?? 0)}%</span>
            </div>
            <ProgressBar value={top1?.value ?? 0} />
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      {/* Próximos 3 */}
      <div className="space-y-3">
        {next.map((u, i) => (
          <div key={u.name} className="flex items-center gap-3">
            <span className="w-5 text-sm font-semibold text-muted-foreground">{i + 2}º</span>
            <img src={u.imageUrl} alt={u.name} className="h-8 w-8 rounded-full border object-cover" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <div className="truncate">{u.name}</div>
                <span className="text-sm font-medium">{Math.round(u.value)}%</span>
              </div>
              <ProgressBar value={u.value} />
            </div>
          </div>
        ))}
      </div>

      <Button className="mt-4 w-full" onClick={() => (window.location.href = "/campanhas")}>
        Ver mais
      </Button>
    </aside>
  );
}
