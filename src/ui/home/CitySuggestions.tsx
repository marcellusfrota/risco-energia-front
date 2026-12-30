import { useEffect, useRef } from 'react';
import { type SearchCity, searchLabel } from '../../domain/rules/citySearch.ts';

interface Props {
  readonly id: string;
  readonly suggestions: readonly SearchCity[];
  /** Índice da sugestão ativa (setas do teclado); -1 sem nenhuma. */
  readonly active: number;
  /** Como cada cidade aparece; sem isto, com a sigla do estado. */
  readonly labelOf?: (city: SearchCity) => string;
  readonly onPick: (city: SearchCity) => void;
}

/** Id de cada sugestão, para o `aria-activedescendant` do campo. */
export const optionId = (listId: string, index: number) => `${listId}-${String(index)}`;

/** Rola a lista até a sugestão ativa; sem nenhuma (texto novo), volta ao topo. */
function keepVisible(list: HTMLUListElement, active: number) {
  const option = list.children[active];
  if (!(option instanceof HTMLElement)) {
    list.scrollTop = 0;
    return;
  }
  const bottom = option.offsetTop + option.offsetHeight;
  if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
}

/**
 * Lista de sugestões da busca, com a sigla do estado ("Lagoinha (SP)"): com mais estados,
 * nomes iguais se distinguem. O foco fica no campo (o teclado age nele, pelo `aria-activedescendant`);
 * o clique ou o toque escolhem a cidade, e o `mousedown` sem efeito evita tirar o foco do campo antes.
 */
export function CitySuggestions({ id, suggestions, active, labelOf = searchLabel, onPick }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (listRef.current) keepVisible(listRef.current, active);
  }, [active, suggestions]);

  return (
    <ul
      ref={listRef}
      id={id}
      role="listbox"
      aria-label="Cidades"
      hidden={suggestions.length === 0}
      className="absolute inset-x-0 top-full z-20 mt-2 max-h-80 overflow-y-auto rounded-card border-2 border-line bg-white py-1"
    >
      {suggestions.map((city, index) => (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- o teclado age no campo (padrão combobox)
        <li
          key={city.code}
          id={optionId(id, index)}
          role="option"
          aria-selected={index === active}
          tabIndex={-1}
          onMouseDown={(event) => { event.preventDefault(); }}
          onClick={() => { onPick(city); }}
          className={`cursor-pointer px-4 py-3 text-txt ${index === active ? 'bg-data text-white' : 'text-ink hover:bg-track'}`}
        >
          {labelOf(city)}
        </li>
      ))}
    </ul>
  );
}
