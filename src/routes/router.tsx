import { createBrowserRouter, Outlet } from 'react-router';
import { AppShell } from '../components/layout/AppShell';
import { Spinner } from '../components/ui/Spinner';
import { HomePage } from '../pages/public/HomePage';
import { NotFoundPage } from '../pages/public/NotFoundPage';
import { GuestOnly, RequireAuth, RequireRole } from './guards';
import { LoadError } from './LoadError';

// Les pages à formulaires sont chargées à la demande (connexions lentes).
export const router = createBrowserRouter([
  {
    element: <Outlet />,
    hydrateFallbackElement: <Spinner />,
    errorElement: <LoadError />,
    children: [
      { path: '/', element: <HomePage /> },
      {
        element: <GuestOnly />,
        children: [
          { path: '/connexion', lazy: async () => ({ Component: (await import('../pages/auth/LoginPage')).LoginPage }) },
          { path: '/inscription', lazy: async () => ({ Component: (await import('../pages/auth/RegisterPage')).RegisterPage }) },
          { path: '/mot-de-passe-oublie', lazy: async () => ({ Component: (await import('../pages/auth/ForgotPasswordPage')).ForgotPasswordPage }) },
        ],
      },
      { path: '/installer', lazy: async () => ({ Component: (await import('../pages/public/InstallPage')).InstallPage }) },
      { path: '/reinitialisation', lazy: async () => ({ Component: (await import('../pages/auth/ResetPasswordPage')).ResetPasswordPage }) },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: '/profil', lazy: async () => ({ Component: (await import('../pages/ProfilePage')).ProfilePage }) },
              { path: '/parametres', lazy: async () => ({ Component: (await import('../pages/shared/SettingsPage')).SettingsPage }) },
              { path: '/annonces', lazy: async () => ({ Component: (await import('../pages/shared/AnnouncementsPage')).AnnouncementsPage }) },
              {
                element: <RequireRole role="student" />,
                children: [
                  { path: '/etudiant', lazy: async () => ({ Component: (await import('../pages/student/StudentHomePage')).StudentHomePage }) },
                  { path: '/etudiant/signalements', lazy: async () => ({ Component: (await import('../pages/student/MyReportsPage')).MyReportsPage }) },
                  { path: '/etudiant/signalements/nouveau', lazy: async () => ({ Component: (await import('../pages/student/NewReportPage')).NewReportPage }) },
                  { path: '/etudiant/signalements/:id', lazy: async () => ({ Component: (await import('../pages/shared/ReportDetailPage')).ReportDetailPage }) },
                  { path: '/etudiant/entraide', lazy: async () => ({ Component: (await import('../pages/student/HelpPage')).HelpPage }) },
                  { path: '/etudiant/entraide/:id', lazy: async () => ({ Component: (await import('../pages/shared/HelpPostPage')).HelpPostPage }) },
                  { path: '/etudiant/notifications', lazy: async () => ({ Component: (await import('../pages/student/NotificationsPage')).NotificationsPage }) },
                ],
              },
              {
                element: <RequireRole role="manager" />,
                children: [
                  { path: '/responsable', lazy: async () => ({ Component: (await import('../pages/manager/ManagerHomePage')).ManagerHomePage }) },
                  { path: '/responsable/signalements/:id', lazy: async () => ({ Component: (await import('../pages/shared/ReportDetailPage')).ReportDetailPage }) },
                ],
              },
              {
                element: <RequireRole role="admin" />,
                children: [
                  { path: '/admin', lazy: async () => ({ Component: (await import('../pages/admin/AdminHomePage')).AdminHomePage }) },
                  { path: '/admin/signalements', lazy: async () => ({ Component: (await import('../pages/admin/AdminReportsPage')).AdminReportsPage }) },
                  { path: '/admin/signalements/:id', lazy: async () => ({ Component: (await import('../pages/shared/ReportDetailPage')).ReportDetailPage }) },
                  { path: '/admin/moderation', lazy: async () => ({ Component: (await import('../pages/admin/ModerationPage')).ModerationPage }) },
                  { path: '/admin/moderation/:id', lazy: async () => ({ Component: (await import('../pages/shared/HelpPostPage')).HelpPostPage }) },
                  { path: '/admin/annonces', lazy: async () => ({ Component: (await import('../pages/admin/AdminAnnouncementsPage')).AdminAnnouncementsPage }) },
                  { path: '/admin/gestion', lazy: async () => ({ Component: (await import('../pages/admin/ManagePage')).ManagePage }) },
                  { path: '/admin/utilisateurs', lazy: async () => ({ Component: (await import('../pages/admin/UsersPage')).UsersPage }) },
                  { path: '/admin/categories', lazy: async () => { const { ReferencePage } = await import('../pages/admin/ReferencePage'); return { element: <ReferencePage key="categories" table="report_categories" title="Catégories de signalement" /> }; } },
                  { path: '/admin/sites', lazy: async () => { const { ReferencePage } = await import('../pages/admin/ReferencePage'); return { element: <ReferencePage key="campuses" table="campuses" title="Sites universitaires" /> }; } },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
