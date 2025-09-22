import { create } from "zustand";

export type Role = "user" | "admin";

export interface SessionUser {
  id: string;
  name: string;
  imageUrl?: string;
  coins: number;
  role: Role;
}

interface AuthState {
  user: SessionUser | null;
  setUser: (u: SessionUser | null) => void;
  isAdmin: () => boolean;
}

export const useAuth = create<AuthState>((set, get) => ({
  user: {
    id: "u_1",
    name: "Marketing",
    imageUrl: "https://api.dicebear.com/7.x/thumbs/svg?seed=JLF",
    coins: 1000,
    role: "admin",
  },
  setUser: (u) => set({ user: u }),
  isAdmin: () => get().user?.role === "admin",
}));
