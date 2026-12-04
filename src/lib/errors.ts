const messages: Record<string, string> = {
  invalid_credentials: 'E-mail ou mot de passe incorrect.',
  email_not_confirmed: 'Confirmez d’abord votre adresse e-mail (voir votre boîte de réception).',
  user_already_exists: 'Un compte existe peut-être déjà avec cette adresse. Essayez de vous connecter.',
  weak_password: 'Mot de passe trop faible.',
  same_password: 'Choisissez un mot de passe différent de l’ancien.',
  over_email_send_rate_limit: 'Trop d’e-mails envoyés. Réessayez dans quelques minutes.',
  over_request_rate_limit: 'Trop de tentatives. Réessayez dans quelques minutes.',
};

// Codes levés par la base (voir les migrations).
const databaseCodes: Record<string, string> = {
  REPORT_DAILY_LIMIT: 'Vous avez atteint la limite de 10 signalements sur 24 heures.',
  INACTIVE_CATEGORY: 'Cette catégorie n’est plus disponible. Choisissez-en une autre.',
  INACTIVE_CAMPUS: 'Ce site n’est plus disponible. Choisissez-en un autre.',
  NOT_ALLOWED: 'Vous n’avez pas l’autorisation d’effectuer cette action.',
  INVALID_TRANSITION: 'Ce changement de statut n’est plus possible. Actualisez la page.',
  COMMENT_REQUIRED: 'Un commentaire est obligatoire pour cette action.',
  REPORT_CLOSED: 'Ce dossier est clos.',
  NOT_A_MANAGER: 'Cette personne n’est pas un responsable actif.',
  POST_DAILY_LIMIT: 'Limite atteinte : 3 publications sur 24 heures.',
  REPLY_DAILY_LIMIT: 'Limite atteinte : 20 réponses sur 24 heures.',
  CAMPUS_REQUIRED: 'Ce compte doit d’abord choisir son site dans son profil.',
};

/** Message compréhensible, sans détail technique ni donnée sensible. */
export function errorMessage(error: unknown): string {
  const e = error as { code?: string; name?: string; message?: string } | null;
  if (e?.code && Object.hasOwn(messages, e.code)) return messages[e.code]!;
  if (e?.name === 'AuthRetryableFetchError' || /fetch|network/i.test(e?.message ?? '')) {
    return 'Connexion impossible. Vérifiez votre réseau puis réessayez.';
  }
  const known = Object.keys(databaseCodes).find((code) => e?.message?.includes(code));
  if (known) return databaseCodes[known]!;
  // 23514 : contrainte de validité (dates d'annonce, longueurs).
  if (e?.code === '23514') return 'Une valeur saisie n’est pas valide (vérifiez les dates et les longueurs).';
  // 23505 : violation d'unicité PostgreSQL.
  if (e?.code === '23505') return 'Cette valeur est déjà utilisée.';
  return 'Une erreur est survenue. Veuillez réessayer.';
}
