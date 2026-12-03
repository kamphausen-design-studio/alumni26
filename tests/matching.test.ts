import { describe, expect, it } from 'vitest';
import { applyDecision, distanceKm, matchRequest, rankRequests } from '../src/domain/matching';
import type { EngagementRequest, Member } from '../src/domain/types';

const berlin = { name: 'Berlin', lat: 52.52, lon: 13.405 };
const potsdam = { name: 'Potsdam', lat: 52.4, lon: 13.06 };
const koeln = { name: 'Köln', lat: 50.94, lon: 6.96 };

const consent = (purpose: 'matching' | 'location') => ({ purpose, grantedAt: '2026-11-12T10:00:00Z' });

const me: Member = {
  id: 'm-me',
  displayName: 'Du',
  lastName: 'Muster',
  email: 'du@example.org',
  organisationId: 'org-a',
  topics: ['soziale-gerechtigkeit', 'demokratie'],
  strengths: [],
  place: potsdam,
  consents: [consent('matching'), consent('location')],
};

const request = (over: Partial<EngagementRequest>): EngagementRequest => ({
  id: 'r1',
  kind: 'request',
  memberId: 'm-anna',
  memberName: 'Anna',
  organisationName: 'Organisation XY',
  headline: 'Referent:in zu Generationengerechtigkeit',
  description: 'Treffen zum Oberthema soziale Gerechtigkeit',
  effort: '1 Tag + Vorbereitung',
  topics: ['soziale-gerechtigkeit'],
  online: false,
  place: berlin,
  radiusKm: 100,
  ...over,
});

describe('distanceKm', () => {
  it('misst Berlin–Potsdam mit rund 27 km', () => {
    expect(distanceKm(berlin, potsdam)).toBeGreaterThan(24);
    expect(distanceKm(berlin, potsdam)).toBeLessThan(30);
  });
  it('ist für denselben Punkt null', () => {
    expect(distanceKm(berlin, berlin)).toBe(0);
  });
});

describe('matchRequest', () => {
  it('ist erreichbar, wenn der Ort im Radius des Gesuchs liegt', () => {
    const m = matchRequest(request({}), me);
    expect(m.reachable).toBe(true);
    expect(m.sharedTopics).toEqual(['soziale-gerechtigkeit']);
  });

  it('ist nicht erreichbar, wenn der Ort außerhalb des Radius liegt', () => {
    expect(matchRequest(request({}), { ...me, place: koeln }).reachable).toBe(false);
  });

  it('macht Online-Gesuche unabhängig vom Ort erreichbar', () => {
    expect(matchRequest(request({ online: true }), { ...me, place: koeln }).reachable).toBe(true);
  });

  it('nutzt den Ort nur mit Einwilligung für den Zweck „location“', () => {
    const withoutLocation = { ...me, consents: [consent('matching')] };
    expect(matchRequest(request({}), withoutLocation).reachable).toBe(false);
    expect(matchRequest(request({ online: true }), withoutLocation).reachable).toBe(true);
  });

  it('bewertet mehr gemeinsame Themen höher', () => {
    const one = matchRequest(request({}), me).score;
    const two = matchRequest(request({ topics: ['soziale-gerechtigkeit', 'demokratie'] }), me).score;
    const none = matchRequest(request({ topics: ['kunst'] }), me).score;
    expect(two).toBeGreaterThan(one);
    expect(one).toBeGreaterThan(none);
  });
});

describe('rankRequests', () => {
  const all = [
    request({ id: 'fern', place: koeln }),
    request({ id: 'eigenes', memberId: 'm-me' }),
    request({ id: 'schwach', topics: ['kunst'] }),
    request({ id: 'stark', topics: ['soziale-gerechtigkeit', 'demokratie'] }),
  ];

  it('zeigt nichts ohne Einwilligung für den Zweck „matching“', () => {
    expect(rankRequests(all, { ...me, consents: [] }, {})).toEqual([]);
  });

  it('lässt eigene und nicht erreichbare Gesuche weg und sortiert nach Passung', () => {
    expect(rankRequests(all, me, {}).map((r) => r.id)).toEqual(['stark', 'schwach']);
  });

  it('lässt bereits entschiedene Gesuche weg', () => {
    expect(rankRequests(all, me, { stark: 'pass' }).map((r) => r.id)).toEqual(['schwach']);
  });
});

describe('applyDecision', () => {
  it('ergänzt die Entscheidung, ohne den alten Stand zu verändern', () => {
    const before = { a: 'pass' as const };
    const after = applyDecision(before, 'b', 'interested');
    expect(after).toEqual({ a: 'pass', b: 'interested' });
    expect(before).toEqual({ a: 'pass' });
  });
});
