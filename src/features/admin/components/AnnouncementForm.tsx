import { useEffect } from "react";
import { useForm, FormProvider, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth-store";

const imageSchema = z.object({
  hash: z.string().min(1, "hash obrigatório"),
  name: z.string().min(1, "nome obrigatório"),
  url: z.string().url("URL inválida"),
});

const schema = z.object({
  user: z.string().min(1, "Usuário obrigatório"),
  title: z.string().min(3, "Título muito curto"),
  content: z.string().min(5, "Conteúdo muito curto"),
  images: z.array(imageSchema).default([]),
});

export type AnnouncementFormValues = z.infer<typeof schema>;

export function AnnouncementForm({
  initialData,
  submitLabel = "Publicar",
  onSubmitPayload,
}: {
  initialData?: Partial<AnnouncementFormValues>;
  submitLabel?: string;
  onSubmitPayload?: (payload: AnnouncementFormValues) => Promise<void> | void;
}) {
  const { user: authUser } = useAuth();

  const methods = useForm<AnnouncementFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      user: initialData?.user ?? (authUser?.id || "u1"),
      title: initialData?.title ?? "",
      content: initialData?.content ?? "",
      images: initialData?.images ?? [],
    },
    mode: "onChange",
  });

  const { register, handleSubmit, control, formState, setValue, watch } = methods;
  const { fields, append, remove } = useFieldArray({ control, name: "images" });

  // se o usuário logado mudar (raro), atualiza o campo
  useEffect(() => {
    if (authUser?.id && !initialData?.user) setValue("user", authUser.id);
  }, [authUser?.id, initialData?.user, setValue]);

  const onSubmit = handleSubmit((values) => {
    if (onSubmitPayload) return void onSubmitPayload(values);
    console.log("Announcement payload", values);
    alert("Comunicado preparado! Veja o console.");
  });

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Card className="p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="user">Usuário (autor)</Label>
              <Input id="user" placeholder="id do usuário" {...register("user")} />
              {formState.errors.user && <p className="text-xs text-destructive">{formState.errors.user.message}</p>}
              <p className="text-xs text-muted-foreground">Por padrão, usamos o usuário logado.</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="title">Título</Label>
              <Input id="title" placeholder="Ex.: Atualização importante" {...register("title")} />
              {formState.errors.title && <p className="text-xs text-destructive">{formState.errors.title.message}</p>}
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <Label htmlFor="content">Conteúdo</Label>
              <textarea
                id="content"
                className="min-h-[140px] w-full rounded-md border bg-background p-2 text-sm"
                placeholder="Escreva o conteúdo do comunicado…"
                {...register("content")}
              />
              {formState.errors.content && <p className="text-xs text-destructive">{formState.errors.content.message}</p>}
            </div>
          </div>
        </Card>

        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Imagens</h3>
              <p className="text-sm text-muted-foreground">Adicione imagens (URL públicas). Upload real pode ser integrado depois.</p>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => append({ hash: crypto.randomUUID().slice(0, 8), name: "imagem", url: "" })}
            >
              + Adicionar imagem
            </Button>
          </div>
          <Separator />

          {fields.length === 0 && (
            <div className="rounded-md border bg-muted/20 p-3 text-sm text-muted-foreground">
              Nenhuma imagem adicionada.
            </div>
          )}

          <div className="space-y-3">
            {fields.map((f, idx) => (
              <div key={f.id} className="grid gap-2 md:grid-cols-[160px,1fr,1fr,auto]">
                <div className="space-y-1.5">
                  <Label>Hash</Label>
                  <Input
                    {...register(`images.${idx}.hash` as const)}
                    placeholder="hash"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Nome</Label>
                  <Input
                    {...register(`images.${idx}.name` as const)}
                    placeholder="nome da imagem"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>URL</Label>
                  <Input
                    {...register(`images.${idx}.url` as const)}
                    placeholder="https://…"
                  />
                </div>
                <div className="flex items-end">
                  <Button type="button" variant="ghost" onClick={() => remove(idx)}>
                    Remover
                  </Button>
                </div>

                {/* Preview simples */}
                {watch(`images.${idx}.url`) && (
                  <div className="md:col-span-4">
                    <div className="aspect-[16/9] overflow-hidden rounded-md border bg-muted">
                      <img
                        src={watch(`images.${idx}.url`)}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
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
