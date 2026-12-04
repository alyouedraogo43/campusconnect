import { describe, expect, it } from 'vitest';
import { errorMessage } from '../../lib/errors';
import { reportSchema } from './schema';
import { updateTitle } from './status';

const valid = {
  title: 'Indisponibilité des repas', category_id: 'c', campus_id: 's', location_details: 'Restaurant',
  description: 'Les repas sont épuisés avant l’heure habituelle.',
};

describe('signalement', () => {
  it('accepte le scénario de démonstration', () => expect(reportSchema.safeParse(valid).success).toBe(true));
  it('refuse les espaces et les champs trop courts', () => {
    expect(reportSchema.safeParse({ ...valid, title: '        ' }).success).toBe(false);
    expect(reportSchema.safeParse({ ...valid, description: 'court' }).success).toBe(false);
  });
  it('ignore un statut ajouté à la saisie', () => {
    expect(reportSchema.parse({ ...valid, status: 'resolved' })).not.toHaveProperty('status');
  });
  it('nomme les entrées d’historique', () => {
    expect(updateTitle({ old_status: null, new_status: 'pending' })).toBe('Signalement créé');
    expect(updateTitle({ old_status: 'pending', new_status: 'pending' })).toBe('Information');
    expect(updateTitle({ old_status: 'pending', new_status: 'in_progress' })).toBe('Statut : En traitement');
  });
  it('explique la limite quotidienne', () => {
    expect(errorMessage({ code: 'P0001', message: 'REPORT_DAILY_LIMIT' })).toContain('10 signalements');
  });
});
