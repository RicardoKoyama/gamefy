export interface AnnouncementMedia {
  imageURL: string;
  imageName?: string;
}
export interface AnnouncementReply {
  imageURL?: string;
  user: string;
  nameUser: string;
  nickNameUser?: string;
  comment: string;
  createdAt?: string;
}
export interface AnnouncementPost {
  id: string;
  user: string;
  nameUser: string;
  nickNameUser?: string;
  imageURL?: string; // avatar
  title: string;
  description: string;
  likes: number;
  createdAt: string;
  images?: AnnouncementMedia[];
  comments: AnnouncementReply[];
}

export interface AnnouncementsResponse {
  comments: AnnouncementPost[]; // mantendo o nome exato do seu backend
}

// MOCK: troque pelo fetch real
export async function fetchAnnouncements(): Promise<AnnouncementsResponse> {
  await new Promise((r) => setTimeout(r, 600));
  return {
    comments: [
      {
        id: "p1",
        user: "u1",
        nameUser: "Marketing JLF",
        nickNameUser: "mkt",
        imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Marketing",
        title: "Nova Campanha Setembro 🎯",
        description:
          "Lançamos a campanha de Setembro! Participe para acumular JLFcoins e concorrer a prêmios.",
        likes: 23,
        createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        images: [
          { imageURL: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?q=80&w=1200&auto=format&fit=crop", imageName: "banner" },
          { imageURL: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop" },
        ],
        comments: [
          {
            imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Giovana",
            user: "u2",
            nameUser: "Giovana",
            nickNameUser: "gi",
            comment: "Partiu top 1 🚀",
            createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          },
        ],
      },
      {
        id: "p2",
        user: "u3",
        nameUser: "Diretoria",
        nickNameUser: "dir",
        imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Diretoria",
        title: "Parabéns, time! 🏆",
        description: "Batemos a meta trimestral. Obrigado pelo esforço de todos!",
        likes: 58,
        createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
        images: [
          { imageURL: "https://images.unsplash.com/photo-1557800636-894a64c1696f?q=80&w=1200&auto=format&fit=crop" },
        ],
        comments: [],
      },
    ],
  };
}
