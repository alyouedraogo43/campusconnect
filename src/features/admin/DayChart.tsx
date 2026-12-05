import { Card } from '../../components/ui/Card';
import type { Count } from '../../types/database';

const day = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Courbe des créations par jour. Chaque point est annoté ; la liste cachée sert aux lecteurs d'écran. */
export function DayChart({ data }: { data: Count[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const points = data.map((d, i) => ({
    ...d,
    x: data.length > 1 ? 10 + (i * 300) / (data.length - 1) : 160,
    y: 110 - (d.count / max) * 90,
  }));
  const line = points.map((p) => `${p.x},${p.y}`).join(' ');
  return (
    <Card>
      <h2 className="mb-3 font-bold text-brand-dark">Évolution des signalements (14 jours)</h2>
      <svg viewBox="0 0 320 130" className="w-full" aria-hidden>
        <line x1="10" y1="110" x2="310" y2="110" className="stroke-slate-200" />
        <polygon points={`${points[0]!.x},110 ${line} ${points.at(-1)!.x},110`} className="fill-brand/10" />
        <polyline points={line} fill="none" strokeWidth="2" strokeLinejoin="round" className="stroke-brand" />
        {points.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="3" className="fill-brand">
              <title>{`${day(p.label)} : ${p.count}`}</title>
            </circle>
            {p.count > 0 && (
              <text x={p.x} y={p.y - 7} textAnchor="middle" fontSize="9" className="fill-brand-dark font-semibold">{p.count}</text>
            )}
          </g>
        ))}
        <text x="10" y="125" fontSize="9" className="fill-muted">{day(points[0]!.label)}</text>
        <text x="310" y="125" fontSize="9" textAnchor="end" className="fill-muted">{day(points.at(-1)!.label)}</text>
      </svg>
      <ul className="sr-only">
        {data.map((d) => (
          <li key={d.label}>{day(d.label)} : {d.count}</li>
        ))}
      </ul>
    </Card>
  );
}
