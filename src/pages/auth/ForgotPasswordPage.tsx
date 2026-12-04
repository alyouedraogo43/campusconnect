import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { errorMessage } from '../../lib/errors';
import { forgotSchema, type ForgotValues } from '../../features/auth/schema';
import { requestPasswordReset } from '../../features/auth/service';

export function ForgotPasswordPage() {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting, isSubmitSuccessful } } =
    useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) });
  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await requestPasswordReset(email);
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });

  return (
    <AuthLayout title="Mot de passe oublié">
      {isSubmitSuccessful && !errors.root ? (
        <Alert tone="success">Si un compte existe pour cette adresse, un lien de réinitialisation a été envoyé.</Alert>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
          <Input label="Adresse e-mail" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
          <Button type="submit" loading={isSubmitting} className="w-full">
            Envoyer le lien
          </Button>
        </form>
      )}
      <Link to="/connexion" className="mt-4 inline-block text-sm font-medium text-brand">
        Retour à la connexion
      </Link>
    </AuthLayout>
  );
}
