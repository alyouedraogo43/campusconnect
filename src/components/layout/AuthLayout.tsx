import { CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from '../ui/Card';
import { Brand, UnofficialNotice } from './Brand';

const points = ['Signaler une difficulté en quelques minutes', 'Suivre sa prise en charge', 'S’informer et s’entraider'];

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-gradient-to-br from-brand to-brand-dark p-12 text-white lg:flex">
        <Brand light />
        <div>
          <p className="text-4xl leading-tight font-extrabold">Un campus mieux organisé, une vie étudiante simplifiée.</p>
          <ul className="mt-8 space-y-3">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <CircleCheck className="size-5" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-white/80">Université Nazi Boni</p>
      </aside>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center p-4">
        <div className="mb-4 text-center lg:hidden">
          <Brand />
        </div>
        <Card>
          <h1 className="mb-4 text-xl font-bold text-brand-dark">{title}</h1>
          {children}
        </Card>
        <UnofficialNotice />
      </main>
    </div>
  );
}
