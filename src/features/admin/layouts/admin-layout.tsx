import { Outlet } from "react-router-dom";
import { AdminSidebar } from "../components/AdminSidebar";

/**
 * Layout exclusivo do Admin:
 * não mostra a sidebar normal do app.
 */
export default function AdminLayout() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
      <aside className="md:col-span-4 lg:col-span-3">
        <AdminSidebar />
      </aside>
      <section className="md:col-span-8 lg:col-span-9 min-w-0">
        <Outlet />
      </section>
    </div>
  );
}
