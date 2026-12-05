import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '../../features/auth/context';

const links = [
  ['/admin/utilisateurs', 'Utilisateurs et responsables'],
  ['/admin/moderation', 'Modération de l’entraide'],
  ['/admin/categories', 'Catégories de signalement'],
  ['/admin/sites', 'Sites universitaires'],
] as const;

export function ManagePage() {
  // Sites et catégories sont communs : réservés à l'administrateur général (contrôlé aussi en base).
  const { adminCampusId } = useAuth();
  const visible = adminCampusId ? links.slice(0, 2) : links;
  return (
    <div className="space-y-2">
      <h1 className="mb-4 text-2xl font-extrabold text-brand-dark">Gestion</h1>
      {visible.map(([to, label]) => (
        <Link key={to} to={to} className="flex min-h-14 items-center justify-between rounded-xl border border-slate-200 bg-white p-4 font-semibold hover:border-brand">
          {label}
          <ChevronRight className="size-5 text-muted" aria-hidden />
        </Link>
      ))}
    </div>
  );
}
