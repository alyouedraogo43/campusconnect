import { useQuery } from '@tanstack/react-query';
import { UserRound } from 'lucide-react';
import type { ProfileRow } from '../../types/database';
import { fetchAvatarUrl } from './service';

/** Petite photo de l'utilisateur connecté (même cache que la page Profil). */
export function Avatar({ profile }: { profile: ProfileRow }) {
  const url = useQuery({
    queryKey: ['avatar', profile.avatar_url],
    queryFn: () => fetchAvatarUrl(profile.avatar_url!),
    enabled: Boolean(profile.avatar_url),
    staleTime: 50 * 60_000,
  });
  return url.data ? (
    <img src={url.data} alt="" className="size-10 rounded-full object-cover" />
  ) : (
    <span className="flex size-10 items-center justify-center rounded-full bg-brand-light text-brand">
      <UserRound className="size-5" aria-hidden />
    </span>
  );
}
