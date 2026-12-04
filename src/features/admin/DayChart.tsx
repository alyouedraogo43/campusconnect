import { Card } from '../../components/ui/Card';
import type { Count } from '../../types/database';

const day = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export function DayChart({ data }: { data: Count[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <Card>
      <h2 className="mb-3 font-semibold">Signalements créés sur 14 jours</h2>
      <ol className="flex h-32 items-end gap-1">
        {data.map((d) => (
          <li key={d.label} className="flex h-full flex-1 flex-col items-center justify-end" title={`${day(d.label)} : ${d.count}`}>
            <span className="text-xs font-semibold" aria-hidden>{d.count || ''}</span>
            <span className="w-full rounded-t bg-brand" style={{ height: `${(d.count / max) * 80}%` }} aria-hidden />
            <span className="sr-only">{day(d.label)} : {d.count}</span>
          </li>
        ))}
      </ol>
      <div className="mt-1 flex justify-between text-xs text-muted" aria-hidden>
        <span>{day(data[0]!.label)}</span>
        <span>{day(data.at(-1)!.label)}</span>
      </div>
    </Card>
  );
}
