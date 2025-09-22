export type CampaignType = "marca" | "produto" | "financeira";

export interface CampaignPayload {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  type: CampaignType;
  startDate: string;
  endDate: string;
  recurrent: boolean;
  autoApprover: boolean;

  groupsPermission: string[];
  usersPermission: string[];

  usersParticipants: string[];
  groupsParticipants: string[];

  showTotal: boolean;
  showButton: boolean;
  usersGoals: { user: string; goal: number }[];   
  groupsGoals: { group: string; goal: number }[];
}

// Para criação/edição vinda do form (sem id)
export type CampaignUpsertInput = Omit<CampaignPayload, "id">;

export interface CampaignListItem {
  id: string;
  name: string;
  type: CampaignType;
  imageUrl?: string;
  startDate: string;
  endDate: string;
}

let MOCK_DB: CampaignPayload[] = [
  {
    id: "c1",
    name: "Campanha Setembro",
    description: "Vender a linha Premium.",
    imageUrl:
      "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?q=80&w=1200&auto=format&fit=crop",
    type: "financeira",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 20)
      .toISOString()
      .slice(0, 10),
    recurrent: false,
    autoApprover: true,
    groupsPermission: ["g1", "g2"],
    usersPermission: ["u1", "u2"],
    showTotal: true,
    showButton: true,
    usersGoals: [
      { user: "u1", goal: 100000 },
      { user: "u2", goal: 80000 },
    ],
    groupsGoals: [{ group: "g1", goal: 150000 }],
    usersParticipants: ["u1","u2"],
    groupsParticipants: ["g1"],
  },
  {
    id: "c2",
    name: "Marca X Outubro",
    description: "Foco na marca X",
    type: "marca",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 40)
      .toISOString()
      .slice(0, 10),
    recurrent: true,
    autoApprover: false,
    groupsPermission: ["g3"],
    usersPermission: [],
    showTotal: false,
    showButton: true,
    usersGoals: [],
    groupsGoals: [{ group: "g3", goal: 500 }],
    usersParticipants: [],
    groupsParticipants: ["g3"],
  },
];

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export async function fetchCampaigns(): Promise<CampaignListItem[]> {
  await delay();
  return MOCK_DB.map(({ id, name, type, imageUrl, startDate, endDate }) => ({
    id,
    name,
    type,
    imageUrl,
    startDate,
    endDate,
  }));
}

export async function fetchCampaignById(
  id: string
): Promise<CampaignPayload | null> {
  await delay();
  return MOCK_DB.find((c) => c.id === id) ?? null;
}

export async function createCampaign(
  payload: CampaignUpsertInput
): Promise<CampaignPayload> {
  await delay();
  const id = `c${Math.random().toString(36).slice(2, 7)}`;
  const item: CampaignPayload = { ...payload, id };
  MOCK_DB.unshift(item);
  return item;
}

export async function updateCampaign(
  id: string,
  payload: CampaignUpsertInput
): Promise<CampaignPayload> {
  await delay();
  const idx = MOCK_DB.findIndex((c) => c.id === id);
  if (idx >= 0) {
    MOCK_DB[idx] = { ...payload, id };
    return MOCK_DB[idx];
  }
  throw new Error("Campanha não encontrada");
}

export async function deleteCampaign(id: string): Promise<void> {
  await delay();
  MOCK_DB = MOCK_DB.filter((c) => c.id !== id);
}
