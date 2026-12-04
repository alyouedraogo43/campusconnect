import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

const links = [
  ['/admin/utilisateurs', 'Utilisateurs et responsables'],
  ['/admin/categories', 'Catégories de signalement'],
  ['/admin/sites', 'Sites universitaires'],
] as const;

export function ManagePage() {
  return (
    <div className="space-y-2">
      <h1 className="mb-4 text-2xl font-bold">Gestion</h1>
      {links.map(([to, label]) => (
        <Link key={to} to={to} className="flex min-h-14 items-center justify-between rounded-xl border border-slate-200 bg-white p-4 font-semibold hover:border-brand">
          {label}
          <ChevronRight className="size-5 text-muted" aria-hidden />
        </Link>
      ))}
    </div>
  );
}
