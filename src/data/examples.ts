import type { EngagementRequest, Member, Opportunity, Partnership } from '../domain/types';

/**
 * Ausschließlich erfundene Beispieldaten. Im Repository liegen niemals echte Personendaten
 * (siehe docs/datenschutz.md).
 */
const place = (name: string, lat: number, lon: number) => ({ name, lat, lon });
const BERLIN = place('Berlin', 52.52, 13.405);
const POTSDAM = place('Potsdam', 52.4, 13.06);
const LEIPZIG = place('Leipzig', 51.34, 12.37);
const HAMBURG = place('Hamburg', 53.55, 9.99);
const KOELN = place('Köln', 50.94, 6.96);

export const topicLabels: Record<string, string> = {
  'soziale-gerechtigkeit': 'Soziale Gerechtigkeit',
  demokratie: 'Demokratie',
  bildung: 'Bildung',
  kultur: 'Kunst und Kultur',
  klima: 'Klima',
  ehrenamt: 'Ehrenamt',
};

export const me: Member = {
  id: 'm-me',
  displayName: 'Alex',
  lastName: 'Muster',
  email: 'du@example.org',
  organisationId: 'org-a',
  topics: ['soziale-gerechtigkeit', 'demokratie', 'ehrenamt'],
  strengths: ['Moderation', 'Förderanträge schreiben'],
  // Alles ist zunächst aus: keine Einwilligung, deshalb auch kein gespeicherter Ort.
  consents: [],
};

/** Ort des Beispielprofils, den der Prototyp beim Einschalten von „Ort“ einträgt. */
export const myExamplePlace = POTSDAM;

export const requests: EngagementRequest[] = [
  {
    id: 'r-anna',
    kind: 'request',
    memberId: 'm-anna',
    memberName: 'Anna',
    organisationName: 'Beispielstiftung',
    headline: 'Referent:in zu Generationengerechtigkeit',
    description: 'Treffen zum Oberthema soziale Gerechtigkeit. Gesucht wird ein Impuls von 30 Minuten mit Gespräch.',
    effort: '1 Tag und Vorbereitung',
    topics: ['soziale-gerechtigkeit'],
    online: false,
    place: BERLIN,
    radiusKm: 100,
  },
  {
    id: 'r-deniz',
    kind: 'request',
    memberId: 'm-deniz',
    memberName: 'Deniz',
    organisationName: 'Beispielverein e. V.',
    headline: 'Zwei Mitstreiter:innen für eine Planspiel-Werkstatt',
    description: 'Wir entwickeln ein Planspiel zur Kommunalpolitik für Jugendgruppen und testen es im Frühjahr.',
    effort: '4 Abende online, 1 Wochenende',
    topics: ['demokratie', 'bildung'],
    online: true,
  },
  {
    id: 'r-marta',
    kind: 'offer',
    memberId: 'm-marta',
    memberName: 'Marta',
    organisationName: 'Beispielstiftung',
    headline: 'Biete Moderation für euer Regionaltreffen',
    description: 'Ich moderiere seit Jahren Gruppen bis 40 Personen und bringe Methoden und Material mit.',
    effort: 'nach Absprache, meist ein halber Tag',
    topics: ['ehrenamt', 'kultur'],
    online: false,
    place: LEIPZIG,
    radiusKm: 200,
  },
  {
    id: 'r-jonas',
    kind: 'request',
    memberId: 'm-jonas',
    memberName: 'Jonas',
    organisationName: 'Beispielnetzwerk',
    headline: 'Jury-Mitglied für einen Ideenwettbewerb',
    description: 'Sichtung von 20 Kurzbewerbungen für kleine Förderungen lokaler Treffen, Entscheidung in einer Videokonferenz.',
    effort: '3 Stunden',
    topics: ['ehrenamt'],
    online: true,
  },
  {
    id: 'r-ifeoma',
    kind: 'request',
    memberId: 'm-ifeoma',
    memberName: 'Ifeoma',
    organisationName: 'Beispielnetzwerk',
    headline: 'Gastgeber:in für einen Spieleabend',
    description: 'Ein offener Abend für alle im Raum Köln. Gesucht wird ein Wohnzimmer oder Vereinsraum für zwölf Leute.',
    effort: '1 Abend',
    topics: ['kultur'],
    online: false,
    place: KOELN,
    radiusKm: 30,
  },
];

