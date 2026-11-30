import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createTerms, defaultTerms } from '../src/domain/terms';
import { enabledModules } from '../src/domain/instance';
import { instances } from '../src/config';
import type { InstanceConfig } from '../src/domain/types';

describe('Begriffe', () => {
  it('liefert die neutralen Standardbegriffe', () => {
    const t = createTerms({});
    expect(t('member')).toBe('Mitglied');
    expect(t('member', 2)).toBe('Mitglieder');
    expect(t('program', 2)).toBe('Programme');
  });

  it('lässt eine Organisation einzelne Begriffe überschreiben', () => {
    const t = createTerms({ member: { one: 'Alumna/Alumnus', other: 'Alumni' } });
    expect(t('member', 5)).toBe('Alumni');
    expect(t('event')).toBe('Veranstaltung');
  });

  it('verwendet nur Begriffe, die im Glossar stehen', () => {
    const glossary = readFileSync('docs/glossar.md', 'utf8');
    for (const [key, forms] of Object.entries(defaultTerms)) {
      expect(glossary, `Begriff „${forms.one}“ fehlt im Glossar`).toContain(`| ${forms.one} `);
      expect(glossary, `Bezeichner „${key}“ fehlt im Glossar`).toContain(`\`${key}\``);
    }
  });
});

describe('Instanz-Konfiguration', () => {
  const instance: InstanceConfig = {
    id: 'x',
    name: 'X',
    claim: '',
    themeId: 'standard',
    modules: ['radar', 'finder'],
    partnerIds: [],
    terms: {},
  };

  it('gibt nur aktivierte Module zurück, in fester Reihenfolge', () => {
    expect(enabledModules(instance)).toEqual(['finder', 'radar']);
  });

  it('ignoriert unbekannte Module', () => {
    const odd = { ...instance, modules: ['finder', 'chat'] } as unknown as InstanceConfig;
    expect(enabledModules(odd)).toEqual(['finder']);
  });

  it('alle Beispiel-Instanzen verweisen auf ein vorhandenes Theme', async () => {
    const { themes } = await import('../src/config');
    for (const i of instances) expect(themes.map((t) => t.id)).toContain(i.themeId);
  });
});
