import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import { Card } from '../../components/ui/Card';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../features/auth/context';
import { ReportList } from '../../features/reports/components/ReportList';
import { useMyReportCounts, useMyReports } from '../../features/reports/hooks';
import { STATUS_LABELS } from '../../features/reports/status';
import type { ReportStatus } from '../../types/database';

export function StudentHomePage() {
  const profile = useAuth().profile!;
  const counts = useMyReportCounts(profile.id);
  const reports = useMyReports(profile.id);
  const recent = reports.data?.pages[0]?.slice(0, 3);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-medium text-brand">Espace étudiant</p>
        <h1 className="text-2xl font-bold">Bonjour {profile.first_name}</h1>
      </div>
      <Link to="/etudiant/signalements/nouveau" className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark">
        <Plus className="size-5" aria-hidden />
        Signaler une difficulté
      </Link>

      {counts.data && (
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(STATUS_LABELS) as ReportStatus[]).map((status) => (
            <Card key={status} className="!p-3">
              <dt className="text-xs text-muted">{STATUS_LABELS[status]}</dt>
              <dd className="text-2xl font-bold">{counts.data[status]}</dd>
            </Card>
          ))}
        </dl>
      )}

      <section>
        <h2 className="mb-2 font-semibold">Derniers signalements</h2>
        {reports.isPending ? (
          <Spinner />
        ) : !recent ? (
          <LoadFailure message="Impossible de charger vos signalements." onRetry={() => void reports.refetch()} />
        ) : recent.length === 0 ? (
          <Card>
            <p className="text-sm text-muted">Aucun signalement pour le moment.</p>
          </Card>
        ) : (
          <ReportList reports={recent} />
        )}
      </section>
    </div>
  );
}
