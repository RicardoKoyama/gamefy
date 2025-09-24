import { useEffect, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-store";
import { Eye, EyeOff } from "lucide-react";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { cpf as cpfValidator } from "cpf-cnpj-validator";

const onlyDigits = (s: string) => s.replace(/\D+/g, "");

function formatPhonePreviewBR(digits: string): string {
  const d = onlyDigits(digits);
  // tenta montar como número BR nacional para preview
  // exibe algo como (11) 98765-4321, ou (11) 8765-4321
  if (d.length < 2) return d;
  const ddd = d.slice(0, 2);
  const rest = d.slice(2);
  if (rest.length <= 4) return `(${ddd}) ${rest}`;
  if (rest.length <= 8) return `(${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`;
  return `(${ddd}) ${rest.slice(0, rest.length - 4)}-${rest.slice(-4)}`;
}

function formatCPF(digits: string): string {
  const d = onlyDigits(digits).slice(0, 11);
  const p1 = d.slice(0, 3);
  const p2 = d.slice(3, 6);
  const p3 = d.slice(6, 9);
  const p4 = d.slice(9, 11);
  let out = "";
  if (p1) out += p1;
  if (p2) out += (out ? "." : "") + p2;
  if (p3) out += (out ? "." : "") + p3;
  if (p4) out += (out ? "-" : "") + p4;
  return out;
}

function clampPhoneDigitsForForm(digits: string): string {
  const d = onlyDigits(digits).slice(0, 11);
  return d;
}

function isValidPhoneBRNational(national: string): boolean {
  const n = onlyDigits(national);
  const e164 = `+55${n}`;
  const p = parsePhoneNumberFromString(e164);
  return !!(p && p.isValid() && p.country === "BR");
}

const base = {
  name: z.string().min(3, "Nome muito curto"),
  email: z.string().email("E-mail inválido"),
  nickName: z.string().min(2, "Apelido muito curto"),
  active: z.boolean().default(true),
  createdBy: z.string().min(1, "Criador obrigatório"),
  phone: z
    .string()
    .transform((v) => clampPhoneDigitsForForm(v))            
    .refine((v) => v.length === 10 || v.length === 11, {
      message: "Telefone deve ter DDD + número (10 a 11 dígitos)",
    })
    .refine((v) => isValidPhoneBRNational(v), {
      message: "Telefone inválido para o Brasil",
    }),

  cpf: z
    .string()
    .transform((v) => onlyDigits(v).slice(0, 11))
    .refine((v) => v.length === 11, { message: "CPF deve ter 11 dígitos" })
    .refine((v) => cpfValidator.isValid(v), { message: "CPF inválido" }),
};

const createSchema = z.object({
  ...base,
  password: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
});
const editSchema = z.object({
  ...base,
  password: z.string().optional(), // vazio = manter
});
type CreateValues = z.infer<typeof createSchema>;
type EditValues = z.infer<typeof editSchema>;

export type UserFormValues = CreateValues | EditValues;

export function UserForm({
  initialData,
  submitLabel = "Criar usuário",
  onSubmitPayload,
  mode = "create",
}: {
  initialData?: Partial<UserFormValues>;
  submitLabel?: string;
  onSubmitPayload?: (payload: UserFormValues) => Promise<void> | void;
  mode?: "create" | "edit";
}) {
  const { user: authUser } = useAuth();

  const schema = mode === "create" ? createSchema : editSchema;
  const [showPwd, setShowPwd] = useState(false);
  const methods = useForm<UserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialData?.name ?? "",
      email: initialData?.email ?? "",
      nickName: initialData?.nickName ?? "",
      password: "",
      active: initialData?.active ?? true,
      createdBy: initialData?.createdBy ?? (authUser?.id || "admin"),
      phone: (initialData as any)?.phone?.replace(/^55/, "") ?? "",
      cpf: (initialData as any)?.cpf ?? "",
    },
    mode: "onChange",
  });

  const { register, handleSubmit, formState, setValue } = methods;

  useEffect(() => {
    if (authUser?.id && !initialData?.createdBy) setValue("createdBy", authUser.id);
  }, [authUser?.id, initialData?.createdBy, setValue]);

  const onSubmit = handleSubmit((values) => {
    const payload = {
      ...values,
      phone: `55${onlyDigits(values.phone)}`,
      cpf: onlyDigits(values.cpf),
    };

    if (onSubmitPayload) {
      onSubmitPayload(payload as any);
      return;
    }

  });


  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Card className="p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" placeholder="Nome completo" {...register("name")} />
              {formState.errors.name && <p className="text-xs text-destructive">{String(formState.errors.name.message)}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" placeholder="email@dominio.com" {...register("email")} />
              {formState.errors.email && <p className="text-xs text-destructive">{String(formState.errors.email.message)}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nickName">Apelido</Label>
              <Input id="nickName" placeholder="apelido" {...register("nickName")} />
              {formState.errors.nickName && <p className="text-xs text-destructive">{String(formState.errors.nickName.message)}</p>}
            </div>

            {/* Telefone */}
            <div className="space-y-1.5">
              <Label htmlFor="phone">Telefone (BR)</Label>
              <Input
                id="phone"
                placeholder="(DD) XXXXX-XXXX"
                value={formatPhonePreviewBR(methods.watch("phone") as string)}
                onChange={(e) => {
                  // guarda APENAS nacional (DDD + número) sem máscara, até 11 dígitos
                  const raw = clampPhoneDigitsForForm(e.target.value);
                  methods.setValue("phone", raw, { shouldDirty: true, shouldValidate: false });
                }}
              />
              {"phone" in formState.errors && formState.errors.phone && (
                <p className="text-xs text-destructive">{String((formState.errors as any).phone?.message)}</p>
              )}
            </div>

            {/* CPF */}
            <div className="space-y-1.5">
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                placeholder="000.000.000-00"
                value={formatCPF(methods.watch("cpf") as string)}
                onChange={(e) => {
                  const raw = onlyDigits(e.target.value).slice(0, 11);
                  methods.setValue("cpf", raw, { shouldDirty: true, shouldValidate: false });
                }}
              />
              {"cpf" in formState.errors && formState.errors.cpf && (
                <p className="text-xs text-destructive">{String((formState.errors as any).cpf?.message)}</p>
              )}
            </div>

            {/* Senha (com toggle) */}
            <div className="space-y-1.5">
              <Label htmlFor="password">{mode === "create" ? "Senha" : "Senha (opcional)"}</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPwd ? "text" : "password"}
                  placeholder={mode === "create" ? "••••••••" : "deixe em branco para manter"}
                  {...register("password" as const)}
                  className="pr-10"
                />
                <button
                  type="button"
                  aria-label={showPwd ? "Ocultar senha" : "Mostrar senha"}
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted/60 focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {"password" in formState.errors && formState.errors.password && (
                <p className="text-xs text-destructive">
                  {String((formState.errors as any).password?.message)}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="active">Ativo</Label>
              <div className="flex items-center gap-2 rounded-lg border bg-card p-2">
                <input id="active" type="checkbox" className="h-5 w-5 accent-primary" {...register("active")} />
                <span className="text-sm">Usuário ativo</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="createdBy">Criado por</Label>
              <Input id="createdBy" placeholder="id do criador" {...register("createdBy")} />
              {formState.errors.createdBy && <p className="text-xs text-destructive">{String(formState.errors.createdBy.message)}</p>}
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