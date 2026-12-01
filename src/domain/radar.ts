import type { InstanceConfig, Opportunity, Ring } from './types';

/** Innerer Ring: eigene Angebote. Mittlerer Ring: Partner. Äußerer Ring: Dritte. */
export function ringOf(opportunity: Opportunity, instance: InstanceConfig): Ring {
  if (opportunity.providerId === instance.id) return 'own';
  if (instance.partnerIds.includes(opportunity.providerId)) return 'partner';
  return 'third';
}

export function groupByRing(opportunities: Opportunity[], instance: InstanceConfig): Record<Ring, Opportunity[]> {
  const grouped: Record<Ring, Opportunity[]> = { own: [], partner: [], third: [] };
  for (const o of opportunities) grouped[ringOf(o, instance)].push(o);
  return grouped;
}

/** Freier Winkel (Bogenmaß) beiderseits der gestrichelten Linie, die senkrecht nach oben zeigt. */
export const SWEEP_GAP = 0.45;

/**
 * Winkel des i-ten von n Punkten eines Rings (0 = innen). Die Ringe sind gegeneinander versetzt,
 * und kein Punkt liegt auf der gestrichelten Linie.
 */
export function blipAngle(i: number, n: number, ringIndex: number): number {
  const frac = ((i + 0.5) / n + ringIndex * 0.11) % 1;
  return -Math.PI / 2 + SWEEP_GAP + frac * (2 * Math.PI - 2 * SWEEP_GAP);
}
