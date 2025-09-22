import { create } from "zustand";

export type ThemeName = "light" | "dark" | "jlf";

interface ThemeState {
  theme: ThemeName;
  setTheme: (t: ThemeName) => void;
  toggleDark: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: "light",
  setTheme: (t) => {
    document.documentElement.setAttribute("data-theme", t);
    set({ theme: t });
    try { localStorage.setItem("app-theme", t); } catch {}
  },
  toggleDark: () => {
    const next = get().theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    set({ theme: next });
    try { localStorage.setItem("app-theme", next); } catch {}
  },
}));

export function initTheme(defaultTheme: ThemeName = "light") {
  let initial = defaultTheme;
  try {
    const saved = localStorage.getItem("app-theme") as ThemeName | null;
    if (saved) initial = saved;
  } catch {}
  document.documentElement.setAttribute("data-theme", initial);
}
