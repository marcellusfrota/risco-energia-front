import { createContext, type ReactNode, use } from 'react';
import type { OutageMemory, RememberedCode } from './ports/outageMemory.ts';

const FORGETS: RememberedCode = { load: () => null, save: () => undefined };
/** Sem lugar para guardar: vale só enquanto a página está aberta. */
const NO_MEMORY: OutageMemory = { distributor: FORGETS, city: FORGETS };

const OutageMemoryContext = createContext<OutageMemory>(NO_MEMORY);

/** Injeção do que "Estou sem luz" guarda no aparelho; sem ele, vale `NO_MEMORY`. */
export function OutageMemoryProvider({ memory = NO_MEMORY, children }: { memory?: OutageMemory | undefined; children: ReactNode }) {
  return <OutageMemoryContext value={memory}>{children}</OutageMemoryContext>;
}

export function useOutageMemory(): OutageMemory {
  return use(OutageMemoryContext);
}
