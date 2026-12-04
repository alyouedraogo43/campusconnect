import { z } from 'zod';

// Mêmes bornes que les contraintes de la table `reports`.
const text = (min: number, max: number) =>
  z.string().trim().min(min, `${min} caractères minimum`).max(max, `${max} caractères maximum`);

export const reportSchema = z.object({
  title: text(5, 120),
  category_id: z.string().min(1, 'Catégorie requise'),
  campus_id: z.string().min(1, 'Site requis'),
  location_details: text(3, 200),
  description: text(20, 2000),
});

export type ReportValues = z.infer<typeof reportSchema>;
