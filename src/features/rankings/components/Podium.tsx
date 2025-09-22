import { RankingItem, RankingType, RankingUser } from "../api/rankings.api";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import React from "react";

/* ---------- helpers ---------- */

function formatValueParts(type: RankingType, value: number) {
  if (type === "coins") {
    return { prefix: "", main: value.toLocaleString("pt-BR"), suffix: " JLFcoin" };
  }
  if (type === "total-value") {
    const nf = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
    const formatted = nf.format(value); // exemplo: "R$ 84.200,00"
    const match = formatted.match(/^([^\d-]+)\s?(.+)$/);
    return { prefix: match?.[1] ?? "R$", main: match?.[2] ?? value.toLocaleString("pt-BR"), suffix: "" };
  }
  return { prefix: "", main: `${value.toLocaleString("pt-BR")}`, suffix: " pts" };
}

function digitCount(s: string) {
  return (s.match(/\d/g) ?? []).length;
}

function calcFontSize(digits: number, big: boolean) {
  // tamanhos em rem pensando em números grandes (5+ dígitos)
  // ajuste fino para não estourar o card e manter legibilidade
  const mapBig = [
    { max: 6, size: 2.25 }, // até 6 dígitos
    { max: 8, size: 2.0 },
    { max: 10, size: 1.75 },
    { max: 12, size: 1.5 },
    { max: 14, size: 1.35 },
    { max: Infinity, size: 1.2 },
  ];
  const mapSmall = [
    { max: 6, size: 1.5 },
    { max: 8, size: 1.35 },
    { max: 10, size: 1.2 },
    { max: 12, size: 1.1 },
    { max: Infinity, size: 1.0 },
  ];
  const table = big ? mapBig : mapSmall;
  return `${table.find((r) => digits <= r.max)!.size}rem`;
}

function Medal({ place }: { place: 1 | 2 | 3 }) {
  const colors: Record<number, string> = {
    1: "bg-amber-400 text-amber-950",
    2: "bg-slate-300 text-slate-800",
    3: "bg-orange-400 text-orange-950",
  };
  return (
    <div className={cn("inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold", colors[place])}>
      <Trophy className="h-3.5 w-3.5" />
      {place === 1 ? "Primeiro" : place === 2 ? "Segundo" : "Terceiro"} lugar
    </div>
  );
}

/* ---------- blocos ---------- */

function useAutoScale() {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const contentRef = React.useRef<HTMLSpanElement | null>(null);
  const [scale, setScale] = React.useState(1);

  React.useLayoutEffect(() => {
    const el = containerRef.current;
    const content = contentRef.current;
    if (!el || !content) return;

    const fit = () => {
      const cw = el.clientWidth;
      const sw = content.scrollWidth;
      if (cw <= 0 || sw <= 0) return;
      const next = Math.min(1, Math.max(0.6, cw / sw)); // nunca menor que 60%
      setScale(next);
    };

    const ro = new ResizeObserver(fit);
    ro.observe(el);
    ro.observe(content);
    fit();
    return () => ro.disconnect();
  }, []);

  return { containerRef, contentRef, scale };
}

function ValueAdaptive({
  type,
  value,
  big,
}: {
  type: RankingType;
  value: number;
  big?: boolean;
}) {
  const { prefix, main, suffix } = formatValueParts(type, value);
  const digits = digitCount(main);
  const baseSize = calcFontSize(digits, !!big); // base pela quantidade de dígitos
  const { containerRef, contentRef, scale } = useAutoScale();

  return (
    <div
      ref={containerRef}
      className="mt-3 w-full"
      /* reserva um pouco de altura para não cortar quando escalar */
      style={{ lineHeight: 1.1 }}
    >
      <span
        ref={contentRef}
        className="[font-variant-numeric:tabular-nums] whitespace-nowrap inline-block will-change-transform"
        style={{
          fontSize: baseSize,
          transform: `scale(${scale})`,
          transformOrigin: "left center",
        }}
        title={`${prefix}${main}${suffix}`}
      >
        <span className="align-baseline text-[0.8em] opacity-80">{prefix}</span>
        <span className="align-baseline font-extrabold tracking-tight">{main}</span>
        <span className="align-baseline text-[0.8em] opacity-80">{suffix}</span>
      </span>
    </div>
  );
}

