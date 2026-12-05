import { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Field';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { AnnouncementCard } from '../../features/announcements/AnnouncementCard';
import { useAnnouncements } from '../../features/announcements/hooks';
import { ANNOUNCEMENT_LABELS } from '../../features/announcements/schema';
import type { AnnouncementCategory } from '../../types/database';

export function AnnouncementsPage() {
  const [category, setCategory] = useState<AnnouncementCategory | ''>('');
  const query = useAnnouncements(category);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-brand-dark">Annonces</h1>
      <Select label="Catégorie" value={category} onChange={(e) => setCategory(e.target.value as AnnouncementCategory | '')}>
        <option value="">Toutes</option>
        {Object.entries(ANNOUNCEMENT_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </Select>
      {query.isPending ? (
        <Spinner />
      ) : !query.data ? (
        <LoadFailure message="Impossible de charger les annonces." onRetry={() => void query.refetch()} />
      ) : query.data.length === 0 ? (
        <Card><p className="text-sm text-muted">Aucune annonce pour le moment.</p></Card>
      ) : (
        query.data.map((item) => <AnnouncementCard key={item.id} item={item} />)
      )}
    </div>
  );
}
