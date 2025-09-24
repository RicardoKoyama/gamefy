import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-store";

const items = [
  { key: "admin-home",  label: "Geral",       path: "/admin" },
  { key: "admin-camps", label: "Campanhas",   path: "/admin/campanhas" },
  { key: "admin-medals",label: "Medalhas",    path: "/admin/medalhas" },
  { key: "admin-ranks", label: "Rankings",    path: "/admin/rankings" },
  { key: "admin-comms", label: "Comunicados", path: "/admin/comunicados" },
  { key: "admin-users", label: "Usuários",    path: "/admin/usuarios" },
  { key: "admin-groups", label: "Grupos",    path: "/admin/grupos" },
];

export function AdminSidebar() {
  const { user } = useAuth();
  const current = window.location.pathname;

  return (
    <aside className="rounded-xl border bg-card p-4">
      {/* Perfil do conectado */}
      <div className="flex items-center gap-3">
        <img
          src={user?.imageUrl || "https://api.dicebear.com/7.x/thumbs/svg?seed=User"}
          alt={user?.name || "Usuário"}
          className="h-12 w-12 rounded-full border object-cover"
        />
        <div className="min-w-0">
          <div className="truncate font-semibold">{user?.name ?? "Administrador"}</div>
          <div className="text-xs text-muted-foreground truncate">{user?.role === "admin" ? "Administrador" : "Vendedor"}</div>
        </div>
      </div>

      <div className="mt-3">
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => (window.location.href = "/")}
        >
          Visão de Usuário
        </Button>
      </div>

      <Separator className="my-4" />

      <nav className="space-y-1">
        {items.map((it) => {
          const active = current === it.path;
          return (
            <Button
              key={it.key}
              variant="ghost"
              className={cn(
                "w-full justify-start",
                active ? "bg-accent text-accent-foreground" : "hover:bg-accent hover:text-accent-foreground"
              )}
              onClick={() => (window.location.href = it.path)}
            >
              {it.label}
            </Button>
          );
        })}
      </nav>
    </aside>
  );
}