function PodiumBlock({
  user,
  place,
  type,
  big = false,
}: {
  user?: RankingUser;
  place: 1 | 2 | 3;
  type: RankingType;
  big?: boolean;
}) {
  if (!user) return null;
  return (
    <div
      className={cn(
        "relative rounded-2xl border bg-background p-4 text-center",
        big ? "shadow-md" : "opacity-95"
      )}
      /* IMPORTANTE: permitir que o conteúdo escalado não seja cortado */
      style={{ overflow: "visible" }}
    >
      <div className="mb-2 flex justify-center">
        <img
          src={user.urlAvatar}
          alt={user.name}
          className={cn(
            "rounded-full border object-cover",
            big ? "h-24 w-24 md:h-28 md:w-28" : "h-16 w-16 md:h-20 md:w-20"
          )}
        />
      </div>
      <div className={cn("uppercase tracking-wide", big ? "text-base font-semibold" : "text-sm font-medium")}>
        <span className="supports-[text-wrap:balance]:text-balance">{user.name}</span>
      </div>
      <div className="mt-1">
        <Medal place={place} />
      </div>
      <ValueAdaptive type={type} value={user.value} big={big} />
    </div>
  );
}

function NextChip({ user, place, type }: { user: RankingUser; place: number; type: RankingType }) {
  const { prefix, main, suffix } = formatValueParts(type, user.value);
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-background/60 px-3 py-2 shadow-sm">
      <span className="w-6 text-sm font-semibold text-muted-foreground">{place}º</span>
      <img src={user.urlAvatar} alt={user.name} className="h-8 w-8 rounded-full border object-cover" />
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{user.name}</div>
        <div className="text-xs text-muted-foreground whitespace-nowrap">
          <span>{prefix}</span>
          <span>{main}</span>
          <span>{suffix}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- componente principal ---------- */

export function Podium({ data }: { data: RankingItem }) {
  const sorted = [...data.users].sort((a, b) => b.value - a.value);
  const [first, second, third] = sorted;
  const next = sorted.slice(3, 5);
  const rest = sorted.slice(5);

  const grad =
    data.type === "coins"
      ? "from-amber-50 to-transparent dark:from-amber-900/10"
      : data.type === "achievements"
      ? "from-sky-50 to-transparent dark:from-sky-900/10"
      : "from-emerald-50 to-transparent dark:from-emerald-900/10";

  return (
    <Card className="overflow-hidden border">
      <div className={cn("bg-gradient-to-b p-6", grad)}>
        <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">{data.description}</div>
        <h3 className="text-xl font-bold">{data.name}</h3>

        {/* Pódio */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3 max-w-[980px] mx-auto">
          <div className="order-2 md:order-1 md:translate-y-6">
            <PodiumBlock user={second} place={2} type={data.type} />
          </div>
          <div className="order-1 md:order-2">
            <PodiumBlock user={first} place={1} type={data.type} big />
          </div>
          <div className="order-3 md:order-3 md:translate-y-6">
            <PodiumBlock user={third} place={3} type={data.type} />
          </div>
        </div>

        {/* 4º e 5º */}
        {next.length > 0 && (
          <div className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
            {next.map((u, i) => (
              <NextChip key={u.name} user={u} place={i + 4} type={data.type} />
            ))}
          </div>
        )}
      </div>

      {/* Demais colocados */}
      {rest.length > 0 && (
        <div className="p-4">
          <Separator className="mb-3" />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="w-12 py-2">#</th>
                  <th className="py-2">Colaborador</th>
                  <th className="py-2 text-right">Valor</th>
                </tr>
              </thead>
              <tbody>
                {rest.map((u, idx) => {
                  const { prefix, main, suffix } = formatValueParts(data.type, u.value);
                  return (
                    <tr key={u.name} className="border-t">
                      <td className="py-2">{idx + 6}º</td>
                      <td className="py-2">
                        <div className="flex items-center gap-2">
                          <img src={u.urlAvatar} alt={u.name} className="h-7 w-7 rounded-full border object-cover" />
                          <span className="truncate">{u.name}</span>
                        </div>
                      </td>
                      <td className="py-2 text-right font-medium whitespace-nowrap">
                        <span>{prefix}</span>
                        <span>{main}</span>
                        <span>{suffix}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}
