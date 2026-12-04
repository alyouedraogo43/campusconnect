import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input, Select, Textarea } from '../../components/ui/Field';
import { errorMessage } from '../../lib/errors';
import { compressImage, IMAGE_TYPES, ImageError } from '../../lib/images';
import type { AnnouncementRow } from '../../types/database';
import { useAnnouncementAction } from './hooks';
import { ANNOUNCEMENT_LABELS, announcementSchema, type AnnouncementValues } from './schema';
import { saveAnnouncement } from './service';

export function AnnouncementForm({ current, onDone }: { current: AnnouncementRow | null; onDone: () => void }) {
  const action = useAnnouncementAction();
  const [file, setFile] = useState<File | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<AnnouncementValues>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: current?.title ?? '',
      content: current?.content ?? '',
      category: current?.category,
      expires_on: current?.expires_at?.slice(0, 10) ?? '',
      is_published: current?.is_published ?? false,
    },
  });
  const onSubmit = handleSubmit((values) =>
    action.mutate(
      async () => saveAnnouncement(current, values, file ? await compressImage(file, 1600, 2 * 1024 * 1024) : null),
      { onSuccess: onDone },
    ),
  );

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <h2 className="font-semibold">{current ? 'Modifier l’annonce' : 'Nouvelle annonce'}</h2>
        <Input label="Titre" error={errors.title?.message} {...register('title')} />
        <Select label="Catégorie" error={errors.category?.message} {...register('category')}>
          <option value="">Choisir…</option>
          {Object.entries(ANNOUNCEMENT_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Select>
        <Textarea label="Description" error={errors.content?.message} {...register('content')} />
        <Input label="Date d’expiration (facultative)" type="date" error={errors.expires_on?.message} {...register('expires_on')} />
        <Input label="Image (facultative)" type="file" accept={IMAGE_TYPES.join(',')} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" className="size-5 accent-brand" {...register('is_published')} />
          Publier (visible par les utilisateurs)
        </label>
        <p className="text-xs text-muted">Pour une démonstration, commencez le titre par [FICTIF].</p>
        {action.isError && (
          <Alert tone="error">{action.error instanceof ImageError ? action.error.message : errorMessage(action.error)}</Alert>
        )}
        <div className="flex gap-2">
          <Button type="submit" loading={action.isPending}>Enregistrer</Button>
          <Button type="button" variant="secondary" onClick={onDone}>Annuler</Button>
        </div>
      </form>
    </Card>
  );
}
