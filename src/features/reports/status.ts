import type { ReportStatus, ReportUpdateRow, Role } from '../../types/database';

export const STATUS_LABELS: Record<ReportStatus, string> = {
  pending: 'En attente',
  in_progress: 'En traitement',
  resolved: 'Résolu',
  rejected: 'Rejeté',
};

export function updateTitle({ old_status, new_status }: Pick<ReportUpdateRow, 'old_status' | 'new_status'>) {
  if (!old_status) return 'Signalement créé';
  if (old_status === new_status) return 'Information';
  return `Statut : ${STATUS_LABELS[new_status]}`;
}

export type Transition = { to: ReportStatus; label: string; commentRequired: boolean };

/** Reflet de change_report_status : la base reste seule juge. */
export function allowedTransitions(role: Role, status: ReportStatus): Transition[] {
  if (role === 'student') return [];
  const admin = role === 'admin';
  const reject: Transition[] = admin ? [{ to: 'rejected', label: 'Rejeter', commentRequired: true }] : [];
  switch (status) {
    case 'pending':
      return [{ to: 'in_progress', label: 'Prendre en charge', commentRequired: false }, ...reject];
    case 'in_progress':
      return [{ to: 'resolved', label: 'Marquer comme résolu', commentRequired: true }, ...reject];
    case 'resolved':
      return admin ? [{ to: 'in_progress', label: 'Rouvrir', commentRequired: true }] : [];
    default:
      return [];
  }
}
