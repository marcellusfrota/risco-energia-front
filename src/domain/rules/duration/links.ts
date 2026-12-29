import { DURATION_HASH } from '../addresses.ts';

/** `#quanto-tempo-sem-luz` (escolha da cidade) ou `#cidade=2304400` (o resultado dela). */
export function durationHash(code?: string): string {
  return code === undefined ? DURATION_HASH : `#cidade=${encodeURIComponent(code)}`;
}

/** Página estática: `/quanto-tempo-sem-luz`. */
export function durationPath(): string {
  return `/${DURATION_HASH.slice(1)}`;
}
