import { ArrowLeft } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../features/auth/context';
import { homeFor } from '../../features/auth/roles';
import { ReportActions } from '../../features/reports/components/ReportActions';
import { StatusBadge } from '../../features/reports/components/StatusBadge';
import { usePeople, usePhotoUrl, useReport } from '../../features/reports/hooks';
import { updateTitle } from '../../features/reports/status';
import { formatDateTime } from '../../lib/format';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function ReportDetailPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const valid = UUID.test(id);
  const query = useReport(id, valid);
  const photo = usePhotoUrl(query.data?.image_path);
  const role = useAuth().role!;
  const people = usePeople(id, role !== 'student' && Boolean(query.data));
  const report = query.data;

  const back = (
    <Link to={role === 'student' ? '/etudiant/signalements' : homeFor(role) + (role === 'admin' ? '/signalements' : '')} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-brand">
      <ArrowLeft className="size-4" aria-hidden />
      {role === 'student' ? 'Mes signalements' : 'Signalements'}
    </Link>
  );

  if (valid && query.isPending) return <Spinner />;
  if (valid && query.isError && !report) {
    return <LoadFailure message="Impossible de charger ce signalement." onRetry={() => void query.refetch()} />;
  }
  if (!report) {
    return (
      <>
        {back}
        <Alert tone="error">Signalement introuvable.</Alert>
      </>
    );
  }

  return (
    <div className="space-y-4">
      <div>{back}</div>
      {(location.state as { created?: boolean } | null)?.created && (
        <Alert tone="success">Signalement enregistré sous la référence {report.reference}.</Alert>
      )}
      <Card>
        <div className="flex items-start justify-between gap-3">
          <h1 className="min-w-0 text-xl font-bold break-words">{report.title}</h1>
          <StatusBadge status={report.status} />
        </div>
        <p className="mt-1 text-sm text-muted">
          {report.reference} · {formatDateTime(report.created_at)}
        </p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          {[
            ['Catégorie', report.report_categories?.name],
            ['Site', report.campuses?.name],
            ['Lieu', report.location_details],
          ].map(([term, value]) => (
            <div key={term}>
              <dt className="text-muted">{term}</dt>
              <dd className="font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
        {people.data && (
          <p className="mt-3 text-sm text-muted">
            {people.data.map((person) => (
              <span key={person.user_id} className="mr-4 inline-block">
                {person.user_id === report.user_id ? 'Auteur' : 'Responsable'} : {person.first_name} {person.last_name}
              </span>
            ))}
          </p>
        )}
        <p className="mt-4 text-sm break-words whitespace-pre-wrap">{report.description}</p>
        {report.image_path &&
          (photo.data ? (
            <img src={photo.data} alt="Photo jointe au signalement" className="mt-4 max-h-96 rounded-lg border border-slate-200" />
          ) : photo.isError ? (
            <p className="mt-4 text-sm text-danger">
              La photo n’a pas pu être chargée.{' '}
              <button className="font-semibold underline" onClick={() => void photo.refetch()}>
                Réessayer
              </button>
            </p>
          ) : (
            <Spinner label="Chargement de la photo…" />
          ))}
      </Card>
      {role !== 'student' && <ReportActions key={report.id} report={report} role={role} />}
      <Card>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-semibold">Historique</h2>
          <Button variant="secondary" loading={query.isFetching} onClick={() => void query.refetch()}>
            Actualiser
          </Button>
        </div>
        <ol className="space-y-4 border-l-2 border-slate-200 pl-4">
          {report.updates.map((update) => (
            <li key={update.id}>
              <p className="text-sm font-semibold">{updateTitle(update)}</p>
              <p className="text-xs text-muted">{formatDateTime(update.created_at)}</p>
              {update.comment && <p className="mt-1 text-sm break-words whitespace-pre-wrap">{update.comment}</p>}
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
