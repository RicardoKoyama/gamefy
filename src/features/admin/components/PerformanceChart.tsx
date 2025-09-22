import { Card } from "@/components/ui/card";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ReferenceLine } from "recharts";
import type { AdminMonthlyMetrics } from "../api/admin-metrics.api";

// gera dados diários simples a partir do valueDay do usuário
function buildDailySeries(data: AdminMonthlyMetrics) {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  const days = (end.getDate()); // mês corrente no mock
  const labels = Array.from({ length: days }, (_, i) => `${i + 1}`);

  return labels.map((d, i) => {
    const point: any = { dia: d };
    data.users.forEach((u) => {
      // cumulativo aproximado
      const base = Math.max(0, u.saleValue - u.returnValue);
      const daily = Math.max(0, u.valueDay);
      const progress = Math.min(base, daily * (i + 1)); // mock cumulativo
      point[u.name] = progress;
    });
    return point;
  });
}

export function PerformanceChart({ data }: { data: AdminMonthlyMetrics }) {
  const series = buildDailySeries(data);
  const goalLine = Math.max(...data.users.map((u) => u.goal || 0));

  return (
    <Card className="overflow-hidden border">
      <div className="p-4">
        <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
          Desempenho mensal por vendedor
        </div>
        <div className="h-[320px] w-full">
          <ResponsiveContainer>
            <LineChart data={series} margin={{ left: 8, right: 16, top: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="dia" />
              <YAxis />
              <Tooltip />
              <Legend />
              <ReferenceLine y={goalLine} stroke="var(--color-destructive)" strokeDasharray="5 5" label="Meta maior" />
              {data.users.map((u, idx) => (
                <Line
                  key={u.user}
                  type="monotone"
                  dataKey={u.name}
                  stroke={`hsl(${(idx * 60) % 360} 70% 50%)`}
                  dot={false}
                  strokeWidth={2}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
