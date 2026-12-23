import { describe, expect, it } from 'vitest';
import { longDate, shortDate } from './dates.js';

describe('fechas de los exports', () => {
  const morning = '2026-12-23T09:05:00';
  const evening = '2026-12-23T18:30:00';
  it('sin otra fecha del mismo día no muestra la hora', () => {
    expect(longDate(morning)).toBe('23 de diciembre de 2026');
    expect(shortDate(morning, ['2026-12-22T09:05:00', null])).toBe('23 de diciembre');
  });
  it('añade la hora si coincide el día', () => {
    expect(longDate(evening, [morning])).toBe('23 de diciembre de 2026 a las 18:30');
    expect(shortDate(morning, [evening])).toBe('23 de diciembre a las 9:05');
  });
});
