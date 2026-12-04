import { z } from 'zod';
import { STUDY_LEVELS } from '../../types/database';
import { profileFields } from '../profile/schema';

const email = z.string().trim().pipe(z.email('Adresse e-mail invalide'));
const password = z.string().min(8, '8 caractères minimum').max(72, '72 caractères maximum');
const confirmed = <T extends { password: string; confirm: string }>(v: T) => v.password === v.confirm;
const mismatch = { path: ['confirm'], message: 'Les mots de passe ne correspondent pas' };

export const loginSchema = z.object({ email, password: z.string().min(1, 'Mot de passe requis') });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ password, confirm: z.string() }).refine(confirmed, mismatch);

export const registerSchema = z
  .object({
    first_name: profileFields.first_name,
    last_name: profileFields.last_name,
    email,
    faculty_or_program: profileFields.faculty_or_program.min(1, 'Filière requise'),
    study_level: z.enum(STUDY_LEVELS, 'Niveau requis'),
    campus_id: profileFields.campus_id.min(1, 'Site requis'),
    password,
    confirm: z.string(),
  })
  .refine(confirmed, mismatch);

export type LoginValues = z.infer<typeof loginSchema>;
export type ForgotValues = z.infer<typeof forgotSchema>;
export type ResetValues = z.infer<typeof resetSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
