/** Farben eines Avatars; die Oberfläche setzt sie in die Theme-Variablen `--a26-*` um. */
export type AvatarColor = 'accent' | 'highlight' | 'text' | 'muted' | 'surface';

export interface AvatarShape {
  kind: 'circle' | 'square' | 'triangle';
  /** Mittelpunkt im Bildausschnitt 0–100 */
  x: number;
  y: number;
  size: number;
  rotate: number;
  color: AvatarColor;
}

const COLORS: AvatarColor[] = ['accent', 'highlight', 'text', 'muted', 'surface'];
const KINDS: AvatarShape['kind'][] = ['circle', 'square', 'triangle'];

/** Kleiner, fester Zufallsgenerator aus einem Text (FNV-1a als Startwert, dann mulberry32). */
function random(seed: string): () => number {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Abstrakter Avatar als Platzhalter für ein Profilbild: Hintergrund und zwei bis drei Formen,
 * immer gleich für denselben Wert. Kein Bild, nichts von fremden Servern.
 */
export function avatarShapes(seed: string): { background: AvatarColor; shapes: AvatarShape[] } {
  const rnd = random(seed);
  const pick = <T,>(list: T[]) => list[Math.floor(rnd() * list.length)];
  const background = pick(COLORS);
  const others = COLORS.filter((c) => c !== background);
  const count = 2 + Math.floor(rnd() * 2);
  const shapes = Array.from({ length: count }, () => ({
    kind: pick(KINDS),
    x: Math.round(20 + rnd() * 60),
    y: Math.round(20 + rnd() * 60),
    size: Math.round(25 + rnd() * 40),
    rotate: Math.round(rnd() * 360),
    color: pick(others),
  }));
  return { background, shapes };
}
