import { type KeyboardEvent, useEffect, useMemo, useState } from 'react';
import { plural } from '../../domain/format/text.ts';
import { type SearchCity, searchLabel } from '../../domain/rules/citySearch.ts';
import { suggestCities } from '../../domain/rules/citySuggestions.ts';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';

/** Aviso ao leitor de tela quando a lista muda: quantas sugestões há. */
function statusText(open: boolean, query: string, count: number): string {
  if (!open || query.trim() === '') return '';
  if (count === 0) return 'Nenhuma cidade na lista.';
  return `${count} ${plural(count, 'cidade', 'cidades')} na lista; use as setas para escolher.`;
}

interface ComboboxOptions {
  /** O que já vem escrito no campo. */
  readonly initial?: string;
  /** Como a cidade aparece na lista e no campo. */
  readonly labelOf?: (city: SearchCity) => string;
}

/**
 * Estado da busca com lista de sugestões (padrão "combobox" do WAI-ARIA): o texto digitado, a
 * lista aberta ou fechada e a sugestão ativa. As setas movem, Enter escolhe a ativa e Esc fecha.
 */
export function useCityCombobox(
  cities: readonly SearchCity[],
  onPick: (city: SearchCity) => void,
  { initial = '', labelOf = searchLabel }: ComboboxOptions = {},
) {
  const [query, setQuery] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const suggestions = useMemo(() => (open ? suggestCities(cities, query) : []), [open, cities, query]);
  const announce = useAnnounce();
  const status = statusText(open, query, suggestions.length);

  useEffect(() => {
    if (status) announce(status);
  }, [status, announce]);

  const type = (text: string) => {
    setQuery(text);
    setOpen(true);
    setActive(-1);
  };
  const close = () => {
    setOpen(false);
    setActive(-1);
  };
  /** Põe um texto no campo sem abrir a lista. */
  const write = (text: string) => {
    setQuery(text);
    close();
  };
  const pick = (city: SearchCity) => {
    write(labelOf(city));
    onPick(city);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const count = suggestions.length;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActive(suggestCities(cities, query).length > 0 ? 0 : -1);
        return;
      }
      if (count === 0) return;
      const down = event.key === 'ArrowDown';
      setActive((i) => (down ? (i + 1) % count : i <= 0 ? count - 1 : i - 1));
    } else if (event.key === 'Enter' && count > 0 && active >= 0) {
      const city = suggestions[active];
      if (!city) return;
      event.preventDefault();
      pick(city);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      close();
    }
  };

  return { query, type, write, suggestions, active, pick, close, onKeyDown, labelOf };
}
