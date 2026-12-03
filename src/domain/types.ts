/**
 * Fachliche Grundtypen von Alumni26.
 * Die Bezeichner im Code sind englisch, die Begriffe für Menschen stehen in docs/glossar.md.
 */
export interface GeoPoint {
  lat: number;
  lon: number;
}

export interface Place extends GeoPoint {
  name: string;
}

/** Zweck einer Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Jeder Zweck wird einzeln erteilt und widerrufen. */
export type Purpose = 'directory' | 'matching' | 'location' | 'newsletter';

export interface Consent {
  purpose: Purpose;
  /** ISO-Zeitstempel der Erteilung */
  grantedAt: string;
  /** ISO-Zeitstempel des Widerrufs; fehlt, solange die Einwilligung gilt */
  withdrawnAt?: string;
}

export interface Member {
  id: string;
  displayName: string;
  email: string;
  organisationId: string;
  topics: string[];
  /** Steckbrief: wobei die Person gern hilft, in eigenen Worten */
  strengths: string[];
  /** Pflicht bei der Anmeldung, zur Nachvollziehbarkeit; andere sehen ihn nur mit `showLastName` */
  lastName: string;
  showLastName?: boolean;
  /** „Über mich“: kurze Beschreibung in eigenen Worten, höchstens 240 Zeichen */
  about?: string;
  /** Zufallswert für den abstrakten Avatar; fehlt er, dient die id */
  avatarSeed?: string;
  place?: Place;
  consents: Consent[];
}

export type RequestKind = 'request' | 'offer';

/** Ein Gesuch („Ich suche“) oder Angebot („Ich biete“) im Finder. */
export interface EngagementRequest {
  id: string;
  kind: RequestKind;
  memberId: string;
  memberName: string;
  organisationName: string;
  /** Was gesucht oder geboten wird, z. B. „Referent:in zu Generationengerechtigkeit“ */
  headline: string;
  description: string;
  effort: string;
  topics: string[];
  online: boolean;
  place?: Place;
  radiusKm?: number;
}

export type Decision = 'interested' | 'pass';

/** Was eine Person im Netzwerk getan hat; gehört zur Auskunft (siehe docs/datenschutz.md). */
export interface MemberActivity {
  /** Antworten im Finder je Gesuch oder Angebot */
  finderAnswers: Record<string, Decision>;
  /** Treffen, zu denen die Person angemeldet ist */
  meetupSignups: string[];
  /** Vorhaben in der Projektwerkstatt, bei denen die Person mitmacht */
  projectSupport: string[];
  /** Eigene Fragen im Hilfe-Ruf */
  questions: Array<{ id: string; question: string; topic: string }>;
}

export type Ring = 'own' | 'partner' | 'third';

/** Ein Eintrag im Möglichkeiten-Radar. */
export interface Opportunity {
  id: string;
  title: string;
  providerId: string;
  providerName: string;
  summary: string;
  topics: string[];
}

export interface Theme {
  id: string;
  name: string;
  colors: {
    background: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    onAccent: string;
    highlight: string;
    border: string;
  };
  font: { body: string; display: string };
  radius: string;
}

export type ModuleId = 'finder' | 'radar' | 'help' | 'meetups' | 'workshop' | 'topics' | 'partners';

export type TermKey =
  | 'member'
  | 'organisation'
  | 'program'
  | 'project'
  | 'event'
  | 'meetup'
  | 'request'
  | 'offer'
  | 'topic'
  | 'network';

export interface TermForms {
  one: string;
  other: string;
}

/** Konfiguration einer Instanz: eine Organisation, ihr Erscheinungsbild, ihre Begriffe, ihre Module. */
export interface InstanceConfig {
  id: string;
  name: string;
  claim: string;
  themeId: string;
  modules: ModuleId[];
  partnerIds: string[];
  terms: Partial<Record<TermKey, TermForms>>;
}

/** Bereiche, die eine Instanz für eine Partnerinstanz freigeben kann (siehe Entscheidung 0007). */
export type Scope = 'opportunities' | 'projects' | 'meetups';

/** Eine Partnerschaft mit einer anderen Instanz. Enthält keine Personendaten. */
export interface Partnership {
  id: string;
  name: string;
  /** Nur der Domainname; das Protokoll ist immer https */
  host: string;
  /** „invited“, bis die andere Seite bestätigt hat */
  status: 'invited' | 'active';
  /** Was diese Instanz für den Partner freigibt; Voreinstellung: nichts */
  scopes: Scope[];
  /** Einträge des Partners erscheinen erst nach Freigabe durch die Verwaltung */
  moderation: boolean;
  /** Das Token selbst wird nie gespeichert, nur seine letzten vier Zeichen zum Wiedererkennen */
  token?: { hint: string; issuedAt: string; expiresAt: string; revokedAt?: string };
}
