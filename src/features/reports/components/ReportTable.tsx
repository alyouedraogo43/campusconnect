import { Link } from 'react-router';
import { formatDate } from '../../../lib/format';
import type { fetchReports } from '../service';
import { StatusBadge } from './StatusBadge';

type Rows = Awaited<ReturnType<typeof fetchReports>>;
const name = (p: { first_name: string; last_name: string } | null) => (p ? `${p.first_name} ${p.last_name}` : '—');

/** Tableau d'administration : cartes sur petit écran, tableau à partir de 1024 px. */
export function ReportTable({ reports }: { reports: Rows }) {
  return (
    <>
      <ul className="space-y-2 lg:hidden">
        {reports.map((r) => (
          <li key={r.id}>
            <Link to={`/admin/signalements/${r.id}`} className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-brand">
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 font-semibold break-words">{r.title}</h3>
                <StatusBadge status={r.status} />
              </div>
              <p className="mt-1 text-sm text-muted">{r.report_categories?.name} · {r.campuses?.name}</p>
              <p className="text-sm text-muted">Auteur : {name(r.author)}</p>
              <p className="text-sm text-muted">Responsable : {r.assignee ? name(r.assignee) : 'non affecté'}</p>
              <p className="mt-1 text-xs text-muted">{r.reference} · {formatDate(r.created_at)}</p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white lg:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-muted">
            <tr>
              {['Référence', 'Titre', 'Catégorie', 'Site', 'Auteur', 'Date', 'Statut', 'Responsable', 'Actions'].map((h) => (
                <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.map((r) => (
              <tr key={r.id}>
                <td className="px-3 py-3 whitespace-nowrap">{r.reference}</td>
                <td className="min-w-40 px-3 py-3 font-medium break-words">{r.title}</td>
                <td className="px-3 py-3">{r.report_categories?.name}</td>
                <td className="px-3 py-3">{r.campuses?.name}</td>
                <td className="px-3 py-3">{name(r.author)}</td>
                <td className="px-3 py-3 whitespace-nowrap">{formatDate(r.created_at)}</td>
                <td className="px-3 py-3"><StatusBadge status={r.status} /></td>
                <td className="px-3 py-3">{name(r.assignee)}</td>
                <td className="px-3 py-3">
                  <Link to={`/admin/signalements/${r.id}`} className="font-semibold text-brand">Ouvrir</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
