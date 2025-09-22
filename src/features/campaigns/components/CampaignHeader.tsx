import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CampaignDetail } from "../api/campaign-details.api";
import { cn } from "@/lib/utils";

export function CampaignHeader({ data }: { data: CampaignDetail }) {
  const isActive = data.status.includes("active");
  const isPaused = data.status.includes("paused");
  const isFinished = data.status.includes("finished");

  return (
    <Card className="overflow-hidden border">
      <div className="relative">
        <img
          src={data.imageURL}
          alt={data.name}
          className="h-56 w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-background/90 px-3 py-1 text-sm font-semibold shadow">{data.name}</span>
          {data.rewardable && <Badge variant="default">Campanha</Badge>}
          {data.recurrent && <Badge variant="secondary">Recorrente ({data.recurrentConfig?.inteval})</Badge>}
          {isActive && <Badge className="bg-emerald-500 hover:bg-emerald-500 text-emerald-50">Ativa</Badge>}
          {isPaused && <Badge className="bg-amber-500 hover:bg-amber-500 text-white">Pausada</Badge>}
          {isFinished && <Badge className="bg-slate-700 hover:bg-slate-700 text-white">Finalizada</Badge>}
          {data.automaticApproval && <Badge variant="outline">Aprovação automática</Badge>}
        </div>
      </div>

      <div className="p-4">
        <p className="text-sm text-muted-foreground">{data.description}</p>
        <Separator className="my-4" />
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <div><strong>Início:</strong> {new Date(data.startDate).toLocaleDateString("pt-BR")}</div>
          <div><strong>Fim:</strong> {new Date(data.endDate).toLocaleDateString("pt-BR")}</div>
          <div><strong>Likes:</strong> {data.likes.length}</div>
          <div><strong>Comentários:</strong> {data.comments.length}</div>
        </div>
      </div>
    </Card>
  );
}
