import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CampaignFilters } from "../api/campaigns.api";
import { useState } from "react";

export function FiltersBar({ onChange }: { onChange: (f: CampaignFilters) => void }) {
  const [local, setLocal] = useState<CampaignFilters>({ status: "todas" });

  return (
    <div className="rounded-xl border bg-card p-4">
      {/* antes: md:grid-cols-6 */}
      <div className="flex flex-col gap-3 md:grid md:grid-cols-5">
        <input
          type="date"
          className="col-span-1 h-10 rounded-md border bg-background px-3 text-sm"
          onChange={(e) => setLocal((s) => ({ ...s, date: e.target.value || undefined }))}
        />
        {/* CAMPO DE TAGS REMOVIDO */}

        <select
          className="col-span-1 h-10 rounded-md border bg-background px-3 text-sm"
          onChange={(e) => setLocal((s) => ({ ...s, type: e.target.value || undefined }))}
          defaultValue=""
        >
          <option value="">Tipo – Todos</option>
          <option value="Recorrente">Recorrente</option>
          <option value="Pontual">Pontual</option>
        </select>

        <select
          className="col-span-1 h-10 rounded-md border bg-background px-3 text-sm"
          onChange={(e) => setLocal((s) => ({ ...s, status: e.target.value as any }))}
          defaultValue="todas"
        >
          <option value="todas">Status – Todos</option>
          <option value="ativas">Ativas</option>
          <option value="finalizadas">Finalizadas</option>
        </select>

        <input
          type="search"
          placeholder="Buscar campanha…"
          className="col-span-1 h-10 rounded-md border bg-background px-3 text-sm"
          onChange={(e) => setLocal((s) => ({ ...s, search: e.target.value || undefined }))}
        />

        <div className="col-span-1 flex items-center justify-end">
          <Button className="w-full md:w-auto" onClick={() => onChange(local)}>Filtrar</Button>
        </div>
      </div>
      <Separator className="mt-4" />
    </div>
  );
}

