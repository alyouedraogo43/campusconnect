import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { errorMessage } from '../../lib/errors';
import { loginSchema, type LoginValues } from '../../features/auth/schema';
import { signIn } from '../../features/auth/service';

export function LoginPage() {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });
  const onSubmit = handleSubmit(async ({ email, password }) => {
    try {
      await signIn(email, password); // La redirection est faite par GuestOnly.
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });

  return (
    <AuthLayout title="Connexion">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
        <Input label="Adresse e-mail" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Input label="Mot de passe" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        <Button type="submit" loading={isSubmitting} className="w-full">
          Se connecter
        </Button>
      </form>
      <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm font-medium text-brand">
        <Link to="/mot-de-passe-oublie">Mot de passe oublié ?</Link>
        <Link to="/inscription">Créer un compte</Link>
      </div>
    </AuthLayout>
  );
}
