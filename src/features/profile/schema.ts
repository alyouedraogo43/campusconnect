import { z } from 'zod';
import { STUDY_LEVELS } from '../../types/database';

const name = z.string().trim().min(1, 'Champ requis').max(80, '80 caractères maximum');

export const profileFields = {
  first_name: name,
  last_name: name,
  phone: z.string().trim().regex(/^(\+?[0-9 ]{8,20})?$/, 'Numéro invalide'),
  student_number: z.string().trim().max(40, '40 caractères maximum'),
  faculty_or_program: z.string().trim().max(120, '120 caractères maximum'),
  study_level: z.union([z.enum(STUDY_LEVELS), z.literal('')]),
  campus_id: z.string(),
};

export const profileSchema = z.object(profileFields);
export type ProfileValues = z.infer<typeof profileSchema>;
