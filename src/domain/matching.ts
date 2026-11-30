import { hasConsent } from './privacy';
import type { Decision, EngagementRequest, GeoPoint, Member } from './types';

const EARTH_RADIUS_KM = 6371;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Luftlinie zwischen zwei Punkten in Kilometern (Haversine). */
export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export interface MatchResult {
  reachable: boolean;
  sharedTopics: string[];
  /** 0 bis 1; Anteil der Themen des Gesuchs, die die Person teilt */
  score: number;
}

/**
 * Passt ein Gesuch zu einer Person?
 * Der Ort der Person wird nur mit Einwilligung für den Zweck „location“ herangezogen.
 */
export function matchRequest(request: EngagementRequest, member: Member): MatchResult {
  const sharedTopics = request.topics.filter((t) => member.topics.includes(t));
  const score = request.topics.length === 0 ? 0 : sharedTopics.length / request.topics.length
    + sharedTopics.length * 0.001; // mehr gemeinsame Themen gewinnen bei gleichem Anteil

  const memberPlace = hasConsent(member, 'location') ? member.place : undefined;
  const inRadius =
    !!memberPlace &&
    !!request.place &&
    request.radiusKm !== undefined &&
    distanceKm(memberPlace, request.place) <= request.radiusKm;

  return { reachable: request.online || inRadius, sharedTopics, score };
}

/**
 * Gesuche, die der Finder einer Person zeigt: nur mit Einwilligung „matching“,
 * ohne eigene, nicht erreichbare und bereits entschiedene Gesuche, beste Passung zuerst.
 */
export function rankRequests(
  requests: EngagementRequest[],
  member: Member,
  decisions: Record<string, Decision>,
): EngagementRequest[] {
  if (!hasConsent(member, 'matching')) return [];
  return requests
    .filter((r) => r.memberId !== member.id && !(r.id in decisions))
    .map((r) => ({ r, m: matchRequest(r, member) }))
    .filter(({ m }) => m.reachable)
    .sort((a, b) => b.m.score - a.m.score)
    .map(({ r }) => r);
}

export function applyDecision(
  decisions: Record<string, Decision>,
  requestId: string,
  decision: Decision,
): Record<string, Decision> {
  return { ...decisions, [requestId]: decision };
}
