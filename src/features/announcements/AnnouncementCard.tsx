import type { ReactNode } from 'react';
import { Card } from '../../components/ui/Card';
import { formatDate } from '../../lib/format';
import type { AnnouncementRow } from '../../types/database';
import { ANNOUNCEMENT_LABELS } from './schema';

export function AnnouncementCard({ item, children }: { item: AnnouncementRow; children?: ReactNode }) {
  return (
    <Card>
      <p className="text-xs font-semibold text-brand">{ANNOUNCEMENT_LABELS[item.category]}</p>
      <h2 className="mt-1 font-semibold break-words">{item.title}</h2>
      <p className="text-xs text-muted">
        {item.published_at ? `Publiée le ${formatDate(item.published_at)}` : 'Jamais publiée'}
        {item.expires_at && ` · expire le ${formatDate(item.expires_at)}`}
      </p>
      {item.image_url && <img src={item.image_url} alt="" loading="lazy" className="mt-3 max-h-64 rounded-lg" />}
      <p className="mt-2 text-sm break-words whitespace-pre-wrap">{item.content}</p>
      {children}
    </Card>
  );
}
