import { describe, expect, it } from 'vitest';
import { ABOUT_MAX, exportMemberData, grant, hasConsent, publicView, setAbout, withdraw } from '../src/domain/privacy';
import type { Member, MemberActivity } from '../src/domain/types';

const base: Member = {
  id: 'm1',
  displayName: 'Anna',
  lastName: 'Muster',
  email: 'anna@example.org',
  organisationId: 'org-a',
  topics: ['demokratie'],
  strengths: ['Moderation'],
  place: { name: 'Berlin', lat: 52.52, lon: 13.405 },
  consents: [],
};

describe('Einwilligungen', () => {
  it('gelten erst nach Erteilung', () => {
    expect(hasConsent(base, 'directory')).toBe(false);
    expect(hasConsent(grant(base, 'directory', '2026-11-30T09:00:00Z'), 'directory')).toBe(true);
  });

  it('enden mit dem Widerruf, der Nachweis bleibt erhalten', () => {
    const granted = grant(base, 'newsletter', '2026-11-30T09:00:00Z');
    const withdrawn = withdraw(granted, 'newsletter', '2026-12-01T09:00:00Z');
    expect(hasConsent(withdrawn, 'newsletter')).toBe(false);
    expect(withdrawn.consents).toEqual([
      { purpose: 'newsletter', grantedAt: '2026-11-30T09:00:00Z', withdrawnAt: '2026-12-01T09:00:00Z' },
    ]);
  });

  it('löschen beim Widerruf von „location“ den gespeicherten Ort sofort', () => {
    const withdrawn = withdraw(grant(base, 'location', '2026-11-30T09:00:00Z'), 'location', '2026-12-01T09:00:00Z');
    expect(withdrawn.place).toBeUndefined();
    expect(JSON.stringify(exportMemberData(withdrawn, '2026-12-01T10:00:00Z', noActivity))).not.toContain('52.52');
  });

  it('lassen den Ort beim Widerruf anderer Zwecke unberührt', () => {
    const withdrawn = withdraw(grant(base, 'newsletter', '2026-11-30T09:00:00Z'), 'newsletter', '2026-12-01T09:00:00Z');
    expect(withdrawn.place).toEqual(base.place);
  });

  it('lassen sich nach einem Widerruf neu erteilen', () => {
    const again = grant(
      withdraw(grant(base, 'matching', '2026-01-01T00:00:00Z'), 'matching', '2026-02-01T00:00:00Z'),
      'matching',
      '2026-03-01T00:00:00Z',
    );
    expect(hasConsent(again, 'matching')).toBe(true);
    expect(again.consents).toHaveLength(2);
  });

  it('verändern das übergebene Objekt nicht', () => {
    grant(base, 'directory', '2026-11-30T09:00:00Z');
    expect(base.consents).toEqual([]);
  });
});

describe('publicView – was andere sehen', () => {
  it('zeigt ohne Einwilligung „directory“ gar nichts', () => {
    expect(publicView(base)).toBeNull();
  });

  it('zeigt mit „directory“ Name, Themen und Stärken, aber keinen Ort', () => {
    const view = publicView(grant(base, 'directory', '2026-11-30T09:00:00Z'));
    expect(view).toEqual({ id: 'm1', displayName: 'Anna', avatarSeed: 'm1', topics: ['demokratie'], strengths: ['Moderation'] });
  });

  it('zeigt den Ort nur als Ortsnamen und nur mit „location“', () => {
    const m = grant(grant(base, 'directory', '2026-11-30T09:00:00Z'), 'location', '2026-11-30T09:00:00Z');
    expect(publicView(m)).toEqual({ id: 'm1', displayName: 'Anna', avatarSeed: 'm1', topics: ['demokratie'], strengths: ['Moderation'], placeName: 'Berlin' });
  });

  it('zeigt nur, was die Person selbst über sich schreibt: keine Zähler, keine Ranglisten', () => {
    const view = publicView(grant(base, 'directory', '2026-11-30T09:00:00Z'))!;
    expect(Object.keys(view).sort()).toEqual(['avatarSeed', 'displayName', 'id', 'strengths', 'topics']);
  });

  it('zeigt den Nachnamen nur, wenn die Person ihn ausdrücklich zeigen will', () => {
    const m = grant(base, 'directory', '2026-11-30T09:00:00Z');
    expect(publicView(m)!.displayName).toBe('Anna');
    expect(JSON.stringify(publicView(m))).not.toContain('Muster');
    expect(publicView({ ...m, showLastName: true })!.displayName).toBe('Anna Muster');
  });

  it('zeigt die Beschreibung „Über mich“ und den gewählten Avatar', () => {
    const m = grant({ ...base, about: 'Ich organisiere gern.', avatarSeed: 'x7' }, 'directory', '2026-11-30T09:00:00Z');
    expect(publicView(m)).toMatchObject({ about: 'Ich organisiere gern.', avatarSeed: 'x7' });
  });

  it('gibt niemals E-Mail-Adresse oder Koordinaten heraus', () => {
    const m = grant(grant(base, 'directory', '2026-11-30T09:00:00Z'), 'location', '2026-11-30T09:00:00Z');
    const text = JSON.stringify(publicView(m));
    expect(text).not.toContain('example.org');
    expect(text).not.toContain('52.52');
  });
});

const noActivity: MemberActivity = { finderAnswers: {}, meetupSignups: [], projectSupport: [], questions: [] };

describe('setAbout – Beschreibung „Über mich“', () => {
  it('kürzt Leerraum und begrenzt auf 240 Zeichen', () => {
    expect(ABOUT_MAX).toBe(240);
    expect(setAbout(base, '  Hallo  ').about).toBe('Hallo');
    expect(setAbout(base, 'x'.repeat(300)).about).toHaveLength(240);
  });

  it('entfernt die Beschreibung, wenn sie leer ist', () => {
    expect(setAbout({ ...base, about: 'alt' }, '   ')).not.toHaveProperty('about');
  });
});

describe('exportMemberData – Auskunft und Datenübertragbarkeit', () => {
  it('enthält alle gespeicherten Angaben der Person in maschinenlesbarer Form', () => {
    const m = grant(base, 'directory', '2026-11-30T09:00:00Z');
    const parsed = JSON.parse(exportMemberData(m, '2026-11-30T10:00:00Z', noActivity));
    expect(parsed.exportedAt).toBe('2026-11-30T10:00:00Z');
    expect(parsed.member).toEqual(m);
  });

  it('enthält auch alles, was die Person getan hat: Finder-Antworten, Anmeldungen, Unterstützungen, Fragen', () => {
    const activity: MemberActivity = {
      finderAnswers: { r1: 'interested', r2: 'pass' },
      meetupSignups: ['t1'],
      projectSupport: ['w2'],
      questions: [{ id: 'h9', question: 'Wer kennt sich mit Satzungen aus?', topic: 'ehrenamt' }],
    };
    const parsed = JSON.parse(exportMemberData(base, '2026-11-30T10:00:00Z', activity));
    expect(parsed.activity).toEqual(activity);
  });
});
