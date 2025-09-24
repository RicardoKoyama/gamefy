export interface GroupPayload {
  id: string;           // gerado no backend
  user: string;         // criador/dono do grupo (id do usuário)
  name: string;
  description: string;
  users: string[];      // ids de usuários participantes
  createdAt?: string;
}

export type GroupUpsertInput = Omit<GroupPayload, "id" | "createdAt">;

let MOCK_GROUPS: GroupPayload[] = [
  {
    id: "g-admin-1",
    user: "u1",
    name: "Loja Centro",
    description: "Equipe da unidade Centro",
    users: ["u1", "u2", "u3"],
    createdAt: new Date().toISOString(),
  },
  {
    id: "g-admin-2",
    user: "u2",
    name: "E-commerce",
    description: "Time online",
    users: ["u2", "u4"],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

const delay = (ms=400)=>new Promise(r=>setTimeout(r,ms));

export async function fetchGroups(): Promise<GroupPayload[]> {
  await delay();
  return [...MOCK_GROUPS];
}

export async function fetchGroupById(id: string): Promise<GroupPayload | null> {
  await delay();
  return MOCK_GROUPS.find(g => g.id === id) ?? null;
}

export async function createGroup(input: GroupUpsertInput): Promise<GroupPayload> {
  await delay();
  const id = `g-${Math.random().toString(36).slice(2,7)}`;
  const item: GroupPayload = { ...input, id, createdAt: new Date().toISOString() };
  MOCK_GROUPS.unshift(item);
  return item;
}

export async function updateGroup(id: string, input: GroupUpsertInput): Promise<GroupPayload> {
  await delay();
  const idx = MOCK_GROUPS.findIndex(g => g.id === id);
  if (idx < 0) throw new Error("Grupo não encontrado");
  MOCK_GROUPS[idx] = { ...input, id, createdAt: MOCK_GROUPS[idx].createdAt };
  return MOCK_GROUPS[idx];
}

export async function deleteGroup(id: string): Promise<void> {
  await delay();
  MOCK_GROUPS = MOCK_GROUPS.filter(g => g.id !== id);
}
