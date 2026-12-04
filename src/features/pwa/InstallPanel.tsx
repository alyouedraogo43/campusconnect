import { Download } from 'lucide-react';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { promptInstall, useInstallState } from './install';

export function InstallPanel() {
  const state = useInstallState();

  if (state === 'installed') return <Alert tone="success">L’application est installée sur cet appareil.</Alert>;
  if (state === 'available') {
    return (
      <Button onClick={() => void promptInstall()} className="w-full sm:w-auto">
        <Download className="size-4" aria-hidden />
        Installer l’application
      </Button>
    );
  }
  const steps =
    state === 'ios'
      ? ['Ouvrez cette page dans Safari.', 'Touchez le bouton Partager.', 'Choisissez « Sur l’écran d’accueil », puis « Ajouter ».']
      : ['Ouvrez le menu du navigateur.', 'Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».', 'Si cette option n’existe pas, essayez avec Chrome.'];
  return (
    <ol className="list-decimal space-y-1 pl-5 text-sm">
      {steps.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  );
}
