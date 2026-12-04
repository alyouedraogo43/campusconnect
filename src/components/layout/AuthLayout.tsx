import type { ReactNode } from 'react';
import { Card } from '../ui/Card';
import { Brand, UnofficialNotice } from './Brand';

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center p-4">
      <div className="mb-4 text-center">
        <Brand />
      </div>
      <Card>
        <h1 className="mb-4 text-xl font-bold">{title}</h1>
        {children}
      </Card>
      <UnofficialNotice />
    </main>
  );
}
