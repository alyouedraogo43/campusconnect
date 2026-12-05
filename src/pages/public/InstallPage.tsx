import { Link } from 'react-router';
import { Brand, UnofficialNotice } from '../../components/layout/Brand';
import { Card } from '../../components/ui/Card';
import { InstallPanel } from '../../features/pwa/InstallPanel';

export function InstallPage() {
  return (
    <main className="mx-auto max-w-md p-4">
      <header className="py-2">
        <Brand />
      </header>
      <h1 className="mt-4 mb-2 text-2xl font-extrabold text-brand-dark">Installer UNB-360</h1>
      <p className="mb-4 text-sm text-muted">
        Ajoutez l’application à votre écran d’accueil pour l’ouvrir directement. Une connexion reste nécessaire pour consulter
        et envoyer des informations.
      </p>
      <Card>
        <InstallPanel />
      </Card>
      <Link to="/" className="mt-4 inline-block text-sm font-medium text-brand">
        Retour à l’accueil
      </Link>
      <UnofficialNotice />
    </main>
  );
}
