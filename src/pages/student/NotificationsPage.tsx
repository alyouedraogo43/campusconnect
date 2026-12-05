import { Link } from 'react-router';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useMarkRead, useNotifications } from '../../features/notifications/hooks';
import { formatDateTime } from '../../lib/format';

export function NotificationsPage() {
  const query = useNotifications();
  const mark = useMarkRead();
  const unread = query.data?.filter((n) => !n.read_at).map((n) => n.id) ?? [];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-brand-dark">Notifications</h1>
        {unread.length > 0 && (
          <Button variant="secondary" loading={mark.isPending} onClick={() => mark.mutate(unread)}>Tout marquer comme lu</Button>
        )}
      </div>
      {query.isPending ? (
        <Spinner />
      ) : !query.data ? (
        <LoadFailure message="Impossible de charger les notifications." onRetry={() => void query.refetch()} />
      ) : query.data.length === 0 ? (
        <Card><p className="text-sm text-muted">Aucune notification.</p></Card>
      ) : (
        query.data.map((n) => (
          <Link
            key={n.id}
            to={`/etudiant/signalements/${n.report_id}`}
            onClick={() => { if (!n.read_at) mark.mutate([n.id]); }}
            className={`block rounded-xl border p-4 hover:border-brand ${n.read_at ? 'border-slate-200 bg-white' : 'border-brand bg-brand-light'}`}
          >
            <p className="text-sm font-medium">{n.message}</p>
            <p className="text-xs text-muted">{formatDateTime(n.created_at)}{n.read_at ? '' : ' · non lue'}</p>
          </Link>
        ))
      )}
    </div>
  );
}
