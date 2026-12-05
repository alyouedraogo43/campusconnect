import { ArrowRight, ChartColumn, HeartHandshake, Megaphone, MessageSquareWarning } from 'lucide-react';
import { Link } from 'react-router';
import { Brand, UnofficialNotice } from '../../components/layout/Brand';
import { Card } from '../../components/ui/Card';
import { HeroVisual } from './HeroVisual';

const features = [
  { icon: MessageSquareWarning, title: 'Signaler un problème', text: 'Restauration, transport, infrastructures, etc.' },
  { icon: Megaphone, title: 'Suivre les informations', text: 'Annonces, actualités et événements.' },
  { icon: HeartHandshake, title: 'S’entraider et réviser', text: 'Trouvez un partenaire ou de l’aide dans une matière.' },
  { icon: ChartColumn, title: 'Une administration réactive', text: 'Traitement, suivi et analyse des signalements.' },
];

const navLink = 'inline-flex min-h-11 items-center text-sm font-semibold text-brand-dark hover:text-brand';
const solid = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark';
const outline = 'inline-flex min-h-11 items-center justify-center rounded-xl border border-brand bg-white px-5 text-sm font-semibold text-brand hover:bg-brand-light';

export function HomePage() {
  return (
    <div className="bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 p-4">
        <Brand />
        <nav className="hidden gap-8 md:flex" aria-label="Sections">
          <a href="#fonctionnalites" className={navLink}>Fonctionnalités</a>
          <a href="#apropos" className={navLink}>À propos</a>
        </nav>
        <div className="flex gap-2">
          <Link to="/connexion" className={`${outline} !px-3`}>Connexion</Link>
          <Link to="/inscription" className={`${solid} !hidden sm:!inline-flex`}>S’inscrire</Link>
        </div>
      </header>

      <main>
        <section className="bg-gradient-to-b from-brand-light to-white">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-2 md:py-16">
            <div>
              <h1 className="text-4xl leading-tight font-extrabold text-brand-dark md:text-5xl">
                Un campus mieux organisé, <span className="text-brand">une vie étudiante simplifiée.</span>
              </h1>
              <p className="mt-4 max-w-md text-muted">
                La plateforme qui rapproche les étudiants et l’administration de l’Université Nazi Boni.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/inscription" className={solid}>
                  Créer un compte
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <a href="#fonctionnalites" className={outline}>Découvrir</a>
              </div>
            </div>
            <HeroVisual />
          </div>
        </section>

        <section id="fonctionnalites" className="mx-auto max-w-6xl px-4 py-8">
          <h2 className="sr-only">Fonctionnalités</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Card className="h-full text-center">
                  <span className="mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl bg-brand-light text-brand">
                    <Icon className="size-7" aria-hidden />
                  </span>
                  <h3 className="font-bold text-brand-dark">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section id="apropos" className="mx-auto max-w-3xl px-4 py-8 text-center">
          <h2 className="text-2xl font-bold text-brand-dark">À propos</h2>
          <p className="mt-2 text-muted">
            UNB-360 est un prototype réalisé pour un hackathon : il aide à faire remonter les difficultés du campus, à les
            suivre et à partager l’information.
          </p>
          <Link to="/installer" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-brand">
            Installer l’application
          </Link>
        </section>
      </main>
      <UnofficialNotice />
    </div>
  );
}
