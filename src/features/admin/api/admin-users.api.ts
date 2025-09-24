const onlyDigits = (s: string) => String(s ?? "").replace(/\D+/g, "");

export interface UserPayload {
  id: string;
  name: string;
  email: string;
  nickName: string;
  password: string; // hash no backend real
  active: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  deletedAt: string | null;
  phone: string;
  cpf: string;
}

export type UserUpsertInput = Omit<UserPayload, "id" | "createdAt" | "updatedAt" | "deletedAt" | "password"> & {
  password?: string;
  phone: string;
  cpf: string;
};

let MOCK_USERS: UserPayload[] = [
  {
    id: "u1",
    name: "Jaqueline Silva",
    email: "jaqueline@jlf.com",
    nickName: "jaque",
    password: "hashed-123",
    active: true,
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    createdBy: "admin",
    updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    deletedAt: null,
    phone: "5598987654321", // só dígitos
    cpf: "12345678901",
  },
  {
    id: "u2",
    name: "Renato Costa",
    email: "renato@jlf.com",
    nickName: "renatinho",
    password: "hashed-abc",
    active: true,
    createdAt: new Date(Date.now() - 86400000 * 60).toISOString(),
    createdBy: "admin",
    updatedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    deletedAt: null,
    phone: "5511987654321",
    cpf: "98765432100",
  },
];


const delay = (ms=300)=>new Promise(r=>setTimeout(r,ms));

export async function fetchUsers(): Promise<UserPayload[]> {
  await delay();
  return [...MOCK_USERS];
}

export async function fetchUserById(id: string): Promise<UserPayload | null> {
  await delay();
  return MOCK_USERS.find(u => u.id === id) ?? null;
}

export async function createUser(input: UserUpsertInput): Promise<UserPayload> {
  await delay();
  const id = `u-${Math.random().toString(36).slice(2,7)}`;
  const now = new Date().toISOString();
  const item: UserPayload = {
    id,
    name: input.name,
    email: input.email,
    nickName: input.nickName,
    password: input.password || "",
    active: input.active,
    createdAt: now,
    createdBy: input.createdBy,
    updatedAt: now,
    deletedAt: null,
    phone: onlyDigits(input.phone),
    cpf: onlyDigits(input.cpf),
  };
  MOCK_USERS.unshift(item);
  return item;
}

export async function updateUser(id: string, input: UserUpsertInput): Promise<UserPayload> {
  await delay();
  const idx = MOCK_USERS.findIndex(u => u.id === id);
  if (idx < 0) throw new Error("Usuário não encontrado");
  const now = new Date().toISOString();
  const prev = MOCK_USERS[idx];
  MOCK_USERS[idx] = {
    ...prev,
    name: input.name,
    email: input.email,
    nickName: input.nickName,
    password: input.password ? input.password : prev.password,
    active: input.active,
    updatedAt: now,
    phone: onlyDigits(input.phone),
    cpf: onlyDigits(input.cpf),
  };
  return MOCK_USERS[idx];
}

// Soft delete: marca inativo e seta deletedAt
export async function softDeleteUser(id: string): Promise<UserPayload> {
  await delay();
  const idx = MOCK_USERS.findIndex(u => u.id === id);
  if (idx < 0) throw new Error("Usuário não encontrado");
  const now = new Date().toISOString();
  MOCK_USERS[idx] = { ...MOCK_USERS[idx], active: false, deletedAt: now, updatedAt: now };
  return MOCK_USERS[idx];
}

// Reativar (opcional)
export async function restoreUser(id: string): Promise<UserPayload> {
  await delay();
  const idx = MOCK_USERS.findIndex(u => u.id === id);
  if (idx < 0) throw new Error("Usuário não encontrado");
  const now = new Date().toISOString();
  MOCK_USERS[idx] = { ...MOCK_USERS[idx], active: true, deletedAt: null, updatedAt: now };
  return MOCK_USERS[idx];
}
