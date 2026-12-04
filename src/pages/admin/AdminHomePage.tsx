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
        <h1 className="text-2xl font-bold">Tableau de bord</h1>
        <p className="text-sm text-muted">{adminCampusId ? `Site : ${campusName ?? '…'}` : 'Tous les sites'}</p>
      </div>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map(([label, value]) => (
          <Card key={label} className="!p-3">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </Card>
        ))}
      </dl>
      <p className="text-xs text-muted">Taux de résolution : signalements résolus ÷ signalements non rejetés.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <CountBars title="Par catégorie" data={stats.data.by_category} />
        {!adminCampusId && <CountBars title="Par site" data={stats.data.by_campus} />}
      </div>
      <DayChart data={stats.data.by_day} />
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
