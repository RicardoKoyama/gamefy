export interface Medal {
  badge: string;        // id/chave
  name: string;
  description: string;
  received: boolean;
  imageURL: string;
}

export interface MedalsResponse {
  medalhas: Medal[];
}

export async function fetchMedals(): Promise<MedalsResponse> {
  await new Promise((r) => setTimeout(r, 400));
  return {
    medalhas: [
      {
        badge: "meta-setembro-2025",
        name: "Meta Mensal Setembro 2025",
        description: "Bateu a meta de vendas referente ao mês de Setembro de 2025",
        received: false,
        imageURL: "https://images.unsplash.com/photo-1604606607779-0ad2047f78ba?q=80&w=640&auto=format&fit=crop",
      },
      {
        badge: "streak-7",
        name: "Streak 7 Dias",
        description: "Concluiu objetivos por 7 dias consecutivos",
        received: true,
        imageURL: "https://images.unsplash.com/photo-1605733160314-4f6b08de0222?q=80&w=640&auto=format&fit=crop",
      },
      {
        badge: "alto-ticket",
        name: "Venda de Alto Ticket",
        description: "Realizou uma venda acima de R$ 8.000,00",
        received: true,
        imageURL: "https://images.unsplash.com/photo-1582401657528-cdb5a1bcca45?q=80&w=640&auto=format&fit=crop",
      },
    ],
  };
}
