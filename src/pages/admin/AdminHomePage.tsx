import { ChartColumn, CircleCheck, CircleX, ClipboardList, Clock, LoaderCircle } from 'lucide-react';
import { Link } from 'react-router';
import { Card } from '../../components/ui/Card';
import { CountBars } from '../../components/ui/CountBars';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { DayChart } from '../../features/admin/DayChart';
import { useStats } from '../../features/admin/hooks';
import { useAuth } from '../../features/auth/context';
import { useCampusName } from '../../features/profile/hooks';
import { resolutionRate } from '../../features/admin/rate';
import { ReportTable } from '../../features/reports/components/ReportTable';
import { useReports } from '../../features/reports/hooks';
import { STATUS_LABELS } from '../../features/reports/status';
import type { ReportStatus } from '../../types/database';

// Dans l'ordre des tuiles : total, quatre statuts, taux.
const looks = [
  [ClipboardList, 'bg-red-50 text-red-700'],
  [Clock, 'bg-amber-50 text-amber-700'],
  [LoaderCircle, 'bg-blue-50 text-blue-700'],
  [CircleCheck, 'bg-emerald-50 text-emerald-700'],
  [CircleX, 'bg-slate-100 text-slate-600'],
  [ChartColumn, 'bg-brand-light text-brand'],
] as const;

export function AdminHomePage() {
  const stats = useStats();
  const reports = useReports({});
  const { adminCampusId } = useAuth();
  const campusName = useCampusName(adminCampusId);
  if (stats.isPending) return <Spinner />;
  if (!stats.data) return <LoadFailure message="Impossible de charger les statistiques." onRetry={() => void stats.refetch()} />;
  const rate = resolutionRate(stats.data);
  const tiles: [string, string | number][] = [
    ['Total', stats.data.total],
    ...(Object.keys(STATUS_LABELS) as ReportStatus[]).map((s): [string, number] => [STATUS_LABELS[s], stats.data.by_status[s]]),
    ['Taux de résolution', rate === null ? '—' : `${rate} %`],
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-dark">Tableau de bord</h1>
        <p className="text-sm text-muted">{adminCampusId ? `Site : ${campusName ?? '…'}` : 'Tous les sites'}</p>
      </div>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map(([label, value], index) => {
          const [Icon, tone] = looks[index]!;
          return (
            <div key={label} className={`rounded-2xl p-4 ${tone}`}>
              <Icon className="mb-1 size-5" aria-hidden />
              <dd className="text-2xl font-extrabold text-brand-dark">{value}</dd>
              <dt className="text-xs font-semibold text-brand-dark">{label}</dt>
            </div>
          );
        })}
      </dl>
      <p className="text-xs text-muted">Taux de résolution : signalements résolus ÷ signalements non rejetés.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <DayChart data={stats.data.by_day} />
        <CountBars title="Par catégorie" data={stats.data.by_category} />
        {!adminCampusId && <CountBars title="Par site" data={stats.data.by_campus} />}
      </div>
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold">Signalements récents</h2>
          <Link to="/admin/signalements" className="text-sm font-semibold text-brand">Tout voir</Link>
        </div>
        {reports.isPending ? (
          <Spinner />
        ) : !reports.data ? (
          <LoadFailure message="Impossible de charger les signalements." onRetry={() => void reports.refetch()} />
        ) : reports.data.pages[0]!.length === 0 ? (
          <Card><p className="text-sm text-muted">Aucun signalement pour le moment.</p></Card>
        ) : (
          <ReportTable reports={reports.data.pages[0]!.slice(0, 5)} />
        )}
      </section>
    </div>
  );
}
