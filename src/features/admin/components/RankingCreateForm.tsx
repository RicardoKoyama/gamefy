import { useEffect, useMemo, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { fetchCampaigns } from "../api/admin-campaigns.api";
import { cn } from "@/lib/utils";

type CampaignLite = Awaited<ReturnType<typeof fetchCampaigns>>[number];

const schema = z.object({
  name: z.string().min(3, "Nome muito curto"),
  description: z.string().min(5, "Descrição muito curta"),
  startDate: z.string().min(1, "Informe a data de início"),
  endDate: z.string().min(1, "Informe a data de fim"),

  mode: z.enum(["users", "groups"], { required_error: "Escolha o modo" }),
  participants: z.array(z.string()).default([]), // ["*"] => todos

  campaigns: z.array(z.string()).min(1, "Selecione ao menos uma campanha"),

  // preenchido pelo form no submit
  kind: z.enum(["financeira", "quantitativa"]).optional(),
}).refine((v) => new Date(v.endDate) >= new Date(v.startDate), {
  message: "Data de fim deve ser posterior à data de início",
  path: ["endDate"],
});

export type RankingFormValues = z.infer<typeof schema>;

function MultiSelect({
  id,
  label,
  options,
  value,
  onChange,
  allLabel = "Todos",
  allValue = "*",
}: {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  allLabel?: string;
  allValue?: string;
}) {
  const normalized = value.includes(allValue) ? [allValue] : value;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        multiple
        className="min-h-[140px] w-full rounded-md border bg-background p-2 text-sm"
        value={normalized}
        onChange={(e) => {
          const sel = Array.from(e.target.selectedOptions).map((o) => o.value);
          if (sel.includes(allValue)) onChange([allValue]);
          else onChange(sel.filter((v) => v !== allValue));
        }}
      >
        <option value={allValue}>{allLabel}</option>
        <option disabled>──────────</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      <p className="text-xs text-muted-foreground">
        Segure Ctrl/Cmd para seleção múltipla. “{allLabel}” ignora as demais opções.
      </p>
    </div>
  );
}

