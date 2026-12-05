import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input, Select, Textarea } from '../../components/ui/Field';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useHelpAction, usePosts } from '../../features/help/hooks';
import { HELP_LABELS, postSchema, type PostValues } from '../../features/help/schema';
import { createPost } from '../../features/help/service';
import { errorMessage } from '../../lib/errors';
import { formatDate } from '../../lib/format';
import type { HelpCategory } from '../../types/database';

const options = Object.entries(HELP_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>);

function NewPost({ onDone }: { onDone: () => void }) {
  const action = useHelpAction();
  // Même identifiant tant que le formulaire reste ouvert : pas de doublon en cas de renvoi.
  const [id] = useState(() => crypto.randomUUID());
  const { register, handleSubmit, formState: { errors } } = useForm<PostValues>({ resolver: zodResolver(postSchema) });
  return (
    <Card>
      <form onSubmit={handleSubmit((values) => action.mutate(() => createPost(id, values), { onSuccess: onDone }))} noValidate className="space-y-4">
        <p className="text-sm text-muted">Visible par tous les étudiants : n’y mettez ni numéro de téléphone ni information personnelle. 3 publications par jour au plus.</p>
        <Select label="Type de demande" error={errors.category?.message} {...register('category')}>
          <option value="">Choisir…</option>
          {options}
        </Select>
        <Input label="Titre" error={errors.title?.message} {...register('title')} />
        <Textarea label="Message" error={errors.content?.message} {...register('content')} />
        {action.isError && <Alert tone="error">{errorMessage(action.error)}</Alert>}
        <div className="flex gap-2">
          <Button type="submit" loading={action.isPending}>Publier</Button>
          <Button type="button" variant="secondary" onClick={onDone}>Annuler</Button>
        </div>
      </form>
    </Card>
  );
}

export function HelpPage() {
  const [params, setParams] = useSearchParams();
  const category = (params.get('categorie') ?? '') as HelpCategory | '';
  const search = params.get('q') ?? '';
  const [text, setText] = useState(search);
  const [writing, setWriting] = useState(false);
  const posts = usePosts(category, search);

  function apply(next: { categorie?: string; q?: string }) {
    const merged = { categorie: category, q: search, ...next };
    setParams(Object.fromEntries(Object.entries(merged).filter(([, v]) => v)), { replace: true });
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    apply({ q: text.trim() });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-dark">Entraide</h1>
          <p className="text-sm text-muted">Trouvez des étudiants pour réviser ensemble.</p>
        </div>
        {!writing && <Button onClick={() => setWriting(true)}>Publier</Button>}
      </div>
      {writing && <NewPost onDone={() => setWriting(false)} />}
      <Card className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Catégories">
          {[['', 'Tous'], ...Object.entries(HELP_LABELS)].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={() => apply({ categorie: value })}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
                category === value ? 'border-brand bg-brand text-white' : 'border-slate-200 bg-white text-brand-dark'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="flex items-end gap-2">
          <div className="flex-1">
            <Input label="Rechercher" type="search" value={text} onChange={(e) => setText(e.target.value)} />
          </div>
          <Button type="submit" variant="secondary">Chercher</Button>
        </form>
      </Card>
      {posts.isPending ? (
        <Spinner />
      ) : !posts.data ? (
        <LoadFailure message="Impossible de charger les publications." onRetry={() => void posts.refetch()} />
      ) : posts.data.length === 0 ? (
        <Card><p className="text-sm text-muted">Aucune publication ne correspond.</p></Card>
      ) : (
        <ul className="space-y-2">
          {posts.data.map((post) => (
            <li key={post.id}>
              <Link to={`/etudiant/entraide/${post.id}`} className="flex gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 hover:border-brand">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-light font-bold text-brand" aria-hidden>
                  {post.author_name.charAt(0)}
                </span>
                <div className="min-w-0">
                  <h2 className="font-bold break-words text-brand-dark">{post.title}</h2>
                  <p className="text-xs text-muted">{post.author_name} · {formatDate(post.created_at)}</p>
                  <p className="mt-1 line-clamp-2 text-sm break-words text-muted">{post.content}</p>
                  <p className="mt-2 inline-block rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-brand">{HELP_LABELS[post.category]}</p>
                  {post.is_hidden && <p className="text-xs font-semibold text-danger">Masquée par la modération</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
