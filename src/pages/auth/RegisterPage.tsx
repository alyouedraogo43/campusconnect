import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Field';
import { errorMessage } from '../../lib/errors';
import { registerSchema, type RegisterValues } from '../../features/auth/schema';
import { signUp } from '../../features/auth/service';
import { CampusSelect } from '../../features/profile/CampusSelect';
import { STUDY_LEVELS } from '../../types/database';

export function RegisterPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });
  const onSubmit = handleSubmit(async (values) => {
    try {
      if (await signUp(values)) setSentTo(values.email);
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });

  if (sentTo) {
    return (
      <AuthLayout title="Vérifiez votre boîte e-mail">
        <Alert tone="success">
          Si l'adresse {sentTo} n'a pas encore de compte, un lien de confirmation vient de lui être envoyé.
        </Alert>
        <Link to="/connexion" className="mt-4 inline-block text-sm font-medium text-brand">
          Retour à la connexion
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Créer un compte étudiant">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
        <Input label="Prénom" autoComplete="given-name" error={errors.first_name?.message} {...register('first_name')} />
        <Input label="Nom" autoComplete="family-name" error={errors.last_name?.message} {...register('last_name')} />
        <Input label="Adresse e-mail" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Input label="Filière" error={errors.faculty_or_program?.message} {...register('faculty_or_program')} />
        <Select label="Niveau d'étude" error={errors.study_level?.message} {...register('study_level')}>
          <option value="">Choisir…</option>
          {STUDY_LEVELS.map((level) => (
            <option key={level}>{level}</option>
          ))}
        </Select>
        <CampusSelect error={errors.campus_id?.message} {...register('campus_id')} />
        <Input label="Mot de passe (8 caractères minimum)" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
        <Input label="Confirmer le mot de passe" type="password" autoComplete="new-password" error={errors.confirm?.message} {...register('confirm')} />
        <p className="text-xs text-muted">
          Vos informations servent au fonctionnement de UNB-360. Il s'agit d'une démonstration : n'y saisissez aucune donnée sensible.
        </p>
        <Button type="submit" loading={isSubmitting} className="w-full">
          Créer mon compte
        </Button>
      </form>
      <p className="mt-4 text-sm">
        Déjà inscrit ?{' '}
        <Link to="/connexion" className="font-medium text-brand">
          Se connecter
        </Link>
      </p>
    </AuthLayout>
  );
}
