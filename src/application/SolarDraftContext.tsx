import { createContext, type ReactNode, use } from 'react';
import type { SolarDraftStore } from './ports/solarDraft.ts';

/** Sem lugar para guardar: a lista vale só enquanto a página está aberta. */
const NO_STORE: SolarDraftStore = {
  load: () => null,
  save: () => undefined,
  clear: () => undefined,
};

const SolarDraftContext = createContext<SolarDraftStore>(NO_STORE);

/** Injeção do lugar onde a lista da calculadora fica guardada; sem ele, vale `NO_STORE`. */
export function SolarDraftProvider({ store = NO_STORE, children }: { store?: SolarDraftStore | undefined; children: ReactNode }) {
  return <SolarDraftContext value={store}>{children}</SolarDraftContext>;
}

export function useSolarDraftStore(): SolarDraftStore {
  return use(SolarDraftContext);
}
