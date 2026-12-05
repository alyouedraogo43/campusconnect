import { BellRing, CircleCheck, MessageSquareWarning, Users } from 'lucide-react';
import { useState } from 'react';

const steps = [
  { icon: MessageSquareWarning, text: 'Je signale', place: 'self-start', tone: 'text-red-600' },
  { icon: BellRing, text: 'Je suis informé', place: 'self-end', tone: 'text-brand' },
  { icon: Users, text: 'Je m’entraide', place: 'self-start', tone: 'text-emerald-600' },
  { icon: CircleCheck, text: 'C’est résolu', place: 'self-end', tone: 'text-emerald-600' },
];

/**
 * Illustration de l'accueil. Déposez une photo dont vous avez les droits dans public/hero.jpg
 * pour la remplacer ; sans ce fichier, l'illustration reste affichée.
 */
export function HeroVisual() {
  const [photo, setPhoto] = useState(false);
  return (
    <div className="relative min-h-64 overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-dark">
      <img
        src="/hero.jpg"
        alt="Étudiants sur le campus"
        onLoad={() => setPhoto(true)}
        className={photo ? 'absolute inset-0 size-full object-cover' : 'hidden'}
      />
      {!photo && (
        <div className="flex flex-col gap-3 p-6 sm:p-10" aria-hidden>
          {steps.map(({ icon: Icon, text, place, tone }) => (
            <span key={text} className={`${place} flex items-center gap-3 rounded-2xl bg-white px-5 py-3 font-semibold text-brand-dark shadow-lg`}>
              <Icon className={`size-6 ${tone}`} />
              {text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
