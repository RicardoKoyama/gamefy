import { useThemeStore } from "@/lib/theme-store";
import { Button } from "@/components/ui/button"; // após adicionar via shadcn
import { Moon, Sun, Palette } from "lucide-react";

export function ThemeToggle() {
  const { theme, toggleDark, setTheme } = useThemeStore();

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" onClick={toggleDark} title="Alternar claro/escuro">
        {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </Button>
      <Button variant="ghost" onClick={() => setTheme("jlf")} title="Tema JLF">
        <Palette className="size-4" />
      </Button>
    </div>
  );
}
