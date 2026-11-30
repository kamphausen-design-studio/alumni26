import type { Theme } from './types';

const COLOR_KEYS = ['background', 'surface', 'text', 'muted', 'accent', 'onAccent', 'highlight', 'border'] as const;
const HEX = /^#[0-9a-f]{6}$/i;
const MIN_CONTRAST = 4.5; // WCAG 2.1 AA für Fließtext

function luminance(hex: string): number {
  const channel = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** Kontrastverhältnis nach WCAG, 1 bis 21. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Prüft ein Theme. Gibt eine Liste verständlicher Fehlermeldungen zurück; leer heißt gültig.
 * Ein Theme darf nichts von fremden Servern laden und muss lesbar bleiben.
 */
export function validateTheme(theme: Theme): string[] {
  const errors: string[] = [];
  const colors = (theme.colors ?? {}) as Record<string, unknown>;

  for (const key of COLOR_KEYS) {
    const value = colors[key];
    if (typeof value !== 'string') errors.push(`Farbe „${key}“ fehlt.`);
    else if (!HEX.test(value)) errors.push(`Farbe „${key}“ ist kein Hex-Wert der Form #rrggbb: ${value}`);
  }

  for (const value of [theme.font?.body, theme.font?.display, theme.radius]) {
    if (typeof value === 'string' && /url\(|\/\/|@import/i.test(value)) {
      errors.push(`Der Wert „${value}“ würde etwas von extern laden. Schriften gehören in den Ordner der Instanz.`);
    }
  }

  if (errors.length === 0) {
    const c = theme.colors;
    const pairs: Array<[string, string, string]> = [
      ['text auf background', c.text, c.background],
      ['text auf surface', c.text, c.surface],
      ['muted auf background', c.muted, c.background],
      ['onAccent auf accent', c.onAccent, c.accent],
      ['text auf highlight', c.text, c.highlight],
    ];
    for (const [label, fg, bg] of pairs) {
      const ratio = contrastRatio(fg, bg);
      if (ratio < MIN_CONTRAST) {
        errors.push(`Kontrast ${label} ist ${ratio.toFixed(1)}:1, nötig sind mindestens ${MIN_CONTRAST}:1.`);
      }
    }
  }
  return errors;
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

/** Übersetzt ein Theme in CSS-Variablen mit dem Präfix --a26-. */
export function themeToCssVars(theme: Theme): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [key, value] of Object.entries(theme.colors)) vars[`--a26-${kebab(key)}`] = value;
  vars['--a26-font-body'] = theme.font.body;
  vars['--a26-font-display'] = theme.font.display;
  vars['--a26-radius'] = theme.radius;
  return vars;
}
