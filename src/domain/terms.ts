import type { TermForms, TermKey } from './types';

/**
 * Neutrale Standardbegriffe. Eigennamen einzelner Organisationen oder Programme
 * gehören nicht hierher, sondern in die Konfiguration der jeweiligen Instanz.
 */
export const defaultTerms: Record<TermKey, TermForms> = {
  member: { one: 'Mitglied', other: 'Mitglieder' },
  organisation: { one: 'Organisation', other: 'Organisationen' },
  program: { one: 'Programm', other: 'Programme' },
  project: { one: 'Projekt', other: 'Projekte' },
  event: { one: 'Veranstaltung', other: 'Veranstaltungen' },
  meetup: { one: 'Treffen', other: 'Treffen' },
  request: { one: 'Gesuch', other: 'Gesuche' },
  offer: { one: 'Angebot', other: 'Angebote' },
  topic: { one: 'Thema', other: 'Themen' },
  network: { one: 'Netzwerk', other: 'Netzwerke' },
};

export type TermFn = (key: TermKey, count?: number) => string;

export function createTerms(overrides: Partial<Record<TermKey, TermForms>>): TermFn {
  const terms = { ...defaultTerms, ...overrides };
  return (key, count = 1) => (count === 1 ? terms[key].one : terms[key].other);
}
