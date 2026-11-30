import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Datenabfluss-Wächter: Die Anwendung darf nichts von fremden Servern laden
 * (keine Schriften, Skripte, Bilder, Tracker). Siehe docs/sicherheit.md.
 */
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });

describe('keine externen Anfragen', () => {
  const sources = [...files('src'), 'index.html'];

  it.each(sources)('%s enthält keine externe Adresse', (path) => {
    const text = readFileSync(path, 'utf8');
    const external = text.match(/(https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/gi) ?? [];
    const allowed = external.filter((url) => /w3\.org/.test(url)); // XML-Namensräume in SVG
    expect(external.filter((u) => !allowed.includes(u))).toEqual([]);
  });

  it('index.html setzt eine Content-Security-Policy ohne fremde Quellen', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain("default-src 'self'");
    expect(html).toContain("connect-src 'none'");
  });
});
