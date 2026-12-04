import type { Count } from '../../types/database';
import { Card } from './Card';

/** Barres horizontales : valeurs toujours écrites, lisibles sans la couleur. */
export function CountBars({ title, data }: { title: string; data: Count[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <Card>
      <h2 className="mb-3 font-semibold">{title}</h2>
      <ul className="space-y-2">
        {data.map((d) => (
          <li key={d.label} className="text-sm">
            <div className="flex justify-between gap-2">
              <span>{d.label}</span>
              <span className="font-semibold">{d.count}</span>
            </div>
            <div className="h-2 rounded bg-slate-100" aria-hidden>
              <div className="h-2 rounded bg-brand" style={{ width: `${(d.count / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
