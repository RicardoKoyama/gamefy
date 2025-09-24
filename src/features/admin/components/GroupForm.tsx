import { useEffect, useMemo } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-store";

const schema = z.object({
  user: z.string().min(1, "Usuário (criador) obrigatório"),
  name: z.string().min(3, "Nome muito curto"),
  description: z.string().min(3, "Descrição muito curta"),
  users: z.array(z.string()).min(1, "Selecione ao menos um usuário"),
});
export type GroupFormValues = z.infer<typeof schema>;

function MultiSelect({
  id, label, options, value, onChange, placeholder
}: {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        multiple
        className="min-h-[160px] w-full rounded-md border bg-background p-2 text-sm"
        value={value}
        onChange={(e) => {
          const arr = Array.from(e.target.selectedOptions).map(o => o.value);
          onChange(arr);
        }}
      >
        {options.length === 0 ? (
          <option disabled>{placeholder || "Sem opções"}</option>
        ) : (
          options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)
        )}
      </select>
      <p className="text-xs text-muted-foreground">
        Segure Ctrl/Cmd para seleção múltipla.
      </p>
    </div>
  );
}

export function GroupForm({
  initialData,
  submitLabel = "Criar grupo",
  onSubmitPayload,
  usersOptions = [],
}: {
  initialData?: Partial<GroupFormValues>;
  submitLabel?: string;
  onSubmitPayload?: (payload: GroupFormValues) => Promise<void> | void;
  usersOptions?: { value: string; label: string }[];
}) {
  const { user: authUser } = useAuth();

  const methods = useForm<GroupFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      user: initialData?.user ?? (authUser?.id || "u1"),
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      users: initialData?.users ?? [],
    },
    mode: "onChange",
  });
  const { register, handleSubmit, formState, setValue, watch } = methods;

  // opções de usuários (mock se não vier de props)
  const usersOpts = useMemo(() => (
    usersOptions.length ? usersOptions : [
      { value: "u1", label: "Jaqueline" },
      { value: "u2", label: "Renato" },
      { value: "u3", label: "Igor" },
      { value: "u4", label: "Paula" },
    ]
  ), [usersOptions]);

  useEffect(() => {
    if (authUser?.id && !initialData?.user) setValue("user", authUser.id);
  }, [authUser?.id, initialData?.user, setValue]);

  const onSubmit = handleSubmit((values) => {
    if (onSubmitPayload) return void onSubmitPayload(values);
    console.log("Group payload", values);
    alert("Grupo pronto! Veja o console.");
  });

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Card className="p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="user">Usuário (criador)</Label>
              <Input id="user" placeholder="id do usuário" {...register("user")} />
              {formState.errors.user && <p className="text-xs text-destructive">{formState.errors.user.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="name">Nome do grupo</Label>
              <Input id="name" placeholder="Ex.: Loja Norte" {...register("name")} />
              {formState.errors.name && <p className="text-xs text-destructive">{formState.errors.name.message}</p>}
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <Label htmlFor="description">Descrição</Label>
              <textarea
                id="description"
                className="min-h-[100px] w-full rounded-md border bg-background p-2 text-sm"
                placeholder="Explique o objetivo do grupo…"
                {...register("description")}
              />
              {formState.errors.description && <p className="text-xs text-destructive">{formState.errors.description.message}</p>}
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <MultiSelect
            id="users"
            label="Usuários do grupo"
            options={usersOpts}
            value={watch("users")}
            onChange={(arr) => setValue("users", arr, { shouldDirty: true })}
            placeholder="Sem usuários"
          />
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
