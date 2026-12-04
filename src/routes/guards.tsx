import { Navigate, Outlet, useLocation } from 'react-router';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../features/auth/context';
import { homeFor } from '../features/auth/roles';
import { signOut } from '../features/auth/service';
import type { Role } from '../types/database';

// Confort d'interface uniquement : la sécurité réelle est assurée par la RLS.
export function RequireAuth() {
  const { loading, error, session, profile, retry } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;
  if (!session) return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  if (error || !profile || !profile.is_active) {
    return (
      <main className="mx-auto max-w-md space-y-3 p-6">
        <Alert tone="error">
          {profile && !profile.is_active
            ? 'Ce compte est désactivé. Contactez un administrateur.'
            : 'Impossible de charger votre compte. Vérifiez votre connexion.'}
        </Alert>
        {error && <Button onClick={retry}>Réessayer</Button>}
        <Button variant="secondary" onClick={() => void signOut()}>
          Se déconnecter
        </Button>
      </main>
    );
  }
  return <Outlet />;
}

export function RequireRole({ role }: { role: Role }) {
  const auth = useAuth();
  if (auth.role !== role) return <Navigate to={homeFor(auth.role!)} replace />;
  return <Outlet />;
}

/** Pages réservées aux visiteurs non connectés. */
export function GuestOnly() {
  const { loading, session, role } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner />;
  if (session && role) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? homeFor(role)} replace />;
  }
  // Session sans compte lisible : RequireAuth affiche l'erreur et le bouton de reprise.
  if (session) return <Navigate to="/profil" replace />;
  return <Outlet />;
}
