export interface Campaign {
  campaign: string;   // id/chave
  name: string;
  urlImage: string;
  type: string;       // "Recorrente" | "Pontual" | etc.
  likes: number;
  comments: number;
  daysLeft: number;   // dias restantes (pode ser 0 ou negativo => finalizada)
}

export interface CampaignsResponse {
  campaigns: Campaign[];
}

// Filtros opcionais
export interface CampaignFilters {
  date?: string;      // ISO (não usado no mock)
  type?: string;
  status?: "ativas" | "finalizadas" | "todas";
  search?: string;
}

export async function fetchCampaigns(_filters?: CampaignFilters): Promise<CampaignsResponse> {
  await new Promise((r) => setTimeout(r, 400));
  return {
    campaigns: [
      {
        campaign: "meta-setembro",
        name: "SETEMBRO ESPECIAL PISOS & REVESTIMENTOS",
        urlImage: "https://images.unsplash.com/photo-1596079890744-2c0b1c2f2d3b?q=80&w=1200&auto=format&fit=crop",
        type: "Recorrente",
        likes: 1667,
        comments: 7,
        daysLeft: 10,
      },
      {
        campaign: "kit-mgm",
        name: "Campanha de Vendas – Kit Porta Pronta MGM",
        urlImage: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=1200&auto=format&fit=crop",
        type: "Recorrente",
        likes: 203,
        comments: 1,
        daysLeft: 10,
      },
      {
        campaign: "operacao-pincel",
        name: "Operação Pincel: Conheça Atlas, Pinte sua Performance!",
        urlImage: "https://images.unsplash.com/photo-1562259949-e8e7689d7821?q=80&w=1200&auto=format&fit=crop",
        type: "Pontual",
        likes: 0,
        comments: 0,
        daysLeft: -2, // finalizada
      },
      {
        campaign: "curso-ead-kerakoll",
        name: "Missão Z: Domine os Produtos, Vença nas Vendas",
        urlImage: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?q=80&w=1200&auto=format&fit=crop",
        type: "Pontual",
        likes: 14,
        comments: 0,
        daysLeft: 3,
      },
      {
        campaign: "show-ofertas-junho",
        name: "Meta Mensal de Junho – Desafio Recomeçou",
        urlImage: "https://images.unsplash.com/photo-1532372576444-dda954194ad0?q=80&w=1200&auto=format&fit=crop",
        type: "Recorrente",
        likes: 2269,
        comments: 2,
        daysLeft: 0,
      },
    ],
  };
}
