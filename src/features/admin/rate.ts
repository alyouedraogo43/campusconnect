import type { AdminStats } from '../../types/database';

/** Résolus ÷ signalements non rejetés ; null s'il n'y en a aucun. */
export function resolutionRate({ total, by_status }: Pick<AdminStats, 'total' | 'by_status'>) {
  const base = total - by_status.rejected;
  return base > 0 ? Math.round((by_status.resolved / base) * 100) : null;
}
