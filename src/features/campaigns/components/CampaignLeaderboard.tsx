import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CampaignDetail, UserGoal } from "../api/campaign-details.api";
import { cn } from "@/lib/utils";
import { Trophy } from "lucide-react";
import { useMemo } from "react";
import { motion, Variants } from "framer-motion";
import { Crown } from "lucide-react";


function pct(u: UserGoal) {
  const g = Math.max(0, u.goal || 0);
  const v = Math.max(0, u.value || 0);
  if (g === 0) return 0;
  return (v / g) * 100;
}
function sortByPct(users: UserGoal[]) {
  return [...users].sort((a, b) => pct(b) - pct(a)); // desc
}

function Medal({ place }: { place: 1 | 2 | 3 }) {
  const map = {
    1: "bg-amber-400 text-amber-950",
    2: "bg-slate-300 text-slate-800",
    3: "bg-orange-400 text-orange-950",
  } as const;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold", map[place])}>
      <Trophy className="h-3.5 w-3.5" />
      {place}º
    </span>
  );
}

const containerStagger: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const podiumVariants = (place: 1 | 2 | 3): Variants => ({
  hidden: { opacity: 0, y: place === 1 ? 20 : 30, scale: place === 1 ? 0.95 : 0.92 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 120, damping: 12 } },
  hover: { y: place === 1 ? -4 : -2, rotate: place === 1 ? 0.3 : 0, transition: { type: "spring", stiffness: 200, damping: 12 } },
});

function ProgressBar({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value)); // <= NUNCA passa de 100
  return (
    <div className="mt-3 h-2 w-full overflow-hidden rounded bg-muted">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="h-full rounded bg-gradient-to-r from-primary to-primary/70"
      />
    </div>
  );
}

function PodiumItem({ u, place, big }: { u: UserGoal; place: 1|2|3; big?: boolean }) {
  const percent = pct(u);
  return (
    <motion.div
      variants={podiumVariants(place)}
      whileHover="hover"
      className={cn(
        "group relative rounded-2xl border bg-background p-4 text-center transition-all",
        big ? "shadow-md" : "opacity-95"
      )}
      style={{ overflow: "visible" }}
    >
      {/* halo animado do 1º */}
      {place === 1 && (
      <div
        className={cn(
          "pointer-events-none absolute left-1/2 -translate-x-1/2",
          // posiciona acima do avatar, variando tamanho pelo 'big'
          big ? "-top-2" : "-top-1"
        )}
        aria-hidden="true"
      >
        {/* aura suave atrás da coroa */}
        <div className="absolute -inset-2 rounded-full bg-amber-400/15 blur-md" />
        <Crown
          className={cn(
            "relative drop-shadow transition-transform duration-200 group-hover:-translate-y-0.5",
            big ? "h-10 w-10" : "h-7 w-7",
            "text-amber-400"
          )}
          strokeWidth={1.75}
        />
      </div>
    )}

      <div className="relative">
        <div className="mb-2 flex justify-center">
          <img
            src={u.imageURL || `https://api.dicebear.com/7.x/thumbs/svg?seed=${encodeURIComponent(u.name)}`}
            alt={u.name}
            className={cn("rounded-full border object-cover", big ? "h-24 w-24 md:h-28 md:w-28" : "h-16 w-16 md:h-20 md:w-20")}
          />
        </div>
        <div className={cn("uppercase tracking-wide", big ? "text-base font-semibold" : "text-sm font-medium")}>
          {u.name}
        </div>
        <div className="mt-1"><Medal place={place} /></div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.06 }}
          className={cn("mt-2 font-extrabold tracking-tight [font-variant-numeric:tabular-nums]", big ? "text-2xl" : "text-xl")}
        >
          {percent.toFixed(1)}%
        </motion.div>

        <div className="mt-1 text-xs text-muted-foreground">
          {u.value.toLocaleString("pt-BR")} / {u.goal.toLocaleString("pt-BR")}
        </div>

        <ProgressBar value={percent} />
      </div>
    </motion.div>
  );
}

export function CampaignLeaderboard({ data }: { data: CampaignDetail }) {
  const sorted = useMemo(() => sortByPct(data.usersgoals), [data.usersgoals]);
  const [first, second, third] = sorted;
  const rest = sorted.slice(3);

  if (!data.showRanking) {
    return (
      <Card className="p-6 text-center text-sm text-muted-foreground">
        Ranking oculto para esta campanha.
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border">
      <div className="p-6">
        <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
          Disputa ativa — ordenado por <strong>% da meta</strong>
        </div>

        {/* PÓDIO */}
        <motion.div
          variants={containerStagger}
          initial="hidden"
          animate="show"
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          <div className="order-2 md:order-1 md:translate-y-6">{second && <PodiumItem u={second} place={2} />}</div>
          <div className="order-1 md:order-2">{first && <PodiumItem u={first} place={1} big />}</div>
          <div className="order-3 md:order-3 md:translate-y-6">{third && <PodiumItem u={third} place={3} />}</div>
        </motion.div>

        {/* LISTA COMPLETA */}
        {rest.length > 0 && (
          <>
            <Separator className="my-6" />
            <motion.div variants={containerStagger} initial="hidden" animate="show" className="space-y-2">
              {rest.map((u, idx) => {
                const rank = idx + 4;
                const percent = pct(u);
                return (
                  <motion.div
                    key={u.user}
                    variants={{
                      hidden: { opacity: 0, x: 20 },
                      show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 140, damping: 16 } },
                    }}
                    className="flex items-center gap-3 rounded-xl border bg-background px-3 py-2"
                  >
                    <span className="w-6 text-sm font-semibold text-muted-foreground">{rank}º</span>
                    <img
                      src={u.imageURL || `https://api.dicebear.com/7.x/thumbs/svg?seed=${encodeURIComponent(u.name)}`}
                      alt={u.name}
                      className="h-8 w-8 rounded-full border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <div className="truncate font-medium">{u.name}</div>
                        <div className="text-sm font-semibold">{percent.toFixed(1)}%</div>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded bg-muted">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
                          transition={{ duration: 0.7, ease: "easeOut" }}
                          className="h-full rounded bg-primary"
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </>
        )}
      </div>
    </Card>
  );
}
