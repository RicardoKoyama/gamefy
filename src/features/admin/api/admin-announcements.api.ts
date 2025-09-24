import { useAuth } from "@/lib/auth-store"; // apenas p/ dica; não usado aqui no mock

export interface AnnouncementImage {
  hash: string;
  name: string;
  url: string;
}

export interface AnnouncementPayload {
  id: string;            // gerado no backend
  user: string;          // id do autor
  title: string;
  content: string;
  images: AnnouncementImage[];
  createdAt?: string;    // opcional (exibição)
}

export type AnnouncementUpsertInput = Omit<AnnouncementPayload, "id" | "createdAt">;

let MOCK_ANN: AnnouncementPayload[] = [
  {
    id: "a1",
    user: "u1",
    title: "Abertura da campanha Primavera",
    content: "Preparem-se! Nova campanha começa segunda-feira.",
    images: [
      { hash: "img1", name: "banner", url: "https://images.unsplash.com/photo-1499084732479-de2c02d45fc4?w=1200&auto=format&fit=crop" },
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: "a2",
    user: "u2",
    title: "Parabéns ao time",
    content: "Batemos a meta semanal. Continuem assim!",
    images: [],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

const delay = (ms=400)=>new Promise(r=>setTimeout(r,ms));

export async function fetchAnnouncements(): Promise<AnnouncementPayload[]> {
  await delay();
  return [...MOCK_ANN];
}

export async function fetchAnnouncementById(id: string): Promise<AnnouncementPayload | null> {
  await delay();
  return MOCK_ANN.find(a => a.id === id) ?? null;
}

export async function createAnnouncement(input: AnnouncementUpsertInput): Promise<AnnouncementPayload> {
  await delay();
  const id = `a${Math.random().toString(36).slice(2,7)}`;
  const item: AnnouncementPayload = { ...input, id, createdAt: new Date().toISOString() };
  MOCK_ANN.unshift(item);
  return item;
}

export async function updateAnnouncement(id: string, input: AnnouncementUpsertInput): Promise<AnnouncementPayload> {
  await delay();
  const idx = MOCK_ANN.findIndex(a => a.id === id);
  if (idx < 0) throw new Error("Comunicado não encontrado");
  MOCK_ANN[idx] = { ...input, id, createdAt: MOCK_ANN[idx].createdAt };
  return MOCK_ANN[idx];
}

export async function deleteAnnouncement(id: string): Promise<void> {
  await delay();
  MOCK_ANN = MOCK_ANN.filter(a => a.id !== id);
}
