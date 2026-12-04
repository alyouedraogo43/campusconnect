import { describe, expect, it } from 'vitest';
import { announcementSchema } from '../announcements/schema';
import { allowedTransitions } from '../reports/status';
import { resolutionRate } from './rate';

const by_status = { pending: 0, in_progress: 0, resolved: 0, rejected: 0 };

describe('traitement', () => {
  it('propose les mêmes transitions que la base', () => {
    const to = (...args: Parameters<typeof allowedTransitions>) => allowedTransitions(...args).map((t) => t.to);
    expect(to('student', 'pending')).toEqual([]);
    expect(to('manager', 'pending')).toEqual(['in_progress']);
    expect(to('admin', 'pending')).toEqual(['in_progress', 'rejected']);
    expect(to('manager', 'in_progress')).toEqual(['resolved']);
    expect(to('manager', 'resolved')).toEqual([]);
    expect(to('admin', 'resolved')).toEqual(['in_progress']);
    expect(to('admin', 'rejected')).toEqual([]);
  });
  it('calcule le taux de résolution hors rejets', () => {
    expect(resolutionRate({ total: 0, by_status })).toBeNull();
    expect(resolutionRate({ total: 5, by_status: { ...by_status, resolved: 2, rejected: 1 } })).toBe(50);
  });
  it('refuse de publier une annonce déjà expirée', () => {
    const base = { title: '[FICTIF] Test', content: 'Contenu de démonstration', category: 'news', expires_on: '2000-01-01' };
    expect(announcementSchema.safeParse({ ...base, is_published: true }).success).toBe(false);
    expect(announcementSchema.safeParse({ ...base, is_published: false }).success).toBe(true);
  });
});
