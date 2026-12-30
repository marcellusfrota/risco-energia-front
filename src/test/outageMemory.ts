import type { OutageMemory, RememberedCode } from '../application/ports/outageMemory.ts';

function remembered(initial: string | null): RememberedCode {
  let current = initial;
  return { load: () => current, save: (code) => { current = code; } };
}

/** O que "Estou sem luz" lembra, em memória. */
export function outageMemory({ distributor = null, city = null }: { distributor?: string | null; city?: string | null } = {}): OutageMemory {
  return { distributor: remembered(distributor), city: remembered(city) };
}
