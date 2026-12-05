import { Bell, ClipboardList, HeartHandshake, House, LogOut, Megaphone, Plus, Settings, Settings2, UserRound } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../features/auth/context';
import { homeFor } from '../../features/auth/roles';
import { signOut } from '../../features/auth/service';
import { useNotifications } from '../../features/notifications/hooks';
import { Avatar } from '../../features/profile/Avatar';
import { Brand } from './Brand';

// Seules les pages réellement développées figurent dans la navigation.
export function AppShell() {
  const { role, profile: account } = useAuth();
  const home = { to: homeFor(role!), label: 'Accueil', icon: House, end: true };
  const news = { to: '/annonces', label: 'Annonces', icon: Megaphone, end: true };
  const profile = { to: '/profil', label: 'Profil', icon: UserRound, end: true };
  const links = {
    student: [
      home,
      { to: '/etudiant/signalements/nouveau', label: 'Signaler', icon: Plus, end: true },
      { to: '/etudiant/signalements', label: 'Dossiers', icon: ClipboardList, end: false },
      news,
      { to: '/etudiant/entraide', label: 'Entraide', icon: HeartHandshake, end: false },
      profile,
    ],
    manager: [home, news, profile],
    admin: [
      home,
      { to: '/admin/signalements', label: 'Dossiers', icon: ClipboardList, end: false },
      { to: '/admin/annonces', label: 'Annonces', icon: Megaphone, end: true },
      { to: '/admin/gestion', label: 'Gestion', icon: Settings2, end: false },
      profile,
    ],
  }[role!];
  const notifications = useNotifications(role === 'student');
  const unread = notifications.data?.filter((n) => !n.read_at).length ?? 0;
  const bell = role === 'student' && (
    <Link
      to="/etudiant/notifications"
      aria-label={`Notifications (${unread} non lues)`}
      className="relative inline-flex items-center gap-3 rounded-lg p-2 text-muted hover:bg-slate-100"
    >
      <Bell className="size-5" aria-hidden />
      {unread > 0 && (
        <span className="absolute top-0 right-0 rounded-full bg-danger px-1.5 text-[11px] font-bold text-white">{unread}</span>
      )}
    </Link>
  );
  const { pathname } = useLocation();
  const bottomLinks = role === 'student' ? links.filter((link) => link.to !== '/profil') : links;
  const current = (to: string, isActive: boolean) => isActive && !(to.endsWith('/signalements') && pathname.endsWith('/nouveau'));
  // Menu latéral : entrée active en violet plein. Menu du bas : fond clair.
  const sideClass = (to: string) => ({ isActive }: { isActive: boolean }) =>
    `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${
      current(to, isActive) ? 'bg-brand text-white' : 'text-brand-dark hover:bg-brand-light'
    }`;
  const bottomClass = (to: string) => ({ isActive }: { isActive: boolean }) =>
    `flex flex-1 flex-col items-center gap-1 rounded-xl px-1 py-2 text-center text-xs font-medium ${
      current(to, isActive) ? 'bg-brand-light text-brand' : 'text-muted'
    }`;

  return (
    <div className="min-h-dvh md:flex">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-1 overflow-y-auto border-r border-slate-200 bg-white p-4 md:flex">
        <div className="mb-6 px-2">
          <Brand />
        </div>
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={sideClass(to)}>
            <Icon className="size-5" aria-hidden />
            {label}
          </NavLink>
        ))}
        <NavLink to="/parametres" className={({ isActive }) => `mt-auto ${sideClass('/parametres')({ isActive })}`}>
          <Settings className="size-5" aria-hidden />
          Paramètres
        </NavLink>
        <button onClick={() => void signOut()} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-slate-100">
          <LogOut className="size-5" aria-hidden />
          Se déconnecter
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <Brand />
          <div className="flex items-center gap-1">
            {bell}
            {role === 'student' && (
              <Link to="/profil" aria-label="Profil" className="rounded-lg p-2 text-muted hover:bg-slate-100">
                <UserRound className="size-5" aria-hidden />
              </Link>
            )}
            <button onClick={() => void signOut()} aria-label="Se déconnecter" className="rounded-lg p-2 text-muted hover:bg-slate-100">
              <LogOut className="size-5" aria-hidden />
            </button>
          </div>
        </header>
        <div className="hidden items-center justify-end gap-3 px-8 pt-5 md:flex">
          {bell}
          <Link to="/profil" aria-label="Mon compte" className="rounded-full">
            <Avatar profile={account!} />
          </Link>
        </div>
        <main className={`mx-auto p-4 pb-28 md:px-8 md:pt-4 md:pb-8 ${role === 'admin' ? 'max-w-7xl' : 'max-w-5xl'}`}>
          <Outlet />
        </main>
      </div>

      <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 flex gap-1 border-t border-slate-200 bg-white p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden">
        {bottomLinks.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={bottomClass(to)}>
            <Icon className="size-5" aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
