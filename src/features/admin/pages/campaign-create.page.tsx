import { CampaignCreateForm } from "../components/CampaignCreateForm";
import { Card } from "@/components/ui/card";

export function AdminCampaignCreatePage() {
  return (
    <div className="space-y-4">
      <Card className="p-4">
        <h1 className="text-2xl font-extrabold tracking-wide">Criar campanha</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Defina as regras, participantes e metas. Campos com * são obrigatórios.
        </p>
      </Card>

      <CampaignCreateForm />
    </div>
  );
}
