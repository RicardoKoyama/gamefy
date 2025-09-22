import { Card } from "@/components/ui/card";
import { Medal } from "../api/medals.api";
import { cn } from "@/lib/utils";

export function MedalCard({ item }: { item: Medal }) {
  const received = item.received;

  return (
    <Card
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-card p-4 transition-all cursor-pointer",
        received
          ? "medal-glow hover:shadow-xl"
          : "opacity-70 grayscale hover:opacity-90 hover:grayscale-0"
      )}
    >
      {/* banner da medalha */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-background">
        <img
          src={item.imageURL}
          alt={item.name}
          className={cn(
            "h-full w-full object-cover transition-transform",
            received ? "group-hover:scale-105" : "opacity-70"
          )}
          loading="lazy"
        />
        {received && (
          <div className="pointer-events-none absolute inset-0 medal-shine opacity-40" />
        )}

        {/* selo coins/xp (placeholder, ajuste quando tiver dados reais) */}
        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-background/90 px-2 py-1 text-[11px] font-semibold shadow">
          <span>🏅</span>
          <span>{received ? "Conquistada" : "Descubra como conquistar"}</span>
        </div>
      </div>

      {/* conteúdo */}
      <div className="mt-3">
        <h3 className="text-base font-semibold leading-tight">{item.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
      </div>
    </Card>
  );
}
