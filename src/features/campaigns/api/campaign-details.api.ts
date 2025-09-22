export interface Like { user: string; createdAt: string }
export interface Comment { user: string; name: string; nickname?: string; comment: string; createdAt: string }

export interface UserGoal {
  user: string;
  name: string;
  nickname?: string;
  goal: number;
  value: number;
  finished: boolean;
  imageURL?: string;
}

export interface GroupGoal {
  group: string;
  groupName: string;
  goal: number;
  value: number;
  finished: boolean;
}

export type CampaignStatus = "finished" | "active" | "paused";

export interface CampaignDetail {
  name: string;
  description: string;
  imageURL: string;
  rewardable: boolean;
  showRanking: boolean;
  status: CampaignStatus[];
  recurrent: boolean;
  recurrentConfig?: { inteval: string; limit: number };
  automaticApproval: boolean;
  endDate: string;
  startDate: string;
  showTotal: boolean;
  usersgoals: UserGoal[];
  groupgoals: GroupGoal[];
  likes: Like[];
  comments: Comment[];
}

// mock fetch (troque pelo seu fetch real)
export async function fetchCampaignDetail(id: string): Promise<CampaignDetail> {
  await new Promise((r) => setTimeout(r, 600));
  return {
    name: "Meta Setembro",
    description: "Moedas recebidas no mês de Setembro",
    imageURL: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=1600&auto=format&fit=crop",
    rewardable: true,
    showRanking: true,
    status: ["active"],
    recurrent: true,
    recurrentConfig: { inteval: "mensal", limit: 0 },
    automaticApproval: false,
    startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10).toISOString(),
    showTotal: false,
    usersgoals: [
      { user: "u1", name: "WANIELLEN", goal: 100000, value: 132482, finished: true, imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Wani" },
      { user: "u2", name: "GIOVANA", goal: 100000, value: 97060, finished: false, imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Giovana" },
      { user: "u3", name: "IGOR", goal: 100000, value: 91660, finished: false, imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Igor" },
      { user: "u4", name: "FRANCIELE", goal: 87000, value: 86544, finished: false, imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Fran" },
      { user: "u5", name: "KAMILY", goal: 87000, value: 50426, finished: false, imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Kamily" },
    ],
    groupgoals: [],
    likes: [{ user: "u1", createdAt: new Date().toISOString() }],
    comments: [
      { user: "u2", name: "Giovana", comment: "Bora pra cima 🚀", createdAt: new Date().toISOString() },
    ],
  };
}
