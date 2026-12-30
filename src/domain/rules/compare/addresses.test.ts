import { describe, expect, it } from 'vitest';
import { COMPARE_HASH, compareHash, isAnchorPage, isSamePage, parseHash } from '../addresses.ts';

const NONE = { kind: 'compare', first: null, second: null } as const;

describe('endereços de Comparar cidades', () => {
  it.each([
    [COMPARE_HASH, NONE],
    [compareHash('2312908', '2304400'), { kind: 'compare', first: '2312908', second: '2304400' }],
    ['#comparar=2312908%2C2304400', { kind: 'compare', first: '2312908', second: '2304400' }],
    ['#comparar=2312908', { kind: 'compare', first: '2312908', second: null }],
    ['#comparar=2312908,', { kind: 'compare', first: '2312908', second: null }],
    ['#comparar=,2304400', { kind: 'compare', first: null, second: '2304400' }],
    ['#comparar=', NONE],
    ['#comparar=1,2,3', { kind: 'compare', first: '1', second: '2' }],
  ])('%s', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
  });

  it('o endereço de uma comparação é curto e legível', () => {
    expect(compareHash('2312908', '2304400')).toBe('#comparar=2312908,2304400');
  });

  it('na página estática, o endereço sem # abre a escolha; comparar não sai dela, e o # fica', () => {
    const pair = parseHash(compareHash('2312908', '2304400'), NONE);
    expect(parseHash('', NONE)).toEqual(NONE);
    expect(isSamePage(pair, NONE)).toBe(true);
    expect(isAnchorPage(pair, NONE)).toBe(false);
    expect(isAnchorPage(parseHash('#comparar=2312908', NONE), NONE)).toBe(false);
    expect(isAnchorPage(parseHash(COMPARE_HASH, NONE), NONE)).toBe(true);
  });
});
