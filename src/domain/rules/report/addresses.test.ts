import { describe, expect, it } from 'vitest';
import { isAnchorPage, isSamePage, parseHash, REPORT_HASH, reportHash } from '../addresses.ts';

describe('endereços do relatório do município', () => {
  it.each([
    [REPORT_HASH, { kind: 'report', code: null }],
    [reportHash('2304400'), { kind: 'report', code: '2304400' }],
    ['#relatorio=', { kind: 'report', code: null }],
  ])('%s', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
  });

  it('na página estática, o endereço sem # abre a escolha; trocar de cidade não sai dela, e o # fica', () => {
    const anchor = { kind: 'report', code: null } as const;
    const city = parseHash('#relatorio=2304400', anchor);
    expect(parseHash('', anchor)).toEqual(anchor);
    expect(isSamePage(city, anchor)).toBe(true);
    expect(isAnchorPage(city, anchor)).toBe(false);
    expect(isAnchorPage(parseHash(REPORT_HASH, anchor), anchor)).toBe(true);
  });
});
