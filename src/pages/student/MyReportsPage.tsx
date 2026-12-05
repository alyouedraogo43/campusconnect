import { Link } from 'react-router';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../features/auth/context';
import { ReportList } from '../../features/reports/components/ReportList';
import { useMyReports } from '../../features/reports/hooks';

export function MyReportsPage() {
  const profile = useAuth().profile!;
  const query = useMyReports(profile.id);
  const reports = query.data?.pages.flat() ?? [];

  return (
    <>
      <h1 className="mb-4 text-2xl font-extrabold text-brand-dark">Mes signalements</h1>
      {query.isPending ? (
        <Spinner />
      ) : !query.data ? (
        <LoadFailure message="Impossible de charger vos signalements." onRetry={() => void query.refetch()} />
      ) : reports.length === 0 ? (
        <Card className="text-center">
          <p className="text-sm text-muted">Vous n’avez encore aucun signalement.</p>
          <Link to="/etudiant/signalements/nouveau" className="mt-3 inline-block text-sm font-semibold text-brand">
            Créer mon premier signalement
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          <ReportList reports={reports} />
          {query.hasNextPage && (
            <Button variant="secondary" className="w-full" loading={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
              Afficher plus
            </Button>
          )}
        </div>
      )}
    </>
  );
}
