import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input, Select, Textarea } from '../../components/ui/Field';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../features/auth/context';
import { CampusSelect } from '../../features/profile/CampusSelect';
import { PhotoField } from '../../features/reports/components/PhotoField';
import { readDraft, removeDraft, saveDraft } from '../../features/reports/draft';
import { useCategories, useCreateReport } from '../../features/reports/hooks';
import { reportSchema, type ReportValues } from '../../features/reports/schema';
import type { Photo } from '../../features/reports/service';
import { errorMessage } from '../../lib/errors';
import type { CategoryRow } from '../../types/database';

export function NewReportPage() {
  const categories = useCategories();
  if (categories.isPending) return <Spinner />;
  if (!categories.data) {
    return <LoadFailure message="Impossible de charger le formulaire." onRetry={() => void categories.refetch()} />;
  }
  return <ReportForm categories={categories.data} />;
}

function ReportForm({ categories }: { categories: CategoryRow[] }) {
  const profile = useAuth().profile!;
  const navigate = useNavigate();
  const create = useCreateReport();
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [processing, setProcessing] = useState(false);
  // Identifiant stable pendant la saisie : un renvoi ne crée pas de doublon.
  const [reportId] = useState(() => crypto.randomUUID());
  const { register, handleSubmit, watch, formState: { errors } } = useForm<ReportValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      title: '', category_id: '', location_details: '', description: '',
      campus_id: profile.campus_id ?? '',
      ...readDraft(profile.id),
    },
  });

  useEffect(() => {
    const subscription = watch((values) => saveDraft(profile.id, values));
    return () => subscription.unsubscribe();
  }, [watch, profile.id]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await create.mutateAsync({ id: reportId, userId: profile.id, values, photo });
    } catch {
      return; // Message affiché par create.isError ; la saisie est conservée.
    }
    removeDraft(profile.id);
    await navigate(`/etudiant/signalements/${reportId}`, { state: { created: true } });
  });

  return (
    <>
      <h1 className="mb-1 text-2xl font-extrabold text-brand-dark">Nouveau signalement</h1>
      <p className="mb-4 text-sm text-muted">
        UNB-360 n’est pas un service d’urgence. En cas de danger immédiat, alertez directement les secours.
      </p>
      <Card>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <Input label="Titre du problème" maxLength={120} error={errors.title?.message} {...register('title')} />
          <Select label="Catégorie" error={errors.category_id?.message} {...register('category_id')}>
            <option value="">Choisir…</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
          <CampusSelect error={errors.campus_id?.message} {...register('campus_id')} />
          <Input label="Lieu précis" placeholder="Ex. : restaurant, bâtiment, salle" maxLength={200} error={errors.location_details?.message} {...register('location_details')} />
          <Textarea label="Description détaillée" maxLength={2000} error={errors.description?.message} {...register('description')} />
          <PhotoField photo={photo} onChange={setPhoto} onBusy={setProcessing} />
          {create.isError && (
            <Alert tone="error">
              {errorMessage(create.error)} Votre saisie est conservée.
            </Alert>
          )}
          <Button type="submit" className="w-full" loading={create.isPending || processing}>
            Envoyer le signalement
          </Button>
          <p className="text-xs text-muted">
            Le texte est gardé en brouillon sur cet appareil jusqu’à l’envoi ou la déconnexion (pas la photo).
            Un signalement envoyé ne peut plus être modifié.
          </p>
        </form>
      </Card>
    </>
  );
}
