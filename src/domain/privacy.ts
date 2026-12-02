import type { Consent, Member, MemberActivity, Purpose } from './types';

/** Gilt für diesen Zweck aktuell eine Einwilligung? */
export function hasConsent(member: Member, purpose: Purpose): boolean {
  return member.consents.some((c) => c.purpose === purpose && !c.withdrawnAt);
}

/** Erteilt eine Einwilligung. Frühere Einträge bleiben als Nachweis erhalten. */
export function grant(member: Member, purpose: Purpose, now: string): Member {
  if (hasConsent(member, purpose)) return member;
  const consent: Consent = { purpose, grantedAt: now };
  return { ...member, consents: [...member.consents, consent] };
}

/**
 * Widerruft eine Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO).
 * Beim Widerruf von „location“ wird der Ort sofort gelöscht (siehe docs/datenschutz.md).
 */
export function withdraw(member: Member, purpose: Purpose, now: string): Member {
  const { place, ...rest } = member;
  return {
    ...(purpose === 'location' ? rest : member),
    consents: member.consents.map((c) =>
      c.purpose === purpose && !c.withdrawnAt ? { ...c, withdrawnAt: now } : c,
    ),
  };
}

export interface PublicMember {
  id: string;
  displayName: string;
  avatarSeed: string;
  about?: string;
  topics: string[];
  strengths: string[];
  placeName?: string;
}

/**
 * Was andere Mitglieder von einer Person sehen.
 * Voreinstellung ist „nichts“ (Art. 25 DSGVO): ohne Einwilligung für das Verzeichnis
 * gibt es keinen Eintrag; der Ort erscheint nur als Ortsname und nur mit eigener Einwilligung.
 * E-Mail-Adresse und Koordinaten verlassen diese Funktion nie.
 * Die Sicht enthält nur, was die Person selbst angegeben hat: keine Zähler, keine Ranglisten.
 */
export function publicView(member: Member): PublicMember | null {
  if (!hasConsent(member, 'directory')) return null;
  const lastName = member.showLastName ? member.lastName?.trim() : '';
  const displayName = lastName ? `${member.displayName} ${lastName}` : member.displayName;
  const view: PublicMember = { id: member.id, displayName, avatarSeed: member.avatarSeed ?? member.id, topics: [...member.topics], strengths: [...member.strengths] };
  if (member.about) view.about = member.about;
  if (member.place && hasConsent(member, 'location')) view.placeName = member.place.name;
  return view;
}

export const ABOUT_MAX = 240;

/** Setzt „Über mich“: ohne Leerraum am Rand, höchstens ABOUT_MAX Zeichen; leer entfernt das Feld. */
export function setAbout(member: Member, text: string): Member {
  const { about: _old, ...rest } = member;
  const about = text.trim().slice(0, ABOUT_MAX);
  return about ? { ...rest, about } : rest;
}

/**
 * Vollständige Auskunft in maschinenlesbarer Form (Art. 15 und 20 DSGVO).
 * `activity` ist Pflicht, damit niemand die Daten außerhalb des Profils vergisst.
 */
export function exportMemberData(member: Member, now: string, activity: MemberActivity): string {
  return JSON.stringify({ exportedAt: now, member, activity }, null, 2);
}
