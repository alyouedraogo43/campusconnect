import type { ReportStatus } from '../../../types/database';
import { STATUS_LABELS } from '../status';

const tones: Record<ReportStatus, string> = {
  pending: 'bg-amber-100 text-amber-900',
  in_progress: 'bg-brand-light text-brand',
  resolved: 'bg-emerald-100 text-emerald-900',
  rejected: 'bg-red-100 text-red-800',
};

export function StatusBadge({ status }: { status: ReportStatus }) {
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
