import { Outlet } from "react-router-dom";
import { LeftSidebar } from "@/features/home/components/LeftSidebar";

/**
 * Layout base: LeftBar | Conteúdo
 * - Empilha só no XS; a partir de SM (≥640px) fica lado a lado.
 * - O conteúdo (Outlet) decide se terá 1 ou 2 colunas internas.
 */
export default function WithSidebarLayout() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
      {/* LeftBar fixa */}
      <aside className="sm:col-span-4 lg:col-span-3">
        <LeftSidebar />
      </aside>

      {/* Área de conteúdo variável */}
      <section className="sm:col-span-8 lg:col-span-9 min-w-0">
        <Outlet />
      </section>
    </div>
  );
}
