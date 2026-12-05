import { useSearchParams } from 'react-router';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Field';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useReference } from '../../features/admin/hooks';
import { useAuth } from '../../features/auth/context';
import { ReportTable } from '../../features/reports/components/ReportTable';
import { useReports } from '../../features/reports/hooks';
import type { ReportFilters } from '../../features/reports/service';
import { STATUS_LABELS } from '../../features/reports/status';

export function AdminReportsPage() {
  // Les filtres vivent dans l'adresse : le retour depuis un dossier les conserve.
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(params) as ReportFilters;
  const categories = useReference('report_categories');
  const campuses = useReference('campuses');
  const query = useReports(filters);
  const { adminCampusId } = useAuth();
  const reports = query.data?.pages.flat() ?? [];

  const bind = (key: keyof ReportFilters) => ({
    value: params.get(key) ?? '',
    onChange: (e: { target: { value: string } }) => {
      const next = new URLSearchParams(params);
      if (e.target.value) next.set(key, e.target.value);
      else next.delete(key);
      setParams(next, { replace: true });
    },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-brand-dark">Signalements</h1>
      <Card className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Select label="Statut" {...bind('status')}>
          <option value="">Tous</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Select>
        <Select key={`k${categories.data?.length}`} label="Catégorie" {...bind('category')}>
          <option value="">Toutes</option>
          {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        {!adminCampusId && (
          <Select key={`s${campuses.data?.length}`} label="Site" {...bind('campus')}>
            <option value="">Tous</option>
            {campuses.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        )}
        <Input label="Du" type="date" {...bind('from')} />
        <Input label="Au" type="date" {...bind('to')} />
      </Card>
      {query.isPending ? (
        <Spinner />
      ) : !query.data ? (
        <LoadFailure message="Impossible de charger les signalements." onRetry={() => void query.refetch()} />
      ) : reports.length === 0 ? (
        <Card><p className="text-sm text-muted">Aucun signalement ne correspond.</p></Card>
      ) : (
        <>
          <ReportTable reports={reports} />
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
