import { z } from 'zod';
import type { AnnouncementCategory } from '../../types/database';

export const ANNOUNCEMENT_LABELS: Record<AnnouncementCategory, string> = {
  administrative: 'Information administrative',
  news: 'Actualité universitaire',
  event: 'Événement',
  academic: 'Information pédagogique',
  practical: 'Information pratique',
  opportunity: 'Opportunité',
};

const categories = Object.keys(ANNOUNCEMENT_LABELS) as [AnnouncementCategory, ...AnnouncementCategory[]];

export const announcementSchema = z
  .object({
    title: z.string().trim().min(5, '5 caractères minimum').max(150, '150 caractères maximum'),
    content: z.string().trim().min(10, '10 caractères minimum').max(5000, '5000 caractères maximum'),
    category: z.enum(categories, 'Catégorie requise'),
    expires_on: z.string(),
    is_published: z.boolean(),
  })
  .refine((v) => !v.is_published || !v.expires_on || v.expires_on >= new Date().toISOString().slice(0, 10), {
    path: ['expires_on'],
    message: 'Cette date est déjà passée',
  });

export type AnnouncementValues = z.infer<typeof announcementSchema>;
