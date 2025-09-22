import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppShell } from "./app";

import WithSidebarLayout from "@/app/layouts/with-sidebar";
import AdminLayout from "@/features/admin/layouts/admin-layout";

import { HomeIndexPage } from "@/features/home/pages/index.page";
import { LoginPage } from "@/features/auth/pages/login.page";
import { CampaignsListPage } from "@/features/campaigns/pages/list.page";
import { RankingsListPage } from "@/features/rankings/pages/list.page";
import { MedalsListPage } from "@/features/medals/pages/list.page";
import { CampaignDetailPage } from "@/features/campaigns/pages/detail.page";
import { AnnouncementsListPage } from "@/features/announcements/pages/list.page";

import { AdminDashboardPage } from "@/features/admin/pages/dashboard.page";
import { AdminCampaignsListPage } from "@/features/admin/pages/campaigns-list.page";
import { AdminCampaignCreatePage } from "@/features/admin/pages/campaign-create.page";
import { AdminCampaignEditPage } from "@/features/admin/pages/campaign-edit.page";


const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      {
        element: <WithSidebarLayout />,
        children: [
          { index: true, element: <HomeIndexPage /> },
          { path: "campanhas", element: <CampaignsListPage /> },
          { path: "campanhas/:id", element: <CampaignDetailPage /> },
          { path: "rankings", element: <RankingsListPage /> },
          { path: "medalhas", element: <MedalsListPage /> },
          { path: "comunicados", element: <AnnouncementsListPage /> },
        ],
      },
      {
        path: "admin",
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: "campanhas", element: <AdminCampaignsListPage /> },     
          { path: "campanhas/nova", element: <AdminCampaignCreatePage /> }, 
          { path: "campanhas/:id", element: <AdminCampaignEditPage /> },     
        ],
      },

      { path: "login", element: <LoginPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}