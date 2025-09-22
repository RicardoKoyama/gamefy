import { useAuth } from "@/lib/auth-store";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";

interface Item {
  key: string;
  label: string;
  path: string;
  adminOnly?: boolean;
}

const items: Item[] = [
  { key: "campaigns", label: "Campanhas", path: "/campanhas" },
  { key: "rankings", label: "Rankings", path: "/rankings" },
  { key: "announcements", label: "Comunicados", path: "/comunicados" },
  { key: "badges", label: "Medalhas", path: "/medalhas" },
  { key: "sequences", label: "Sequências", path: "/sequencias" },
  { key: "admin", label: "Admin", path: "/admin", adminOnly: true },
];

export function LeftSidebar() {
  const { user, isAdmin } = useAuth();

  // estado de censura das moedas (persistido)
  const [hideCoins, setHideCoins] = useState<boolean>(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("jlf_hide_coins");
      if (saved != null) setHideCoins(saved === "1");
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("jlf_hide_coins", hideCoins ? "1" : "0");
    } catch {}
  }, [hideCoins]);

  const coins = user?.coins ?? 0;
  const coinsFmt = coins.toLocaleString("pt-BR");
  const masked = "— — — —";

  return (
    <aside className="rounded-xl border bg-card text-card-foreground p-4">
      {/* Perfil */}
      <div className="flex items-center gap-3">
        <img
          src={user?.imageUrl}
          alt={user?.name}
          className="h-12 w-12 rounded-full object-cover border"
        />
        <div className="min-w-0">
          <div className="font-semibold truncate">{user?.name ?? "Usuário"}</div>
          <div className="text-xs text-muted-foreground truncate">
            {user?.role === "admin" ? "Administrador" : "Vendedor"}
          </div>
        </div>
      </div>

      {/* JLFcoins + botão de ocultar/exibir */}
      <div className="mt-3 rounded-lg bg-muted/40 p-3 text-sm relative">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs text-muted-foreground">JLFcoins</div>
            <div className="text-xl font-bold leading-6 select-none">
              {hideCoins ? masked : coinsFmt}
            </div>
          </div>

          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8 shrink-0"
            title={hideCoins ? "Exibir moedas" : "Ocultar moedas"}
            aria-label={hideCoins ? "Exibir moedas" : "Ocultar moedas"}
            onClick={() => setHideCoins((v) => !v)}
          >
            {hideCoins ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </Button>
        </div>

        {/* dica opcional, some quando oculto */}
        {!hideCoins && (
          <div className="mt-1 text-xs text-muted-foreground">
            {coins === 0 ? "Sem JLFcoins por enquanto" : `${coinsFmt} JLFcoin`}
          </div>
        )}
      </div>

      <Separator className="my-4" />

      {/* Menu */}
      <nav className="space-y-2">
        {items
          .filter((it) => (it.adminOnly ? isAdmin() : true))
          .map((it) => (
            <Button
              key={it.key}
              variant="ghost"
              className={cn(
                "w-full justify-start font-medium",
                "hover:bg-accent hover:text-accent-foreground"
              )}
              onClick={() => (window.location.href = it.path)}
            >
              {it.label}
            </Button>
          ))}
      </nav>
    </aside>
  );
}
