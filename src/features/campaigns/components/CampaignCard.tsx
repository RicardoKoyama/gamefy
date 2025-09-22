import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Heart, MessageCircle, Timer, Trophy } from "lucide-react";
import { Campaign } from "../api/campaigns.api";
import { cn } from "@/lib/utils";

function DaysBadge({ days }: { days: number }) {
  const finished = days <= 0;
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium",
        finished
          ? "bg-muted text-muted-foreground"
          : "bg-primary/10 text-primary"
      )}
      title={finished ? "Campanha finalizada" : "Dias restantes"}
    >
    </div>
  );
}

export function CampaignCard({ item, onOpen }: { item: Campaign; onOpen: (id: string) => void }) {
  const finished = item.daysLeft <= 0;

  return (
    <Card
      className={cn(
        "overflow-hidden border transition-all hover:shadow-md bg-card",
        finished ? "opacity-90" : "ring-0"
      )}
      role="button"
      onClick={() => onOpen(item.campaign)}
    >
      {/* banner */}
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        <img
          src={item.urlImage}
          alt={item.name}
          className={cn("h-full w-full object-cover transition-transform duration-300", "group-hover:scale-105")}
          loading="lazy"
        />
        <div className="absolute left-3 top-3 inline-flex items-center gap-2">
          <span className="rounded-full bg-background/90 px-2 py-1 text-[11px] font-semibold shadow">
            {item.type}
          </span>
        </div>
        <div className="absolute bottom-3 left-3">
          <DaysBadge days={item.daysLeft} />
        </div>
      </div>

      {/* content */}
      <div className="space-y-3 p-4">
        <div className="flex items-start gap-2">
          <div className="rounded-full bg-accent/40 p-1.5">
            <Trophy className="h-4 w-4" />
          </div>
          <h3 className="line-clamp-2 font-semibold leading-snug">{item.name}</h3>
        </div>

        <Separator />

        {/* footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Heart className="h-4 w-4" /> {item.likes.toLocaleString("pt-BR")}
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageCircle className="h-4 w-4" /> {item.comments.toLocaleString("pt-BR")}
            </span>
          </div>
          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); onOpen(item.campaign); }}>
            Ver detalhes
          </Button>
        </div>
      </div>
    </Card>
  );
}
