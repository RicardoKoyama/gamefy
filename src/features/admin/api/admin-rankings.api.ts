import type { CampaignListItem } from "./admin-campaigns.api";

export type RankingMode = "users" | "groups";
export type RankingCampaignKind = "financeira" | "quantitativa";

export interface RankingPayload {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;

  // modo exclusivo:
  mode: RankingMode;

  // participantes (conforme o modo). Aceita ["*"] = todos
  participants: string[];

  // campanhas associadas (ids)
  campaigns: string[];

  // derivado pela validação (ajuda no backend): financeira | quantitativa
  kind: RankingCampaignKind;
}

export type RankingUpsertInput = Omit<RankingPayload, "id">;

let MOCK_RANKINGS: RankingPayload[] = [
  {
    id: "r1",
    name: "Ranking Mensal Setembro",
    description: "Top sellers do mês",
    startDate: new Date().toISOString().slice(0,10),
    endDate: new Date(Date.now()+1000*60*60*24*20).toISOString().slice(0,10),
    mode: "users",
    participants: ["*"],
    campaigns: ["c1"],
    kind: "financeira",
  },
];

const delay = (ms=400)=>new Promise(r=>setTimeout(r,ms));

export async function fetchRankings() {
  await delay();
  return [...MOCK_RANKINGS];
}

export async function fetchRankingById(id: string) {
  await delay();
  return MOCK_RANKINGS.find(r => r.id === id) ?? null;
}

export async function createRanking(input: RankingUpsertInput) {
  await delay();
  const id = `r${Math.random().toString(36).slice(2,7)}`;
  const item: RankingPayload = { ...input, id };
  MOCK_RANKINGS.unshift(item);
  return item;
}

export async function updateRanking(id: string, input: RankingUpsertInput) {
  await delay();
  const idx = MOCK_RANKINGS.findIndex(r => r.id === id);
  if (idx < 0) throw new Error("Ranking não encontrado");
  MOCK_RANKINGS[idx] = { ...input, id };
  return MOCK_RANKINGS[idx];
}

export async function deleteRanking(id: string) {
  await delay();
  MOCK_RANKINGS = MOCK_RANKINGS.filter(r => r.id !== id);
}
