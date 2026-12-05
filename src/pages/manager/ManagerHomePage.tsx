import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Field';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { ReportList } from '../../features/reports/components/ReportList';
import { useReports } from '../../features/reports/hooks';
import { STATUS_LABELS } from '../../features/reports/status';
import type { ReportStatus } from '../../types/database';

export function ManagerHomePage() {
  const [status, setStatus] = useState<ReportStatus | ''>('');
  const query = useReports(status ? { status } : {});
  const reports = query.data?.pages.flat() ?? [];

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-medium text-brand">Espace responsable</p>
        <h1 className="text-2xl font-extrabold text-brand-dark">Mes dossiers affectés</h1>
      </div>
      <Select label="Statut" value={status} onChange={(e) => setStatus(e.target.value as ReportStatus | '')}>
        <option value="">Tous</option>
        {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </Select>
      {query.isPending ? (
        <Spinner />
      ) : !query.data ? (
        <LoadFailure message="Impossible de charger vos dossiers." onRetry={() => void query.refetch()} />
      ) : reports.length === 0 ? (
        <Card><p className="text-sm text-muted">Aucun dossier à afficher.</p></Card>
      ) : (
        <>
          <ReportList reports={reports} basePath="/responsable/signalements" />
          {query.hasNextPage && (
            <Button variant="secondary" className="w-full" loading={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
              Afficher plus
            </Button>
          )}
        </>
      )}
    </div>
  );
}
