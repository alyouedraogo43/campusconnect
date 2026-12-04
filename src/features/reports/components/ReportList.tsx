import { Link } from 'react-router';
import { formatDate } from '../../../lib/format';
import type { fetchMyReports } from '../service';
import { StatusBadge } from './StatusBadge';

type Props = { reports: Awaited<ReturnType<typeof fetchMyReports>>; basePath?: string };

export function ReportList({ reports, basePath = '/etudiant/signalements' }: Props) {
  return (
    <ul className="space-y-2">
      {reports.map((report) => (
        <li key={report.id}>
          <Link to={`${basePath}/${report.id}`} className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-brand">
            <div className="flex items-start justify-between gap-3">
              <h3 className="min-w-0 font-semibold break-words">{report.title}</h3>
              <StatusBadge status={report.status} />
            </div>
            <p className="mt-1 text-sm text-muted">
              {report.report_categories?.name} · {report.campuses?.name}
            </p>
            <p className="mt-1 text-xs text-muted">
              {report.reference} · {formatDate(report.created_at)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
