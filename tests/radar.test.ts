import { describe, expect, it } from 'vitest';
import { groupByRing, ringOf } from '../src/domain/radar';
import type { InstanceConfig, Opportunity } from '../src/domain/types';

const instance: InstanceConfig = {
  id: 'org-a',
  name: 'Beispielstiftung',
  claim: '',
  themeId: 'standard',
  modules: ['radar'],
  partnerIds: ['org-b'],
  terms: {},
};

const opp = (id: string, providerId: string): Opportunity => ({
  id,
  title: id,
  providerId,
  providerName: providerId,
  summary: '',
  topics: [],
});

describe('Möglichkeiten-Radar', () => {
  it('ordnet eigene Angebote dem inneren Ring zu', () => {
    expect(ringOf(opp('a', 'org-a'), instance)).toBe('own');
  });
  it('ordnet Angebote von Partnern dem mittleren Ring zu', () => {
    expect(ringOf(opp('b', 'org-b'), instance)).toBe('partner');
  });
  it('ordnet alles andere dem äußeren Ring zu', () => {
    expect(ringOf(opp('c', 'org-x'), instance)).toBe('third');
  });
  it('gruppiert und erhält die Reihenfolge innerhalb eines Rings', () => {
    const grouped = groupByRing([opp('1', 'org-x'), opp('2', 'org-a'), opp('3', 'org-x'), opp('4', 'org-b')], instance);
    expect(grouped.own.map((o) => o.id)).toEqual(['2']);
    expect(grouped.partner.map((o) => o.id)).toEqual(['4']);
    expect(grouped.third.map((o) => o.id)).toEqual(['1', '3']);
  });
});
