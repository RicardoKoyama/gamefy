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
import { AdminRankingsListPage } from "@/features/admin/pages/rankings-list.page";
import { AdminRankingCreatePage } from "@/features/admin/pages/ranking-create.page";
import { AdminRankingEditPage } from "@/features/admin/pages/ranking-edit.page";
import { AdminAnnouncementsListPage } from "@/features/admin/pages/announcements-list.page";
import { AdminAnnouncementCreatePage } from "@/features/admin/pages/announcement-create.page";
import { AdminAnnouncementEditPage } from "@/features/admin/pages/announcement-edit.page";
import { AdminGroupsListPage } from "@/features/admin/pages/groups-list.page";
import { AdminGroupCreatePage } from "@/features/admin/pages/group-create.page";
import { AdminGroupEditPage } from "@/features/admin/pages/group-edit.page";
import { AdminUsersListPage } from "@/features/admin/pages/users-list.page";
import { AdminUserCreatePage } from "@/features/admin/pages/user-create.page";
import { AdminUserEditPage } from "@/features/admin/pages/user-edit.page";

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
          { path: "rankings", element: <AdminRankingsListPage /> },
          { path: "rankings/novo", element: <AdminRankingCreatePage /> },
          { path: "rankings/:id", element: <AdminRankingEditPage /> },  
          { path: "comunicados", element: <AdminAnnouncementsListPage /> },
          { path: "comunicados/novo", element: <AdminAnnouncementCreatePage /> },
          { path: "comunicados/:id", element: <AdminAnnouncementEditPage /> },
          { path: "grupos", element: <AdminGroupsListPage /> },
          { path: "grupos/novo", element: <AdminGroupCreatePage /> },
          { path: "grupos/:id", element: <AdminGroupEditPage /> },
          { path: "usuarios", element: <AdminUsersListPage /> },
          { path: "usuarios/novo", element: <AdminUserCreatePage /> },
          { path: "usuarios/:id", element: <AdminUserEditPage /> },
        ],
      },

      { path: "login", element: <LoginPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}