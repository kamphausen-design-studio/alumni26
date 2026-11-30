import { describe, expect, it } from 'vitest';
import { contrastRatio, themeToCssVars, validateTheme } from '../src/domain/theme';
import { themes } from '../src/config';
import type { Theme } from '../src/domain/types';

const valid: Theme = {
  id: 'test',
  name: 'Test',
  colors: {
    background: '#ffffff',
    surface: '#f4f4f4',
    text: '#111111',
    muted: '#555555',
    accent: '#1d3fae',
    onAccent: '#ffffff',
    highlight: '#ffe45c',
    border: '#cccccc',
  },
  font: { body: 'system-ui, sans-serif', display: 'system-ui, sans-serif' },
  radius: '10px',
};

describe('contrastRatio', () => {
  it('ergibt 21 für Schwarz auf Weiß', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0);
  });
  it('ist symmetrisch', () => {
    expect(contrastRatio('#1d3fae', '#ffffff')).toBeCloseTo(contrastRatio('#ffffff', '#1d3fae'), 5);
  });
});

describe('validateTheme', () => {
  it('nimmt ein vollständiges, kontrastreiches Theme an', () => {
    expect(validateTheme(valid)).toEqual([]);
  });

  it('meldet fehlende Farben', () => {
    const broken = { ...valid, colors: { ...valid.colors, accent: undefined } } as unknown as Theme;
    expect(validateTheme(broken).join(' ')).toContain('accent');
  });

  it('meldet ungültige Farbwerte', () => {
    const broken = { ...valid, colors: { ...valid.colors, border: 'rot' } };
    expect(validateTheme(broken).join(' ')).toContain('border');
  });

  it('meldet zu geringen Kontrast zwischen Text und Hintergrund (WCAG AA, 4,5:1)', () => {
    const broken = { ...valid, colors: { ...valid.colors, text: '#bbbbbb' } };
    expect(validateTheme(broken).join(' ')).toMatch(/Kontrast/);
  });

  it('lehnt Schriften und Werte ab, die etwas von fremden Servern laden', () => {
    const broken = { ...valid, font: { ...valid.font, body: 'url(https://fonts.example.com/x.woff2)' } };
    expect(validateTheme(broken).join(' ')).toMatch(/extern/);
  });
});

describe('themeToCssVars', () => {
  it('liefert alle Werte als CSS-Variablen', () => {
    const vars = themeToCssVars(valid);
    expect(vars['--a26-accent']).toBe('#1d3fae');
    expect(vars['--a26-on-accent']).toBe('#ffffff');
    expect(vars['--a26-font-body']).toBe('system-ui, sans-serif');
    expect(vars['--a26-radius']).toBe('10px');
  });
});

describe('mitgelieferte Themes', () => {
  it.each(themes.map((t) => [t.id, t] as const))('%s besteht die Prüfung', (_id, theme) => {
    expect(validateTheme(theme)).toEqual([]);
  });
});
