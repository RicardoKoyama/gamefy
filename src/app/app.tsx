import { Outlet } from "react-router-dom";
import { Providers } from "./providers";
import { ThemeToggle } from "@/components/theme-toggle";

export function AppShell() {
  return (
    <Providers>
      <div className="min-h-screen bg-background text-foreground">
        {/* header/topbar (resumo) */}
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
          <div className="mx-auto max-w-[1400px] 2xl:max-w-[1680px] px-4 py-3 flex items-center justify-between gap-4">
            <div className="text-lg font-semibold">JLF App</div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* conteúdo */}
        <main className="mx-auto max-w-[1400px] 2xl:max-w-[1680px] px-4 py-4">
          <Outlet />
        </main>
      </div>
    </Providers>
  );
}
