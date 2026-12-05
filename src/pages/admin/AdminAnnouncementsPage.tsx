import { useState } from 'react';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { AnnouncementCard } from '../../features/announcements/AnnouncementCard';
import { AnnouncementForm } from '../../features/announcements/AnnouncementForm';
import { useAnnouncementAction, useAnnouncements } from '../../features/announcements/hooks';
import { deleteDraft, setPublished } from '../../features/announcements/service';
import { errorMessage } from '../../lib/errors';
import type { AnnouncementRow } from '../../types/database';

export function AdminAnnouncementsPage() {
  const query = useAnnouncements('', false);
  const action = useAnnouncementAction();
  // 'new' : formulaire vide ; une annonce : modification ; null : fermé.
  const [editing, setEditing] = useState<AnnouncementRow | 'new' | null>(null);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-brand-dark">Gestion des annonces</h1>
      {editing ? (
        <AnnouncementForm
          key={editing === 'new' ? 'new' : editing.id}
          current={editing === 'new' ? null : editing}
          onDone={() => setEditing(null)}
        />
      ) : (
        <Button onClick={() => setEditing('new')}>Créer une annonce</Button>
      )}
      {action.isError && <Alert tone="error">{errorMessage(action.error)}</Alert>}
      {query.isPending ? (
        <Spinner />
      ) : !query.data ? (
        <LoadFailure message="Impossible de charger les annonces." onRetry={() => void query.refetch()} />
      ) : query.data.length === 0 ? (
        <Card><p className="text-sm text-muted">Aucune annonce.</p></Card>
      ) : (
        query.data.map((item) => (
          <AnnouncementCard key={item.id} item={item}>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.is_published ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-100 text-muted'}`}>
                {item.is_published ? 'Publiée' : 'Non publiée'}
              </span>
              <Button variant="secondary" onClick={() => { setEditing(item); window.scrollTo(0, 0); }}>Modifier</Button>
              <Button variant="secondary" disabled={action.isPending} onClick={() => action.mutate(() => setPublished(item.id, !item.is_published))}>
                {item.is_published ? 'Dépublier' : 'Publier'}
              </Button>
              {!item.published_at && (
                <Button
                  variant="secondary"
                  disabled={action.isPending}
                  onClick={() => { if (window.confirm('Supprimer ce brouillon ?')) action.mutate(() => deleteDraft(item)); }}
                >
                  Supprimer
                </Button>
              )}
            </div>
          </AnnouncementCard>
        ))
      )}
    </div>
  );
}
