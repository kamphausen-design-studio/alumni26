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