export const opportunities: Opportunity[] = [
  { id: 'o1', title: 'Fortbildung Moderation', providerId: 'org-a', providerName: 'Beispielstiftung', summary: 'Zwei Tage Grundlagen, zweimal im Jahr', topics: ['ehrenamt'] },
  { id: 'o2', title: 'Kleinförderung für lokale Treffen', providerId: 'org-a', providerName: 'Beispielstiftung', summary: 'Bis 300 Euro, formlos beantragen', topics: ['ehrenamt'] },
  { id: 'o3', title: 'Jahrestreffen', providerId: 'org-a', providerName: 'Beispielstiftung', summary: 'Ein Wochenende, alle Jahrgänge', topics: ['kultur'] },
  { id: 'o4', title: 'Mentoring zum Berufseinstieg', providerId: 'org-b', providerName: 'Beispielverein e. V.', summary: 'Tandems für sechs Monate', topics: ['bildung'] },
  { id: 'o5', title: 'Werkstatt politische Bildung', providerId: 'org-b', providerName: 'Beispielverein e. V.', summary: 'Methoden für die Arbeit mit Jugendgruppen', topics: ['demokratie'] },
  { id: 'o6', title: 'Ausschreibung Engagementpreis', providerId: 'org-x', providerName: 'Dritte Organisation', summary: 'Bewerbung bis zum Frühjahr', topics: ['ehrenamt'] },
  { id: 'o7', title: 'Sommerakademie', providerId: 'org-y', providerName: 'Hochschule (Beispiel)', summary: 'Eine Woche, Teilstipendien möglich', topics: ['bildung'] },
  { id: 'o8', title: 'Fördertopf Klimaprojekte', providerId: 'org-z', providerName: 'Kommune (Beispiel)', summary: 'Für Vorhaben in der Nachbarschaft', topics: ['klima'] },
];

export interface HelpCall {
  id: string;
  from: string;
  question: string;
  topic: string;
  answers: number;
  open: boolean;
}

export const helpCalls: HelpCall[] = [
  { id: 'h1', from: 'Tomasz', question: 'Wer hat schon einmal einen Verein gegründet und kann 20 Minuten zur Satzung beraten?', topic: 'ehrenamt', answers: 3, open: true },
  { id: 'h2', from: 'Marta', question: 'Ich suche einen barrierefreien Raum für 25 Personen in Leipzig, hat jemand einen Tipp?', topic: 'kultur', answers: 1, open: true },
  { id: 'h3', from: 'Deniz', question: 'Welche Förderung passt für ein Wochenendseminar mit 15 Jugendlichen?', topic: 'bildung', answers: 5, open: false },
];

export interface Meetup {
  id: string;
  title: string;
  kind: 'Regionaltreffen' | 'Spieleabend' | 'Online' | 'Jahrestreffen' | 'Fallberatung' | 'Dialogabend';
  date: string;
  place: string;
  host: string;
  seats: number;
  taken: number;
}

export const meetups: Meetup[] = [
  { id: 't1', title: 'Offener Abend im Raum Berlin', kind: 'Regionaltreffen', date: '2027-01-21', place: 'Berlin', host: 'Anna', seats: 20, taken: 11 },
  { id: 't2', title: 'Spieleabend', kind: 'Spieleabend', date: '2027-02-05', place: 'Köln', host: 'Ifeoma', seats: 12, taken: 12 },
  { id: 't3', title: 'Austausch: Engagement neben dem Beruf', kind: 'Online', date: '2027-02-17', place: 'Videokonferenz', host: 'Jonas', seats: 40, taken: 9 },
  { id: 't5', title: 'Kollegiale Fallberatung: ein Anliegen, sechs Köpfe', kind: 'Fallberatung', date: '2027-03-03', place: 'Videokonferenz', host: 'Marta', seats: 7, taken: 4 },
  { id: 't6', title: 'Ich erklär dir was: zwei Runden, zwei Fachgebiete, danach Projektideen', kind: 'Dialogabend', date: '2027-03-18', place: 'Leipzig', host: 'Tomasz', seats: 16, taken: 6 },
  { id: 't4', title: 'Jahrestreffen aller Jahrgänge', kind: 'Jahrestreffen', date: '2027-06-12', place: 'Hamburg', host: 'Geschäftsstelle', seats: 150, taken: 64 },
];

export interface WorkshopIdea {
  id: string;
  title: string;
  stage: 'Idee' | 'Team gesucht' | 'In Umsetzung';
  owner: string;
  need: string;
  supporters: number;
}

export const workshopIdeas: WorkshopIdea[] = [
  { id: 'w1', title: 'Lesepatenschaften an Grundschulen', stage: 'Team gesucht', owner: 'Marta', need: 'Zwei Leute für die Koordination', supporters: 7 },
  { id: 'w2', title: 'Podcast mit Geschichten aus dem Netzwerk', stage: 'Idee', owner: 'Tomasz', need: 'Rückmeldung, ob es das braucht', supporters: 4 },
  { id: 'w3', title: 'Planspiel Kommunalpolitik', stage: 'In Umsetzung', owner: 'Deniz', need: 'Testgruppen im Frühjahr', supporters: 12 },
];

/** Erfundene Adressen der Beispielinstanzen; `.example` ist für Beispiele reserviert. */
export const instanceHosts: Record<string, string> = {
  'org-a': 'beispielstiftung.example',
  'org-b': 'beispielverein.example',
  'org-c': 'beispielnetzwerk.example',
};

/** Bestehende Partnerschaften einer Beispielinstanz, abgeleitet aus `partnerIds` der Konfiguration. */
export const examplePartners = (partnerIds: string[], nameOf: (id: string) => string): Partnership[] =>
  partnerIds.map((id) => ({
    id,
    name: nameOf(id),
    host: instanceHosts[id],
    status: 'active',
    scopes: ['opportunities'],
    moderation: false,
    token: { hint: '7q2x', issuedAt: '2026-11-12T16:00:00Z', expiresAt: '2027-02-10T16:00:00Z' },
  }));

export { BERLIN, HAMBURG, KOELN, LEIPZIG, POTSDAM };