export function RankingCreateForm({
  usersOptions = [],
  groupsOptions = [],
  initialData,
  submitLabel = "Criar ranking",
  onSubmitPayload,
}: {
  usersOptions?: { value: string; label: string }[];
  groupsOptions?: { value: string; label: string }[];
  initialData?: Partial<RankingFormValues>;
  submitLabel?: string;
  onSubmitPayload?: (payload: any) => Promise<void> | void;
}) {
  const methods = useForm<RankingFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      startDate: initialData?.startDate ?? "",
      endDate: initialData?.endDate ?? "",

      mode: initialData?.mode ?? "users",
      participants: initialData?.participants ?? ["*"],

      campaigns: initialData?.campaigns ?? [],
      kind: initialData?.kind,
    },
    mode: "onChange",
  });

  const { register, handleSubmit, watch, setValue, formState } = methods;

  const mode = watch("mode");
  const participants = watch("participants");
  const [allCampaigns, setAllCampaigns] = useState<CampaignLite[]>([]);
  const [loadingCamps, setLoadingCamps] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingCamps(true);
      const list = await fetchCampaigns();
      if (mounted) {
        setAllCampaigns(list);
        setLoadingCamps(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // filtros por tipo (para guiar UX)
  const campsFinanceiras = useMemo(
    () => allCampaigns.filter((c) => c.type === "financeira"),
    [allCampaigns]
  );
  const campsQuantitativas = useMemo(
    () => allCampaigns.filter((c) => c.type === "marca" || c.type === "produto"),
    [allCampaigns]
  );

  // UI selects
  const usersOpts = usersOptions.length ? usersOptions : [
    { value: "u1", label: "Jaqueline" },
    { value: "u2", label: "Renato" },
    { value: "u3", label: "Igor" },
  ];
  const groupsOpts = groupsOptions.length ? groupsOptions : [
    { value: "g1", label: "Loja Centro" },
    { value: "g2", label: "Loja Norte" },
    { value: "g3", label: "E-commerce" },
  ];

  // valida campanha: todas financeiras OU todas quantitativas
  function deriveKind(selected: string[]): "financeira" | "quantitativa" {
    const types = selected
      .map((id) => allCampaigns.find((c) => c.id === id)?.type)
      .filter(Boolean) as string[];
    const hasFin = types.some((t) => t === "financeira");
    const hasQty = types.some((t) => t === "marca" || t === "produto");
    if (hasFin && hasQty) {
      // preferência: força usuário a escolher só um conjunto
      throw new Error("Não é permitido misturar campanhas financeiras com campanhas de marca/produto.");
    }
    return hasFin ? "financeira" : "quantitativa";
  }

  const onSubmit = handleSubmit((values) => {
    try {
      const kind = deriveKind(values.campaigns);
      const payload = {
        name: values.name,
        description: values.description,
        startDate: values.startDate,
        endDate: values.endDate,
        mode: values.mode,
        participants: values.participants, // ["*"] ou ids
        campaigns: values.campaigns,
        kind,
      };
      if (onSubmitPayload) return void onSubmitPayload(payload);
      console.log("Ranking payload", payload);
      alert("Ranking pronto! Veja o console.");
    } catch (e: any) {
      alert(e?.message || "Erro ao validar as campanhas deste ranking.");
    }
  });

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Card className="p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" placeholder="Ranking Outubro" {...register("name")} />
              {formState.errors.name && <p className="text-xs text-destructive">{formState.errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="startDate">Início</Label>
              <Input id="startDate" type="date" {...register("startDate")} />
              {formState.errors.startDate && <p className="text-xs text-destructive">{formState.errors.startDate.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Descrição</Label>
              <textarea
                id="description"
                className="min-h-[88px] w-full rounded-md border bg-background p-2 text-sm"
                placeholder="Explique as regras do ranking…"
                {...register("description")}
              />
              {formState.errors.description && <p className="text-xs text-destructive">{formState.errors.description.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="endDate">Fim</Label>
              <Input id="endDate" type="date" {...register("endDate")} />
              {formState.errors.endDate && <p className="text-xs text-destructive">{formState.errors.endDate.message}</p>}
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Modo */}
            <div className="space-y-1.5">
              <Label>Escopo</Label>
              <div className="flex gap-3">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="users"
                    checked={mode === "users"}
                    onChange={() => setValue("mode", "users", { shouldDirty: true })}
                  />
                  Usuários
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="groups"
                    checked={mode === "groups"}
                    onChange={() => setValue("mode", "groups", { shouldDirty: true })}
                  />
                  Grupos
                </label>
              </div>
              <p className="text-xs text-muted-foreground">O ranking pode ser por usuários ou por grupos (exclusivo).</p>
            </div>

            {/* Participantes */}
            {mode === "users" ? (
              <MultiSelect
                id="participants-users"
                label="Usuários participantes"
                options={usersOpts}
                value={participants}
                onChange={(arr) => setValue("participants", arr, { shouldDirty: true })}
                allLabel="Todos os usuários"
              />
            ) : (
              <MultiSelect
                id="participants-groups"
                label="Grupos participantes"
                options={groupsOpts}
                value={participants}
                onChange={(arr) => setValue("participants", arr, { shouldDirty: true })}
                allLabel="Todos os grupos"
              />
            )}
          </div>
        </Card>

        {/* Campanhas */}
        <Card className="p-4 space-y-4">
          <div>
            <h3 className="text-lg font-semibold">Campanhas do ranking</h3>
            <p className="text-sm text-muted-foreground">
              Selecione campanhas **todas financeiras** ou **todas de marca/produto** (quantitativas). Misturar com financeira não é permitido.
            </p>
          </div>
          <Separator />

          <div className="grid gap-4 md:grid-cols-2">
            <div className={cn("space-y-1.5", loadingCamps && "opacity-60")}>
              <Label>Campanhas financeiras</Label>
              <select
                multiple
                disabled={loadingCamps}
                className="min-h-[160px] w-full rounded-md border bg-background p-2 text-sm"
                value={(watch("campaigns") || []).filter((id) => campsFinanceiras.some(c => c.id === id))}
                onChange={(e) => {
                  const sel = Array.from(e.target.selectedOptions).map(o => o.value);
                  // remove quantitativas
                  const other = (watch("campaigns") || []).filter((id) => campsFinanceiras.some(c => c.id === id));
                  setValue("campaigns", Array.from(new Set([...other.filter(id=>sel.includes(id)), ...sel])), { shouldDirty: true });
                }}
              >
                {campsFinanceiras.length === 0 && <option disabled>Sem campanhas financeiras</option>}
                {campsFinanceiras.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className={cn("space-y-1.5", loadingCamps && "opacity-60")}>
              <Label>Campanhas de marca/produto (quantitativas)</Label>
              <select
                multiple
                disabled={loadingCamps}
                className="min-h-[160px] w-full rounded-md border bg-background p-2 text-sm"
                value={(watch("campaigns") || []).filter((id) => campsQuantitativas.some(c => c.id === id))}
                onChange={(e) => {
                  const sel = Array.from(e.target.selectedOptions).map(o => o.value);
                  // remove financeiras
                  const other = (watch("campaigns") || []).filter((id) => campsQuantitativas.some(c => c.id === id));
                  setValue("campaigns", Array.from(new Set([...other.filter(id=>sel.includes(id)), ...sel])), { shouldDirty: true });
                }}
              >
                {campsQuantitativas.length === 0 && <option disabled>Sem campanhas de marca/produto</option>}
                {campsQuantitativas.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.type})</option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => methods.reset()}>
            Limpar
          </Button>
          <Button type="submit" disabled={!formState.isValid}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
