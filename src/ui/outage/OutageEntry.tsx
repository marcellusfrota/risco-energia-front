import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useState } from 'react';
import { useOutageMemory } from '../../application/OutageMemoryContext.tsx';
import { outageEntryHash } from '../../domain/rules/outage/entry.ts';
import { outageHash } from '../../domain/rules/outage/links.ts';

interface OutageEntry {
  readonly href: string;
  /** As distribuidoras do lugar da página; nulo quando ela não tem lugar. */
  readonly setPageCodes: (codes: readonly string[] | null) => void;
  readonly rememberDistributor: (code: string) => void;
  /** A cidade que a pessoa acabou de ver e a da última chance pedida; nulas sem elas. */
  readonly cities: readonly (string | null)[];
  /** Vale enquanto o site está aberto. */
  readonly visitCity: (code: string) => void;
  /** Fica no aparelho. */
  readonly rememberCity: (code: string) => void;
}

const nothing = () => undefined;
const OutageEntryContext = createContext<OutageEntry>({
  href: outageHash(), setPageCodes: nothing, rememberDistributor: nothing, cities: [], visitCity: nothing, rememberCity: nothing,
});

/** Fica acima das páginas e do rodapé: a página diz de quem é a energia, e todo "Estou sem luz" segue junto. */
export function OutageEntryProvider({ children }: { children: ReactNode }) {
  const memory = useOutageMemory();
  const [pageCodes, setPageCodes] = useState<readonly string[] | null>(null);
  const [distributor, setDistributor] = useState(() => memory.distributor.load());
  const [visited, visitCity] = useState<string | null>(null);
  const [asked, setAsked] = useState(() => memory.city.load());
  const rememberDistributor = useCallback((code: string) => {
    memory.distributor.save(code);
    setDistributor(code);
  }, [memory]);
  const rememberCity = useCallback((code: string) => {
    memory.city.save(code);
    setAsked(code);
    visitCity(code);
  }, [memory]);
  const href = outageEntryHash(pageCodes, distributor);
  const entry = useMemo<OutageEntry>(
    () => ({ href, setPageCodes, rememberDistributor, cities: [visited, asked], visitCity, rememberCity }),
    [href, rememberDistributor, visited, asked, rememberCity],
  );
  return <OutageEntryContext value={entry}>{children}</OutageEntryContext>;
}

/** Endereço do "Estou sem luz" nesta página. */
export function useOutageHref(): string {
  return use(OutageEntryContext).href;
}

/** A página de um lugar informa quem distribui a energia nele, e a cidade, se for de uma. Lista vazia: só a escolha serve. */
export function usePageDistributors(codes: readonly string[], city: string | null = null): void {
  const { setPageCodes, visitCity } = use(OutageEntryContext);
  const key = codes.join(' ');
  useEffect(() => {
    setPageCodes(key === '' ? [] : key.split(' '));
    return () => { setPageCodes(null); };
  }, [key, setPageCodes]);
  useEffect(() => {
    if (city !== null) visitCity(city);
  }, [city, visitCity]);
}

/** Quem abre um guia mora ali, ou cuida de quem mora: da próxima vez, ele abre direto. */
export function useRememberDistributor(code: string): void {
  const { rememberDistributor } = use(OutageEntryContext);
  useEffect(() => { rememberDistributor(code); }, [code, rememberDistributor]);
}

/** As cidades que podem já vir preenchidas, e como guardar outra. */
export function useOutageCities(): Pick<OutageEntry, 'cities' | 'visitCity' | 'rememberCity'> {
  return use(OutageEntryContext);
}
