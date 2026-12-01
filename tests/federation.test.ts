import { describe, expect, it } from 'vitest';
import {
  addPartner,
  confirmPartner,
  issueToken,
  parsePartnerHost,
  revokeToken,
  tokenStatus,
  toggleScope,
} from '../src/domain/federation';
import type { Partnership } from '../src/domain/types';

const NOW = '2026-12-01T09:00:00Z';
const active: Partnership = { id: 'p1', name: 'Beispielverein e. V.', host: 'beispielverein.example', status: 'active', scopes: [], moderation: true };

describe('parsePartnerHost – Adresse einer Partnerinstanz', () => {
  it('nimmt eine https-Adresse oder einen reinen Domainnamen an und behält nur den Host', () => {
    expect(parsePartnerHost('https://alumni.beispielverein.example/pfad')).toEqual({ host: 'alumni.beispielverein.example' });
    expect(parsePartnerHost('  Alumni.Beispielverein.example ')).toEqual({ host: 'alumni.beispielverein.example' });
  });

  it('lehnt unverschlüsselte und andere Protokolle ab', () => {
    for (const url of ['http://beispiel.example', 'ftp://beispiel.example', 'javascript:alert(1)']) {
      expect(parsePartnerHost(url)).toHaveProperty('error');
    }
  });

  it('lehnt interne Adressen und IP-Adressen ab (Schutz vor Anfragen ins eigene Netz)', () => {
    for (const url of ['localhost', 'https://localhost:8080', 'intranet', 'drucker.local', 'db.internal', '10.0.0.5', 'https://192.168.1.1', 'https://[::1]']) {
      expect(parsePartnerHost(url), url).toHaveProperty('error');
    }
  });

  it('lehnt Zugangsdaten in der Adresse ab', () => {
    expect(parsePartnerHost('https://user:geheim@beispiel.example')).toHaveProperty('error');
  });
});

describe('addPartner – Partnerschaft per Einladung', () => {
  it('legt eine Einladung an, die noch nichts freigibt und Moderation verlangt', () => {
    const result = addPartner([], { name: 'Beispielverein e. V.', address: 'beispielverein.example' }, 'p1');
    expect(result.errors).toEqual([]);
    expect(result.partners).toEqual([
      { id: 'p1', name: 'Beispielverein e. V.', host: 'beispielverein.example', status: 'invited', scopes: [], moderation: true },
    ]);
  });

  it('verlangt einen Namen und eine gültige Adresse', () => {
    const result = addPartner([], { name: ' ', address: 'http://x.example' }, 'p1');
    expect(result.errors).toHaveLength(2);
    expect(result.partners).toEqual([]);
  });

  it('nimmt dieselbe Instanz nicht zweimal auf', () => {
    const result = addPartner([active], { name: 'Doppelt', address: 'https://Beispielverein.example' }, 'p2');
    expect(result.errors).toHaveLength(1);
    expect(result.partners).toEqual([active]);
  });
});

describe('Token', () => {
  it('gibt es erst, wenn beide Seiten die Partnerschaft bestätigt haben', () => {
    const invited = { ...active, status: 'invited' as const };
    expect(issueToken(invited, 'abcd1234efgh5678', NOW)).toBe(invited);
    expect(confirmPartner(invited).status).toBe('active');
  });

  it('wird nie selbst gespeichert, nur die letzten vier Zeichen zum Wiedererkennen', () => {
    const p = issueToken(active, 'abcd1234efgh5678', NOW);
    expect(JSON.stringify(p)).not.toContain('abcd1234');
    expect(p.token).toEqual({ hint: '5678', issuedAt: NOW, expiresAt: '2027-03-01T09:00:00.000Z' });
  });

  it('ist gültig, bis es abläuft oder widerrufen wird', () => {
    const p = issueToken(active, 'abcd1234efgh5678', NOW);
    expect(tokenStatus(active, NOW)).toBe('none');
    expect(tokenStatus(p, NOW)).toBe('valid');
    expect(tokenStatus(p, '2027-03-02T00:00:00Z')).toBe('expired');
    expect(tokenStatus(revokeToken(p, NOW), NOW)).toBe('revoked');
  });

  it('ersetzt beim Erneuern das alte Token', () => {
    const p = issueToken(issueToken(active, 'aaaaaaaaaaaa1111', NOW), 'bbbbbbbbbbbb2222', NOW);
    expect(p.token?.hint).toBe('2222');
  });
});

describe('toggleScope – Freigaben', () => {
  it('schaltet einzelne Bereiche ein und wieder aus', () => {
    const on = toggleScope(active, 'opportunities');
    expect(on.scopes).toEqual(['opportunities']);
    expect(toggleScope(on, 'opportunities').scopes).toEqual([]);
  });
});
