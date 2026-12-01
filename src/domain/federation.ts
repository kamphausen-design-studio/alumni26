import type { Partnership, Scope } from './types';

/** Laufzeit eines Tokens für eine Partnerinstanz. */
export const TOKEN_DAYS = 90;

/**
 * Prüft die Adresse einer Partnerinstanz und gibt nur den Domainnamen zurück.
 * Erlaubt ist nur https zu einem öffentlichen Domainnamen; interne Namen und IP-Adressen werden abgelehnt.
 * shortcut: prüft nur den Namen, nicht wohin er im DNS zeigt; der Server muss das beim Abruf zusätzlich prüfen.
 */
export function parsePartnerHost(address: string): { host: string } | { error: string } {
  const raw = address.trim();
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return { error: 'Die Adresse ist ungültig.' };
  }
  if (url.protocol !== 'https:') return { error: 'Nur verschlüsselte Adressen (https) sind erlaubt.' };
  if (url.username || url.password) return { error: 'Die Adresse darf keine Zugangsdaten enthalten.' };
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  const isIp = /^\d+(\.\d+){3}$/.test(host) || host.startsWith('[');
  const isInternal = !host.includes('.') || /(^|\.)(localhost|local|internal|lan|home)$/.test(host);
  if (isIp || isInternal) return { error: 'Interne Adressen und IP-Adressen sind nicht erlaubt.' };
  return { host };
}

/** Lädt eine Instanz als Partner ein. Sie gibt zunächst nichts frei und verlangt Moderation. */
export function addPartner(
  partners: Partnership[],
  input: { name: string; address: string },
  id: string,
): { partners: Partnership[]; errors: string[] } {
  const errors: string[] = [];
  const name = input.name.trim();
  if (!name) errors.push('Bitte gib einen Namen an.');
  const parsed = parsePartnerHost(input.address);
  if ('error' in parsed) errors.push(parsed.error);
  else if (partners.some((p) => p.host === parsed.host)) errors.push('Diese Instanz ist bereits eingetragen.');
  if (errors.length > 0 || 'error' in parsed) return { partners, errors };
  return { partners: [...partners, { id, name, host: parsed.host, status: 'invited', scopes: [], moderation: true }], errors };
}

/** Die andere Seite hat die Einladung bestätigt. */
export function confirmPartner(partner: Partnership): Partnership {
  return { ...partner, status: 'active' };
}

/**
 * Stellt ein neues Token aus und ersetzt ein altes. Nur für bestätigte Partner.
 * Das Token selbst wird nur einmal angezeigt und nie gespeichert.
 */
export function issueToken(partner: Partnership, token: string, now: string): Partnership {
  if (partner.status !== 'active') return partner;
  const expiresAt = new Date(Date.parse(now) + TOKEN_DAYS * 86_400_000).toISOString();
  return { ...partner, token: { hint: token.slice(-4), issuedAt: now, expiresAt } };
}

export function revokeToken(partner: Partnership, now: string): Partnership {
  return partner.token ? { ...partner, token: { ...partner.token, revokedAt: now } } : partner;
}

export function tokenStatus(partner: Partnership, now: string): 'none' | 'valid' | 'expired' | 'revoked' {
  if (!partner.token) return 'none';
  if (partner.token.revokedAt) return 'revoked';
  return Date.parse(now) < Date.parse(partner.token.expiresAt) ? 'valid' : 'expired';
}

export function toggleScope(partner: Partnership, scope: Scope): Partnership {
  const scopes = partner.scopes.includes(scope) ? partner.scopes.filter((s) => s !== scope) : [...partner.scopes, scope];
  return { ...partner, scopes };
}
