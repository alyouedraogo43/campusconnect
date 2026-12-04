import { z } from 'zod';
import type { HelpCategory } from '../../types/database';

export const HELP_LABELS: Record<HelpCategory, string> = {
  study_partner: 'Partenaire de révision',
  project_partner: 'Binôme pour un projet',
  subject_help: 'Aide dans une matière',
  experience: 'Partage d’expérience',
};

const categories = Object.keys(HELP_LABELS) as [HelpCategory, ...HelpCategory[]];

export const postSchema = z.object({
  category: z.enum(categories, 'Catégorie requise'),
  title: z.string().trim().min(5, '5 caractères minimum').max(120, '120 caractères maximum'),
  content: z.string().trim().min(10, '10 caractères minimum').max(2000, '2000 caractères maximum'),
});
export const replySchema = z.object({
  content: z.string().trim().min(2, '2 caractères minimum').max(1000, '1000 caractères maximum'),
});

export type PostValues = z.infer<typeof postSchema>;
export type ReplyValues = z.infer<typeof replySchema>;
