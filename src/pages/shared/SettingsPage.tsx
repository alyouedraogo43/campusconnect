import { useState } from 'react';
import { Link } from 'react-router';
import { UnofficialNotice } from '../../components/layout/Brand';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../features/auth/context';
import { signOut } from '../../features/auth/service';
import { InstallPanel } from '../../features/pwa/InstallPanel';
import { removeDraft } from '../../features/reports/draft';

const link = 'inline-flex min-h-11 items-center text-sm font-medium text-brand';

export function SettingsPage() {
  const { profile, role } = useAuth();
  const [cleared, setCleared] = useState(false);

  return (
    <>
      <h1 className="mb-4 text-2xl font-extrabold text-brand-dark">Paramètres</h1>
      <div className="space-y-4">
        <Card>
          <h2 className="mb-1 font-semibold">Compte</h2>
          <p className="text-sm break-all text-muted">{profile!.email}</p>
          <div className="flex flex-wrap gap-x-6">
            <Link to="/profil" className={link}>
              Modifier mon profil
            </Link>
            <Link to="/reinitialisation" className={link}>
              Changer mon mot de passe
            </Link>
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Application</h2>
          <InstallPanel />
        </Card>
        {role === 'student' && (
          <Card>
            <h2 className="mb-1 font-semibold">Données sur cet appareil</h2>
            <p className="mb-3 text-sm text-muted">
              Le texte d’un signalement non envoyé est gardé en brouillon sur ce téléphone. Il est effacé à la déconnexion.
            </p>
            {cleared ? (
              <Alert tone="success">Brouillon effacé.</Alert>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  removeDraft(profile!.id);
                  setCleared(true);
                }}
              >
                Effacer mon brouillon
              </Button>
            )}
          </Card>
        )}
        <Card>
          <h2 className="mb-1 font-semibold">Confidentialité</h2>
          <p className="text-sm text-muted">
            Un signalement est visible par son auteur, par les administrateurs de son site et le responsable à qui le dossier est confié.
            Les autres étudiants n’y ont pas accès.
          </p>
        </Card>
        <Button variant="secondary" onClick={() => void signOut()}>
          Se déconnecter
        </Button>
      </div>
      <UnofficialNotice />
    </>
  );
}
