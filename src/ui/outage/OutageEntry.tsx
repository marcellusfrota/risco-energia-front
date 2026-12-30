import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useState } from 'react';
import { useLastDistributorStore } from '../../application/LastDistributorContext.tsx';
import { outageEntryHash } from '../../domain/rules/outage/entry.ts';
import { outageHash } from '../../domain/rules/outage/links.ts';

interface OutageEntry {
  readonly href: string;
  /** As distribuidoras do lugar da página; nulo quando ela não tem lugar. */
  readonly setPageCodes: (codes: readonly string[] | null) => void;
  readonly remember: (code: string) => void;
}

const OutageEntryContext = createContext<OutageEntry>({
  href: outageHash(), setPageCodes: () => undefined, remember: () => undefined,
});

/** Fica acima das páginas e do rodapé: a página diz de quem é a energia, e todo "Estou sem luz" segue junto. */
export function OutageEntryProvider({ children }: { children: ReactNode }) {
  const store = useLastDistributorStore();
  const [pageCodes, setPageCodes] = useState<readonly string[] | null>(null);
  const [last, setLast] = useState(() => store.load());
  const remember = useCallback((code: string) => {
    store.save(code);
    setLast(code);
  }, [store]);
  const href = outageEntryHash(pageCodes, last);
  const entry = useMemo<OutageEntry>(() => ({ href, setPageCodes, remember }), [href, remember]);
  return <OutageEntryContext value={entry}>{children}</OutageEntryContext>;
}

/** Endereço do "Estou sem luz" nesta página. */
export function useOutageHref(): string {
  return use(OutageEntryContext).href;
}

/** A página de um lugar informa quem distribui a energia nele. Lista vazia: só a escolha serve. */
export function usePageDistributors(codes: readonly string[]): void {
  const { setPageCodes } = use(OutageEntryContext);
  const key = codes.join(' ');
  useEffect(() => {
    setPageCodes(key === '' ? [] : key.split(' '));
    return () => { setPageCodes(null); };
  }, [key, setPageCodes]);
}

/** Quem abre um guia mora ali, ou cuida de quem mora: da próxima vez, ele abre direto. */
export function useRememberDistributor(code: string): void {
  const { remember } = use(OutageEntryContext);
  useEffect(() => { remember(code); }, [code, remember]);
}
