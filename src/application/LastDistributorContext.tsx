import { createContext, type ReactNode, use } from 'react';
import type { LastDistributorStore } from './ports/lastDistributor.ts';

/** Sem lugar para guardar: vale só enquanto a página está aberta. */
const NO_STORE: LastDistributorStore = { load: () => null, save: () => undefined };

const LastDistributorContext = createContext<LastDistributorStore>(NO_STORE);

/** Injeção do lugar onde a última distribuidora aberta fica guardada; sem ele, vale `NO_STORE`. */
export function LastDistributorProvider({ store = NO_STORE, children }: { store?: LastDistributorStore | undefined; children: ReactNode }) {
  return <LastDistributorContext value={store}>{children}</LastDistributorContext>;
}

export function useLastDistributorStore(): LastDistributorStore {
  return use(LastDistributorContext);
}
