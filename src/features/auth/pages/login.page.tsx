import { Card } from "@/components/ui/card";
import { LoginForm } from "../components/login-form";

export function LoginPage() {
  return (
    <div className="grid place-items-center min-h-[70vh]">
      <Card className="w-full max-w-md p-6 space-y-4">
        <div>
          <h1 className="text-xl font-semibold">Acessar</h1>
          <p className="text-sm text-muted-foreground">
            Use suas credenciais para entrar.
          </p>
        </div>
        <LoginForm />
      </Card>
    </div>
  );
}
