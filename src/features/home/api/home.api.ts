// ===== Logs (feed central) =====
export type SpecialLogType = "meta" | "streak" | "high-sale";

export interface SpecialLog {
  log: string;
  title: string;
  description: string;
  user: string;
  userName: string;
  nickName?: string;
  imageUrl?: string;
  createdAt: string;
  type: SpecialLogType; // "meta" | "streak" | "high-sale"
}

export interface LogsResponse {
  logs: SpecialLog[];
}

// ===== Ranking (painel esquerdo) =====
export interface RankingUser {
  name: string;
  imageUrl?: string;
  value: number; // percentual concluído (0–100) ou pontos
}

export interface RankingResponse {
  rankgin: string;     // mantendo o campo como você mandou
  name: string;
  campaign: string;
  topUsers: RankingUser[];
}

// ======= MOCKS =======
export async function fetchSpecialLogs(): Promise<LogsResponse> {
  await new Promise((r) => setTimeout(r, 400));
  return {
    logs: [
      {
        log: "mission.ultralit.finish",
        title: "Missão Ultralit: Conquiste Mais JLF Coins!",
        description: "IGOR concluiu a jornada com 5/5 tarefas e garantiu bônus.",
        user: "u_2",
        userName: "Igor",
        nickName: "IGÃO",
        imageUrl: "https://api.dicebear.com/7.x/thumbs/svg?seed=Igor",
        createdAt: new Date().toISOString(),
        type: "meta",
      },
      {
        log: "streak.sales.7d",
        title: "Streak de Vendas",
        description: "Giovana bateu vendas por 7 dias seguidos!",
        user: "u_3",
        userName: "Giovana",
        nickName: "Gi",
        imageUrl: "https://api.dicebear.com/7.x/thumbs/svg?seed=Giovana",
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        type: "streak",
      },
      {
        log: "high.sale.ticket",
        title: "Venda de Alto Ticket",
        description: "Franciele fez uma venda acima de R$ 8.000,00.",
        user: "u_4",
        userName: "Franciele",
        imageUrl: "https://api.dicebear.com/7.x/thumbs/svg?seed=Fran",
        createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
        type: "high-sale",
      },
    ],
  };
}

export async function fetchRanking(): Promise<RankingResponse> {
  await new Promise((r) => setTimeout(r, 300));
  return {
    rankgin: "meta-mensal",
    name: "Meta Setembro",
    campaign: "SETEMBRO ESPECIAL PISOS & REVESTIMENTOS",
    topUsers: [
      { name: "WANIELLEN", imageUrl: "https://api.dicebear.com/7.x/thumbs/svg?seed=Wani", value: 119 },
      { name: "GIOVANA", imageUrl: "https://api.dicebear.com/7.x/thumbs/svg?seed=Giovana", value: 80 },
      { name: "IGOR", imageUrl: "https://api.dicebear.com/7.x/thumbs/svg?seed=Igor", value: 91 },
      { name: "FRANCIELE", imageUrl: "https://api.dicebear.com/7.x/thumbs/svg?seed=Fran", value: 86 },
    ],
  };
}
