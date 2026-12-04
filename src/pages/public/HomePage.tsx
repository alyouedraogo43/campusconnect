import { ChartColumn, Megaphone, MessageSquareWarning } from 'lucide-react';
import { Link } from 'react-router';
import { Brand, UnofficialNotice } from '../../components/layout/Brand';
import { Card } from '../../components/ui/Card';

const features = [
  { icon: MessageSquareWarning, title: 'Signaler', text: 'Décrivez une difficulté rencontrée sur le campus.' },
  { icon: ChartColumn, title: 'Suivre', text: 'Consultez l’évolution de la prise en charge.' },
  { icon: Megaphone, title: 'S’informer', text: 'Retrouvez les informations utiles au même endroit.' },
];

export function HomePage() {
  return (
    <div className="mx-auto max-w-4xl p-4">
      <header className="flex items-center justify-between py-2">
        <Brand />
        <Link to="/connexion" className="text-sm font-semibold text-brand">
          Connexion
        </Link>
      </header>
      <main>
        <section className="py-10 text-center">
          <h1 className="text-3xl font-bold text-brand-dark sm:text-4xl">
            Un campus mieux organisé, une vie étudiante simplifiée.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            UNB-360 aide les étudiants de l’Université Nazi Boni à faire remonter les difficultés et à les suivre.
          </p>
          <Link to="/inscription" className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-brand px-6 text-sm font-semibold text-white hover:bg-brand-dark">
            Créer un compte
          </Link>
        </section>
        <h2 className="mb-3 text-sm font-semibold text-muted">Fonctionnalités prévues</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Card className="h-full">
                <Icon className="mb-2 size-6 text-brand" aria-hidden />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </Card>
            </li>
          ))}
        </ul>
      </main>
      <p className="mt-6 text-center">
        <Link to="/installer" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand">
          Installer l’application
        </Link>
      </p>
      <UnofficialNotice />
    </div>
  );
}
