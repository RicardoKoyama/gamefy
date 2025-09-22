import { SpecialLog } from "../api/home.api";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const typeStyles: Record<SpecialLog["type"], string> = {
  meta: "border-l-4 border-l-emerald-500",
  streak: "border-l-4 border-l-amber-500",
  "high-sale": "border-l-4 border-l-sky-500",
};

export function LogCard({ item }: { item: SpecialLog }) {
  return (
    <Card className={cn("p-4", typeStyles[item.type])}>
      <div className="flex items-start gap-3">
        <img
          src={item.imageUrl}
          alt={item.userName}
          className="h-10 w-10 rounded-full border object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-semibold truncate">{item.title}</h4>
            <time className="shrink-0 text-xs text-muted-foreground">
              {new Date(item.createdAt).toLocaleString("pt-BR")}
            </time>
          </div>
          <p className="text-sm text-muted-foreground">{item.description}</p>
          <Separator className="my-3" />
          <div className="text-xs">
            <span className="text-muted-foreground">Por:</span>{" "}
            <strong>{item.userName}</strong>
            {item.nickName ? <span className="text-muted-foreground"> ({item.nickName})</span> : null}
          </div>
        </div>
      </div>
    </Card>
  );
}
