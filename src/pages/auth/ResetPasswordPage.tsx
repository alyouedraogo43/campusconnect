import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../features/auth/context';
import { errorMessage } from '../../lib/errors';
import { resetSchema, type ResetValues } from '../../features/auth/schema';
import { updatePassword } from '../../features/auth/service';

export function ResetPasswordPage() {
  const { loading, session } = useAuth();
  const [done, setDone] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
  });
  const onSubmit = handleSubmit(async ({ password }) => {
    try {
      await updatePassword(password);
      setDone(true);
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });

  // Le formulaire reste monté pendant le rechargement du compte.
  if (loading && !session) return <Spinner />;

  return (
    <AuthLayout title="Nouveau mot de passe">
      {done ? (
        <>
          <Alert tone="success">Votre mot de passe a été modifié.</Alert>
          <Link to="/profil" className="mt-4 inline-block text-sm font-medium text-brand">
            Continuer
          </Link>
        </>
      ) : !session ? (
        <>
          <Alert tone="error">Ce lien est invalide ou expiré.</Alert>
          <Link to="/mot-de-passe-oublie" className="mt-4 inline-block text-sm font-medium text-brand">
            Demander un nouveau lien
          </Link>
        </>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
          <Input label="Nouveau mot de passe" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
          <Input label="Confirmer le mot de passe" type="password" autoComplete="new-password" error={errors.confirm?.message} {...register('confirm')} />
          <Button type="submit" loading={isSubmitting} className="w-full">
            Enregistrer
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
