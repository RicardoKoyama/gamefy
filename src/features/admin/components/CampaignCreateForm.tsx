import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, FormProvider, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
export type FormValues = z.infer<typeof baseSchema>;
import { cn } from "@/lib/utils";

// —— Helpers
const currencyBR = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const baseSchema = z.object({
  name: z.string().min(3, "Nome muito curto"),
  description: z.string().min(5, "Descrição muito curta"),
  imageUrl: z.string().url("URL inválida").optional().or(z.literal("")).optional(),
  type: z.enum(["marca", "produto", "financeira"], { required_error: "Selecione o tipo" }),
  startDate: z.string().min(1, "Informe a data de início"),
  endDate: z.string().min(1, "Informe a data de fim"),
  recurrent: z.boolean().default(false),
  autoApprover: z.boolean().default(false),

  groupsPermission: z.array(z.string()).default([]),
  usersPermission: z.array(z.string()).default([]),

  showTotal: z.boolean().default(false),
  showButton: z.boolean().default(true),

  usersGoals: z.array(z.object({
    user: z.string().min(1, "ID do usuário obrigatório"),
    goal: z.number().min(0, "Meta inválida"),
  })).optional().default([]),

  groupsGoals: z.array(z.object({
    group: z.string().min(1, "ID do grupo obrigatório"),
    goal: z.number().min(0, "Meta inválida"),
  })).optional().default([]),
})
.refine((v) => new Date(v.endDate) >= new Date(v.startDate), {
  message: "Data de fim deve ser posterior à data de início",
  path: ["endDate"],
});


// —— UI subcomponentes simples
function SwitchRow({
  id, label, hint, checked, onChange
}: { id: string; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-card p-3">
      <div>
        <Label htmlFor={id} className="font-medium">{label}</Label>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <input
        id={id}
        type="checkbox"
        className="h-5 w-5 cursor-pointer accent-primary"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </div>
  );
}

function MultiSelect({
  id,
  label,
  options,
  value,
  onChange,
  placeholder,
  allLabel = "Todos",
  allValue = "*",
}: {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  allLabel?: string;  // rótulo do "Todos ..."
  allValue?: string;  // valor sentinela (usa "*" no JSON)
}) {
  // normaliza o array recebido (garante exclusividade de "*")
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
          // se escolheu o "Todos", ele domina sozinho
          if (sel.includes(allValue)) {
            onChange([allValue]);
          } else {
            // remove "*" caso tenha vindo de um estado anterior
            onChange(sel.filter((v) => v !== allValue));
          }
        }}
      >
        {/* Opção "Todos" sempre no topo */}
        <option value={allValue}>{allLabel}</option>

        {/* Divider visual opcional (não selecionável) */}
        <option disabled>──────────</option>

        {options.length === 0 ? (
          <option disabled>{placeholder || "Sem opções"}</option>
        ) : (
          options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))
        )}
      </select>
      <p className="text-xs text-muted-foreground">
        Segure Ctrl/Cmd para seleção múltipla. Escolher “{allLabel}” ignora as demais opções.
      </p>
    </div>
  );
}

function NumberInput({
  id, label, value, onChange, step = 1, currency
}: { id: string; label: string; value: number | string; onChange: (n: number) => void; step?: number; currency?: boolean; }) {
  const [display, setDisplay] = useState(String(value ?? ""));
  useEffect(() => { setDisplay(String(value ?? "")); }, [value]);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={display}
        inputMode="decimal"
        onChange={(e) => {
          const raw = e.target.value.replace(/\./g, "").replace(",", ".");
          setDisplay(e.target.value);
          const n = Number(raw);
          if (!Number.isNaN(n)) onChange(n);
        }}
        onBlur={() => {
          const n = Number(String(display).replace(/\./g, "").replace(",", "."));
          if (!Number.isNaN(n)) {
            setDisplay(currency ? currencyBR.format(n) : String(n));
          }
        }}
        placeholder={currency ? "R$ 0,00" : "0"}
      />
    </div>
  );
}

