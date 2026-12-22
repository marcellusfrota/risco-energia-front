import { describe, expect, it } from 'vitest';
import { formatDate } from './dates.ts';

describe('datas', () => {
  it('dia em ISO vira dd/mm/aaaa, sem depender do fuso', () => {
    expect(formatDate('2026-10-31')).toBe('31/10/2026');
    expect(formatDate('2026-02-01')).toBe('01/02/2026');
  });
});
