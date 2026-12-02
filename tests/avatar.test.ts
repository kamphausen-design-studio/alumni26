import { describe, expect, it } from 'vitest';
import { avatarShapes } from '../src/domain/avatar';

describe('avatarShapes – abstrakter Avatar aus einem Zufallswert', () => {
  it('ergibt für denselben Wert immer dasselbe Bild', () => {
    expect(avatarShapes('abc')).toEqual(avatarShapes('abc'));
  });

  it('ergibt für verschiedene Werte meist verschiedene Bilder', () => {
    const images = new Set(Array.from({ length: 20 }, (_, i) => JSON.stringify(avatarShapes(`seed-${i}`))));
    expect(images.size).toBe(20);
  });

  it('bleibt im Bildausschnitt und hebt jede Form vom Hintergrund ab', () => {
    for (let i = 0; i < 50; i++) {
      const { background, shapes } = avatarShapes(String(i));
      expect(shapes.length).toBeGreaterThanOrEqual(2);
      for (const s of shapes) {
        expect(s.color).not.toBe(background);
        for (const v of [s.x, s.y]) expect(v).toBeGreaterThanOrEqual(0), expect(v).toBeLessThanOrEqual(100);
      }
    }
  });
});
