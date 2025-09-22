// src/features/admin/components/SellerCard.tsx
import { Card } from "@/components/ui/card";
import type { AdminUserMetric } from "../api/admin-metrics.api";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

const fmtBRL = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function pctHit(u: AdminUserMetric) {
  const net = Math.max(0, u.saleValue - u.returnValue);
  if (u.goal <= 0) return 0;
  return (net / u.goal) * 100;
}

function daysBetweenInclusive(a: Date, b: Date) {
  const start = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const end = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  const ms = end.getTime() - start.getTime();
  return Math.max(1, Math.floor(ms / 86400000) + 1);
}

/**
 * Collapsible com altura medida (sem "pulos"):
 * - mede scrollHeight do conteúdo e anima height do wrapper
 * - evita jitter ao abrir/fechar rapidamente
 */
function useMeasuredHeight(open: boolean) {
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;

    const measure = () => setHeight(el.scrollHeight);
    // mede agora e também quando fontes/imagens carregarem
    measure();

    // observer para mudanças de tamanho internas
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  return { innerRef, height: open ? height : 0 };
}

export function SellerCard({
  u,
  periodStart,
  periodEnd,
}: {
  u: AdminUserMetric;
  periodStart: Date;
  periodEnd: Date;
}) {
  const [open, setOpen] = useState(false);

  const info = useMemo(() => {
    const gross = Math.max(0, u.saleValue);
    const returns = Math.max(0, u.returnValue);
    const net = Math.max(0, gross - returns);
    const hit = net >= u.goal;
    const remaining = Math.max(0, u.goal - net);
    const today = new Date();
    const end = periodEnd;
    const daysLeft = Math.max(1, daysBetweenInclusive(today > end ? end : today, end));
    const needPerDay = remaining / daysLeft;
    return { gross, returns, net, hit, pct: pctHit(u), remaining, daysLeft, needPerDay };
  }, [u, periodEnd]);

  const { innerRef, height } = useMeasuredHeight(open);

  return (
    <Card
      className={cn(
        "overflow-hidden border transition-all",
        info.hit ? "ring-2 ring-amber-400/70" : ""
      )}
    >
      {/* Cabeçalho clicável */}
      <button
        className="flex w-full items-center gap-3 p-4 text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={`seller-${u.user}-details`}
      >
        <div className="relative">
          {/* destaque pra quem bateu meta */}
          {info.hit && (
            <div className="absolute -left-2 -top-2 rounded-full bg-amber-400/90 p-1 text-amber-950 shadow">
              <Trophy className="h-3.5 w-3.5" />
            </div>
          )}
          {/* AVATAR */}
          {u.imageURL ? (
            <img
              src={u.imageURL}
              alt={u.name}
              className="h-12 w-12 rounded-full border object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full border bg-background font-bold">
              {u.name[0]}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-4">
            <div className="truncate font-semibold">{u.name}</div>
            <div
              className={cn(
                "text-sm font-semibold",
                info.hit ? "text-amber-600" : "text-muted-foreground"
              )}
            >
              {info.pct.toFixed(1)}%
            </div>
          </div>

          {/* Totais rápidos (Vendas / Devoluções) */}
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>
              <span className="font-medium text-foreground">Vendas:</span>{" "}
              {fmtBRL(info.gross)}
            </span>
            <span>
              <span className="font-medium text-foreground">Devoluções:</span>{" "}
              {fmtBRL(info.returns)}
            </span>
          </div>

          {/* Meta (líquido) + barra */}
          <div className="mt-1 text-xs text-muted-foreground">
            {fmtBRL(info.net)} / {fmtBRL(u.goal)}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded bg-muted">
            <div
              className={cn("h-full rounded", info.hit ? "bg-amber-500" : "bg-primary")}
              style={{ width: `${Math.min(100, info.pct)}%` }}
            />
          </div>
        </div>

        <ChevronDown
          className={cn("h-4 w-4 shrink-0 transition-transform", open ? "rotate-180" : "")}
        />
      </button>

      {/* Corpo colapsável com altura medida */}
      <motion.div
        id={`seller-${u.user}-details`}
        initial={false}
        animate={{ height }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        style={{ overflow: "hidden", willChange: "height" }}
      >
        <div ref={innerRef}>
          {/* padding animado suave para não “pular” */}
          <motion.div
            initial={{ opacity: 0, paddingTop: 0, paddingBottom: 0 }}
            animate={{ opacity: 1, paddingTop: 12, paddingBottom: 16 }}
            transition={{ duration: 0.18 }}
            className="px-4"
          >
            {/* Blocos de métricas */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border bg-card p-3">
                <div className="text-xs text-muted-foreground">Ticket médio</div>
                <div className="text-lg font-semibold">{fmtBRL(u.avarageTicket)}</div>
              </div>
              <div className="rounded-lg border bg-card p-3">
                <div className="text-xs text-muted-foreground">Comissão</div>
                <div className="text-lg font-semibold">{fmtBRL(u.comission)}</div>
              </div>
              <div className="rounded-lg border bg-card p-3">
                <div className="text-xs text-muted-foreground">Itens médios</div>
                <div className="text-lg font-semibold">{u.avarageItems.toFixed(2)}</div>
              </div>
              <div className="rounded-lg border bg-card p-3">
                <div className="text-xs text-muted-foreground">BDI</div>
                <div className="text-lg font-semibold">{(u.bdi * 100).toFixed(1)}%</div>
              </div>
            </div>

            {/* Resumo de objetivo */}
            <div className="mt-3 rounded-lg border bg-card p-3">
              <div className="text-xs text-muted-foreground">
                Falta para a meta (líquido): <strong>{fmtBRL(info.remaining)}</strong>
              </div>
              <div className="text-xs text-muted-foreground">
                Dias restantes: <strong>{info.daysLeft}</strong>
              </div>
              <div className="text-sm font-medium">
                Necessário por dia:{" "}
                <span className={info.hit ? "text-emerald-600" : "text-primary"}>
                  {isFinite(info.needPerDay) ? fmtBRL(info.needPerDay) : "R$ 0,00"}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </Card>
  );
}
