import { describe, expect, it } from 'vitest';
import { errorMessage } from '../../lib/errors';
import { homeFor } from './roles';
import { registerSchema } from './schema';

const valid = {
  first_name: 'Awa', last_name: 'Test', email: 'awa@example.com', faculty_or_program: 'Informatique',
  study_level: 'L2', campus_id: 'id', password: 'motdepasse', confirm: 'motdepasse',
};

describe('inscription', () => {
  it('accepte une saisie complète', () => expect(registerSchema.safeParse(valid).success).toBe(true));
  it('ignore un rôle ajouté à la saisie', () => {
    expect(registerSchema.parse({ ...valid, role: 'admin' })).not.toHaveProperty('role');
  });
  it('refuse des mots de passe différents', () => {
    expect(registerSchema.safeParse({ ...valid, confirm: 'autre-chose' }).success).toBe(false);
  });
  it('exige le site, le niveau et la filière', () => {
    for (const field of ['campus_id', 'study_level', 'faculty_or_program']) {
      expect(registerSchema.safeParse({ ...valid, [field]: '' }).success).toBe(false);
    }
  });
});

describe('rôles et erreurs', () => {
  it('redirige selon le rôle', () => {
    expect([homeFor('student'), homeFor('manager'), homeFor('admin')]).toEqual(['/etudiant', '/responsable', '/admin']);
  });
  it('ne divulgue pas le détail technique', () => {
    expect(errorMessage(new Error('relation "profiles" secret'))).not.toContain('profiles');
  });
});
