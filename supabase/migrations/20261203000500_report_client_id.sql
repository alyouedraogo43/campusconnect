-- L'identifiant est généré par le téléphone : après une coupure réseau, un second envoi
-- ne crée pas de doublon (clé primaire déjà prise).
grant insert (id) on public.reports to authenticated;
