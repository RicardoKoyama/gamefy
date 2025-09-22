// Tipos
export type RankingType = "coins" | "achievements" | "total-value";

export interface RankingUser {
  name: string;
  urlAvatar?: string;
  value: number;
}

export interface RankingItem {
  ranking: string;      // id/chave
  name: string;
  description: string;
  type: RankingType;    // "coins" | "achievements" | "total-value"
  users: RankingUser[]; // já ordenados desc no backend (se possível)
}

export interface RankingsResponse {
  rankings: RankingItem[];
}

// Fetch (mock)
export async function fetchRankings(): Promise<RankingsResponse> {
  await new Promise((r) => setTimeout(r, 400));
  return {
    rankings: [
      {
        ranking: "meta-setembro",
        name: "Meta Setembro",
        description: "Moedas recebidas no mês de Setembro",
        type: "coins",
        users: [
          { name: "WANIELLEN", urlAvatar: "https://api.dicebear.com/7.x/thumbs/svg?seed=Wani", value: 132482 },
          { name: "GIOVANA", urlAvatar: "https://api.dicebear.com/7.x/thumbs/svg?seed=Giovana", value: 97060 },
          { name: "IGOR", urlAvatar: "https://api.dicebear.com/7.x/thumbs/svg?seed=Igor", value: 91660 },
          { name: "FRANCIELE", urlAvatar: "https://api.dicebear.com/7.x/thumbs/svg?seed=Fran", value: 86544 },
          { name: "KAMILY", urlAvatar: "https://api.dicebear.com/7.x/thumbs/svg?seed=Kamily", value: 50426 },
          { name: "JAQUELINE", urlAvatar: "https://api.dicebear.com/7.x/thumbs/svg?seed=Jaqueline", value: 42887 },
        ],
      },
      {
        ranking: "vendas-alto-ticket",
        name: "Vendas de Alto Ticket",
        description: "Maior valor total vendido no período",
        type: "total-value",
        users: [
          { name: "IGOR", urlAvatar: "https://api.dicebear.com/7.x/thumbs/svg?seed=Igor", value: 184200.1 },
          { name: "GIOVANA", urlAvatar: "https://api.dicebear.com/7.x/thumbs/svg?seed=Giovana", value: 81100 },
          { name: "FRANCIELE", urlAvatar: "https://api.dicebear.com/7.x/thumbs/svg?seed=Fran", value: 78800 },
          { name: "WANIELLEN", urlAvatar: "https://api.dicebear.com/7.x/thumbs/svg?seed=Wani", value: 77500 },
          { name: "KAMILY", urlAvatar: "https://api.dicebear.com/7.x/thumbs/svg?seed=Kamily", value: 72900.1 },
        ],
      },
    ],
  };
}