// —— Form principal
export function CampaignCreateForm({
  groupsOptions = [],
  usersOptions = [],
  initialData,
  onSubmitPayload,
  submitLabel = "Criar campanha",           
}: {
  groupsOptions?: { value: string; label: string }[];
  usersOptions?: { value: string; label: string }[];
  initialData?: Partial<FormValues>;
  onSubmitPayload?: (payload: any) => Promise<void> | void;
  submitLabel?: string;
}) {
  const methods = useForm<FormValues>({
    resolver: zodResolver(baseSchema),
    defaultValues: {
      name: "",
      description: "",
      imageUrl: "",
      type: "financeira",
      startDate: "",
      endDate: "",
      recurrent: false,
      autoApprover: false,
      groupsPermission: [],
      usersPermission: [],
      showTotal: true,
      showButton: true,
      usersGoals: [],
      groupsGoals: [],
    },
    mode: "onChange",
  });


  const { register, handleSubmit, formState, watch, setValue, control } = methods;
  const type = watch("type");
  const imgUrl = watch("imageUrl");
  const recurrent = watch("recurrent");

  const {
    fields: userGoalFields, append: appendUserGoal, remove: removeUserGoal
  } = useFieldArray({ control, name: "usersGoals" });
  const {
    fields: groupGoalFields, append: appendGroupGoal, remove: removeGroupGoal
  } = useFieldArray({ control, name: "groupsGoals" });

  // upload opcional -> gera dataURL
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const onUpload = async (f?: File) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setUploadPreview(String(reader.result));
    reader.readAsDataURL(f);
  };

  const isMoney = type === "financeira";

  const onSubmit = handleSubmit((values) => {
    const payload = {
      name: values.name,
      description: values.description,
      imageUrl: values.imageUrl || uploadPreview || "",
      type: values.type,
      startDate: values.startDate,
      endDate: values.endDate,
      recurrent: values.recurrent,
      autoApprover: values.autoApprover,

      groupsPermission: values.groupsPermission,
      usersPermission: values.usersPermission,

      showTotal: values.showTotal,
      showButton: values.showButton,

      usersGoals: (values.usersGoals ?? []).map(g => ({ user: g.user, goal: +g.goal })),
      groupsGoals: (values.groupsGoals ?? []).map(g => ({ group: g.group, goal: +g.goal })),
    };


    if (onSubmitPayload) {
      return void onSubmitPayload(payload);
    }
    console.log("JSON final da campanha:", payload);
    alert("Campanha pronta! Veja o JSON no console.");
  });

  // opções fake (se não vier algo de cima)
  const groupsOpts = useMemo(
    () => (groupsOptions.length ? groupsOptions : [
      { value: "g1", label: "Loja Centro" },
      { value: "g2", label: "Loja Norte" },
      { value: "g3", label: "E-commerce" },
    ]),
    [groupsOptions]
  );
  const usersOpts = useMemo(
    () => (usersOptions.length ? usersOptions : [
      { value: "u1", label: "Jaqueline" },
      { value: "u2", label: "Renato" },
      { value: "u3", label: "Igor" },
    ]),
    [usersOptions]
  );

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Card className="p-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="md:col-span-2 space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="name">Nome</Label>
                <Input id="name" placeholder="Campanha Setembro" {...register("name")} />
                {formState.errors.name && <p className="text-xs text-destructive">{formState.errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Descrição</Label>
                <textarea
                  id="description"
                  className="min-h-[88px] w-full rounded-md border bg-background p-2 text-sm"
                  placeholder="Descreva a campanha…"
                  {...register("description")}
                />
                {formState.errors.description && <p className="text-xs text-destructive">{formState.errors.description.message}</p>}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="type">Tipo de meta</Label>
                  <select id="type" className="w-full rounded-md border bg-background p-2 text-sm" {...register("type")}>
                    <option value="marca">Marca</option>
                    <option value="produto">Produto</option>
                    <option value="financeira">Financeira</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Imagem (URL) – opcional</Label>
                  <Input
                    placeholder="https://…"
                    {...register("imageUrl")}
                  />
                  <div className="flex items-center gap-2">
                    <input
                      ref={uploadRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => onUpload(e.target.files?.[0] || undefined)}
                    />
                    <Button type="button" variant="outline" size="sm" onClick={() => uploadRef.current?.click()}>
                      Fazer upload…
                    </Button>
                    {(imgUrl || uploadPreview) && (
                      <span className="text-xs text-muted-foreground">Pré-visualização ao lado</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="startDate">Data de início</Label>
                  <Input id="startDate" type="date" {...register("startDate")} />
                  {formState.errors.startDate && <p className="text-xs text-destructive">{formState.errors.startDate.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="endDate">Data de fim</Label>
                  <Input id="endDate" type="date" {...register("endDate")} />
                  {formState.errors.endDate && <p className="text-xs text-destructive">{formState.errors.endDate.message}</p>}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <SwitchRow
                  id="recurrent"
                  label="Recorrente"
                  hint="Se habilitado, a campanha se repete periodicamente."
                  checked={watch("recurrent")}
                  onChange={(v) => setValue("recurrent", v, { shouldDirty: true })}
                />
                <SwitchRow
                  id="autoApprover"
                  label="Aprovação automática"
                  hint="Lançamentos contam sem aval do administrador."
                  checked={watch("autoApprover")}
                  onChange={(v) => setValue("autoApprover", v, { shouldDirty: true })}
                />
                <SwitchRow
                  id="showTotal"
                  label="Mostrar total da campanha"
                  checked={watch("showTotal")}
                  onChange={(v) => setValue("showTotal", v, { shouldDirty: true })}
                />
                <SwitchRow
                  id="showButton"
                  label="Exibir botão de realizar"
                  checked={watch("showButton")}
                  onChange={(v) => setValue("showButton", v, { shouldDirty: true })}
                />
              </div>

              {recurrent && (
                <div className="rounded-lg border bg-card p-3 text-sm text-muted-foreground">
                  * Configurações detalhadas de recorrência podem ser adicionadas depois (intervalo, limite, etc.).
                </div>
              )}
            </div>

            {/* Preview da imagem */}
            <div className="space-y-2">
              <div className="rounded-lg border bg-muted/20 p-2">
                <div className="aspect-[16/9] overflow-hidden rounded-md bg-muted">
                  {(imgUrl || uploadPreview) ? (
                    <img
                      src={uploadPreview || imgUrl!}
                      alt="preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                      Pré-visualização da imagem
                    </div>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                A imagem é opcional; use uma capa chamativa para engajar os participantes.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <MultiSelect
              id="groupsPermission"
              label="Grupos permitidos"
              options={groupsOpts}
              value={watch("groupsPermission")}
              onChange={(arr) => setValue("groupsPermission", arr, { shouldDirty: true })}
              placeholder="Sem grupos"
              allLabel="Todos os grupos"
              allValue="*"
            />

            <MultiSelect
              id="usersPermission"
              label="Usuários permitidos"
              options={usersOpts}
              value={watch("usersPermission")}
              onChange={(arr) => setValue("usersPermission", arr, { shouldDirty: true })}
              placeholder="Sem usuários"
              allLabel="Todos os usuários"
              allValue="*"
            />
            {(watch("usersPermission") || []).includes("*") ? (
              <div className="text-xs text-emerald-600">Todos os usuários terão acesso.</div>
            ) : (
              <div className="text-xs text-muted-foreground">
                {watch("usersPermission")?.length || 0} usuário(s) selecionado(s).
              </div>
            )}
          </div>
        </Card>

        {/* Metas */}
        <Card className="p-4 space-y-4">
          <div>
            <h3 className="text-lg font-semibold">Metas</h3>
            <p className="text-sm text-muted-foreground">
              Você pode criar a campanha sem metas agora. Se metas forem definidas,
              quem tiver meta (e permissão) será considerado participante pela plataforma.
            </p>
          </div>
          <Separator />

          {/* Users Goals */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Metas por usuário</h4>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => appendUserGoal({ user: usersOpts[0]?.value || "", goal: 0 })}
              >
                + Adicionar usuário
              </Button>
            </div>

            {userGoalFields.length === 0 && (
              <div className="rounded-md border bg-muted/20 p-3 text-sm text-muted-foreground">
                Nenhum usuário adicionado.
              </div>
            )}

            <div className="space-y-3">
              {userGoalFields.map((f, idx) => (
                <div key={f.id} className="grid gap-2 sm:grid-cols-[1fr,220px,auto]">
                  <select
                    className="rounded-md border bg-background p-2 text-sm"
                    {...register(`usersGoals.${idx}.user` as const, { required: true })}
                  >
                    {usersOpts.map(u => (
                      <option key={u.value} value={u.value}>{u.label}</option>
                    ))}
                  </select>

                  <NumberInput
                    id={`usersGoals.${idx}.goal`}
                    label={isMoney ? "Meta (R$)" : "Meta (qtd.)"}
                    value={watch(`usersGoals.${idx}.goal`) ?? 0}
                    onChange={(n) => setValue(`usersGoals.${idx}.goal`, n, { shouldDirty: true })}
                    currency={isMoney}
                    step={isMoney ? 0.01 : 1}
                  />

                  <Button type="button" variant="ghost" onClick={() => removeUserGoal(idx)}>
                    Remover
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Groups Goals */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Metas por grupo</h4>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => appendGroupGoal({ group: groupsOpts[0]?.value || "", goal: 0 })}
              >
                + Adicionar grupo
              </Button>
            </div>

            {groupGoalFields.length === 0 && (
              <div className="rounded-md border bg-muted/20 p-3 text-sm text-muted-foreground">
                Nenhum grupo adicionado.
              </div>
            )}

            <div className="space-y-3">
              {groupGoalFields.map((f, idx) => (
                <div key={f.id} className="grid gap-2 sm:grid-cols-[1fr,220px,auto]">
                  <select
                    className="rounded-md border bg-background p-2 text-sm"
                    {...register(`groupsGoals.${idx}.group` as const, { required: true })}
                  >
                    {groupsOpts.map(g => (
                      <option key={g.value} value={g.value}>{g.label}</option>
                    ))}
                  </select>

                  <NumberInput
                    id={`groupsGoals.${idx}.goal`}
                    label={isMoney ? "Meta (R$)" : "Meta (qtd.)"}
                    value={watch(`groupsGoals.${idx}.goal`) ?? 0}
                    onChange={(n) => setValue(`groupsGoals.${idx}.goal`, n, { shouldDirty: true })}
                    currency={isMoney}
                    step={isMoney ? 0.01 : 1}
                  />

                  <Button type="button" variant="ghost" onClick={() => removeGroupGoal(idx)}>
                    Remover
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => methods.reset()}>
            Limpar
          </Button>
          <Button type="submit" className="px-6" disabled={!formState.isValid}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
