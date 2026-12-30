/** `close`: quase iguais; `some`: uma ficou menos tempo sem luz; `large`: metade do tempo ou menos. */
export type Verdict = 'close' | 'some' | 'large';

const SOME = 0.2;
const LARGE = 0.5;
/** O computador guarda 0,2 com um resto na 17ª casa: sem isto, uma diferença de 20% exatos cairia no degrau de baixo. */
const PRECISION = 1e9;

/** O tamanho da diferença, sobre a maior das duas. */
export function verdictOf(first: number, second: number): Verdict {
  const longest = Math.max(first, second);
  const gap = longest === 0 ? 0 : Math.round((Math.abs(first - second) / longest) * PRECISION) / PRECISION;
  if (gap < SOME) return 'close';
  return gap < LARGE ? 'some' : 'large';
}
