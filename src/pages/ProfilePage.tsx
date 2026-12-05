import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Field';
import { useAuth } from '../features/auth/context';
import { AvatarField } from '../features/profile/AvatarField';
import { errorMessage } from '../lib/errors';
import { CampusSelect } from '../features/profile/CampusSelect';
import { useCampusName, useUpdateProfile } from '../features/profile/hooks';
import { profileSchema, type ProfileValues } from '../features/profile/schema';
import { STUDY_LEVELS } from '../types/database';

const ROLE_LABELS = { student: 'Étudiant', manager: 'Responsable', admin: 'Administrateur' } as const;

export function ProfilePage() {
  const auth = useAuth();
  const profile = auth.profile!;
  const role = auth.role!;
  const scope = useCampusName(auth.adminCampusId);
  const update = useUpdateProfile(profile.id);
  const { register, handleSubmit, formState: { errors } } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: profile.first_name,
      last_name: profile.last_name,
      phone: profile.phone ?? '',
      student_number: profile.student_number ?? '',
      faculty_or_program: profile.faculty_or_program ?? '',
      study_level: profile.study_level ?? '',
      campus_id: profile.campus_id ?? '',
    },
  });

  return (
    <>
      <h1 className="text-2xl font-extrabold text-brand-dark">Mon profil</h1>
      <p className="mb-4 text-sm text-muted">
        {ROLE_LABELS[role]}
        {role === 'admin' && ` · ${auth.adminCampusId ? (scope ?? 'Site…') : 'Tous les sites'}`}
      </p>
      <Card className="mb-4">
        <AvatarField profile={profile} />
      </Card>
      <Card>
        <form onSubmit={handleSubmit((values) => update.mutate(values))} noValidate className="grid gap-4 sm:grid-cols-2">
          <Input label="Prénom" error={errors.first_name?.message} {...register('first_name')} />
          <Input label="Nom" error={errors.last_name?.message} {...register('last_name')} />
          <Input label="Adresse e-mail (non modifiable)" value={profile.email} disabled readOnly />
          <Input label="Téléphone (facultatif)" type="tel" error={errors.phone?.message} {...register('phone')} />
          {role === 'student' && (
            <>
              <Input label="Numéro étudiant (facultatif)" error={errors.student_number?.message} {...register('student_number')} />
              <Input label="Filière" error={errors.faculty_or_program?.message} {...register('faculty_or_program')} />
              <Select label="Niveau d'étude" error={errors.study_level?.message} {...register('study_level')}>
                <option value="">Choisir…</option>
                {STUDY_LEVELS.map((level) => (
                  <option key={level}>{level}</option>
                ))}
              </Select>
            </>
          )}
          {/* Le périmètre d'un administrateur de site est fixé en base, pas ici. */}
          {role !== 'admin' && <CampusSelect error={errors.campus_id?.message} {...register('campus_id')} />}
          <div className="space-y-3 sm:col-span-2">
            {update.isError && <Alert tone="error">{errorMessage(update.error)}</Alert>}
            {update.isSuccess && <Alert tone="success">Profil enregistré.</Alert>}
            <Button type="submit" loading={update.isPending}>
              Enregistrer
            </Button>
          </div>
        </form>
      </Card>
      <Link to="/parametres" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-brand">
        Paramètres : mot de passe, installation, confidentialité
      </Link>
    </>
  );
}
