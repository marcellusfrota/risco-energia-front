import type { ProductCategory } from '../../domain/models/showcase.ts';

interface Props {
  readonly categories: readonly ProductCategory[];
  /** `null`: "Todos". */
  readonly selected: string | null;
  readonly onSelect: (slug: string | null, label: string) => void;
  /** `id` da lista filtrada. */
  readonly controls: string;
}

// Alvo de toque de 44 px (min-h-11); a escolhida fica preenchida e com aria-pressed (não só cor).
const CHIP =
  'min-h-11 cursor-pointer rounded-full border-2 border-data bg-white px-4 font-bold text-data hover:bg-data hover:text-white aria-pressed:bg-data aria-pressed:text-white';

/** Etiquetas que filtram a vitrine por categoria. Uma escolhida por vez. */
export function CategoryFilter({ categories, selected, onSelect, controls }: Props) {
  const options = [{ slug: null, label: 'Todos' }, ...categories];
  return (
    <div role="group" aria-label="Filtrar produtos por categoria" className="flex flex-wrap gap-2">
      {options.map((c) => (
        <button
          key={c.slug ?? ''}
          type="button"
          aria-pressed={c.slug === selected}
          aria-controls={controls}
          onClick={() => { onSelect(c.slug, c.label); }}
          className={CHIP}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}
