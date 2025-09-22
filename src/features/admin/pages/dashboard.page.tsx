import { useQuery } from "@tanstack/react-query";
import { fetchAdminMonthlyMetrics } from "../api/admin-metrics.api";
import { AdminSidebar } from "../components/AdminSidebar";
import { PerformanceChart } from "../components/PerformanceChart";
import { SellerCard } from "../components/SellerCard";

function Skeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="lg:col-span-3">
        <div className="h-64 animate-pulse rounded-xl border bg-muted/30" />
      </div>
      <div className="lg:col-span-9 space-y-4">
        <div className="h-20 animate-pulse rounded-xl border bg-muted/30" />
        <div className="h-[320px] animate-pulse rounded-xl border bg-muted/30" />
        <div className="grid gap-3 md:grid-cols-2">
          <div className="h-40 animate-pulse rounded-xl border bg-muted/30" />
          <div className="h-40 animate-pulse rounded-xl border bg-muted/30" />
        </div>
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const q = useQuery({ queryKey: ["admin-metrics"], queryFn: fetchAdminMonthlyMetrics });

  if (q.isLoading || !q.data) return <Skeleton />;

  const data = q.data;
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">

      {/* Conteúdo */}
      <div className="lg:col-span-9 space-y-4">
        {/* Header minimalista (progressive disclosure) */}
        <div className="rounded-xl border bg-card p-4">
          <h1 className="text-2xl font-extrabold tracking-wide">Dashboard Administrativa</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {start.toLocaleDateString("pt-BR")} — {end.toLocaleDateString("pt-BR")}
          </p>
        </div>

        {/* Gráfico de desempenho mensal */}
        <PerformanceChart data={data} />

        {/* Lista de vendedores (colapsáveis) */}
        <div className="columns-1 md:columns-2 gap-3 [column-fill:_balance]">
        {data.users.map((u) => (
            <div key={u.user} className="mb-3 break-inside-avoid">
            <SellerCard u={u} periodStart={start} periodEnd={end} />
            </div>
        ))}
        </div>
      </div>
    </div>
  );
}
