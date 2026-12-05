import { ClipboardList, HeartHandshake, Megaphone, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router';
import { Card } from '../../components/ui/Card';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useAnnouncements } from '../../features/announcements/hooks';
import { ANNOUNCEMENT_LABELS } from '../../features/announcements/schema';
import { useAuth } from '../../features/auth/context';
import { ReportList } from '../../features/reports/components/ReportList';
import { useMyReportCounts, useMyReports } from '../../features/reports/hooks';
import { STATUS_LABELS } from '../../features/reports/status';
import { formatDate } from '../../lib/format';
import type { ReportStatus } from '../../types/database';

const actions = [
  { to: '/etudiant/signalements/nouveau', label: 'Signaler une difficulté', icon: TriangleAlert, tone: 'bg-red-50 text-red-700' },
  { to: '/annonces', label: 'Consulter les informations', icon: Megaphone, tone: 'bg-blue-50 text-blue-700' },
  { to: '/etudiant/entraide?categorie=study_partner', label: 'Trouver un partenaire', icon: HeartHandshake, tone: 'bg-emerald-50 text-emerald-700' },
  { to: '/etudiant/signalements', label: 'Suivre mon historique', icon: ClipboardList, tone: 'bg-brand-light text-brand' },
];

/** Part de mes dossiers résolus, calculée sur mes propres données. */
function Progress({ counts }: { counts: Record<ReportStatus, number> }) {
  const total = counts.pending + counts.in_progress + counts.resolved;
  const percent = total ? Math.round((counts.resolved / total) * 100) : 0;
  return (
    <Card>
      <h2 className="mb-3 font-bold text-brand-dark">Mon suivi</h2>
      <div className="flex items-center gap-4">
        <div
          className="flex size-24 shrink-0 items-center justify-center rounded-full"
          style={{ background: `conic-gradient(var(--color-success) ${percent}%, var(--color-brand-light) 0)` }}
          aria-hidden
        >
          <span className="flex size-[4.5rem] items-center justify-center rounded-full bg-white text-lg font-extrabold text-brand-dark">
            {total ? `${percent} %` : '—'}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">
            {total ? `${counts.resolved} résolu(s) sur ${total} dossier(s) non rejeté(s).` : 'Pas encore de dossier à suivre.'}
          </p>
          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
            {(Object.keys(STATUS_LABELS) as ReportStatus[]).map((status) => (
              <div key={status} className="flex justify-between gap-1">
                <dt className="text-muted">{STATUS_LABELS[status]}</dt>
                <dd className="font-bold">{counts[status]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Card>
  );
}

export function StudentHomePage() {
  const profile = useAuth().profile!;
  const counts = useMyReportCounts(profile.id);
  const reports = useMyReports(profile.id);
  const announcements = useAnnouncements('');
  const recent = reports.data?.pages[0]?.slice(0, 3);
  const news = announcements.data?.slice(0, 3) ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-dark">
          Bonjour {profile.first_name} <span aria-hidden>👋</span>
        </h1>
        <p className="text-sm text-muted">Que souhaitez-vous faire aujourd’hui ?</p>
      </div>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {actions.map(({ to, label, icon: Icon, tone }) => (
          <li key={to}>
            <Link to={to} className={`flex h-full min-h-28 flex-col items-center justify-center gap-2 rounded-2xl p-3 text-center hover:ring-2 hover:ring-brand ${tone}`}>
              <Icon className="size-7" aria-hidden />
              <span className="text-sm font-bold text-brand-dark">{label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 lg:grid-cols-2">
        <section>
          <h2 className="mb-2 font-bold text-brand-dark">Derniers signalements</h2>
          {reports.isPending ? (
            <Spinner />
          ) : !recent ? (
            <LoadFailure message="Impossible de charger vos signalements." onRetry={() => void reports.refetch()} />
          ) : recent.length === 0 ? (
            <Card>
              <p className="text-sm text-muted">Aucun signalement pour le moment.</p>
            </Card>
          ) : (
            <ReportList reports={recent} />
          )}
        </section>
        {counts.data && <Progress counts={counts.data} />}
      </div>

      {news.length > 0 && (
        <Card>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="font-bold text-brand-dark">Informations récentes</h2>
            <Link to="/annonces" className="text-sm font-semibold text-brand">Voir tout</Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {news.map((item) => (
              <li key={item.id} className="flex gap-3 py-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand">
                  <Megaphone className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold break-words">{item.title}</h3>
                  <p className="text-xs text-muted">
                    {ANNOUNCEMENT_LABELS[item.category]} · {formatDate(item.created_at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
