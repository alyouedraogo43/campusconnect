import type { ReportValues } from './schema';

const PREFIX = 'unb360:draft:';

// Le stockage peut être indisponible (navigation privée) : le brouillon reste un confort.
export function readDraft(userId: string): Partial<ReportValues> {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + userId) ?? '{}') as Partial<ReportValues>;
  } catch {
    return {};
  }
}

export function saveDraft(userId: string, values: Partial<ReportValues>) {
  try {
    localStorage.setItem(PREFIX + userId, JSON.stringify(values));
  } catch {
    /* ignoré */
  }
}

export function removeDraft(userId: string) {
  try {
    localStorage.removeItem(PREFIX + userId);
  } catch {
    /* ignoré */
  }
}

export function clearDrafts() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    /* ignoré */
  }
}
